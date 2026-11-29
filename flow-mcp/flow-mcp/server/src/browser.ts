import fs from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import { chromium, type Browser, type Page } from "playwright-core";
import { config, projectUrlPattern } from "./config.js";

interface RuntimeState {
  pid?: number;
  lastProjectUrl?: string;
}

const statePath = path.join(config.runtimeDir, "runtime.json");
let browser: Browser | undefined;

async function ensureRuntime(): Promise<void> {
  await fs.mkdir(config.runtimeDir, { recursive: true });
  await fs.mkdir(path.join(config.runtimeDir, "chrome-profile"), {
    recursive: true,
  });
  await fs.mkdir(config.outputDir, { recursive: true });
}

async function readState(): Promise<RuntimeState> {
  try {
    return JSON.parse(await fs.readFile(statePath, "utf8")) as RuntimeState;
  } catch {
    return {};
  }
}

async function writeState(update: Partial<RuntimeState>): Promise<void> {
  await ensureRuntime();
  const current = await readState();
  await fs.writeFile(
    statePath,
    `${JSON.stringify({ ...current, ...update }, null, 2)}\n`,
    "utf8",
  );
}

async function canConnect(): Promise<boolean> {
  try {
    const response = await fetch(
      `http://127.0.0.1:${config.cdpPort}/json/version`,
      { signal: AbortSignal.timeout(800) },
    );
    return response.ok;
  } catch {
    return false;
  }
}

async function waitForCdp(timeoutMs = 15_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await canConnect()) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(
    `Chrome did not expose its local automation port ${config.cdpPort}.`,
  );
}

export async function startSession(): Promise<{
  status: "ready" | "sign_in_required";
  url: string;
  message: string;
}> {
  await ensureRuntime();
  if (!(await canConnect())) {
    await fs.access(config.chromePath);
    const child = spawn(
      config.chromePath,
      [
        `--remote-debugging-port=${config.cdpPort}`,
        `--user-data-dir=${path.join(config.runtimeDir, "chrome-profile")}`,
        "--no-first-run",
        "--no-default-browser-check",
        "--new-window",
        config.flowHomeUrl,
      ],
      { detached: true, stdio: "ignore", windowsHide: false },
    );
    child.unref();
    await writeState({ pid: child.pid });
    await waitForCdp();
  }

  browser = await chromium.connectOverCDP(
    `http://127.0.0.1:${config.cdpPort}`,
  );
  const page = await getFlowPage(true);
  await page.waitForLoadState("domcontentloaded", { timeout: 20_000 }).catch(() => {});
  await page.waitForTimeout(1_500);
  const signedIn = await page
    .getByRole("button", { name: /User profile image|Google Account/i })
    .count();
  return {
    status: signedIn ? "ready" : "sign_in_required",
    url: page.url(),
    message: signedIn
      ? "Flow session is ready."
      : "Sign in to Google Flow in the opened Chrome window, then call flow_session status.",
  };
}

export async function sessionStatus(): Promise<Record<string, unknown>> {
  if (!(await canConnect())) {
    return { running: false, status: "stopped" };
  }
  browser ||= await chromium.connectOverCDP(
    `http://127.0.0.1:${config.cdpPort}`,
  );
  const page = await getFlowPage(false);
  const signedIn = page
    ? Boolean(
        await page
          .getByRole("button", { name: /User profile image|Google Account/i })
          .count(),
      )
    : false;
  return {
    running: true,
    status: signedIn ? "ready" : "sign_in_required",
    url: page?.url(),
  };
}

export async function stopSession(): Promise<Record<string, unknown>> {
  if (!(await canConnect())) {
    browser = undefined;
    return { running: false, status: "already_stopped" };
  }
  try {
    browser ||= await chromium.connectOverCDP(
      `http://127.0.0.1:${config.cdpPort}`,
    );
    const cdp = await browser.newBrowserCDPSession();
    await cdp.send("Browser.close");
  } finally {
    browser = undefined;
  }
  const deadline = Date.now() + 5_000;
  while (Date.now() < deadline) {
    if (!(await canConnect())) {
      return { running: false, status: "stopped" };
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return { running: true, status: "stop_failed" };
}

export async function getFlowPage(create = true): Promise<Page> {
  if (!browser || !browser.isConnected()) {
    if (await canConnect()) {
      try {
        const listRes = await fetch(`http://127.0.0.1:${config.cdpPort}/json/list`, { signal: AbortSignal.timeout(1500) });
        const targets = (await listRes.json()) as Array<{ type?: string }>;
        if (!targets.some((t) => t.type === "page")) {
          await stopSession().catch(() => {});
        }
      } catch {}
    }
    if (!(await canConnect())) await startSession();
    browser ||= await chromium.connectOverCDP(
      `http://127.0.0.1:${config.cdpPort}`,
    );
  }
  const context = browser.contexts()[0];
  let page = context
    .pages()
    .find((candidate) => /flow\.google\.com|labs\.google\/fx\/tools\/flow/.test(candidate.url()));
  if (!page && create) {
    page = await context.newPage();
    await page.goto(config.flowHomeUrl, { waitUntil: "domcontentloaded" });
  }
  if (!page) throw new Error("No Google Flow tab is open.");
  return page;
}

export async function resolveProjectPage(
  requestedUrl?: string,
): Promise<Page> {
  const page = await getFlowPage(true);
  const state = await readState();
  let projectUrl = requestedUrl || state.lastProjectUrl;

  if (!projectUrl && projectUrlPattern().test(page.url())) {
    projectUrl = page.url().match(projectUrlPattern())?.[0];
  }

  if (!projectUrl) {
    if (!page.url().replace(/\/$/, "").endsWith("flow.google.com")) {
      await page.goto(config.flowHomeUrl, { waitUntil: "domcontentloaded" });
    }
    await page.waitForTimeout(2_000);
    const firstProject = page.locator('a[href^="/project/"], a[href^="/fx/tools/flow/project/"]').first();
    const href = await firstProject.getAttribute("href");
    if (!href) {
      throw new Error(
        "No Flow project exists. Create one manually in the opened Flow window first.",
      );
    }
    projectUrl = new URL(href, config.flowHomeUrl).toString();
  }

  if (!projectUrlPattern().test(projectUrl)) {
    throw new Error("project_url must be a Google Flow project URL.");
  }
  if (!page.url().startsWith(projectUrl)) {
    await page.goto(projectUrl, { waitUntil: "domcontentloaded" });
  }
  await page.waitForTimeout(2_000);
  await writeState({ lastProjectUrl: projectUrl });
  return page;
}

export async function listAssetUrls(page: Page, limit = 15): Promise<string[]> {
  await page
    .locator("flow-video-tile, flow-image-tile")
    .first()
    .waitFor({ state: "attached", timeout: 10_000 })
    .catch(() => {});
  await page.mouse.move(10, 10).catch(() => {});
  await page.evaluate(() => {
    const scrollers = Array.from(document.querySelectorAll("*")).filter(
      (el) => el.scrollHeight > el.clientHeight + 50 && !el.closest("flow-add-menu-popover-content")
    );
    for (const s of scrollers) s.scrollTop = 0;
    window.scrollTo(0, 0);
  }).catch(() => {});
  await page.waitForTimeout(1_200);

  // Only inspect the top N newest AI-generated gallery tiles (skipping user-uploaded tiles which lack 'redo' in textContent)
  const srcs = await page
    .locator("flow-video-tile, flow-image-tile")
    .evaluateAll((els, maxCount) =>
      els
        .filter((tile) => (tile.textContent || "").includes("redo"))
        .slice(0, maxCount)
        .map((tile) => {
          try {
            const img = tile.querySelector("img") as HTMLImageElement | null;
            const raw = img?.src || "";
            if (!raw || !raw.includes("/asb/") || raw.endsWith("=s512-rw")) return null;
            const url = new URL(raw);
            return url.origin + url.pathname;
          } catch {
            return null;
          }
        })
        .filter(Boolean),
      limit,
    );
  return [...new Set(srcs as string[])];
}
