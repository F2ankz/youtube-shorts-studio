// Authentic Security CCTV HUD, Modern Borderless Thai Subtitles, Agency End-Card, and Thumbnail renderer for EP12 (CCTV Comedy).
// Strictly uses Chromium HarfBuzz + IBM Plex Sans Thai (AGENTS.md mandatory Thai typography rule).

import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("D:\\youtube short\\flow-mcp\\flow-mcp\\server\\node_modules\\playwright-core");

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const FONTS_DIR = "D:\\youtube short\\forupremium\\branding\\fonts";
const EP_DIR = "D:\\youtube short\\forupremium\\episodes\\ep12_cctv_powerbank";
const OV_DIR = path.join(EP_DIR, "overlays");

async function fontDataUri(filename) {
  const buf = await fs.readFile(path.join(FONTS_DIR, filename));
  return `data:font/ttf;base64,${buf.toString("base64")}`;
}

async function imgDataUri(filePath, mime = "image/png") {
  const buf = await fs.readFile(filePath);
  return `data:${mime};base64,${buf.toString("base64")}`;
}

async function main() {
  await fs.mkdir(OV_DIR, { recursive: true });
  const [reg, med, semi, bold] = await Promise.all([
    fontDataUri("IBMPlexSansThai-Regular.ttf"),
    fontDataUri("IBMPlexSansThai-Medium.ttf"),
    fontDataUri("IBMPlexSansThai-SemiBold.ttf"),
    fontDataUri("IBMPlexSansThai-Bold.ttf"),
  ]);

  const fontCss = `
    @font-face { font-family: 'FORUThai'; src: url('${reg}') format('truetype'); font-weight: 400; }
    @font-face { font-family: 'FORUThai'; src: url('${med}') format('truetype'); font-weight: 500; }
    @font-face { font-family: 'FORUThai'; src: url('${semi}') format('truetype'); font-weight: 600; }
    @font-face { font-family: 'FORUThai'; src: url('${bold}') format('truetype'); font-weight: 700; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1080px; height: 1920px; overflow: hidden; background: transparent;
      font-family: 'FORUThai', sans-serif;
      -webkit-font-smoothing: antialiased;
      text-rendering: geometricPrecision;
      font-feature-settings: "kern" 1, "liga" 1, "mark" 1, "mkmk" 1;
    }
  `;

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--font-render-hinting=none"],
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const page = await context.newPage();

    // 1. Authentic Office Security Camera CCTV HUD Overlay (transparent 1080x1920 PNG)
    const cctvHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
      ${fontCss}
      body { font-family: 'Consolas', 'Courier New', monospace; }
      .scanlines {
        position: absolute; inset: 0;
        background: repeating-linear-gradient(180deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 6px);
      }
      .vignette {
        position: absolute; inset: 0;
        background: radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 56%, rgba(0,8,10,0.52) 100%);
      }
      .top-left {
        position: absolute; left: 56px; top: 175px;
        display: flex; align-items: center; gap: 16px;
        color: rgba(240, 252, 248, 0.92);
        font-size: 36px; font-weight: 700; letter-spacing: 0.08em;
        text-shadow: 0 2px 8px rgba(0,0,0,0.9);
      }
      .dot {
        width: 24px; height: 24px; border-radius: 50%;
        background: #ff2b2b; box-shadow: 0 0 16px #ff2b2b;
      }
      .top-right {
        position: absolute; right: 56px; top: 175px;
        color: rgba(235, 248, 244, 0.88);
        font-size: 32px; font-weight: 700; letter-spacing: 0.06em;
        text-shadow: 0 2px 8px rgba(0,0,0,0.9);
      }
      .bot-left {
        position: absolute; left: 56px; bottom: 265px;
        color: rgba(235, 248, 244, 0.84);
        font-size: 30px; font-weight: 700; letter-spacing: 0.06em;
        text-shadow: 0 2px 8px rgba(0,0,0,0.9);
      }
      .corner { position: absolute; width: 44px; height: 44px; border-color: rgba(235, 250, 245, 0.55); border-style: solid; }
      .tl { left: 38px; top: 145px; border-width: 4px 0 0 4px; }
      .tr { right: 38px; top: 145px; border-width: 4px 4px 0 0; }
      .bl { left: 38px; bottom: 235px; border-width: 0 0 4px 4px; }
      .br { right: 38px; bottom: 235px; border-width: 0 4px 4px 0; }
    </style></head><body>
      <div class="scanlines"></div>
      <div class="vignette"></div>
      <div class="corner tl"></div><div class="corner tr"></div>
      <div class="corner bl"></div><div class="corner br"></div>
      <div class="top-left"><div class="dot"></div><span>REC</span></div>
      <div class="top-right">CAM-04 | OFFICE</div>
      <div class="bot-left">02:14 AM  •  FL.12 DESK</div>
    </body></html>`;
    await page.setContent(cctvHtml, { waitUntil: "load" });
    await page.screenshot({ path: path.join(OV_DIR, "ep12_cctv_hud.png"), omitBackground: true, type: "png" });

    // 2. Clean Borderless Thai Hook & Guard Punchline Subtitles
    const subs = [
      {
        id: "hook",
        text: "กล้องวงจรปิดจับภาพโจรบุกออฟฟิศตอนตี 2...",
        yCenter: 320,
        fontSize: 42,
        color: "#FFE88A",
        stroke: 10,
      },
      {
        id: "guard",
        text: "“เดี๋ยวนะ... โน้ตบุ๊กสามหมื่นมันไม่เอา\nมันเอาแต่พาวเวอร์แบงค์บริษัท?!”",
        yCenter: 1495,
        fontSize: 44,
        color: "#FFFFFF",
        stroke: 11,
      },
    ];
    for (const s of subs) {
      const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
        ${fontCss}
        .wrap {
          position: absolute; left: 48px; right: 48px; top: ${s.yCenter}px;
          transform: translateY(-50%); display: flex; justify-content: center;
        }
        .txt {
          max-width: 970px; text-align: center; white-space: pre-line;
          color: ${s.color}; font-size: ${s.fontSize}px; font-weight: 700; line-height: 1.42;
          -webkit-text-stroke: ${s.stroke}px rgba(8, 10, 12, 0.94);
          paint-order: stroke fill;
          text-shadow: 0 5px 18px rgba(0, 0, 0, 0.78);
        }
      </style></head><body><div class="wrap"><div class="txt">${s.text}</div></div></body></html>`;
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(OV_DIR, `ep12_${s.id}.png`), omitBackground: true, type: "png" });
    }

    // 3. Dark Minimalist Agency End-Card (1080x1920)
    const badgeUri = await imgDataUri("D:\\youtube short\\forupremium\\branding\\foru_overlay_badge.png", "image/png");
    const endHtml = `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
      ${fontCss}
      body { background: radial-gradient(circle at 50% 34%, #1a2f24 0%, #0e1a14 58%, #09100c 100%); }
      .card {
        position: absolute; inset: 0;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 0 54px; text-align: center;
      }
      .logo { width: 310px; margin-bottom: 44px; filter: drop-shadow(0 12px 28px rgba(0,0,0,0.45)); }
      .rule {
        width: 112px; height: 3.5px; border-radius: 2px;
        background: linear-gradient(90deg, rgba(214,178,108,0.2), #d6b26c, rgba(214,178,108,0.2));
        margin-bottom: 34px;
      }
      .headline { color: #f4dfad; font-size: 50px; font-weight: 700; line-height: 1.38; text-shadow: 0 4px 18px rgba(0,0,0,0.5); }
      .subhead { margin-top: 16px; color: #eef3ef; font-size: 36px; font-weight: 500; line-height: 1.44; }
      .cta-pill {
        margin-top: 46px; padding: 20px 52px 22px; border-radius: 999px;
        background: rgba(34, 72, 48, 0.96); border: 2.5px solid #d6b26c;
        box-shadow: 0 14px 34px rgba(0, 0, 0, 0.42);
        color: #fffdf8; font-size: 38px; font-weight: 600; line-height: 1.3;
      }
      .website { margin-top: 26px; color: rgba(232, 218, 186, 0.92); font-size: 32px; font-weight: 400; letter-spacing: 0.04em; }
    </style></head><body>
      <div class="card">
        <img class="logo" src="${badgeUri}" />
        <div class="rule"></div>
        <div class="headline">ของพรีเมียมที่แม้แต่โจรยังหยิบก่อนโน้ตบุ๊ก</div>
        <div class="subhead">รับผลิตพาวเวอร์แบงค์ สกรีนเปลี่ยนเป็นโลโก้บริษัทคุณได้</div>
        <div class="cta-pill">FORU Premiums  |  LINE @forupremium</div>
        <div class="website">forupremium.com</div>
      </div>
    </body></html>`;
    await page.setContent(endHtml, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OV_DIR, "ep12_cctv_endcard.png"), omitBackground: false, type: "png" });
    console.log("Rendered CCTV HUD, Thai subtitles, and Agency End-Card.");
  } finally {
    await browser.close();
  }
}

main();
