// Modern Live-Action TikTok/Reels Thai Typography & Agency End-Card Renderer (Chromium HarfBuzz + IBM Plex Sans Thai).
// Strictly obeys AGENTS.md Thai Typography rule (NEVER Pillow for Thai text).

import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("D:\\youtube short\\flow-mcp\\flow-mcp\\server\\node_modules\\playwright-core");

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const FONTS_DIR = "D:\\youtube short\\forupremium\\branding\\fonts";

async function fontDataUri(filename) {
  const buf = await fs.readFile(path.join(FONTS_DIR, filename));
  return `data:font/ttf;base64,${buf.toString("base64")}`;
}

async function imgDataUri(filePath, mime = "image/png") {
  const buf = await fs.readFile(filePath);
  return `data:${mime};base64,${buf.toString("base64")}`;
}

async function baseFontCss() {
  const [reg, med, semi, bold] = await Promise.all([
    fontDataUri("IBMPlexSansThai-Regular.ttf"),
    fontDataUri("IBMPlexSansThai-Medium.ttf"),
    fontDataUri("IBMPlexSansThai-SemiBold.ttf"),
    fontDataUri("IBMPlexSansThai-Bold.ttf"),
  ]);
  return `
    @font-face { font-family: 'FORUThai'; src: url('${reg}') format('truetype'); font-weight: 400; font-style: normal; }
    @font-face { font-family: 'FORUThai'; src: url('${med}') format('truetype'); font-weight: 500; font-style: normal; }
    @font-face { font-family: 'FORUThai'; src: url('${semi}') format('truetype'); font-weight: 600; font-style: normal; }
    @font-face { font-family: 'FORUThai'; src: url('${bold}') format('truetype'); font-weight: 700; font-style: normal; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1080px;
      height: 1920px;
      overflow: hidden;
      background: transparent;
      font-family: 'FORUThai', sans-serif;
      -webkit-font-smoothing: antialiased;
      text-rendering: geometricPrecision;
      font-feature-settings: "kern" 1, "liga" 1, "mark" 1, "mkmk" 1;
    }
  `;
}

export async function renderLiveActionOverlays(config) {
  const fontCss = await baseFontCss();
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--font-render-hinting=none"],
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 1080, height: 1920 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    // 1. Clean Borderless TikTok/Reels Subtitles (crisp stroke outline + soft shadow, NO clunky dark box!)
    for (const sub of config.subtitles || []) {
      await fs.mkdir(path.dirname(sub.outPath), { recursive: true });
      const textColor = sub.color || "#FFFFFF";
      const strokeWidth = sub.strokeWidth ?? 11;
      const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
        ${fontCss}
        .wrap {
          position: absolute;
          left: 56px;
          right: 56px;
          top: ${sub.yCenter ?? 1495}px;
          transform: translateY(-50%);
          display: flex;
          justify-content: center;
        }
        .caption {
          max-width: 960px;
          color: ${textColor};
          font-size: ${sub.fontSize ?? 46}px;
          font-weight: 700;
          line-height: 1.44;
          text-align: center;
          white-space: pre-line;
          -webkit-text-stroke: ${strokeWidth}px rgba(10, 12, 14, 0.92);
          paint-order: stroke fill;
          text-shadow: 0 5px 18px rgba(0, 0, 0, 0.72), 0 2px 4px rgba(0, 0, 0, 0.85);
          letter-spacing: 0.005em;
        }
      </style></head><body><div class="wrap"><div class="caption">${sub.text}</div></div></body></html>`;
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: sub.outPath, omitBackground: true, type: "png" });
      console.log("Rendered live-action subtitle:", sub.outPath);
    }

    // 2. Full-Screen Minimalist Dark Agency End-Card (1080x1920 opaque PNG)
    if (config.endcard) {
      const ec = config.endcard;
      await fs.mkdir(path.dirname(ec.outPath), { recursive: true });
      const badgeUri = await imgDataUri(ec.badgeImage, "image/png");
      const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
        ${fontCss}
        body {
          background: radial-gradient(circle at 50% 34%, #1a2f24 0%, #0e1a14 58%, #09100c 100%);
        }
        .card {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 0 64px;
          text-align: center;
        }
        .logo {
          width: 310px;
          height: auto;
          margin-bottom: 44px;
          filter: drop-shadow(0 12px 28px rgba(0,0,0,0.45));
        }
        .rule {
          width: 112px;
          height: 3.5px;
          border-radius: 2px;
          background: linear-gradient(90deg, rgba(214,178,108,0.2), #d6b26c, rgba(214,178,108,0.2));
          margin-bottom: 34px;
        }
        .headline {
          color: #f4dfad;
          font-size: ${ec.headlineFontSize ?? 56}px;
          font-weight: 700;
          line-height: 1.38;
          text-shadow: 0 4px 18px rgba(0,0,0,0.5);
        }
        .subhead {
          margin-top: 16px;
          color: #eef3ef;
          font-size: 36px;
          font-weight: 500;
          line-height: 1.44;
        }
        .cta-pill {
          margin-top: 46px;
          padding: 20px 52px 22px;
          border-radius: 999px;
          background: rgba(34, 72, 48, 0.96);
          border: 2.5px solid #d6b26c;
          box-shadow: 0 14px 34px rgba(0, 0, 0, 0.42);
          color: #fffdf8;
          font-size: 38px;
          font-weight: 600;
          line-height: 1.3;
        }
        .website {
          margin-top: 26px;
          color: rgba(232, 218, 186, 0.92);
          font-size: 32px;
          font-weight: 400;
          letter-spacing: 0.04em;
        }
      </style></head><body>
        <div class="card">
          <img class="logo" src="${badgeUri}" />
          <div class="rule"></div>
          <div class="headline">${ec.headline}</div>
          <div class="subhead">${ec.subhead}</div>
          <div class="cta-pill">${ec.contactPill}</div>
          <div class="website">${ec.website}</div>
        </div>
      </body></html>`;
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: ec.outPath, omitBackground: false, type: "png" });
      console.log("Rendered agency endcard:", ec.outPath);
    }

    // 3. Modern Street-Interview Thumbnail (1080x1920 JPEG)
    if (config.thumbnail) {
      const th = config.thumbnail;
      await fs.mkdir(path.dirname(th.outPath), { recursive: true });
      const bgUri = await imgDataUri(th.bgImage, th.bgImage.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg");
      const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
        ${fontCss}
        .bg {
          position: absolute;
          inset: 0;
          width: 1080px;
          height: 1920px;
          object-fit: cover;
        }
        .grad {
          position: absolute;
          left: 0; right: 0; bottom: 0;
          height: 760px;
          background: linear-gradient(180deg, rgba(8,12,10,0) 0%, rgba(8,12,10,0.62) 48%, rgba(8,12,10,0.92) 100%);
        }
        .text-wrap {
          position: absolute;
          left: 52px; right: 52px;
          top: 1335px;
          text-align: center;
        }
        .t1 {
          color: #ffffff;
          font-size: 74px;
          font-weight: 700;
          line-height: 1.32;
          -webkit-text-stroke: 10px rgba(8,10,12,0.88);
          paint-order: stroke fill;
          text-shadow: 0 6px 20px rgba(0,0,0,0.75);
        }
        .t2 {
          color: #ffe382;
          font-size: 78px;
          font-weight: 700;
          line-height: 1.32;
          -webkit-text-stroke: 10px rgba(8,10,12,0.88);
          paint-order: stroke fill;
          text-shadow: 0 6px 20px rgba(0,0,0,0.75);
        }
        .t3 {
          margin-top: 18px;
          color: #f3f6f4;
          font-size: 38px;
          font-weight: 600;
          line-height: 1.4;
          text-shadow: 0 3px 12px rgba(0,0,0,0.8);
        }
      </style></head><body>
        <img class="bg" src="${bgUri}" />
        <div class="grad"></div>
        <div class="text-wrap">
          <div class="t1">${th.line1}</div>
          <div class="t2">${th.line2}</div>
          <div class="t3">${th.subline}</div>
        </div>
      </body></html>`;
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: th.outPath, type: "jpeg", quality: 94 });
      console.log("Rendered live-action thumbnail:", th.outPath);
    }
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase()) {
  const cfgPath = process.argv[2];
  if (!cfgPath) {
    console.error("Usage: node render_liveaction_overlays.mjs <config.json>");
    process.exit(1);
  }
  const cfg = JSON.parse(await fs.readFile(cfgPath, "utf8"));
  await renderLiveActionOverlays(cfg);
}
