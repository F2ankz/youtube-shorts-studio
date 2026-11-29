import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { sessionStatus, startSession, stopSession } from "./browser.js";
import {
  aspectRatioSchema,
  buildSpec,
  channelSchema,
  countSchema,
  deleteChannel,
  durationSchema,
  listChannels,
  loadChannel,
  modeSchema,
  renderPrompt,
  resolutionSchema,
  resolveFields,
  saveChannel,
  summarizeChannel,
} from "./channels.js";
import { episodeAction, startEpisode } from "./episodes.js";
import {
  downloadJobAtScale,
  extractLastFrame,
  inspectJob,
  prepareGeneration,
  stitchJobs,
  submitGeneration,
  waitForJobs,
} from "./flow.js";
import { listJobs } from "./jobs.js";

const server = new McpServer(
  { name: "flow-ultra-local", version: "0.2.0" },
  {
    instructions: [
      "Personal Google Flow Ultra controller that works for any channel.",
      "Each channel (YouTube/TikTok/FB page, series or style) is a saved profile: fields, prompt templates, aspect ratio, model, duration and a credit ceiling. Use flow_channels list first; create a new profile with flow_channels save when the user starts a new channel.",
      "Manual flow: flow_session start -> flow_channel_prepare (or flow_prepare for raw prompts) -> show estimated credits -> flow_submit ONLY after user approval -> flow_wait -> flow_stitch.",
      "Automatic flow: flow_episode_start runs anchor image + N scenes + stitch in the background. It auto-submits, so only start it after the user approved max_credits_per_job (0 = free models only). Check with flow_episode_status; do not poll more than once a minute.",
      "Never resubmit a non-prepared job. Return compact job IDs, states and final file paths; omit verbose browser output.",
    ].join("\n"),
  },
);

function textResult(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value) }] };
}

function safe<A>(handler: (args: A) => Promise<unknown>) {
  return async (args: A) => {
    try {
      return textResult(await handler(args));
    } catch (error) {
      return {
        isError: true,
        content: [{ type: "text" as const, text: error instanceof Error ? error.message : String(error) }],
      };
    }
  };
}

const scaleSchema = z.enum(["gif-270p", "original-720p", "upscaled-1080p", "upscaled-4k"]);
const writeHints = { readOnlyHint: false, destructiveHint: false, openWorldHint: true };

const overrideShape = {
  aspect_ratio: aspectRatioSchema.optional(),
  count: countSchema.optional(),
  duration: durationSchema.optional(),
  resolution: resolutionSchema.optional(),
  mode: modeSchema.optional(),
  model: z.string().min(1).max(200).optional().describe("Override the channel's Flow model name."),
  reference_image_path: z.string().min(1).max(2_000).optional().describe("Start frame (video) or ingredient (image)."),
  project_url: z.string().url().optional(),
};

// ------------------------------------------------------------------ session

server.registerTool(
  "flow_session",
  {
    title: "Flow session",
    description: "Start, inspect, or stop the dedicated local Chrome session for Google Flow.",
    inputSchema: { action: z.enum(["start", "status", "stop"]) },
    annotations: { ...writeHints, idempotentHint: true },
  },
  safe(async ({ action }) =>
    action === "start" ? startSession() : action === "stop" ? stopSession() : sessionStatus(),
  ),
);

// ----------------------------------------------------------------- channels

server.registerTool(
  "flow_channels",
  {
    title: "Manage channel profiles",
    description:
      "list / get / save / delete channel profiles. A profile stores the channel's fields, prompt templates ({{field}} placeholders; built-ins {{scene_number}} {{scene_count}} {{scene_dialogue}} {{scene_action}} {{channel_name}}), aspect ratio, video model/duration/resolution, scene count, continuity mode and max_credits_per_job. save overwrites the profile with the same id (get it with include_templates=true first when editing).",
    inputSchema: {
      action: z.enum(["list", "get", "save", "delete"]),
      id: z.string().optional().describe("Channel id for get/delete."),
      include_templates: z.boolean().default(false).describe("get: return full template text."),
      profile: channelSchema.optional().describe("save: the full channel profile."),
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
  },
  safe(async ({ action, id, include_templates, profile }) => {
    if (action === "list") {
      const channels = await listChannels();
      return {
        channels: channels.map((channel) => ({
          id: channel.id,
          name: channel.name,
          description: channel.description,
          aspect_ratio: channel.aspect_ratio,
          scene_count: channel.scene_count,
          fields: channel.fields.map((field) => field.key),
          templates: Object.keys(channel.templates),
        })),
      };
    }
    if (action === "save") {
      if (!profile) throw new Error("profile is required for save.");
      const saved = await saveChannel(profile);
      return { saved: true, channel: summarizeChannel(saved) };
    }
    if (!id) throw new Error("id is required.");
    if (action === "delete") {
      await deleteChannel(id);
      return { deleted: id };
    }
    return summarizeChannel(await loadChannel(id), include_templates);
  }),
);

server.registerTool(
  "flow_channel_prepare",
  {
    title: "Prepare a job from a channel profile",
    description:
      "Fill the channel's template with short fields and prepare one image or video job in Flow without spending credits. Use scene=N for multi-scene episodes (pass the previous scene's last frame as reference_image_path for continuity). preview_only=true returns the rendered prompt without touching the browser.",
    inputSchema: {
      channel: z.string(),
      kind: z.enum(["image", "video"]),
      fields: z.record(z.string()).default({}).describe("Values for the channel's declared fields."),
      scene: z.number().int().min(1).max(50).optional(),
      scene_count: z.number().int().min(1).max(50).optional(),
      scene_action: z.string().max(4_000).optional().describe("What happens in this scene."),
      scene_dialogue: z.string().max(4_000).optional().describe("Dialogue for this scene only (overrides scene_split)."),
      extra: z.string().max(4_000).optional().describe("Extra instruction appended to the prompt."),
      label: z.string().max(120).optional().describe("Short name used for job listing and file names."),
      preview_only: z.boolean().default(false),
      allow_duplicate: z.boolean().default(false),
      ...overrideShape,
    },
    annotations: { ...writeHints, idempotentHint: true },
  },
  safe(async (input) => {
    const channel = await loadChannel(input.channel);
    const fields = resolveFields(channel, input.fields);
    const prompt = renderPrompt(channel, fields, {
      kind: input.kind,
      scene: input.scene,
      sceneCount: input.scene_count,
      sceneAction: input.scene_action,
      sceneDialogue: input.scene_dialogue,
      extra: input.extra,
    });
    const label =
      input.label || `${channel.id}${input.scene ? ` s${input.scene}` : ""} ${input.kind}`;
    const spec = buildSpec(channel, input.kind, prompt, input, label);
    if (input.preview_only) {
      const { prompt: _omit, ...settings } = spec;
      return { preview: true, prompt_chars: prompt.length, settings, prompt };
    }
    return prepareGeneration(spec, input.allow_duplicate);
  }),
);

// ---------------------------------------------------------------- raw jobs

server.registerTool(
  "flow_prepare",
  {
    title: "Prepare Flow generation (raw prompt)",
    description:
      "Fill a Google Flow image or video job from a raw prompt and report estimated credits without submitting it.",
    inputSchema: {
      kind: z.enum(["image", "video"]),
      prompt: z.string().min(1).max(30_000),
      aspect_ratio: aspectRatioSchema,
      count: countSchema.default(1),
      duration: durationSchema.optional(),
      resolution: resolutionSchema.optional(),
      mode: modeSchema.optional(),
      model: z.string().min(1).max(200).optional(),
      reference_image_path: z.string().min(1).max(2_000).optional(),
      project_url: z.string().url().optional(),
      channel: z.string().optional().describe("Only used for output folder and job listing."),
      label: z.string().max(120).optional(),
      max_credits: z.number().int().min(0).optional().describe("Refuse to prepare above this estimate."),
      allow_duplicate: z.boolean().default(false),
    },
    annotations: { ...writeHints, idempotentHint: true },
  },
  safe(async (input) =>
    prepareGeneration(
      {
        kind: input.kind,
        prompt: input.prompt,
        projectUrl: input.project_url,
        aspectRatio: input.aspect_ratio,
        count: input.count,
        duration: input.duration,
        resolution: input.resolution,
        mode: input.reference_image_path && input.kind === "video" ? "frames" : input.mode,
        model: input.model,
        referenceImagePath: input.reference_image_path,
        channel: input.channel,
        label: input.label,
        maxCredits: input.max_credits,
      },
      input.allow_duplicate,
    ),
  ),
);

server.registerTool(
  "flow_submit",
  {
    title: "Submit Flow generation",
    description:
      "Submit one prepared Flow job. This can consume Google Flow credits and must be approved by the user.",
    inputSchema: { job_id: z.string().uuid() },
    annotations: { ...writeHints, idempotentHint: false },
  },
  safe(async ({ job_id }) => submitGeneration(job_id)),
);

server.registerTool(
  "flow_wait",
  {
    title: "Wait for Flow jobs",
    description:
      "Wait until the given submitted jobs finish (or timeout) and download results. Saves repeated flow_job polling.",
    inputSchema: {
      job_ids: z.array(z.string().uuid()).min(1).max(20),
      timeout_seconds: z.number().int().min(10).max(900).default(240),
      download: z.boolean().default(true),
    },
    annotations: { ...writeHints, idempotentHint: true },
  },
  safe(async ({ job_ids, timeout_seconds, download }) => waitForJobs(job_ids, timeout_seconds, download)),
);

server.registerTool(
  "flow_job",
  {
    title: "Check or download Flow job",
    description: "Check a Flow job once and optionally download completed media.",
    inputSchema: { job_id: z.string().uuid(), download: z.boolean().default(false) },
    annotations: { ...writeHints, idempotentHint: true },
  },
  safe(async ({ job_id, download }) => inspectJob(job_id, download)),
);

server.registerTool(
  "flow_jobs",
  {
    title: "List recent Flow jobs",
    description: "List recent jobs (newest first), optionally filtered by channel or state.",
    inputSchema: {
      channel: z.string().optional(),
      state: z.enum(["prepared", "submitted", "complete", "failed"]).optional(),
      limit: z.number().int().min(1).max(100).default(20),
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  safe(async (filter) => ({
    jobs: (await listJobs(filter)).map((job) => ({
      job_id: job.id,
      channel: job.spec.channel,
      label: job.spec.label,
      kind: job.spec.kind,
      state: job.state,
      created: job.createdAt,
      credits: job.estimatedCredits,
      files: job.downloadedFiles,
      error: job.error,
    })),
  })),
);

server.registerTool(
  "flow_download",
  {
    title: "Download Flow media at a selected scale",
    description:
      "Download a completed Flow job as 270p GIF, original 720p, upscaled 1080p, or upscaled 4K. Refuses any option above max_credits.",
    inputSchema: {
      job_id: z.string().uuid(),
      scale: scaleSchema,
      max_credits: z.number().int().min(0).default(0),
    },
    annotations: { ...writeHints, idempotentHint: true },
  },
  safe(async ({ job_id, scale, max_credits }) => downloadJobAtScale(job_id, scale, max_credits)),
);

server.registerTool(
  "flow_last_frame",
  {
    title: "Extract the final video frame",
    description:
      "Download a completed Flow video job and extract its final frame (PNG) for continuity into the next scene.",
    inputSchema: { job_id: z.string().uuid() },
    annotations: { ...writeHints, idempotentHint: true, openWorldHint: false },
  },
  safe(async ({ job_id }) => extractLastFrame(job_id)),
);

server.registerTool(
  "flow_stitch",
  {
    title: "Stitch Flow scenes",
    description:
      "Download and join 2–50 completed Flow video jobs in the given order with straight cuts. Falls back to re-encoding automatically if the clips cannot be stream-copied.",
    inputSchema: {
      job_ids: z.array(z.string().uuid()).min(2).max(50),
      download_scale: scaleSchema.default("original-720p"),
      output_name: z.string().max(80).optional(),
      reencode: z.boolean().default(false),
    },
    annotations: { ...writeHints, idempotentHint: false, openWorldHint: false },
  },
  safe(async ({ job_ids, download_scale, output_name, reencode }) =>
    stitchJobs(job_ids, { scale: download_scale, outputName: output_name, reencode }),
  ),
);

// ----------------------------------------------------------------- episodes

server.registerTool(
  "flow_episode_start",
  {
    title: "Run a full multi-scene episode automatically",
    description:
      "Background pipeline for any channel: (optional) anchor image -> scene 1..N (each starting from the previous scene's last frame) -> stitched MP4. AUTO-SUBMITS jobs, so only call after the user approved max_credits_per_job (defaults to the channel's ceiling, else 0 = free models only). Returns an episode_id immediately.",
    inputSchema: {
      channel: z.string(),
      label: z.string().max(80).optional().describe("Episode name, used in file names."),
      fields: z.record(z.string()).default({}),
      scenes: z
        .array(
          z.object({
            action: z.string().max(4_000).optional(),
            dialogue: z.string().max(4_000).optional(),
            extra: z.string().max(4_000).optional(),
          }),
        )
        .max(50)
        .optional()
        .describe("Per-scene direction. Length sets the scene count."),
      scene_count: z.number().int().min(1).max(50).optional(),
      anchor_image_path: z.string().max(2_000).optional().describe("Existing start frame for scene 1."),
      generate_anchor: z.boolean().default(false).describe("Generate the scene-1 start frame from the channel image template first."),
      anchor_prompt: z.string().max(30_000).optional(),
      anchor_reference_path: z.string().max(2_000).optional().describe("Character/product photo attached as an ingredient when generating the anchor image."),
      continuity: z.enum(["last_frame", "same_anchor", "none"]).optional(),
      max_credits_per_job: z.number().int().min(0).optional(),
      retries: z.number().int().min(0).max(3).default(1),
      stitch: z.boolean().optional(),
      download_scale: scaleSchema.default("original-720p"),
      ...overrideShape,
    },
    annotations: { ...writeHints, idempotentHint: false },
  },
  safe(async (input) => {
    const { aspect_ratio, count, duration, resolution, mode, model, project_url } = input;
    return startEpisode({
      ...input,
      overrides: { aspect_ratio, count, duration, resolution, mode, model, project_url },
    });
  }),
);

server.registerTool(
  "flow_episode_status",
  {
    title: "Episode status / list / cancel / resume",
    description: "Check progress of a background episode, list recent episodes, cancel one, or resume one interrupted by a restart.",
    inputSchema: {
      action: z.enum(["status", "list", "cancel", "resume"]).default("status"),
      episode_id: z.string().uuid().optional(),
    },
    annotations: { ...writeHints, idempotentHint: true, openWorldHint: false },
  },
  safe(async ({ action, episode_id }) => episodeAction(action, episode_id)),
);

const transport = new StdioServerTransport();
await server.connect(transport);
