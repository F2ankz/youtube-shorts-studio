import path from "node:path";
import fs from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { channelOutputDir, config, timestamp } from "./config.js";
import { sleep, withFlowLock } from "./lock.js";
import { listAssetUrls, resolveProjectPage, } from "./browser.js";
import { createJob, findRecentDuplicate, loadJob, saveJob, } from "./jobs.js";
const execFileAsync = promisify(execFile);
/** "0 credits" -> 0, "20 credits" -> 20, unknown -> undefined */
export function parseCredits(text) {
    if (!text)
        return undefined;
    const match = text.replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*credits?/i);
    return match ? Number(match[1]) : undefined;
}
const downloadScaleLabels = {
    "gif-270p": /270p\s*Animated GIF/i,
    "original-720p": /720p\s*Original Size/i,
    "upscaled-1080p": /1080p\s*Upscaled/i,
    "upscaled-4k": /4K\s*Upscaled/i,
};
async function dismissOverlay(page) {
    const closeBtn = page.locator(".cdk-overlay-container button").filter({ hasText: /^close$/i }).first();
    if (await closeBtn.isVisible().catch(() => false)) {
        await closeBtn.click({ force: true }).catch(() => { });
        await page.waitForTimeout(300);
    }
    const backdrop = page.locator(".cdk-overlay-backdrop-showing").first();
    if (await backdrop.isVisible().catch(() => false)) {
        await backdrop.click({ force: true }).catch(() => { });
        await page.waitForTimeout(300);
    }
    const addPopover = page.locator("flow-add-menu-popover-content").first();
    if (await addPopover.isVisible().catch(() => false)) {
        await page.keyboard.press("Escape").catch(() => { });
        await page.waitForTimeout(200);
        if (await addPopover.isVisible().catch(() => false)) {
            const addTrigger = page.locator('button[aria-label="Add ingredients to the prompt box"], button.add-menu-trigger').first();
            if (await addTrigger.count()) {
                await addTrigger.evaluate((el) => el.click()).catch(() => { });
                await page.waitForTimeout(300);
            }
        }
        if (await addPopover.isVisible().catch(() => false)) {
            await page.mouse.click(10, 10).catch(() => { });
            await page.waitForTimeout(250);
        }
    }
    const settingsPanel = page.locator("flow-prompt-box-settings").first();
    if (await settingsPanel.isVisible().catch(() => false)) {
        await page.keyboard.press("Escape").catch(() => { });
        await page.waitForTimeout(300);
        if (await page.locator("flow-prompt-box-settings").first().isVisible().catch(() => false)) {
            const trig = page.locator('button[aria-label="Settings trigger"]:not([hidden]), button.settings-trigger-button:not([hidden])').last();
            if (await trig.count()) {
                await trig.evaluate((el) => el.click()).catch(() => { });
                await page.waitForTimeout(300);
            }
        }
    }
}
async function chooseTab(page, name) {
    await openGenerationMenu(page);
    const settingsBtn = page
        .locator("flow-prompt-box-settings button")
        .filter({ hasText: new RegExp(`${escapeRegex(name)}(?:\\s*info)?\\s*$`, "i") })
        .first();
    if (await settingsBtn.count()) {
        await settingsBtn.click({ force: true });
        await page.waitForTimeout(350);
    }
}
async function openGenerationMenu(page) {
    const firstInnerBtn = page.locator("flow-prompt-box-settings button").first();
    if (await firstInnerBtn.isVisible().catch(() => false))
        return;
    await dismissOverlay(page);
    const button = page
        .locator('button[aria-label="Settings trigger"]:not([hidden]), button.settings-trigger-button:not([hidden])')
        .last();
    await button.waitFor({ state: "visible", timeout: 20_000 }).catch(() => { });
    if (!(await button.count())) {
        throw new Error("Flow generation settings button was not found.");
    }
    for (let attempt = 0; attempt < 3; attempt++) {
        await button.click({ force: true }).catch(async () => {
            await button.evaluate((el) => el.click()).catch(() => { });
        });
        await firstInnerBtn.waitFor({ state: "visible", timeout: 3_000 }).catch(() => { });
        if (await firstInnerBtn.isVisible().catch(() => false))
            break;
    }
    await page.waitForTimeout(250);
}
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
async function chooseModel(page, model) {
    await openGenerationMenu(page);
    const dropdown = page
        .locator("flow-prompt-box-settings button")
        .filter({ hasText: /arrow_drop_down/i })
        .last();
    if (!(await dropdown.count())) {
        return;
    }
    const currentText = await dropdown.innerText().catch(() => "");
    if (currentText.toLowerCase().includes(model.toLowerCase())) {
        return;
    }
    if ((await dropdown.getAttribute("aria-expanded")) !== "true") {
        await dropdown.click({ force: true });
        await page.waitForTimeout(400);
    }
    const option = page.locator('.cdk-overlay-container [role="menuitem"], .cdk-overlay-container button').filter({ hasText: model }).last();
    if (await option.count()) {
        await option.click({ force: true });
        await page.waitForTimeout(400);
    }
}
async function selectOrUploadInPopover(page, referenceSpec) {
    const isFlowRef = referenceSpec.startsWith("flow:");
    const rawQuery = isFlowRef ? referenceSpec.slice(5).trim() : path.basename(referenceSpec);
    const queries = rawQuery.split("|").map((q) => q.trim().toLowerCase()).filter(Boolean);
    const popover = page.locator("flow-add-menu-popover-content, .cdk-overlay-container");
    const popContent = page.locator("flow-add-menu-popover-content");
    let clickedInPopover = false;
    // 1. Try fast search input inside popover / Add-assets dialog first
    const searchInput = popover.locator('input[placeholder*="Search" i], input[aria-label*="Search" i]').first();
    if (await searchInput.count()) {
        for (const q of queries) {
            await searchInput.fill("");
            await page.waitForTimeout(150);
            await searchInput.fill(q);
            await page.waitForTimeout(650);
            const matchBtn = popover
                .locator('button[role="option"], button.asset-item, button')
                .filter({ hasText: q })
                .filter({ hasNotText: /Uploading|Upload media|^upload$|Add to prompt/i })
                .first();
            if (await matchBtn.count()) {
                await matchBtn.click({ force: true });
                await page.waitForTimeout(450);
                clickedInPopover = true;
                break;
            }
        }
        if (!clickedInPopover) {
            await searchInput.fill("");
            await page.waitForTimeout(300);
        }
    }
    // 2. Fallback scroll search if search input wasn't present or didn't match
    if (!clickedInPopover) {
        await page.evaluate(() => {
            const pop = document.querySelector("flow-add-menu-popover-content") ||
                document.querySelector('.cdk-overlay-container [role="dialog"]') ||
                document.querySelector(".cdk-overlay-container");
            if (!pop)
                return;
            const scrollers = Array.from(pop.querySelectorAll("*")).filter((el) => el.scrollHeight > el.clientHeight + 10);
            for (const s of scrollers)
                s.scrollTop = 0;
        });
        await page.waitForTimeout(250);
        const maxScrollSteps = isFlowRef ? 45 : 15;
        for (let scrollStep = 0; scrollStep < maxScrollSteps && !clickedInPopover; scrollStep++) {
            clickedInPopover = await page.evaluate((qs) => {
                const pop = document.querySelector("flow-add-menu-popover-content") ||
                    document.querySelector('.cdk-overlay-container [role="dialog"]') ||
                    document.querySelector(".cdk-overlay-container");
                if (!pop)
                    return false;
                const btns = Array.from(pop.querySelectorAll('button[role="option"], button.asset-item, button'));
                for (const b of btns) {
                    const text = (b.innerText || "").replace(/\s+/g, " ").trim().toLowerCase();
                    if (/uploading|upload media|^upload$|add to prompt/i.test(text))
                        continue;
                    const img = b.querySelector("img");
                    const src = (img?.getAttribute("src") || "").toLowerCase();
                    if (qs.some((q) => text.includes(q) || src.includes(q))) {
                        b.click();
                        return true;
                    }
                }
                const scrollers = Array.from(pop.querySelectorAll("*")).filter((el) => el.scrollHeight > el.clientHeight + 10);
                for (const s of scrollers)
                    s.scrollTop += 400;
                return false;
            }, queries);
            if (!clickedInPopover) {
                await page.waitForTimeout(250);
            }
        }
    }
    if (clickedInPopover) {
        await page.waitForTimeout(500);
    }
    else if (!isFlowRef) {
        const resolved = path.resolve(referenceSpec);
        const readyItem = popover
            .locator('button[role="option"], button.asset-item, button')
            .filter({ hasText: rawQuery })
            .filter({ hasNotText: /Uploading|Upload media|^upload$|Add to prompt/i })
            .first();
        const ariaUploadBtn = popover.locator('button[aria-label*="Upload media" i], button[aria-label*="Upload" i]').first();
        const textUploadBtn = popover.locator("button").filter({ hasText: /Upload media|^upload$/i }).first();
        const uploadBtn = (await ariaUploadBtn.count()) ? ariaUploadBtn : textUploadBtn;
        const [chooser] = await Promise.all([
            page.waitForEvent("filechooser", { timeout: 10_000 }),
            uploadBtn.click(),
        ]);
        await chooser.setFiles(resolved);
        await page.waitForTimeout(1200);
        // Reset virtualized list scroll to top and search for the newly uploaded file
        await page.evaluate(() => {
            const pop = document.querySelector("flow-add-menu-popover-content") ||
                document.querySelector('.cdk-overlay-container [role="dialog"]') ||
                document.querySelector(".cdk-overlay-container");
            if (!pop)
                return;
            const scrollers = Array.from(pop.querySelectorAll("*")).filter((el) => el.scrollHeight > el.clientHeight + 10);
            for (const s of scrollers)
                s.scrollTop = 0;
        });
        if (await searchInput.count()) {
            await searchInput.fill(rawQuery).catch(() => { });
            await page.waitForTimeout(800);
        }
        await readyItem.waitFor({ state: "visible", timeout: 25_000 }).catch(() => { });
        await page.waitForTimeout(600);
        if (await readyItem.isVisible().catch(() => false)) {
            await readyItem.click({ force: true });
            await page.waitForTimeout(600);
        }
    }
    else {
        throw new Error(`Could not find existing generated image matching "${rawQuery}" in Flow popover.`);
    }
    const addBtn = popover
        .locator("button:not([disabled])")
        .filter({ hasText: /Add to prompt/i })
        .first();
    if (await addBtn.isVisible().catch(() => false)) {
        await addBtn.click();
        await page.waitForTimeout(700);
    }
}
async function attachStartFrame(page, referencePath, endReferencePath) {
    if (!referencePath.startsWith("flow:")) {
        const resolved = path.resolve(referencePath);
        await fs.access(resolved);
    }
    if (endReferencePath && !endReferencePath.startsWith("flow:")) {
        const resolvedEnd = path.resolve(endReferencePath);
        await fs.access(resolvedEnd);
    }
    await dismissOverlay(page);
    const swap = page.getByRole("button", { name: /Swap first and last frames/i });
    if (!(await swap.count())) {
        const existingCancel = page.locator("flow-image-ingredient-chip mat-icon, flow-image-ingredient-chip i").filter({ hasText: /^cancel$/ });
        while (await existingCancel.count()) {
            await existingCancel.first().evaluate((el) => el.click());
            await page.waitForTimeout(350);
        }
        await chooseTab(page, "Video");
        await page.waitForTimeout(300);
        await chooseTab(page, "Frames");
        await dismissOverlay(page);
        await page.waitForTimeout(500);
    }
    if (!(await swap.count())) {
        throw new Error("Flow Start/End frame controls were not found.");
    }
    const frameControls = swap.locator("..");
    for (const index of [0, 2]) {
        const slot = frameControls.locator(":scope > *").nth(index);
        if (await slot.locator("img").count()) {
            await slot.evaluate((el) => {
                const icon = Array.from(el.querySelectorAll("mat-icon, i, button")).find((n) => /^(cancel|close|delete|clear)$/i.test((n.textContent || "").trim()) ||
                    /remove|clear|delete/i.test(n.getAttribute("aria-label") || ""));
                icon?.click();
            });
            await page.waitForTimeout(400);
        }
    }
    // Attach Start Frame (slot 0)
    const startBtn = frameControls.locator(":scope > *").nth(0).locator('button.empty-chip, div[type="button"][aria-haspopup="dialog"], button.chip-container').first();
    await startBtn.evaluate((el) => el.click());
    await page.waitForTimeout(700);
    await selectOrUploadInPopover(page, referencePath);
    const thumbnail = frameControls.locator(":scope > *").nth(0).locator("img").first();
    await thumbnail.waitFor({ state: "visible", timeout: 15_000 });
    const thumbnailUrl = await thumbnail.getAttribute("src");
    await dismissOverlay(page);
    if (!thumbnailUrl) {
        throw new Error("Flow did not confirm the reference image in the Start frame slot.");
    }
    // Attach End Frame (slot 2) if provided
    if (endReferencePath) {
        await page.waitForTimeout(400);
        const endBtn = frameControls.locator(":scope > *").nth(2).locator('button.empty-chip, div[type="button"][aria-haspopup="dialog"], button.chip-container').first();
        await endBtn.evaluate((el) => el.click());
        await page.waitForTimeout(700);
        await selectOrUploadInPopover(page, endReferencePath);
        const endThumb = frameControls.locator(":scope > *").nth(2).locator("img").first();
        await endThumb.waitFor({ state: "visible", timeout: 15_000 });
        await dismissOverlay(page);
    }
    return thumbnailUrl;
}
async function attachIngredient(page, referencePath) {
    const rawPaths = referencePath.split(/\s*\+\s*/).map((s) => s.trim()).filter(Boolean);
    await dismissOverlay(page);
    const existingCancel = page.locator("flow-image-ingredient-chip mat-icon, flow-image-ingredient-chip i").filter({ hasText: /^cancel$/ });
    while (await existingCancel.count()) {
        await existingCancel.first().evaluate((el) => el.click());
        await page.waitForTimeout(400);
    }
    for (const singlePath of rawPaths) {
        const specToUse = singlePath.startsWith("flow:") ? singlePath : path.resolve(singlePath);
        if (!singlePath.startsWith("flow:")) {
            await fs.access(specToUse);
        }
        let attachedThis = false;
        for (let chipTry = 0; chipTry < 2 && !attachedThis; chipTry++) {
            const beforeCount = await page.locator("flow-image-ingredient-chip").count();
            const addMedia = page.locator('button[aria-label="Add ingredients to the prompt box"], button.add-menu-trigger').first();
            if (await addMedia.count()) {
                const popoverVisible = await page.locator("flow-add-menu-popover-content").isVisible().catch(() => false);
                if (!popoverVisible) {
                    await addMedia.evaluate((el) => el.click());
                    await page.waitForTimeout(600);
                }
                await selectOrUploadInPopover(page, specToUse);
                await dismissOverlay(page);
                await page.waitForTimeout(400);
            }
            const afterCount = await page.locator("flow-image-ingredient-chip").count();
            if (afterCount > beforeCount) {
                attachedThis = true;
            }
        }
        if (!attachedThis) {
            throw new Error(`Failed to attach reference ingredient chip for: ${path.basename(specToUse)}`);
        }
    }
    const finalChipCount = await page.locator("flow-image-ingredient-chip").count();
    if (finalChipCount < rawPaths.length) {
        throw new Error(`Expected ${rawPaths.length} ingredient chips, but only ${finalChipCount} attached.`);
    }
}
async function configureGeneration(page, spec) {
    await dismissOverlay(page);
    const preCancel = page.locator("flow-image-ingredient-chip mat-icon, flow-image-ingredient-chip i").filter({ hasText: /^cancel$/ });
    while (await preCancel.count()) {
        await preCancel.first().evaluate((el) => el.click());
        await page.waitForTimeout(350);
    }
    await openGenerationMenu(page);
    await chooseTab(page, spec.kind === "image" ? "Image" : "Video");
    await page.waitForTimeout(350);
    if (spec.kind === "video") {
        if (spec.model && spec.model !== "veo_3_1_extension_lite") {
            await chooseModel(page, spec.model).catch(() => { });
            await page.waitForTimeout(300);
        }
        await chooseTab(page, spec.mode === "frames" ? "Frames" : "Ingredients");
    }
    await chooseTab(page, spec.aspectRatio);
    if (spec.kind === "video") {
        await chooseTab(page, spec.resolution || "720p");
        await chooseTab(page, `${spec.duration || 4}s`);
    }
    await chooseTab(page, `x${spec.count}`);
    await page.waitForTimeout(300);
    const creditLink = page.locator("flow-prompt-box-settings a, flow-prompt-box-settings span").filter({ hasText: /^\s*\d+(?:\.\d+)?\s*credits?\s*$/i }).last();
    let estimatedCredits = (await creditLink.count())
        ? (await creditLink.innerText()).trim()
        : undefined;
    if (!estimatedCredits && (spec.kind === "image" || spec.model?.includes("Lower Priority"))) {
        estimatedCredits = "0 credits";
    }
    if (spec.maxCredits !== undefined) {
        const credits = parseCredits(estimatedCredits);
        if (credits === undefined || credits > spec.maxCredits) {
            await dismissOverlay(page);
            throw new Error(`Flow estimates ${estimatedCredits || "an unknown cost"}, above the allowed maximum of ${spec.maxCredits} credits; not prepared.`);
        }
    }
    await dismissOverlay(page);
    if (spec.referenceImagePath) {
        if (spec.kind === "video") {
            if (spec.mode !== "frames") {
                throw new Error("Video reference images require Flow Frames mode.");
            }
            await attachStartFrame(page, spec.referenceImagePath, spec.endReferenceImagePath);
        }
        else {
            await attachIngredient(page, spec.referenceImagePath);
        }
    }
    else {
        const existingCancel = page.locator("flow-image-ingredient-chip mat-icon, flow-image-ingredient-chip i").filter({ hasText: /^cancel$/ });
        while (await existingCancel.count()) {
            await existingCancel.first().click({ force: true });
            await page.waitForTimeout(300);
        }
    }
    const editor = page.locator('[contenteditable="true"]').last();
    if (!(await editor.count())) {
        throw new Error("Flow prompt editor was not found.");
    }
    await editor.fill(spec.prompt);
    return estimatedCredits;
}
export async function prepareGeneration(spec, allowDuplicate = false) {
    if (!allowDuplicate) {
        const duplicate = await findRecentDuplicate(spec);
        if (duplicate) {
            return {
                duplicate: true,
                job_id: duplicate.id,
                state: duplicate.state,
                label: duplicate.spec.label,
                message: "An identical job exists from the last 24 hours. Reuse it or set allow_duplicate=true.",
            };
        }
    }
    return withFlowLock(async () => {
        const page = await resolveProjectPage(spec.projectUrl);
        const estimatedCredits = await configureGeneration(page, spec);
        const assetsBefore = await listAssetUrls(page);
        const projectUrl = page.url().split("/edit/")[0];
        const job = await createJob({ ...spec, projectUrl }, projectUrl, estimatedCredits, assetsBefore);
        return {
            job_id: job.id,
            state: job.state,
            channel: spec.channel,
            label: spec.label,
            estimated_credits: estimatedCredits,
            reference_image_attached: Boolean(spec.referenceImagePath),
            project_url: projectUrl,
            message: "Prepared only. No credits have been used. Call flow_submit with this job_id to generate.",
        };
    });
}
export function submitGeneration(jobId) {
    return withFlowLock(async () => {
        const job = await loadJob(jobId);
        if (job.state !== "prepared") {
            return {
                job_id: job.id,
                state: job.state,
                message: "This job is not awaiting submission; no duplicate submission was made.",
            };
        }
        const page = await resolveProjectPage(job.projectUrl);
        const editor = page.locator('[contenteditable="true"]').last();
        const currentPrompt = (await editor.innerText().catch(() => "")).trim();
        if (!currentPrompt || currentPrompt !== job.spec.prompt.trim()) {
            // Another job was prepared in the meantime; re-apply this job's settings
            // (this also re-checks the credit ceiling and re-attaches the reference).
            job.estimatedCredits = (await configureGeneration(page, job.spec)) ?? job.estimatedCredits;
        }
        // Refresh the baseline immediately before submission so media from an older
        // queued generation cannot be mistaken for this job's output.
        job.assetsBefore = await listAssetUrls(page);
        job.errorBaseline = await countPolicyErrors(page);
        await saveJob(job);
        let submit = page.getByRole("button", { name: /arrow_forward Create|Start generation/i });
        if (!(await submit.count())) {
            submit = page.locator('button[aria-label="Start generation"], button.generate-icon-button');
        }
        if (!(await submit.count()) || !(await submit.last().isEnabled())) {
            throw new Error("Flow Create button is unavailable after preparing the prompt.");
        }
        await submit.last().click();
        job.state = "submitted";
        job.submittedAt = new Date().toISOString();
        await saveJob(job);
        return {
            job_id: job.id,
            state: job.state,
            label: job.spec.label,
            estimated_credits: job.estimatedCredits,
            message: "Submitted to Google Flow. Credits may have been used. Use flow_wait to wait for the result.",
        };
    });
}
const POLICY_ERRORS = [
    { text: "interests of third-party content providers", error: "Google Flow blocked by third-party content provider interests (trademark detected)." },
    { text: "might violate our policies", error: "Google Flow blocked by content policy violation." },
];
export async function countPolicyErrors(page) {
    const pageText = await page.innerText("body").catch(() => "");
    return Object.fromEntries(POLICY_ERRORS.map(({ text }) => [text, pageText.split(text).length - 1]));
}
const STUCK_AFTER_MS = 40 * 60 * 1000;
async function refreshJob(job) {
    if (job.state === "prepared" || job.state === "complete" || job.state === "failed")
        return job;
    const page = await resolveProjectPage(job.projectUrl);
    let currentAssets = await listAssetUrls(page);
    const before = new Set(job.assetsBefore);
    const extractNewTopAssets = (urls) => {
        // Google Flow inserts newly generated tiles at the top of the gallery.
        // Ignore older lazy-loaded tiles appearing below already-known assetsBefore items.
        const firstKnownIdx = urls.findIndex((url) => before.has(url));
        const newestSlice = firstKnownIdx >= 0 ? urls.slice(0, firstKnownIdx) : urls;
        return newestSlice.filter((url) => !before.has(url));
    };
    let candidates = extractNewTopAssets(currentAssets);
    const elapsedMs = Date.now() - Date.parse(job.submittedAt || job.createdAt);
    const minReloadWait = job.spec.kind === "image" ? 14_000 : 42_000;
    if (!candidates.length && elapsedMs >= minReloadWait) {
        await page.reload({ waitUntil: "domcontentloaded" }).catch(() => { });
        await page.waitForTimeout(3_200);
        currentAssets = await listAssetUrls(page);
        candidates = extractNewTopAssets(currentAssets);
    }
    const resultUrls = [];
    job.probedKinds ||= {};
    for (const url of candidates) {
        job.probedKinds[url] ||= (await probeAssetKind(page, url)) || "";
        if (job.probedKinds[url] === job.spec.kind)
            resultUrls.push(url);
    }
    if (resultUrls.length >= job.spec.count) {
        job.state = "complete";
        job.resultUrls = resultUrls.slice(0, job.spec.count);
        await saveJob(job);
        return job;
    }
    const counts = await countPolicyErrors(page);
    const baseline = job.errorBaseline || {};
    const hit = POLICY_ERRORS.find(({ text }) => (counts[text] || 0) > (baseline[text] || 0));
    if (hit) {
        job.state = "failed";
        job.error = hit.error;
    }
    else if (Date.now() - Date.parse(job.submittedAt || job.updatedAt) > STUCK_AFTER_MS) {
        job.state = "failed";
        job.error = "No result appeared within 40 minutes of submission. Check the Flow tab manually.";
    }
    await saveJob(job);
    return job;
}
async function probeAssetKind(page, url) {
    try {
        if (/=mm,/.test(url))
            return "video";
        if (/=s\d+/.test(url))
            return "image";
        const pathname = new URL(url).pathname;
        const tile = page
            .locator("flow-video-tile, flow-image-tile")
            .filter({ has: page.locator(`img[src*="${pathname}"], video[src*="${pathname}"]`) })
            .first();
        if (!(await tile.count()))
            return undefined;
        const tagName = await tile.evaluate((el) => el.tagName.toLowerCase());
        return tagName === "flow-video-tile" ? "video" : "image";
    }
    catch {
        return undefined;
    }
}
function slug(value) {
    const cleaned = (value || "")
        .replace(/[<>:"/\\|?*\u0000-\u001f]+/g, " ")
        .trim()
        .replace(/\s+/g, "-")
        .slice(0, 60);
    return cleaned || "flow";
}
function jobFileBase(job, index, suffix = "") {
    return `${slug(job.spec.label)}${suffix}-${timestamp()}-${index}`;
}
async function downloadAsset(job, url, index) {
    const outDir = channelOutputDir(job.spec.channel);
    await fs.mkdir(outDir, { recursive: true });
    const page = await resolveProjectPage(job.projectUrl);
    if (job.spec.kind === "image" || /=mm,/.test(url)) {
        const directUrl = job.spec.kind === "image" ? url.replace(/=s\d+-rw$/, "=s0") : url;
        const directResp = await page.request.get(directUrl).catch(() => undefined);
        if (directResp && directResp.ok()) {
            const contentType = directResp.headers()["content-type"] || "";
            const ext = contentType.includes("png")
                ? ".png"
                : contentType.includes("webp")
                    ? ".webp"
                    : contentType.includes("jpeg") || contentType.includes("jpg")
                        ? ".jpg"
                        : contentType.includes("mp4")
                            ? ".mp4"
                            : job.spec.kind === "video"
                                ? ".mp4"
                                : ".png";
            const target = path.join(outDir, `${jobFileBase(job, index)}${ext}`);
            await fs.writeFile(target, await directResp.body());
            await page.reload({ waitUntil: "domcontentloaded" }).catch(() => { });
            await page.waitForTimeout(2500);
            return target;
        }
    }
    const pathname = new URL(url).pathname;
    let tile = page.locator("flow-video-tile, flow-image-tile").filter({ has: page.locator(`img[src*="${pathname}"], video[src*="${pathname}"]`) }).first();
    if (!(await tile.count())) {
        await page.goto(job.projectUrl, { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(2000);
        tile = page.locator("flow-video-tile, flow-image-tile").filter({ has: page.locator(`img[src*="${pathname}"], video[src*="${pathname}"]`) }).first();
    }
    await tile.scrollIntoViewIfNeeded();
    await tile.waitFor({ state: "visible", timeout: 15_000 });
    if (job.spec.kind === "video") {
        await tile.hover();
        await page.waitForTimeout(900);
        const vSrc = await tile.evaluate((el) => {
            const v = el.querySelector("video");
            return v?.currentSrc || v?.getAttribute("src") || "";
        });
        await page.mouse.move(10, 10).catch(() => { });
        if (vSrc) {
            const vResp = await page.request.get(vSrc).catch(() => undefined);
            if (vResp && vResp.ok()) {
                const target = path.join(outDir, `${jobFileBase(job, index)}.mp4`);
                await fs.writeFile(target, await vResp.body());
                return target;
            }
        }
    }
    await tile.click();
    await page.waitForTimeout(2000);
    try {
        await page
            .locator('img[alt="Generated image"], video')
            .first()
            .waitFor({ state: "attached", timeout: 15_000 })
            .catch(() => { });
        const mediaUrl = await page.evaluate(() => {
            const generatedImage = document.querySelector('img[alt="Generated image"]');
            if (generatedImage?.src)
                return generatedImage.src.replace(/&mediaUrlType=.*$/, "");
            const video = document.querySelector("video");
            if (video?.currentSrc || video?.src)
                return video.currentSrc || video.src;
            const source = document.querySelector("video source");
            return source?.src;
        });
        if (mediaUrl) {
            const response = await page.request.get(mediaUrl);
            if (response.ok()) {
                const contentType = response.headers()["content-type"] || "";
                const ext = contentType.includes("png")
                    ? ".png"
                    : contentType.includes("webp")
                        ? ".webp"
                        : contentType.includes("jpeg") || contentType.includes("jpg")
                            ? ".jpg"
                            : contentType.includes("mp4")
                                ? ".mp4"
                                : ".bin";
                const target = path.join(outDir, `${jobFileBase(job, index)}${ext}`);
                await fs.writeFile(target, await response.body());
                return target;
            }
        }
        const downloadButton = page.getByRole("button", {
            name: /Download/i,
        }).last();
        if (!(await downloadButton.count())) {
            throw new Error(`Download button not found for ${url}`);
        }
        const download = await Promise.all([
            page.waitForEvent("download", { timeout: 120_000 }),
            downloadButton.click(),
        ]).then(([item]) => item);
        const ext = path.extname(download.suggestedFilename()) || ".bin";
        const target = path.join(outDir, `${jobFileBase(job, index)}${ext}`);
        await download.saveAs(target);
        return target;
    }
    finally {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(1000);
    }
}
async function downloadAssetAtScale(job, assetUrl, scale, index, maxCredits) {
    const page = await resolveProjectPage(job.projectUrl);
    await page.mouse.move(10, 10).catch(() => { });
    await page.waitForTimeout(300);
    const pathname = new URL(assetUrl).pathname;
    let tile = page.locator("flow-video-tile, flow-image-tile").filter({ has: page.locator(`img[src*="${pathname}"], video[src*="${pathname}"]`) }).first();
    if (!(await tile.count())) {
        await page.goto(job.projectUrl, { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(3_000);
        tile = page.locator("flow-video-tile, flow-image-tile").filter({ has: page.locator(`img[src*="${pathname}"], video[src*="${pathname}"]`) }).first();
    }
    if (!(await tile.count())) {
        tile = page.locator("flow-video-tile").first();
    }
    await tile.scrollIntoViewIfNeeded();
    await tile.waitFor({ state: "visible", timeout: 15_000 });
    const downloadItem = page.locator('.cdk-overlay-container [role="menuitem"], .cdk-overlay-container button').filter({ hasText: /Download/i }).first();
    for (let attempt = 0; attempt < 4; attempt++) {
        await tile.hover();
        await page.waitForTimeout(450);
        const moreBtn = tile.locator("button").filter({ hasText: /more_vert/i }).first();
        await moreBtn.evaluate((b) => b.click());
        await page.waitForTimeout(550);
        if (await downloadItem.isVisible().catch(() => false))
            break;
    }
    await downloadItem.hover();
    await page.waitForTimeout(450);
    const scaleItem = page.locator('.cdk-overlay-container [role="menuitem"], .cdk-overlay-container button').filter({ hasText: downloadScaleLabels[scale] }).last();
    await scaleItem.waitFor({ state: "visible", timeout: 8_000 });
    const optionText = (await scaleItem.innerText()).trim();
    const credits = Number(optionText.match(/(\d+)\s*credits?/i)?.[1] || 0);
    if (credits > maxCredits) {
        await page.keyboard.press("Escape");
        throw new Error(`${optionText} requires ${credits} credits, above the approved maximum of ${maxCredits}.`);
    }
    const download = await Promise.all([
        page.waitForEvent("download", { timeout: 240_000 }),
        scaleItem.evaluate((b) => b.click()),
    ]).then(([item]) => item);
    const suggested = download.suggestedFilename();
    const ext = path.extname(suggested) || (scale === "gif-270p" ? ".gif" : ".mp4");
    const outDir = channelOutputDir(job.spec.channel);
    const target = path.join(outDir, `${jobFileBase(job, index, `-${scale}`)}${ext}`);
    await fs.mkdir(outDir, { recursive: true });
    try {
        await download.saveAs(target);
    }
    catch (error) {
        const downloadUrl = download.url();
        if (downloadUrl.startsWith("blob:")) {
            const base64 = await page.evaluate(async (blobUrl) => {
                const res = await fetch(blobUrl);
                const blob = await res.blob();
                return new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onloadend = () => resolve(reader.result);
                    reader.onerror = reject;
                    reader.readAsDataURL(blob);
                });
            }, downloadUrl);
            const buffer = Buffer.from(base64.split(",")[1], "base64");
            await fs.writeFile(target, buffer);
        }
        else {
            const response = await page.request.get(downloadUrl);
            if (!response.ok())
                throw error;
            await fs.writeFile(target, await response.body());
        }
    }
    await page.keyboard.press("Escape").catch(() => { });
    await page.reload({ waitUntil: "domcontentloaded" }).catch(() => { });
    await page.waitForTimeout(2500);
    return target;
}
async function inspectJobUnlocked(jobId, download) {
    let job = await loadJob(jobId);
    job = await refreshJob(job);
    if (download && job.state === "complete" && !job.downloadedFiles?.length) {
        const files = [];
        for (const [index, url] of (job.resultUrls || []).entries()) {
            files.push(await downloadAsset(job, url, index + 1));
        }
        job.downloadedFiles = files;
        await saveJob(job);
    }
    return {
        job_id: job.id,
        state: job.state,
        label: job.spec.label,
        channel: job.spec.channel,
        result_urls: job.resultUrls,
        downloaded_files: job.downloadedFiles,
        error: job.error,
        message: job.state === "submitted"
            ? "Still processing. Check again later."
            : job.state === "complete"
                ? "Generation complete."
                : undefined,
    };
}
export function inspectJob(jobId, download) {
    return withFlowLock(() => inspectJobUnlocked(jobId, download));
}
export function downloadJobAtScale(jobId, scale, maxCredits = 0) {
    return withFlowLock(async () => {
        await inspectJobUnlocked(jobId, false);
        const job = await loadJob(jobId);
        if (job.state !== "complete" || !job.resultUrls?.length) {
            return { state: job.state === "failed" ? "failed" : "waiting", job_id: jobId, error: job.error, message: "Generation is not complete yet." };
        }
        const existing = job.scaledDownloads?.[scale];
        if (existing?.length) {
            return { state: "complete", job_id: jobId, scale, downloaded_files: existing };
        }
        const files = [];
        for (const [index, url] of job.resultUrls.entries()) {
            files.push(await downloadAssetAtScale(job, url, scale, index + 1, maxCredits));
        }
        job.scaledDownloads = { ...job.scaledDownloads, [scale]: files };
        if (scale === "original-720p")
            job.downloadedFiles = files;
        await saveJob(job);
        return {
            state: "complete",
            job_id: jobId,
            scale,
            downloaded_files: files,
        };
    });
}
/**
 * Poll until every job is complete/failed or the timeout elapses. The browser
 * lock is released between polls so other work can continue.
 */
export async function waitForJobs(jobIds, timeoutSeconds = 240, download = true, pollSeconds = 15, shouldStop) {
    const deadline = Date.now() + timeoutSeconds * 1000;
    let results = [];
    for (;;) {
        results = [];
        for (const jobId of jobIds) {
            results.push(await inspectJob(jobId, download));
        }
        const pending = results.filter((result) => result.state === "submitted" || result.state === "prepared");
        if (!pending.length || Date.now() >= deadline || shouldStop?.())
            break;
        await sleep(Math.min(pollSeconds * 1000, Math.max(1_000, deadline - Date.now())));
    }
    const done = results.every((result) => result.state === "complete" || result.state === "failed");
    return {
        all_done: done,
        jobs: results,
        message: done
            ? "All jobs finished."
            : "Timed out while some jobs are still processing. Call flow_wait again to keep waiting.",
    };
}
async function ffmpeg(args) {
    const ffmpegBin = process.env.FLOW_MCP_FFMPEG_PATH || "ffmpeg";
    await execFileAsync(ffmpegBin, ["-hide_banner", "-loglevel", "error", ...args], {
        windowsHide: true,
        maxBuffer: 10 * 1024 * 1024,
    });
}
export async function stitchJobs(jobIds, options = {}) {
    const scale = options.scale || "original-720p";
    if (jobIds.length < 2 || jobIds.length > 50) {
        throw new Error("Stitching requires between 2 and 50 completed video job IDs.");
    }
    const jobs = [];
    for (const jobId of jobIds) {
        if (scale === "original-720p")
            await inspectJob(jobId, true);
        else
            await downloadJobAtScale(jobId, scale, 0);
        jobs.push(await loadJob(jobId));
    }
    const files = jobs.map((job) => scale === "original-720p"
        ? job.downloadedFiles?.[0]
        : job.scaledDownloads?.[scale]?.[0]);
    const missing = jobIds.filter((_, index) => !files[index]);
    if (missing.length) {
        return {
            state: "waiting",
            job_ids: jobIds,
            not_ready: missing,
            message: "Every scene must be complete and downloaded before stitching.",
        };
    }
    const channel = options.channel || jobs[0].spec.channel;
    const outDir = channelOutputDir(channel);
    await fs.mkdir(outDir, { recursive: true });
    await fs.mkdir(config.runtimeDir, { recursive: true });
    const temporaryDir = await fs.mkdtemp(path.join(config.runtimeDir, "stitch-"));
    const listFile = path.join(temporaryDir, "clips.txt");
    const list = files
        .map((file) => `file '${String(file).replaceAll("\\", "/").replaceAll("'", "'\\''")}'`)
        .join("\n");
    await fs.writeFile(listFile, `${list}\n`, "utf8");
    const target = path.join(outDir, `${slug(options.outputName || "episode")}-${timestamp()}.mp4`);
    let method = "copy";
    try {
        if (!options.reencode) {
            try {
                await ffmpeg(["-y", "-f", "concat", "-safe", "0", "-i", listFile, "-c", "copy", target]);
            }
            catch {
                method = "reencode";
            }
        }
        else {
            method = "reencode";
        }
        if (method === "reencode") {
            await ffmpeg([
                "-y", "-f", "concat", "-safe", "0", "-i", listFile,
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", target,
            ]);
        }
    }
    finally {
        await fs.rm(temporaryDir, { recursive: true, force: true });
    }
    return {
        state: "complete",
        scene_count: jobIds.length,
        scale,
        method,
        source_files: files,
        output_file: target,
        message: `${jobIds.length} scenes were joined with straight cuts (${method}).`,
    };
}
export async function extractLastFrame(jobId) {
    await inspectJob(jobId, true);
    const job = await loadJob(jobId);
    const source = job.downloadedFiles?.[0];
    if (!source) {
        return {
            state: job.state === "failed" ? "failed" : "waiting",
            job_id: jobId,
            error: job.error,
            message: "The video must be complete and downloaded before extracting its last frame.",
        };
    }
    const outDir = channelOutputDir(job.spec.channel);
    await fs.mkdir(outDir, { recursive: true });
    const target = path.join(outDir, `${slug(job.spec.label)}-last-frame-${jobId.slice(0, 8)}.png`);
    await ffmpeg(["-y", "-sseof", "-0.1", "-i", source, "-frames:v", "1", "-update", "1", target]);
    return {
        state: "complete",
        job_id: jobId,
        source_file: source,
        frame_file: target,
        message: "Use frame_file as the next scene's reference_image_path (Frames mode).",
    };
}
