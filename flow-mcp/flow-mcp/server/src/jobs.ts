import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { config } from "./config.js";

export type MediaKind = "image" | "video";
export type JobState = "prepared" | "submitted" | "complete" | "failed";

export interface GenerationSpec {
  kind: MediaKind;
  prompt: string;
  projectUrl?: string;
  aspectRatio: "16:9" | "4:3" | "1:1" | "3:4" | "9:16";
  count: 1 | 2 | 3 | 4;
  duration?: 4 | 6 | 8 | 10;
  resolution?: "360p" | "720p";
  mode?: "ingredients" | "frames";
  model?: string;
  referenceImagePath?: string;
  endReferenceImagePath?: string;
  /** Channel profile id; also decides the output sub-folder. */
  channel?: string;
  /** Short human label, e.g. "ep12 scene 2". */
  label?: string;
  /** Refuse to prepare if Flow estimates more credits than this. */
  maxCredits?: number;
}

export interface FlowJob {
  id: string;
  dedupeKey: string;
  state: JobState;
  createdAt: string;
  updatedAt: string;
  spec: GenerationSpec;
  projectUrl: string;
  estimatedCredits?: string;
  assetsBefore: string[];
  resultUrls?: string[];
  downloadedFiles?: string[];
  scaledDownloads?: Partial<Record<"gif-270p" | "original-720p" | "upscaled-1080p" | "upscaled-4k", string[]>>;
  error?: string;
  submittedAt?: string;
  /** Policy-error message counts on the page at submit time. */
  errorBaseline?: Record<string, number>;
  /** Cache of asset URL -> detected media kind. */
  probedKinds?: Record<string, string>;
}

const jobsDir = path.join(config.runtimeDir, "jobs");

async function ensureJobsDir(): Promise<void> {
  await fs.mkdir(jobsDir, { recursive: true });
}

export function dedupeKey(spec: GenerationSpec): string {
  const stable = JSON.stringify({
    ...spec,
    prompt: spec.prompt.trim().replace(/\s+/g, " "),
  });
  return crypto.createHash("sha256").update(stable).digest("hex");
}

export async function createJob(
  spec: GenerationSpec,
  projectUrl: string,
  estimatedCredits: string | undefined,
  assetsBefore: string[],
): Promise<FlowJob> {
  await ensureJobsDir();
  const now = new Date().toISOString();
  const job: FlowJob = {
    id: crypto.randomUUID(),
    dedupeKey: dedupeKey(spec),
    state: "prepared",
    createdAt: now,
    updatedAt: now,
    spec,
    projectUrl,
    estimatedCredits,
    assetsBefore,
  };
  await saveJob(job);
  return job;
}

export async function saveJob(job: FlowJob): Promise<void> {
  await ensureJobsDir();
  job.updatedAt = new Date().toISOString();
  const target = path.join(jobsDir, `${job.id}.json`);
  await fs.writeFile(target, `${JSON.stringify(job, null, 2)}\n`, "utf8");
}

export async function loadJob(id: string): Promise<FlowJob> {
  const raw = await fs.readFile(path.join(jobsDir, `${id}.json`), "utf8");
  return JSON.parse(raw) as FlowJob;
}

export async function listJobs(filter: {
  channel?: string;
  state?: JobState;
  limit?: number;
}): Promise<FlowJob[]> {
  await ensureJobsDir();
  const jobs: FlowJob[] = [];
  for (const file of (await fs.readdir(jobsDir)).filter((name) => name.endsWith(".json"))) {
    try {
      const job = JSON.parse(await fs.readFile(path.join(jobsDir, file), "utf8")) as FlowJob;
      if (filter.channel && job.spec.channel !== filter.channel) continue;
      if (filter.state && job.state !== filter.state) continue;
      jobs.push(job);
    } catch {
      // Ignore corrupt records.
    }
  }
  jobs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return jobs.slice(0, filter.limit ?? 20);
}

export async function findRecentDuplicate(
  spec: GenerationSpec,
  hours = 24,
): Promise<FlowJob | undefined> {
  await ensureJobsDir();
  const wanted = dedupeKey(spec);
  const cutoff = Date.now() - hours * 60 * 60 * 1000;
  const files = await fs.readdir(jobsDir);
  for (const file of files.filter((name) => name.endsWith(".json"))) {
    try {
      const job = JSON.parse(
        await fs.readFile(path.join(jobsDir, file), "utf8"),
      ) as FlowJob;
      if (
        job.dedupeKey === wanted &&
        Date.parse(job.createdAt) >= cutoff &&
        job.state !== "failed"
      ) {
        return job;
      }
    } catch {
      // Ignore corrupt historical records; a new job can still be prepared.
    }
  }
  return undefined;
}
