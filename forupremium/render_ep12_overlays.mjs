// Dual-language (English + Thai meaning) viral pop-up caption, End-Card, and Thumbnail renderer for EP12.
// Strictly uses Chromium HarfBuzz + IBM Plex Sans Thai (AGENTS.md mandatory Thai typography rule).

import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("D:\\youtube short\\flow-mcp\\flow-mcp\\server\\node_modules\\playwright-core");

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const FONTS_DIR = "D:\\youtube short\\forupremium\\branding\\fonts";
const EP_DIR = "D:\\youtube short\\forupremium\\episodes\\ep12_english_powerbank";
const OV_DIR = path.join(EP_DIR, "overlays");

async function fontDataUri(filename) {
  const buf = await fs.readFile(path.join(FONTS_DIR, filename));
  return `data:font/ttf;base64,${buf.toString("base64")}`;
}

async function imgDataUri(filePath, mime = "image/png") {
  const buf = await fs.readFile(filePath);
  return `data:${mime};base64,${buf.toString("base64")}`;
}

const WORDS = [
  { id: "w01", en: "This", th: "อันนี้ (ใกล้ตัว 1 ชิ้น)" },
  { id: "w02", en: "That", th: "อันนั้น (ไกลตัว 1 ชิ้น)" },
  { id: "w03", en: "These", th: "อันเหล่านี้ (ใกล้ตัวหลายชิ้น)" },
  { id: "w04", en: "Those", th: "อันเหล่านั้น (ไกลตัวหลายชิ้น)" },
  { id: "w05", en: "This one", th: "อันนี้" },
  { id: "w06", en: "The other one", th: "อีกอันหนึ่ง" },
  { id: "w07", en: "Both", th: "ทั้งสองอัน" },
  { id: "w08", en: "Either one", th: "อันไหนก็ได้" },
  { id: "w09", en: "All of them", th: "ทั้งหมดเลย" },
  { id: "w10", en: "The others", th: "อันที่เหลือ" },
  { id: "w11", en: "None of them", th: "ไม่มีเลยสักอัน" },
  { id: "w12", en: "See you next time! ✌️", th: "เจอกันคลิปหน้านะคะ!" },
];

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

    // 1. 12 Crisp Dual-Language Pop-Up Word Overlays (yCenter: 1085px -> clear of face AND clear of FORU power bank logos!)
    for (const w of WORDS) {
      const enSize = w.en.length > 14 ? 64 : 78;
      const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
        ${fontCss}
        .wrap {
          position: absolute; left: 48px; right: 48px; top: 1085px;
          transform: translateY(-50%);
          display: flex; flex-direction: column; align-items: center; text-align: center;
        }
        .en {
          color: #ffffff;
          font-size: ${enSize}px;
          font-weight: 700;
          line-height: 1.18;
          -webkit-text-stroke: 14px rgba(10, 12, 14, 0.92);
          paint-order: stroke fill;
          text-shadow: 0 6px 22px rgba(0, 0, 0, 0.72);
        }
        .th {
          margin-top: 8px;
          color: #ffe896;
          font-size: 40px;
          font-weight: 700;
          line-height: 1.35;
          -webkit-text-stroke: 9px rgba(10, 12, 14, 0.92);
          paint-order: stroke fill;
          text-shadow: 0 4px 14px rgba(0, 0, 0, 0.72);
        }
      </style></head><body><div class="wrap"><div class="en">${w.en}</div><div class="th">${w.th}</div></div></body></html>`;
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      const outPath = path.join(OV_DIR, `ep12_${w.id}.png`);
      await page.screenshot({ path: outPath, omitBackground: true, type: "png" });
    }
    console.log("Rendered 12 dual-language pop-up word PNGs.");

    // 2. Dark Minimalist Agency End-Card (1080x1920)
    const badgeUri = await imgDataUri("D:\\youtube short\\forupremium\\branding\\foru_overlay_badge.png", "image/png");
    const endHtml = `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
      ${fontCss}
      body { background: radial-gradient(circle at 50% 34%, #1a2f24 0%, #0e1a14 58%, #09100c 100%); }
      .card {
        position: absolute; inset: 0;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 0 60px; text-align: center;
      }
      .logo { width: 310px; margin-bottom: 44px; filter: drop-shadow(0 12px 28px rgba(0,0,0,0.45)); }
      .rule {
        width: 112px; height: 3.5px; border-radius: 2px;
        background: linear-gradient(90deg, rgba(214,178,108,0.2), #d6b26c, rgba(214,178,108,0.2));
        margin-bottom: 34px;
      }
      .headline { color: #f4dfad; font-size: 56px; font-weight: 700; line-height: 1.38; text-shadow: 0 4px 18px rgba(0,0,0,0.5); }
      .subhead { margin-top: 16px; color: #eef3ef; font-size: 37px; font-weight: 500; line-height: 1.44; }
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
        <div class="headline">พาวเวอร์แบงค์สกรีนโลโก้บริษัทคุณได้</div>
        <div class="subhead">รับผลิตของพรีเมียมองค์กร ครบวงจร พร้อมจัดเซต</div>
        <div class="cta-pill">FORU Premiums  |  LINE @forupremium</div>
        <div class="website">forupremium.com</div>
      </div>
    </body></html>`;
    await page.setContent(endHtml, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OV_DIR, "ep12_endcard.png"), omitBackground: false, type: "png" });
    console.log("Rendered ep12_endcard.png");

    // 3. Viral 9:16 Thumbnail using Clip 4 5-powerbank showcase frame
    const bgPath = path.join(EP_DIR, "inspect", "c4", "frame_03.jpg");
    const bgUri = await imgDataUri(bgPath, "image/jpeg");
    const thHtml = `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
      ${fontCss}
      .bg { position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; transform: scale(1.07); }
      .grad {
        position: absolute; left: 0; right: 0; top: 0; height: 640px;
        background: linear-gradient(180deg, rgba(10,16,13,0.82) 0%, rgba(10,16,13,0.45) 62%, rgba(10,16,13,0) 100%);
      }
      .wrap { position: absolute; left: 48px; right: 48px; top: 135px; text-align: center; }
      .t1 {
        color: #ffffff; font-size: 72px; font-weight: 700; line-height: 1.25;
        -webkit-text-stroke: 11px rgba(10,12,14,0.92); paint-order: stroke fill;
        text-shadow: 0 6px 20px rgba(0,0,0,0.75);
      }
      .t2 {
        margin-top: 8px; color: #ffe580; font-size: 54px; font-weight: 700; line-height: 1.3;
        -webkit-text-stroke: 9px rgba(10,12,14,0.92); paint-order: stroke fill;
        text-shadow: 0 6px 20px rgba(0,0,0,0.75);
      }
      .t3 {
        margin-top: 12px; color: #f2f6f3; font-size: 36px; font-weight: 600; line-height: 1.35;
        -webkit-text-stroke: 7px rgba(10,12,14,0.88); paint-order: stroke fill;
      }
    </style></head><body>
      <img class="bg" src="${bgUri}" />
      <div class="grad"></div>
      <div class="wrap">
        <div class="t1">จำแม่นใน 20 วิ!</div>
        <div class="t2">This • That • These • Those</div>
        <div class="t3">พาวเวอร์แบงค์สกรีนโลโก้บริษัทคุณได้</div>
      </div>
    </body></html>`;
    await page.setContent(thHtml, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "D:\\youtube short\\forupremium\\output\\ep12_english_powerbank_v1_thumb.jpg", type: "jpeg", quality: 94 });
    console.log("Rendered ep12_english_powerbank_v1_thumb.jpg");
  } finally {
    await browser.close();
  }
}

main();
