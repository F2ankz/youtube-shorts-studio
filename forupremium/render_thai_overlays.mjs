// Permanent HarfBuzz/DirectWrite Thai Typography Overlay Renderer for FORU Premiums.
// NEVER use plain Python Pillow (PIL.ImageDraw.text) for Thai text — Pillow without libraqm
// breaks Thai vowel & tone mark stacking (e.g., ไม้โททับสระอี / ไม้เอกหาย).
// This renderer uses headless Chromium + IBM Plex Sans Thai for 100% accurate Thai shaping.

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

export async function renderOverlays(config) {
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

    // 1. Subtitles (each as transparent 1080x1920 RGBA PNG)
    for (const sub of config.subtitles || []) {
      await fs.mkdir(path.dirname(sub.outPath), { recursive: true });
      const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
        ${fontCss}
        .wrap {
          position: absolute;
          left: 60px;
          right: 60px;
          top: ${sub.yCenter ?? 1545}px;
          transform: translateY(-50%);
          display: flex;
          justify-content: center;
        }
        .pill {
          display: inline-block;
          max-width: 940px;
          padding: 20px 38px 22px;
          border-radius: 24px;
          background: rgba(18, 30, 22, 0.76);
          border: 1.5px solid rgba(226, 198, 138, 0.35);
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.32);
          color: #fffdf8;
          font-size: ${sub.fontSize ?? 48}px;
          font-weight: 600;
          line-height: 1.48;
          text-align: center;
          text-shadow: 0 2px 6px rgba(0, 0, 0, 0.55);
          white-space: pre-line;
        }
      </style></head><body><div class="wrap"><div class="pill">${sub.text}</div></div></body></html>`;
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: sub.outPath, omitBackground: true, type: "png" });
      console.log("Rendered subtitle:", sub.outPath);
    }

    // 2. B2B End-Frame Overlay (transparent 1080x1920 RGBA PNG)
    if (config.endframe) {
      const ef = config.endframe;
      await fs.mkdir(path.dirname(ef.outPath), { recursive: true });
      const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
        ${fontCss}
        .scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            180deg,
            rgba(20, 39, 28, 0.16) 0%,
            rgba(20, 39, 28, 0.30) 42%,
            rgba(20, 39, 28, 0.84) 72%,
            rgba(16, 32, 23, 0.94) 100%
          );
        }
        .content {
          position: absolute;
          left: 60px;
          right: 60px;
          top: ${ef.top ?? 1210}px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .rule {
          width: 132px;
          height: 4px;
          border-radius: 2px;
          background: #d6b26c;
          margin-bottom: 24px;
        }
        .headline {
          color: #f5e0af;
          font-size: ${ef.headlineFontSize ?? 62}px;
          font-weight: 700;
          line-height: 1.38;
          letter-spacing: 0.01em;
          text-shadow: 0 4px 14px rgba(0, 0, 0, 0.52);
        }
        .subhead {
          margin-top: 10px;
          color: #faf8f2;
          font-size: 38px;
          font-weight: 500;
          line-height: 1.42;
          text-shadow: 0 3px 10px rgba(0, 0, 0, 0.45);
        }
        .cta-pill {
          margin-top: 32px;
          padding: 18px 46px 20px;
          border-radius: 999px;
          background: rgba(38, 78, 52, 0.95);
          border: 3px solid #d6b26c;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
          color: #fffdf8;
          font-size: 37px;
          font-weight: 600;
          line-height: 1.3;
          letter-spacing: 0.01em;
        }
        .website {
          margin-top: 22px;
          color: rgba(232, 218, 186, 0.94);
          font-size: 31px;
          font-weight: 400;
          letter-spacing: 0.03em;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
        }
      </style></head><body>
        <div class="scrim"></div>
        <div class="content">
          <div class="rule"></div>
          <div class="headline">${ef.headline}</div>
          <div class="subhead">${ef.subhead}</div>
          <div class="cta-pill">${ef.contactPill}</div>
          <div class="website">${ef.website}</div>
        </div>
      </body></html>`;
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: ef.outPath, omitBackground: true, type: "png" });
      console.log("Rendered endframe:", ef.outPath);
    }

    // 3. Thumbnail (1080x1920 JPEG)
    if (config.thumbnail) {
      const th = config.thumbnail;
      await fs.mkdir(path.dirname(th.outPath), { recursive: true });
      const bgUri = await imgDataUri(th.bgImage, th.bgImage.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg");
      const badgeUri = await imgDataUri(th.badgeImage, "image/png");
      const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
        ${fontCss}
        .bg {
          position: absolute;
          inset: 0;
          width: 1080px;
          height: 1920px;
          object-fit: cover;
        }
        .badge {
          position: absolute;
          left: 66px;
          top: 166px;
        }
        .grad {
          position: absolute;
          left: 0; right: 0; bottom: 0;
          height: 760px;
          background: linear-gradient(180deg, rgba(18,36,25,0) 0%, rgba(18,36,25,0.68) 45%, rgba(15,30,21,0.94) 100%);
        }
        .text-wrap {
          position: absolute;
          left: 60px; right: 60px;
          top: 1365px;
          text-align: center;
        }
        .t1 {
          color: #fffdf8;
          font-size: 74px;
          font-weight: 700;
          line-height: 1.32;
          text-shadow: 0 5px 16px rgba(0,0,0,0.65);
        }
        .t2 {
          color: #f5e0af;
          font-size: 76px;
          font-weight: 700;
          line-height: 1.32;
          text-shadow: 0 5px 16px rgba(0,0,0,0.65);
        }
        .t3 {
          margin-top: 16px;
          color: #edf4ee;
          font-size: 40px;
          font-weight: 600;
          line-height: 1.4;
          text-shadow: 0 3px 12px rgba(0,0,0,0.65);
        }
      </style></head><body>
        <img class="bg" src="${bgUri}" />
        <div class="grad"></div>
        <img class="badge" src="${badgeUri}" />
        <div class="text-wrap">
          <div class="t1">${th.line1}</div>
          <div class="t2">${th.line2}</div>
          <div class="t3">${th.subline}</div>
        </div>
      </body></html>`;
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: th.outPath, type: "jpeg", quality: 94 });
      console.log("Rendered thumbnail:", th.outPath);
    }
  } finally {
    await browser.close();
  }
}

// CLI entry: node render_thai_overlays.mjs [config.json]
if (process.argv[1] && path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase()) {
  const cfgPath = process.argv[2];
  if (cfgPath) {
    const cfg = JSON.parse(await fs.readFile(cfgPath, "utf8"));
    await renderOverlays(cfg);
  } else {
    // Default EP01 overlays
    await renderOverlays({
      subtitles: [
        {
          text: "“เอาไปใช้ก่อน ร่มอันนี้เอาอยู่”",
          yCenter: 1545,
          fontSize: 48,
          outPath: "D:\\youtube short\\forupremium\\episodes\\ep01_rain_umbrella\\v3\\overlays\\ep01_sub1.png",
        },
      ],
      endframe: {
        headline: "เปลี่ยนเป็นโลโก้บริษัทคุณได้",
        subhead: "รับผลิตของพรีเมียม พร้อมโลโก้องค์กร",
        contactPill: "FORU Premiums  |  LINE @forupremium",
        website: "forupremium.com",
        outPath: "D:\\youtube short\\forupremium\\episodes\\ep01_rain_umbrella\\v3\\overlays\\ep01_endframe.png",
      },
      thumbnail: {
        bgImage: "D:\\youtube short\\forupremium\\episodes\\ep01_rain_umbrella\\v2\\forupremium_ep01v2_s2_1630.jpg",
        badgeImage: "D:\\youtube short\\forupremium\\branding\\foru_overlay_badge.png",
        line1: "ฝนเทหนัก...",
        line2: "ร่มเดียวที่รอด",
        subline: "เปลี่ยนเป็นโลโก้บริษัทคุณได้",
        outPath: "D:\\youtube short\\forupremium\\output\\ep01_rain_umbrella_v4_thumb.jpg",
      },
    });
  }
}
