import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { config } from "./config.js";
import type { GenerationSpec, MediaKind } from "./jobs.js";

export const aspectRatioSchema = z.enum(["16:9", "4:3", "1:1", "3:4", "9:16"]);
export const durationSchema = z.union([z.literal(4), z.literal(6), z.literal(8), z.literal(10)]);
export const countSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);
export const resolutionSchema = z.enum(["360p", "720p"]);
export const modeSchema = z.enum(["ingredients", "frames"]);

export const ZERO_CREDIT_VIDEO_MODEL = "Veo 3.1 - Lite [Lower Priority]";

export const channelFieldSchema = z.object({
  key: z.string().regex(/^[A-Za-z0-9_]+$/, "Field keys may only use letters, digits and _"),
  label: z.string().max(200).optional(),
  hint: z.string().max(1_000).optional(),
  required: z.boolean().default(true),
  default: z.string().max(10_000).optional(),
  max_length: z.number().int().positive().optional(),
  exact_lines: z.number().int().positive().optional(),
  max_line_length: z.number().int().positive().optional(),
});

export const channelSchema = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9][a-z0-9_-]{0,63}$/, "id: lowercase letters, digits, - or _ (max 64)"),
  name: z.string().min(1).max(200),
  description: z.string().max(2_000).default(""),
  aspect_ratio: aspectRatioSchema.default("9:16"),
  image: z
    .object({ count: countSchema.default(1) })
    .default({}),
  video: z
    .object({
      model: z.string().min(1).max(200).optional(),
      duration: durationSchema.default(8),
      resolution: resolutionSchema.default("720p"),
      mode: modeSchema.default("frames"),
      count: countSchema.default(1),
    })
    .default({}),
  /** Default number of scenes for flow_episode_start. */
  scene_count: z.number().int().min(1).max(50).default(1),
  /** How later scenes get their Start Frame. */
  continuity: z.enum(["last_frame", "same_anchor", "none"]).default("last_frame"),
  fields: z.array(channelFieldSchema).default([]),
  templates: z
    .object({
      image: z.string().max(30_000).optional(),
      video: z.string().max(30_000).optional(),
      /** Generic per-scene template. Built-ins: {{scene_number}} {{scene_count}} {{scene_dialogue}} {{scene_action}}. */
      scene: z.string().max(30_000).optional(),
      /** Full template for a specific scene index (scene 1 = index 0). Overrides `scene`. */
      scenes: z.array(z.string().max(30_000)).max(50).optional(),
    })
    .default({}),
  /** Split one multi-line field across scenes and expose it as {{scene_dialogue}}. */
  scene_split: z
    .object({
      field: z.string(),
      per_scene: z.array(z.number().int().min(0)).optional(),
    })
    .optional(),
  /** Appended to every prompt of this channel (look, grading, audio rules). */
  style_suffix: z.string().max(10_000).optional(),
  /** Appended to every prompt as things to avoid. */
  avoid: z.string().max(10_000).optional(),
  /** Hard ceiling. Prepare is refused if Flow estimates more credits than this. */
  max_credits_per_job: z.number().int().min(0).optional(),
  notes: z.string().max(5_000).optional(),
});

export type Channel = z.infer<typeof channelSchema>;
export type ChannelInput = z.input<typeof channelSchema>;

function channelPath(id: string): string {
  if (!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(id)) throw new Error(`Invalid channel id: ${id}`);
  return path.join(config.channelsDir, `${id}.json`);
}

export async function listChannels(): Promise<Channel[]> {
  await fs.mkdir(config.channelsDir, { recursive: true });
  const files = (await fs.readdir(config.channelsDir)).filter(
    (name) => name.endsWith(".json") && !name.startsWith("_"),
  );
  const channels: Channel[] = [];
  for (const file of files) {
    try {
      channels.push(await loadChannel(path.basename(file, ".json")));
    } catch {
      // Skip invalid profiles; flow_channels get reports the detailed error.
    }
  }
  return channels.sort((a, b) => a.id.localeCompare(b.id));
}

export async function loadChannel(id: string): Promise<Channel> {
  let raw: string;
  try {
    raw = await fs.readFile(channelPath(id), "utf8");
  } catch {
    const known = (await fs.readdir(config.channelsDir).catch(() => []))
      .filter((name) => name.endsWith(".json") && !name.startsWith("_"))
      .map((name) => path.basename(name, ".json"));
    throw new Error(`Channel "${id}" not found. Known channels: ${known.join(", ") || "(none)"}`);
  }
  return channelSchema.parse(JSON.parse(raw));
}

export async function saveChannel(input: ChannelInput): Promise<Channel> {
  const channel = channelSchema.parse(input);
  validateTemplates(channel);
  await fs.mkdir(config.channelsDir, { recursive: true });
  await fs.writeFile(channelPath(channel.id), `${JSON.stringify(channel, null, 2)}\n`, "utf8");
  return channel;
}

export async function deleteChannel(id: string): Promise<void> {
  await fs.rm(channelPath(id));
}

export function summarizeChannel(channel: Channel, includeTemplates = false) {
  const templates = Object.fromEntries(
    Object.entries(channel.templates).map(([key, value]) => [
      key,
      Array.isArray(value) ? value.map((item) => `${item.length} chars`) : `${value?.length ?? 0} chars`,
    ]),
  );
  return {
    id: channel.id,
    name: channel.name,
    description: channel.description,
    aspect_ratio: channel.aspect_ratio,
    image: channel.image,
    video: channel.video,
    scene_count: channel.scene_count,
    continuity: channel.continuity,
    max_credits_per_job: channel.max_credits_per_job,
    fields: channel.fields,
    scene_split: channel.scene_split,
    notes: channel.notes,
    templates: includeTemplates ? channel.templates : templates,
    ...(includeTemplates ? { style_suffix: channel.style_suffix, avoid: channel.avoid } : {}),
  };
}

// ---------------------------------------------------------------- rendering

const BUILTINS = ["scene_number", "scene_count", "scene_dialogue", "scene_action", "channel_name"];
const PLACEHOLDER = /\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g;

function placeholders(template: string): string[] {
  return [...template.matchAll(PLACEHOLDER)].map((match) => match[1]);
}

function validateTemplates(channel: Channel): void {
  const known = new Set([...channel.fields.map((field) => field.key), ...BUILTINS]);
  const all = [
    channel.templates.image,
    channel.templates.video,
    channel.templates.scene,
    ...(channel.templates.scenes || []),
    channel.style_suffix,
    channel.avoid,
  ].filter((value): value is string => Boolean(value));
  const unknown = [...new Set(all.flatMap(placeholders))].filter((key) => !known.has(key));
  if (unknown.length) {
    throw new Error(
      `Templates use undefined placeholders: ${unknown.map((key) => `{{${key}}}`).join(", ")}. Add them to "fields" or remove them.`,
    );
  }
  if (channel.scene_split && !channel.fields.some((field) => field.key === channel.scene_split?.field)) {
    throw new Error(`scene_split.field "${channel.scene_split.field}" is not a declared field.`);
  }
  if (!all.length) throw new Error("A channel needs at least one template (image, video, scene or scenes).");
}

function lines(value: string): string[] {
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

export function resolveFields(
  channel: Channel,
  input: Record<string, string>,
): Record<string, string> {
  const errors: string[] = [];
  const declared = new Set(channel.fields.map((field) => field.key));
  const extra = Object.keys(input).filter((key) => !declared.has(key));
  if (extra.length) errors.push(`Unknown fields for ${channel.id}: ${extra.join(", ")}`);
  const resolved: Record<string, string> = {};
  for (const field of channel.fields) {
    const value = (input[field.key] ?? field.default ?? "").trim();
    const name = field.label ? `${field.key} (${field.label})` : field.key;
    if (!value) {
      if (field.required) errors.push(`Missing required field ${name}${field.hint ? ` — ${field.hint}` : ""}`);
      resolved[field.key] = "";
      continue;
    }
    if (field.max_length && value.length > field.max_length) {
      errors.push(`${name} is ${value.length} chars; max ${field.max_length}`);
    }
    const fieldLines = lines(value);
    if (field.exact_lines && fieldLines.length !== field.exact_lines) {
      errors.push(`${name} needs exactly ${field.exact_lines} lines (got ${fieldLines.length})`);
    }
    if (field.max_line_length) {
      fieldLines.forEach((line, index) => {
        if (line.length > field.max_line_length!) {
          errors.push(`${name} line ${index + 1} is ${line.length} chars; max ${field.max_line_length}`);
        }
      });
    }
    resolved[field.key] = value;
  }
  if (errors.length) throw new Error(errors.join("\n"));
  return resolved;
}

function fill(template: string, values: Record<string, string>): string {
  return template.replace(PLACEHOLDER, (_, key: string) => values[key] ?? "");
}

function splitForScene(channel: Channel, fields: Record<string, string>, scene: number, sceneCount: number): string {
  if (!channel.scene_split) return "";
  const all = lines(fields[channel.scene_split.field] || "");
  const plan = channel.scene_split.per_scene;
  let start: number;
  let size: number;
  if (plan?.length) {
    start = plan.slice(0, scene - 1).reduce((sum, value) => sum + value, 0);
    size = plan[scene - 1] ?? 0;
  } else {
    size = Math.ceil(all.length / sceneCount);
    start = (scene - 1) * size;
  }
  return all.slice(start, start + size).join("\n");
}

export interface RenderOptions {
  kind: MediaKind;
  scene?: number;
  sceneCount?: number;
  sceneAction?: string;
  sceneDialogue?: string;
  extra?: string;
}

export function renderPrompt(
  channel: Channel,
  fields: Record<string, string>,
  options: RenderOptions,
): string {
  const { kind } = options;
  let template: string | undefined;
  if (kind === "image") {
    template = channel.templates.image;
  } else if (options.scene) {
    template =
      channel.templates.scenes?.[options.scene - 1] ||
      channel.templates.scene ||
      channel.templates.video;
  } else {
    template = channel.templates.video || channel.templates.scene;
  }
  if (!template) {
    throw new Error(`Channel "${channel.id}" has no ${kind}${options.scene ? " scene" : ""} template.`);
  }
  const sceneCount = options.sceneCount || channel.scene_count;
  const scene = options.scene || 1;
  const sceneDialogue =
    options.sceneDialogue?.trim() ||
    (options.scene ? splitForScene(channel, fields, scene, sceneCount) : "") ||
    (channel.scene_split ? fields[channel.scene_split.field] || "" : "");
  const values: Record<string, string> = {
    ...fields,
    channel_name: channel.name,
    scene_number: String(scene),
    scene_count: String(sceneCount),
    scene_dialogue: sceneDialogue || "ไม่มีบทพูด ใช้สีหน้าและการกระทำเล่าเรื่อง",
    scene_action: options.sceneAction?.trim() || "",
  };
  const parts = [fill(template, values)];
  if (channel.style_suffix) parts.push(fill(channel.style_suffix, values));
  if (channel.avoid) parts.push(`Avoid: ${fill(channel.avoid, values)}`);
  if (options.sceneAction && !template.includes("scene_action")) parts.push(`Scene action: ${options.sceneAction.trim()}`);
  if (options.extra?.trim()) parts.push(options.extra.trim());
  return parts.join("\n\n").trim();
}

export interface SpecOverrides {
  aspect_ratio?: GenerationSpec["aspectRatio"];
  count?: GenerationSpec["count"];
  duration?: GenerationSpec["duration"];
  resolution?: GenerationSpec["resolution"];
  mode?: GenerationSpec["mode"];
  model?: string;
  reference_image_path?: string;
  project_url?: string;
}

export function buildSpec(
  channel: Channel,
  kind: MediaKind,
  prompt: string,
  overrides: SpecOverrides = {},
  label?: string,
): GenerationSpec {
  const base: GenerationSpec = {
    kind,
    prompt,
    channel: channel.id,
    label,
    projectUrl: overrides.project_url,
    aspectRatio: overrides.aspect_ratio || channel.aspect_ratio,
    count: overrides.count || (kind === "image" ? channel.image.count : channel.video.count),
    referenceImagePath: overrides.reference_image_path,
    maxCredits: channel.max_credits_per_job,
  };
  if (kind === "video") {
    base.duration = overrides.duration || channel.video.duration;
    base.resolution = overrides.resolution || channel.video.resolution;
    base.mode = overrides.mode || channel.video.mode;
    base.model = overrides.model || channel.video.model;
    if (base.referenceImagePath && base.mode !== "frames") base.mode = "frames";
  }
  return base;
}
