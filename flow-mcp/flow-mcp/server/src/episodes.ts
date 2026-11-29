import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { buildSpec, loadChannel, renderPrompt, resolveFields, type SpecOverrides } from "./channels.js";
import { config } from "./config.js";
import {
  extractLastFrame,
  prepareGeneration,
  stitchJobs,
  submitGeneration,
  waitForJobs,
  type DownloadScale,
} from "./flow.js";
import { loadJob } from "./jobs.js";

type StepState = "pending" | "submitted" | "complete" | "failed";

export interface EpisodeScene {
  index: number;
  action?: string;
  dialogue?: string;
  extra?: string;
  jobId?: string;
  state: StepState;
  attempts: number;
  referenceImagePath?: string;
  file?: string;
  lastFrame?: string;
  error?: string;
}

export interface Episode {
  id: string;
  channel: string;
  label: string;
  status: "running" | "complete" | "failed" | "cancelled" | "interrupted";
  step: string;
  createdAt: string;
  updatedAt: string;
  fields: Record<string, string>;
  overrides: SpecOverrides;
  continuity: "last_frame" | "same_anchor" | "none";
  maxCreditsPerJob: number;
  retries: number;
  generateAnchor: boolean;
  anchorPrompt?: string;
  anchorImagePath?: string;
  anchorReferencePath?: string;
  anchorJobId?: string;
  scenes: EpisodeScene[];
  stitch: boolean;
  downloadScale: DownloadScale;
  outputFile?: string;
  error?: string;
  log: string[];
}

const episodesDir = path.join(config.runtimeDir, "episodes");
const running = new Map<string, { cancel: boolean }>();

async function save(episode: Episode): Promise<void> {
  await fs.mkdir(episodesDir, { recursive: true });
  episode.updatedAt = new Date().toISOString();
  episode.log = episode.log.slice(-40);
  await fs.writeFile(path.join(episodesDir, `${episode.id}.json`), `${JSON.stringify(episode, null, 2)}\n`, "utf8");
}

async function load(id: string): Promise<Episode> {
  return JSON.parse(await fs.readFile(path.join(episodesDir, `${id}.json`), "utf8")) as Episode;
}

function note(episode: Episode, message: string): void {
  episode.step = message;
  episode.log.push(`${new Date().toISOString().slice(11, 19)} ${message}`);
}

export interface StartEpisodeInput {
  channel: string;
  label?: string;
  fields: Record<string, string>;
  scenes?: { action?: string; dialogue?: string; extra?: string }[];
  scene_count?: number;
  anchor_image_path?: string;
  generate_anchor?: boolean;
  anchor_prompt?: string;
  anchor_reference_path?: string;
  continuity?: "last_frame" | "same_anchor" | "none";
  max_credits_per_job?: number;
  retries?: number;
  stitch?: boolean;
  download_scale?: DownloadScale;
  overrides?: SpecOverrides;
}

export async function startEpisode(input: StartEpisodeInput): Promise<Record<string, unknown>> {
  const channel = await loadChannel(input.channel);
  // Validate fields + render every prompt up-front so mistakes fail fast,
  // before any credits or browser time are spent.
  const fields = resolveFields(channel, input.fields);
  const sceneCount = input.scenes?.length || input.scene_count || channel.scene_count;
  const scenes: EpisodeScene[] = Array.from({ length: sceneCount }, (_, index) => ({
    index: index + 1,
    action: input.scenes?.[index]?.action,
    dialogue: input.scenes?.[index]?.dialogue,
    extra: input.scenes?.[index]?.extra,
    state: "pending",
    attempts: 0,
  }));
  for (const scene of scenes) {
    renderPrompt(channel, fields, {
      kind: "video",
      scene: scene.index,
      sceneCount,
      sceneAction: scene.action,
      sceneDialogue: scene.dialogue,
      extra: scene.extra,
    });
  }
  const generateAnchor = Boolean(input.generate_anchor && !input.anchor_image_path);
  if (generateAnchor && !channel.templates.image && !input.anchor_prompt) {
    throw new Error(`Channel "${channel.id}" has no image template; pass anchor_prompt or anchor_image_path.`);
  }
  if (input.anchor_image_path) await fs.access(path.resolve(input.anchor_image_path));
  if (input.anchor_reference_path) await fs.access(path.resolve(input.anchor_reference_path));
  const maxCredits = input.max_credits_per_job ?? channel.max_credits_per_job ?? 0;

  const now = new Date().toISOString();
  const episode: Episode = {
    id: crypto.randomUUID(),
    channel: channel.id,
    label: input.label || `${channel.id}-${now.slice(0, 10)}`,
    status: "running",
    step: "queued",
    createdAt: now,
    updatedAt: now,
    fields,
    overrides: input.overrides || {},
    continuity: input.continuity || channel.continuity,
    maxCreditsPerJob: maxCredits,
    retries: input.retries ?? 1,
    generateAnchor,
    anchorPrompt: input.anchor_prompt,
    anchorReferencePath: input.anchor_reference_path ? path.resolve(input.anchor_reference_path) : undefined,
    anchorImagePath: input.anchor_image_path ? path.resolve(input.anchor_image_path) : undefined,
    scenes,
    stitch: input.stitch ?? sceneCount > 1,
    downloadScale: input.download_scale || "original-720p",
    log: [],
  };
  await save(episode);
  launch(episode.id);
  return {
    episode_id: episode.id,
    channel: channel.id,
    scene_count: sceneCount,
    max_credits_per_job: maxCredits,
    message:
      "Episode is running in the background. Check progress with flow_episode_status (no need to poll rapidly; each clip usually takes a few minutes).",
  };
}

function launch(id: string): void {
  if (running.has(id)) return;
  const control = { cancel: false };
  running.set(id, control);
  void runEpisode(id, control)
    .catch(async (error: unknown) => {
      const episode = await load(id).catch(() => undefined);
      if (!episode) return;
      episode.status = control.cancel ? "cancelled" : "failed";
      episode.error = error instanceof Error ? error.message : String(error);
      note(episode, `stopped: ${episode.error}`);
      await save(episode);
    })
    .finally(() => running.delete(id));
}

async function runJob(
  episode: Episode,
  control: { cancel: boolean },
  spec: Parameters<typeof prepareGeneration>[0],
  what: string,
): Promise<string> {
  note(episode, `${what}: preparing`);
  await save(episode);
  const prepared = await prepareGeneration(spec, true);
  const jobId = String(prepared.job_id);
  if (control.cancel) throw new Error("Cancelled by user.");
  note(episode, `${what}: submitting (${prepared.estimated_credits ?? "?"})`);
  await save(episode);
  await submitGeneration(jobId);
  return jobId;
}

async function waitJob(
  episode: Episode,
  control: { cancel: boolean },
  jobId: string,
  what: string,
): Promise<{ ok: boolean; file?: string; error?: string }> {
  note(episode, `${what}: generating (job ${jobId.slice(0, 8)})`);
  await save(episode);
  await waitForJobs([jobId], 45 * 60, true, 20, () => control.cancel);
  if (control.cancel) throw new Error("Cancelled by user.");
  const job = await loadJob(jobId);
  if (job.state === "complete" && job.downloadedFiles?.[0]) return { ok: true, file: job.downloadedFiles[0] };
  return { ok: false, error: job.error || `job ended in state ${job.state}` };
}

async function runEpisode(id: string, control: { cancel: boolean }): Promise<void> {
  const episode = await load(id);
  episode.status = "running";
  episode.error = undefined;
  const channel = await loadChannel(episode.channel);
  const base = { ...episode.overrides };

  // 1) Optional anchor image (character/location reference for scene 1).
  if (episode.generateAnchor && !episode.anchorImagePath) {
    const prompt = episode.anchorPrompt || renderPrompt(channel, episode.fields, { kind: "image" });
    let result: { ok: boolean; file?: string; error?: string } = { ok: false };
    for (let attempt = 0; attempt <= episode.retries && !result.ok; attempt += 1) {
      if (!episode.anchorJobId || attempt > 0) {
        const spec = buildSpec(channel, "image", prompt, { project_url: base.project_url, aspect_ratio: base.aspect_ratio, count: 1, reference_image_path: episode.anchorReferencePath }, `${episode.label} anchor`);
        spec.maxCredits = episode.maxCreditsPerJob;
        episode.anchorJobId = await runJob(episode, control, spec, "anchor image");
        await save(episode);
      }
      result = await waitJob(episode, control, episode.anchorJobId, "anchor image");
    }
    if (!result.ok) throw new Error(`Anchor image failed: ${result.error}`);
    episode.anchorImagePath = result.file;
    note(episode, "anchor image ready");
    await save(episode);
  }

  // 2) Scenes, one after another so each can start from the previous last frame.
  const sceneCount = episode.scenes.length;
  for (const scene of episode.scenes) {
    if (scene.state === "complete" && scene.file) continue;
    const previous = episode.scenes[scene.index - 2];
    scene.referenceImagePath =
      scene.index === 1 || episode.continuity === "same_anchor"
        ? episode.anchorImagePath
        : episode.continuity === "last_frame"
          ? previous?.lastFrame
          : undefined;
    const what = `scene ${scene.index}/${sceneCount}`;
    const prompt = renderPrompt(channel, episode.fields, {
      kind: "video",
      scene: scene.index,
      sceneCount,
      sceneAction: scene.action,
      sceneDialogue: scene.dialogue,
      extra: scene.extra,
    });

    let result: { ok: boolean; file?: string; error?: string } = { ok: false };
    while (!result.ok) {
      if (!scene.jobId || scene.state === "failed" || scene.state === "pending") {
        if (scene.attempts > episode.retries) break;
        scene.attempts += 1;
        const spec = buildSpec(
          channel,
          "video",
          prompt,
          { ...base, reference_image_path: scene.referenceImagePath },
          `${episode.label} s${scene.index}`,
        );
        spec.maxCredits = episode.maxCreditsPerJob;
        scene.jobId = await runJob(episode, control, spec, what);
        scene.state = "submitted";
        await save(episode);
      }
      result = await waitJob(episode, control, scene.jobId, what);
      if (!result.ok) {
        scene.state = "failed";
        scene.error = result.error;
        note(episode, `${what} failed: ${result.error}`);
        await save(episode);
      }
    }
    if (!result.ok) throw new Error(`${what} failed after ${scene.attempts} attempt(s): ${scene.error}`);
    scene.state = "complete";
    scene.file = result.file;
    scene.error = undefined;
    if (episode.continuity === "last_frame" && scene.index < sceneCount) {
      const frame = await extractLastFrame(scene.jobId!);
      scene.lastFrame = String(frame.frame_file);
    }
    note(episode, `${what} done`);
    await save(episode);
  }

  // 3) Stitch.
  if (episode.stitch && sceneCount > 1) {
    note(episode, "stitching");
    await save(episode);
    const stitched = await stitchJobs(
      episode.scenes.map((scene) => scene.jobId!),
      { scale: episode.downloadScale, outputName: episode.label, channel: episode.channel },
    );
    episode.outputFile = stitched.output_file as string | undefined;
  } else if (sceneCount === 1) {
    episode.outputFile = episode.scenes[0].file;
  }
  episode.status = "complete";
  note(episode, "complete");
  await save(episode);
}

function summary(episode: Episode) {
  const status =
    episode.status === "running" && !running.has(episode.id) ? "interrupted" : episode.status;
  return {
    episode_id: episode.id,
    channel: episode.channel,
    label: episode.label,
    status,
    step: episode.step,
    anchor_image: episode.anchorImagePath,
    scenes: episode.scenes.map((scene) => ({
      scene: scene.index,
      state: scene.state,
      job_id: scene.jobId,
      attempts: scene.attempts,
      file: scene.file,
      error: scene.error,
    })),
    output_file: episode.outputFile,
    error: episode.error,
    recent_log: episode.log.slice(-6),
    ...(status === "interrupted"
      ? { message: "The MCP server restarted while this episode was running. Use action=resume to continue where it stopped." }
      : {}),
  };
}

export async function episodeAction(
  action: "status" | "list" | "cancel" | "resume",
  id?: string,
): Promise<Record<string, unknown>> {
  if (action === "list") {
    await fs.mkdir(episodesDir, { recursive: true });
    const episodes: Episode[] = [];
    for (const file of (await fs.readdir(episodesDir)).filter((name) => name.endsWith(".json"))) {
      try {
        episodes.push(JSON.parse(await fs.readFile(path.join(episodesDir, file), "utf8")));
      } catch {
        // skip corrupt
      }
    }
    episodes.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return {
      episodes: episodes.slice(0, 15).map((episode) => {
        const full = summary(episode);
        return { episode_id: full.episode_id, channel: full.channel, label: full.label, status: full.status, step: full.step, output_file: full.output_file };
      }),
    };
  }
  if (!id) throw new Error("episode_id is required.");
  const episode = await load(id);
  if (action === "cancel") {
    const control = running.get(id);
    if (control) control.cancel = true;
    episode.status = "cancelled";
    note(episode, "cancel requested (a clip already submitted to Flow will still finish there)");
    await save(episode);
  }
  if (action === "resume") {
    if (running.has(id)) return { ...summary(episode), message: "Already running." };
    if (episode.status === "complete") return { ...summary(episode), message: "Already complete." };
    episode.status = "running";
    note(episode, "resuming");
    await save(episode);
    launch(id);
  }
  return summary(await load(id));
}
