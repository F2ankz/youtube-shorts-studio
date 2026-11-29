import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { config } from "./config.js";
const jobsDir = path.join(config.runtimeDir, "jobs");
async function ensureJobsDir() {
    await fs.mkdir(jobsDir, { recursive: true });
}
export function dedupeKey(spec) {
    const stable = JSON.stringify({
        ...spec,
        prompt: spec.prompt.trim().replace(/\s+/g, " "),
    });
    return crypto.createHash("sha256").update(stable).digest("hex");
}
export async function createJob(spec, projectUrl, estimatedCredits, assetsBefore) {
    await ensureJobsDir();
    const now = new Date().toISOString();
    const job = {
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
export async function saveJob(job) {
    await ensureJobsDir();
    job.updatedAt = new Date().toISOString();
    const target = path.join(jobsDir, `${job.id}.json`);
    await fs.writeFile(target, `${JSON.stringify(job, null, 2)}\n`, "utf8");
}
export async function loadJob(id) {
    const raw = await fs.readFile(path.join(jobsDir, `${id}.json`), "utf8");
    return JSON.parse(raw);
}
export async function listJobs(filter) {
    await ensureJobsDir();
    const jobs = [];
    for (const file of (await fs.readdir(jobsDir)).filter((name) => name.endsWith(".json"))) {
        try {
            const job = JSON.parse(await fs.readFile(path.join(jobsDir, file), "utf8"));
            if (filter.channel && job.spec.channel !== filter.channel)
                continue;
            if (filter.state && job.state !== filter.state)
                continue;
            jobs.push(job);
        }
        catch {
            // Ignore corrupt records.
        }
    }
    jobs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return jobs.slice(0, filter.limit ?? 20);
}
export async function findRecentDuplicate(spec, hours = 24) {
    await ensureJobsDir();
    const wanted = dedupeKey(spec);
    const cutoff = Date.now() - hours * 60 * 60 * 1000;
    const files = await fs.readdir(jobsDir);
    for (const file of files.filter((name) => name.endsWith(".json"))) {
        try {
            const job = JSON.parse(await fs.readFile(path.join(jobsDir, file), "utf8"));
            if (job.dedupeKey === wanted &&
                Date.parse(job.createdAt) >= cutoff &&
                job.state !== "failed") {
                return job;
            }
        }
        catch {
            // Ignore corrupt historical records; a new job can still be prepared.
        }
    }
    return undefined;
}
