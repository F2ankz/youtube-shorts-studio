// Viral 9:16 Thumbnail Renderer for EP12 CCTV Comedy (Chromium HarfBuzz + IBM Plex Sans Thai).
import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("D:\\youtube short\\flow-mcp\\flow-mcp\\server\\node_modules\\playwright-core");

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const FONTS_DIR = "D:\\youtube short\\forupremium\\branding\\fonts";

async function fontDataUri(f) {
  return `data:font/ttf;base64,${(await fs.readFile(path.join(FONTS_DIR, f))).toString("base64")}`;
}
async function imgDataUri(p, mime = "image/jpeg") {
  return `data:${mime};base64,${(await fs.readFile(p)).toString("base64")}`;
}

async function main() {
  const [semi, bold] = await Promise.all([
    fontDataUri("IBMPlexSansThai-SemiBold.ttf"),
    fontDataUri("IBMPlexSansThai-Bold.ttf"),
  ]);
  const bgUri = await imgDataUri("D:\\youtube short\\forupremium\\episodes\\ep12_cctv_powerbank\\keyframes\\ep12a_s2_start_1400.jpg", "image/jpeg");
  const hudUri = await imgDataUri("D:\\youtube short\\forupremium\\episodes\\ep12_cctv_powerbank\\overlays\\ep12_cctv_hud.png", "image/png");

  const browser = await chromium.launch({ executablePath: CHROME_PATH, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
  try {
    const page = await (await browser.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
    const html = `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
      @font-face { font-family: 'FORUThai'; src: url('${semi}') format('truetype'); font-weight: 600; }
      @font-face { font-family: 'FORUThai'; src: url('${bold}') format('truetype'); font-weight: 700; }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; font-family: 'FORUThai', sans-serif; font-feature-settings: "kern" 1, "liga" 1, "mark" 1, "mkmk" 1; }
      .bg { position: absolute; inset: 0; width: 1080px; height: 1920px; object-fit: cover; transform: scale(1.14); }
      .hud { position: absolute; inset: 0; width: 1080px; height: 1920px; }
      .grad { position: absolute; left: 0; right: 0; top: 0; height: 680px; background: linear-gradient(180deg, rgba(6,12,15,0.82) 0%, rgba(6,12,15,0.45) 60%, rgba(6,12,15,0) 100%); }
      .wrap { position: absolute; left: 48px; right: 48px; top: 245px; text-align: center; }
      .t1 { color: #ffffff; font-size: 66px; font-weight: 700; line-height: 1.28; -webkit-text-stroke: 11px rgba(8,10,12,0.94); paint-order: stroke fill; text-shadow: 0 6px 20px rgba(0,0,0,0.8); }
      .t2 { margin-top: 4px; color: #ffe578; font-size: 74px; font-weight: 700; line-height: 1.28; -webkit-text-stroke: 11px rgba(8,10,12,0.94); paint-order: stroke fill; text-shadow: 0 6px 20px rgba(0,0,0,0.8); }
      .t3 { margin-top: 14px; color: #e8f5ee; font-size: 38px; font-weight: 600; line-height: 1.38; -webkit-text-stroke: 7px rgba(8,10,12,0.9); paint-order: stroke fill; }
    </style></head><body>
      <img class="bg" src="${bgUri}" />
      <div class="grad"></div>
      <img class="hud" src="${hudUri}" />
      <div class="wrap">
        <div class="t1">โจรบุกออฟฟิศตี 2...</div>
        <div class="t2">เมินโน้ตบุ๊ก 3 หมื่น?!</div>
        <div class="t3">แต่ฉกพาวเวอร์แบงค์สกรีนโลโก้ไปแทน</div>
      </div>
    </body></html>`;
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "D:\\youtube short\\forupremium\\output\\ep12_cctv_powerbank_v1_thumb.jpg", type: "jpeg", quality: 94 });
    console.log("Rendered ep12_cctv_powerbank_v1_thumb.jpg");
  } finally {
    await browser.close();
  }
}
main();
