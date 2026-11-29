// World Tales (Thai GeoGlobeTales-Style Channel) — Official YouTube Banner & Branding Renderer
// Mandatory Rule Compliance (d:\youtube short\AGENTS.md):
//   - ZERO Python Pillow Thai text rendering
//   - 100% Headless Chromium (HarfBuzz/DirectWrite) + IBM Plex Sans Thai
//   - Generates 2560x1440 YouTube Banners (< 6 MB JPEG + PNG) with strict 1546x423 all-device Safe Area,
//     800x800 Avatar, 150x150 Watermark, and zoomed QA crops for visual inspection.

import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("D:\\youtube short\\flow-mcp\\flow-mcp\\server\\node_modules\\playwright-core");

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const FONTS_DIR = "D:\\youtube short\\forupremium\\branding\\fonts";
const WORLD_DIR = "D:\\youtube short\\world_tales";
const OUT_DIR = path.join(WORLD_DIR, "branding");

const cliNameArg = process.argv.find((a) => a.startsWith("--channel-name="));
const CUSTOM_BADGE_TEXT = cliNameArg
  ? cliNameArg.split("=").slice(1).join("=").trim()
  : "HETORIS · สารคดีแผนที่ & ประวัติศาสตร์โลก";

async function fileToDataUri(filePath, mime) {
  const buf = await fs.readFile(filePath);
  return `data:${mime};base64,${buf.toString("base64")}`;
}

async function loadAssets(avatarRawPath) {
  const spritesDir = path.join(WORLD_DIR, "public", "sprites");
  const mapsDir = path.join(WORLD_DIR, "public", "maps");
  const [
    reg,
    med,
    semi,
    bold,
    avatarUri,
    mapVintageUri,
    mapSatUri,
    spNapoleon,
    spTuring,
    spCaravel,
    spRocket,
    spTulip,
    spScroll,
  ] = await Promise.all([
    fileToDataUri(path.join(FONTS_DIR, "IBMPlexSansThai-Regular.ttf"), "font/ttf"),
    fileToDataUri(path.join(FONTS_DIR, "IBMPlexSansThai-Medium.ttf"), "font/ttf"),
    fileToDataUri(path.join(FONTS_DIR, "IBMPlexSansThai-SemiBold.ttf"), "font/ttf"),
    fileToDataUri(path.join(FONTS_DIR, "IBMPlexSansThai-Bold.ttf"), "font/ttf"),
    fileToDataUri(avatarRawPath, avatarRawPath.endsWith(".png") ? "image/png" : "image/jpeg"),
    fileToDataUri(path.join(mapsDir, "world_vintage_2k.jpg"), "image/jpeg"),
    fileToDataUri(path.join(mapsDir, "world_satellite_2k.jpg"), "image/jpeg"),
    fileToDataUri(path.join(spritesDir, "la_napoleon.png"), "image/png"),
    fileToDataUri(path.join(spritesDir, "cp_turing.png"), "image/png"),
    fileToDataUri(path.join(spritesDir, "td_caravel.png"), "image/png"),
    fileToDataUri(path.join(spritesDir, "cp_apollo_rocket.png"), "image/png"),
    fileToDataUri(path.join(spritesDir, "tm_tulip_augustus.png"), "image/png"),
    fileToDataUri(path.join(spritesDir, "td_scroll_1494.png"), "image/png"),
  ]);
  return {
    reg,
    med,
    semi,
    bold,
    avatarUri,
    mapVintageUri,
    mapSatUri,
    spNapoleon,
    spTuring,
    spCaravel,
    spRocket,
    spTulip,
    spScroll,
  };
}

const COMPASS_SVG = (strokeColor) => `<svg viewBox="0 0 120 120" width="84" height="84" fill="none">
  <circle cx="60" cy="60" r="52" stroke="${strokeColor}" stroke-width="1.4" stroke-dasharray="4 4"/>
  <circle cx="60" cy="60" r="40" stroke="${strokeColor}" stroke-width="1.2"/>
  <polygon points="60,8 68,52 60,44 52,52" fill="${strokeColor}"/>
  <polygon points="60,112 68,68 60,76 52,68" fill="${strokeColor}" opacity="0.55"/>
  <polygon points="8,60 52,52 44,60 52,68" fill="${strokeColor}" opacity="0.55"/>
  <polygon points="112,60 68,52 76,60 68,68" fill="${strokeColor}" opacity="0.55"/>
  <circle cx="60" cy="60" r="5" fill="${strokeColor}"/>
</svg>`;

const PLAY_ICON_SVG = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
  <path d="M8 5.14v13.72a1 1 0 0 0 1.55.83l10.5-6.86a1 1 0 0 0 0-1.66L9.55 4.31A1 1 0 0 0 8 5.14Z"/>
</svg>`;

const ROUTE_ARCS_SVG = `<svg viewBox="0 0 2560 480" width="2560" height="480" fill="none" style="position:absolute;inset:0;pointer-events:none;z-index:1;">
  <path d="M 420 390 Q 1120 70 1470 255 T 2180 140" stroke="rgba(244, 198, 98, 0.28)" stroke-width="2.4" stroke-dasharray="10 9"/>
  <path d="M 1180 110 Q 1390 340 1760 175" stroke="rgba(255, 112, 82, 0.24)" stroke-width="2.2" stroke-dasharray="7 8"/>
  <circle cx="1365" cy="188" r="6" fill="#f7c95c" opacity="0.8"/>
  <circle cx="1470" cy="255" r="7" fill="#ff6b4a" opacity="0.85"/>
  <circle cx="1760" cy="175" r="6" fill="#f7c95c" opacity="0.8"/>
</svg>`;

function sharedCss(a) {
  return `
    @font-face { font-family: 'WorldThai'; src: url('${a.reg}') format('truetype'); font-weight: 400; font-style: normal; }
    @font-face { font-family: 'WorldThai'; src: url('${a.med}') format('truetype'); font-weight: 500; font-style: normal; }
    @font-face { font-family: 'WorldThai'; src: url('${a.semi}') format('truetype'); font-weight: 600; font-style: normal; }
    @font-face { font-family: 'WorldThai'; src: url('${a.bold}') format('truetype'); font-weight: 700; font-style: normal; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 2560px;
      height: 1440px;
      overflow: hidden;
      font-family: 'WorldThai', sans-serif;
      -webkit-font-smoothing: antialiased;
      text-rendering: geometricPrecision;
      font-feature-settings: "kern" 1, "liga" 1, "mark" 1, "mkmk" 1;
    }
  `;
}

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Variant 1: Dark Royal Cartographic Atlas (Recommended Primary Banner)
function buildDarkAtlasHtml(a) {
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
    ${sharedCss(a)}

    .canvas {
      position: relative;
      width: 2560px;
      height: 1440px;
      background: #081523;
      overflow: hidden;
    }

    /* Full-bleed satellite + vintage relief world map backdrop for TV */
    .tv-map-bg {
      position: absolute;
      inset: 0;
      background-image: url('${a.mapSatUri}');
      background-size: cover;
      background-position: center;
      opacity: 0.28;
      filter: contrast(1.12) saturate(1.15);
    }
    .tv-vignette {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(ellipse 1400px 680px at 50% 50%, rgba(16, 48, 76, 0.35) 0%, rgba(7, 19, 32, 0.88) 78%, #06101b 100%);
    }
    .graticule {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(235, 194, 108, 0.065) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(235, 194, 108, 0.065) 1px, transparent 1px);
      background-size: 96px 96px;
    }

    /* TV Top Band (y: 0..476) */
    .tv-top {
      position: absolute;
      left: 110px; right: 110px; top: 74px; height: 356px;
      border-top: 1.5px solid rgba(235, 194, 108, 0.28);
      border-left: 1px solid rgba(235, 194, 108, 0.16);
      border-right: 1px solid rgba(235, 194, 108, 0.16);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      z-index: 2;
    }
    .tv-kicker {
      font-size: 22px;
      font-weight: 600;
      letter-spacing: 0.28em;
      color: #f0c975;
    }
    .tv-rule {
      width: 96px; height: 2px;
      background: linear-gradient(90deg, transparent, #f0c975, transparent);
    }
    .tv-sub {
      font-size: 28px;
      font-weight: 400;
      color: rgba(246, 241, 229, 0.86);
    }

    /* TV Bottom Band (y: 964..1440) */
    .tv-bottom {
      position: absolute;
      left: 110px; right: 110px; bottom: 74px; height: 356px;
      border-bottom: 1.5px solid rgba(235, 194, 108, 0.28);
      border-left: 1px solid rgba(235, 194, 108, 0.16);
      border-right: 1px solid rgba(235, 194, 108, 0.16);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 54px;
      z-index: 2;
    }
    .era-item { text-align: center; }
    .era-year {
      font-size: 44px;
      font-weight: 700;
      color: #f4cd78;
      line-height: 1.15;
    }
    .era-label {
      margin-top: 6px;
      font-size: 21px;
      font-weight: 400;
      color: rgba(246, 241, 229, 0.82);
    }
    .era-div {
      width: 1px; height: 60px;
      background: linear-gradient(180deg, transparent, rgba(240, 201, 117, 0.45), transparent);
    }

    /* Gold Brass Trim Bars framing the Desktop Strip (y=476 and y=960) */
    .brass-trim {
      position: absolute;
      left: 0; width: 2560px; height: 4px;
      background: linear-gradient(90deg, #6e501c 0%, #f1cc7a 24%, #b58835 50%, #f1cc7a 76%, #6e501c 100%);
      z-index: 6;
    }
    .brass-top { top: 476px; }
    .brass-bot { top: 960px; }

    /* Main Desktop & Mobile Strip (y=480..960, height=480px; YouTube crop is y=508.5..931.5) */
    .hero-band {
      position: absolute;
      left: 0; top: 480px;
      width: 2560px; height: 480px;
      background:
        radial-gradient(ellipse 980px 420px at 67% 50%, rgba(34, 88, 126, 0.52) 0%, rgba(11, 29, 48, 0.1) 65%, transparent 100%),
        radial-gradient(ellipse 860px 420px at 36% 50%, rgba(26, 62, 94, 0.48) 0%, transparent 72%),
        linear-gradient(90deg, #071320 0%, #0d2238 22%, #102a45 52%, #0d2238 80%, #071320 100%);
      overflow: hidden;
      z-index: 4;
    }
    .hero-map-overlay {
      position: absolute;
      inset: 0;
      background-image: url('${a.mapVintageUri}');
      background-size: 2100px auto;
      background-position: 62% 46%;
      opacity: 0.16;
      mix-blend-mode: screen;
      filter: contrast(1.2);
    }

    /* Desktop Left Wing (x: 48..336 — safely outside Tablet x=352.5) */
    .wing-left {
      position: absolute;
      left: 48px; top: 64px;
      width: 288px; height: 352px;
      padding-left: 18px;
      border-left: 2px solid rgba(240, 201, 117, 0.45);
      display: flex;
      flex-direction: column;
      justify-content: center;
      z-index: 5;
    }
    .wing-kicker {
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.18em;
      color: #f0c975;
    }
    .wing-heading {
      margin-top: 8px;
      font-size: 23px;
      font-weight: 700;
      color: #ffffff;
      line-height: 1.35;
    }
    .wing-bar {
      margin: 14px 0;
      width: 44px; height: 2px;
      background: #f0c975;
    }
    .wing-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 16px;
      font-weight: 500;
      color: rgba(242, 238, 228, 0.88);
      line-height: 1.4;
    }
    .wing-list div {
      display: flex;
      align-items: center;
      gap: 9px;
    }
    .wing-dot {
      width: 6px; height: 6px;
      border-radius: 50%;
      background: #f0c975;
      flex-shrink: 0;
    }

    /* Desktop Right Wing (x: 2224..2512 — safely outside Tablet x=2207.5) */
    .wing-right {
      position: absolute;
      right: 48px; top: 64px;
      width: 288px; height: 352px;
      padding-right: 18px;
      border-right: 2px solid rgba(240, 201, 117, 0.45);
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 16px;
      z-index: 5;
    }
    .feat-row {
      display: flex;
      align-items: baseline;
      gap: 11px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(240, 201, 117, 0.16);
    }
    .feat-row:last-child { border-bottom: none; padding-bottom: 0; }
    .feat-num {
      font-size: 16px;
      font-weight: 700;
      color: #f0c975;
      flex-shrink: 0;
    }
    .feat-title {
      font-size: 18.5px;
      font-weight: 700;
      color: #ffffff;
      line-height: 1.35;
    }
    .feat-desc {
      margin-top: 2px;
      font-size: 15px;
      font-weight: 400;
      color: rgba(235, 231, 220, 0.78);
      line-height: 1.38;
    }

    /* =======================================================================
       ALL-DEVICES / MOBILE SAFE AREA: x = 507..2053 (1546px), y = 28.5..451.5 (423px)
       ======================================================================= */
    .safe-area {
      position: absolute;
      left: 507px;
      top: 28px;
      width: 1546px;
      height: 423px;
      padding: 18px 42px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      z-index: 5;
    }

    .copy-col {
      width: 890px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .brand-row {
      display: flex;
      align-items: center;
      gap: 18px;
    }
    .avatar-ring {
      width: 84px;
      height: 84px;
      border-radius: 50%;
      padding: 3px;
      background: linear-gradient(135deg, #fbe094 0%, #b88428 50%, #f5cf76 100%);
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.45);
      flex-shrink: 0;
    }
    .avatar-ring img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }
    .category-pill {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 8px 20px 9px;
      border-radius: 999px;
      background: rgba(240, 201, 117, 0.14);
      border: 1.5px solid rgba(240, 201, 117, 0.52);
      color: #fae099;
      font-size: 21px;
      font-weight: 600;
      line-height: 1.3;
    }
    .pill-dot {
      width: 9px; height: 9px;
      border-radius: 50%;
      background: #ff5c42;
      box-shadow: 0 0 10px #ff5c42;
    }

    .headline {
      margin-top: 13px;
      font-size: 54px;
      font-weight: 700;
      line-height: 1.25;
      color: #ffffff;
      text-shadow: 0 4px 18px rgba(0, 0, 0, 0.5);
    }
    .headline .gold-hl {
      color: #ffd369;
    }

    .pillars-line {
      margin-top: 10px;
      font-size: 23px;
      font-weight: 500;
      color: rgba(244, 240, 230, 0.92);
      line-height: 1.42;
    }
    .pillars-line strong {
      color: #ffd369;
      font-weight: 700;
    }

    .cta-row {
      margin-top: 16px;
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .cta-sub {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 10px 24px 11px;
      border-radius: 999px;
      background: linear-gradient(135deg, #d93829 0%, #b52216 100%);
      border: 1.5px solid rgba(255, 214, 138, 0.72);
      box-shadow: 0 8px 22px rgba(217, 56, 41, 0.35);
      color: #ffffff;
      font-size: 22px;
      font-weight: 700;
      line-height: 1.25;
    }
    .cta-tag {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px 11px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.09);
      border: 1.5px solid rgba(240, 201, 117, 0.38);
      color: #f7ebd2;
      font-size: 20.5px;
      font-weight: 600;
      line-height: 1.25;
    }

    /* Right StudioSprite Collage Showcase inside Safe Area (546 x 380) */
    .showcase-col {
      position: relative;
      width: 546px;
      height: 382px;
      flex-shrink: 0;
    }
    .atlas-disc {
      position: absolute;
      left: 36px;
      top: 16px;
      width: 476px;
      height: 350px;
      border-radius: 26px;
      background-image:
        linear-gradient(180deg, rgba(16, 38, 60, 0.18) 0%, rgba(10, 25, 42, 0.65) 100%),
        url('${a.mapVintageUri}');
      background-size: cover;
      background-position: center;
      border: 2.5px solid #e6be6a;
      box-shadow:
        0 18px 38px rgba(0, 0, 0, 0.52),
        inset 0 0 0 6px rgba(255, 248, 228, 0.16);
      overflow: hidden;
    }
    .year-chip {
      position: absolute;
      padding: 4px 13px 5px;
      border-radius: 999px;
      background: #142234;
      border: 1.5px solid #f2ca74;
      color: #ffd875;
      font-size: 17px;
      font-weight: 700;
      box-shadow: 0 6px 14px rgba(0,0,0,0.4);
      z-index: 6;
    }
    .yc-1 { left: 18px; top: 28px; transform: rotate(-4deg); }
    .yc-2 { right: 14px; top: 24px; transform: rotate(4deg); }

    .sp {
      position: absolute;
      object-fit: contain;
      filter: drop-shadow(0 10px 16px rgba(0, 0, 0, 0.48));
    }
    .sp-caravel { width: 158px; height: 158px; left: 22px; top: 82px; transform: rotate(-5deg); z-index: 3; }
    .sp-rocket  { width: 164px; height: 186px; right: 16px; top: 52px; transform: rotate(9deg); z-index: 3; }
    .sp-napoleon { width: 205px; height: 245px; left: 112px; bottom: 8px; z-index: 5; }
    .sp-turing   { width: 196px; height: 236px; right: 86px; bottom: 8px; z-index: 4; }
    .sp-tulip    { width: 108px; height: 126px; left: 36px; bottom: 14px; transform: rotate(-8deg); z-index: 6; }
    .sp-scroll   { width: 118px; height: 118px; right: 20px; bottom: 14px; transform: rotate(7deg); z-index: 6; }
  </style></head><body>
    <div class="canvas">
      <div class="tv-map-bg"></div>
      <div class="tv-vignette"></div>
      <div class="graticule"></div>

      <!-- TV Top Band -->
      <div class="tv-top">
        ${COMPASS_SVG("rgba(240,201,117,0.82)")}
        <div class="tv-kicker">HETORIS &nbsp;·&nbsp; WORLD HISTORY &nbsp;·&nbsp; GEOPOLITICS &nbsp;·&nbsp; SCIENCE &amp; TECH</div>
        <div class="tv-rule"></div>
        <div class="tv-sub">เจาะลึกทุกเหตุการณ์เปลี่ยนโลก สงคราม สนธิสัญญา วิกฤตเศรษฐกิจ และเทคโนโลยี ผ่านแผนที่ 3 มิติ</div>
      </div>

      <div class="brass-trim brass-top"></div>

      <!-- Main Hero Strip (Desktop + Tablet + Mobile Safe Area) -->
      <div class="hero-band">
        <div class="hero-map-overlay"></div>
        ${ROUTE_ARCS_SVG}

        <!-- Desktop Left Wing -->
        <div class="wing-left">
          <div class="wing-kicker">WORLD TOPICS</div>
          <div class="wing-heading">6 หมวดเรื่องเล่า<br>จุดเปลี่ยนโลก</div>
          <div class="wing-bar"></div>
          <div class="wing-list">
            <div><span class="wing-dot"></span>สงครามโลกครั้งที่ 1 &amp; 2</div>
            <div><span class="wing-dot"></span>สนธิสัญญา &amp; ดีลซื้อแผ่นดิน</div>
            <div><span class="wing-dot"></span>วิกฤตฟองสบู่ &amp; เศรษฐกิจ</div>
            <div><span class="wing-dot"></span>โรคระบาด &amp; เทคโนโลยีเปลี่ยนโลก</div>
          </div>
        </div>

        <!-- Desktop Right Wing -->
        <div class="wing-right">
          <div class="feat-row">
            <div class="feat-num">01</div>
            <div>
              <div class="feat-title">แผนที่ภูมิประเทศ 3 มิติ</div>
              <div class="feat-desc">เห็นเส้นพรมแดนและสมรภูมิจริงชัดเจน</div>
            </div>
          </div>
          <div class="feat-row">
            <div class="feat-num">02</div>
            <div>
              <div class="feat-title">งานวาดคาแรกเตอร์ละเอียด</div>
              <div class="feat-desc">ถ่ายทอดอารมณ์บุคคลสำคัญในประวัติศาสตร์</div>
            </div>
          </div>
          <div class="feat-row">
            <div class="feat-num">03</div>
            <div>
              <div class="feat-title">เข้าใจง่ายใน 60–90 วินาที</div>
              <div class="feat-desc">ย่อยเรื่องยากให้สนุก ดูเพลินได้ทุกวัน</div>
            </div>
          </div>
        </div>

        <!-- CORE SAFE AREA (1546 x 423) -->
        <div class="safe-area">
          <div class="copy-col">
            <div class="brand-row">
              <div class="avatar-ring">
                <img src="${a.avatarUri}" alt="Channel Emblem" />
              </div>
              <div class="category-pill">
                <span class="pill-dot"></span>
                <span>${escapeHtml(CUSTOM_BADGE_TEXT)}</span>
              </div>
            </div>

            <div class="headline">
              พลิกแผนที่ <span class="gold-hl">ย้อนจุดเปลี่ยนโลก</span><br>
              เข้าใจง่าย สนุก ในคลิปเดียว!
            </div>

            <div class="pillars-line">
              สงครามโลก · สนธิสัญญา · วิกฤตฟองสบู่ · โรคระบาด · <strong>วิวัฒนการเทคโนโลยี</strong>
            </div>

            <div class="cta-row">
              <div class="cta-sub">
                ${PLAY_ICON_SVG}
                <span>กดติดตามชมเรื่องเล่าใหม่ทุกสัปดาห์</span>
              </div>
              <div class="cta-tag">
                <span>@hetoris-frank · แผนที่ 3 มิติ</span>
              </div>
            </div>
          </div>

          <div class="showcase-col">
            <div class="atlas-disc"></div>
            <div class="year-chip yc-1">ค.ศ. 1494 · 1914</div>
            <div class="year-chip yc-2">1969 · ยุค AI</div>
            <img class="sp sp-caravel" src="${a.spCaravel}" alt="" />
            <img class="sp sp-rocket" src="${a.spRocket}" alt="" />
            <img class="sp sp-turing" src="${a.spTuring}" alt="" />
            <img class="sp sp-napoleon" src="${a.spNapoleon}" alt="" />
            <img class="sp sp-tulip" src="${a.spTulip}" alt="" />
            <img class="sp sp-scroll" src="${a.spScroll}" alt="" />
          </div>
        </div>
      </div>

      <div class="brass-trim brass-bot"></div>

      <!-- TV Bottom Band -->
      <div class="tv-bottom">
        <div class="era-item">
          <div class="era-year">1494</div>
          <div class="era-label">เส้นแบ่งครึ่งโลก</div>
        </div>
        <div class="era-div"></div>
        <div class="era-item">
          <div class="era-year">1637</div>
          <div class="era-label">วิกฤตฟองสบู่ทิวลิป</div>
        </div>
        <div class="era-div"></div>
        <div class="era-item">
          <div class="era-year">1867</div>
          <div class="era-label">ดีลซื้ออะแลสกา</div>
        </div>
        <div class="era-div"></div>
        <div class="era-item">
          <div class="era-year">1914</div>
          <div class="era-label">จุดชนวนสงครามโลก</div>
        </div>
        <div class="era-div"></div>
        <div class="era-item">
          <div class="era-year">1969–AI</div>
          <div class="era-label">จากอะพอลโลสู่ชิปในมือ</div>
        </div>
      </div>
    </div>
  </body></html>`;
}

// Variant 2: Warm Vintage Parchment & Prussian Ink Atlas
function buildParchmentAtlasHtml(a) {
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
    ${sharedCss(a)}

    .canvas {
      position: relative;
      width: 2560px;
      height: 1440px;
      background: #142232;
      overflow: hidden;
    }
    .tv-map {
      position: absolute;
      inset: 0;
      background-image: url('${a.mapVintageUri}');
      background-size: cover;
      background-position: center;
      opacity: 0.22;
    }
    .tv-shade {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(14,26,40,0.88) 0%, rgba(20,36,54,0.75) 50%, rgba(12,23,36,0.92) 100%);
    }
    .tv-top {
      position: absolute;
      left: 0; right: 0; top: 165px;
      display: flex; flex-direction: column; align-items: center; gap: 14px;
      z-index: 2;
    }
    .tv-top .k { font-size: 22px; font-weight: 600; letter-spacing: 0.26em; color: #edd08c; }
    .tv-top .s { font-size: 28px; font-weight: 400; color: rgba(249,244,232,0.86); }

    .brass-trim {
      position: absolute;
      left: 0; width: 2560px; height: 5px;
      background: linear-gradient(90deg, #7c5b22 0%, #efd087 28%, #a97c2f 50%, #efd087 72%, #7c5b22 100%);
      z-index: 6;
    }
    .bt { top: 475px; }
    .bb { top: 960px; }

    .hero-band {
      position: absolute;
      left: 0; top: 480px;
      width: 2560px; height: 480px;
      background:
        radial-gradient(ellipse 1000px 430px at 50% 50%, rgba(255,252,244,0.95) 0%, rgba(245,236,217,0.86) 72%, #e6d7b8 100%);
      overflow: hidden;
      z-index: 4;
    }
    .hero-map-tex {
      position: absolute;
      inset: 0;
      background-image: url('${a.mapVintageUri}');
      background-size: 2200px auto;
      background-position: center 48%;
      opacity: 0.14;
      mix-blend-mode: multiply;
    }
    .safe-area {
      position: absolute;
      left: 507px; top: 28px;
      width: 1546px; height: 423px;
      padding: 18px 42px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      z-index: 5;
    }
    .copy-col { width: 890px; display: flex; flex-direction: column; justify-content: center; }
    .brand-row { display: flex; align-items: center; gap: 18px; }
    .avatar-ring {
      width: 84px; height: 84px; border-radius: 50%; padding: 3px;
      background: linear-gradient(135deg, #b88428, #f2cf78, #8c6118);
      box-shadow: 0 8px 18px rgba(20, 34, 50, 0.22);
    }
    .avatar-ring img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; display: block; }
    .category-pill {
      display: inline-flex; align-items: center; gap: 10px;
      padding: 8px 20px 9px; border-radius: 999px;
      background: rgba(20, 36, 56, 0.08);
      border: 1.5px solid rgba(156, 114, 40, 0.48);
      color: #162a42; font-size: 21px; font-weight: 700; line-height: 1.3;
    }
    .pill-dot { width: 9px; height: 9px; border-radius: 50%; background: #c23022; }
    .headline {
      margin-top: 13px;
      font-size: 54px; font-weight: 700; line-height: 1.25;
      color: #13253a;
    }
    .headline .crimson { color: #b52b1e; }
    .pillars-line {
      margin-top: 10px;
      font-size: 23px; font-weight: 500; color: #364554; line-height: 1.42;
    }
    .pillars-line strong { color: #13253a; font-weight: 700; }
    .cta-row { margin-top: 16px; display: flex; align-items: center; gap: 14px; }
    .cta-sub {
      display: inline-flex; align-items: center; gap: 10px;
      padding: 10px 24px 11px; border-radius: 999px;
      background: linear-gradient(135deg, #162c46 0%, #214063 100%);
      border: 1.5px solid #c99c42;
      color: #fffdf7; font-size: 22px; font-weight: 700; line-height: 1.25;
    }
    .cta-tag {
      display: inline-flex; align-items: center;
      padding: 10px 20px 11px; border-radius: 999px;
      background: rgba(255,255,255,0.85);
      border: 1.5px solid rgba(20, 36, 56, 0.22);
      color: #162c46; font-size: 20.5px; font-weight: 600; line-height: 1.25;
    }
    .showcase-col { position: relative; width: 546px; height: 382px; flex-shrink: 0; }
    .atlas-disc {
      position: absolute; left: 36px; top: 16px; width: 476px; height: 350px;
      border-radius: 26px;
      background-image: url('${a.mapSatUri}');
      background-size: cover; background-position: center;
      border: 3px solid #1a314c;
      box-shadow: 0 16px 32px rgba(20, 34, 50, 0.22);
    }
    .sp { position: absolute; object-fit: contain; filter: drop-shadow(0 10px 14px rgba(15, 25, 38, 0.36)); }
    .sp-caravel  { width: 158px; height: 158px; left: 22px; top: 82px; transform: rotate(-5deg); z-index: 3; }
    .sp-rocket   { width: 164px; height: 186px; right: 16px; top: 52px; transform: rotate(9deg); z-index: 3; }
    .sp-napoleon { width: 205px; height: 245px; left: 112px; bottom: 8px; z-index: 5; }
    .sp-turing   { width: 196px; height: 236px; right: 86px; bottom: 8px; z-index: 4; }
    .sp-tulip    { width: 108px; height: 126px; left: 36px; bottom: 14px; transform: rotate(-8deg); z-index: 6; }
    .sp-scroll   { width: 118px; height: 118px; right: 20px; bottom: 14px; transform: rotate(7deg); z-index: 6; }
  </style></head><body>
    <div class="canvas">
      <div class="tv-map"></div>
      <div class="tv-shade"></div>
      <div class="tv-top">
        <div class="k">HISTORICAL ATLAS &nbsp;·&nbsp; WORLD STORIES IN 60 SECONDS</div>
        <div class="s">สารคดีแผนที่ ประวัติศาสตร์ เศรษฐกิจ และวิทยาศาสตร์ระดับสตูดิโอ</div>
      </div>
      <div class="brass-trim bt"></div>
      <div class="hero-band">
        <div class="hero-map-tex"></div>
        <div class="safe-area">
          <div class="copy-col">
            <div class="brand-row">
              <div class="avatar-ring"><img src="${a.avatarUri}" alt="Channel Emblem" /></div>
              <div class="category-pill"><span class="pill-dot"></span><span>${escapeHtml(CUSTOM_BADGE_TEXT)}</span></div>
            </div>
            <div class="headline">
              พลิกแผนที่ <span class="crimson">ย้อนจุดเปลี่ยนโลก</span><br>
              เข้าใจง่าย สนุก ในคลิปเดียว!
            </div>
            <div class="pillars-line">
              สงครามโลก · สนธิสัญญา · วิกฤตฟองสบู่ · โรคระบาด · <strong>วิวัฒนการเทคโนโลยี</strong>
            </div>
            <div class="cta-row">
              <div class="cta-sub">${PLAY_ICON_SVG}<span>กดติดตามชมเรื่องเล่าใหม่ทุกสัปดาห์</span></div>
              <div class="cta-tag"><span>แผนที่ 3 มิติ · พากย์ไทยเข้าใจง่าย</span></div>
            </div>
          </div>
          <div class="showcase-col">
            <div class="atlas-disc"></div>
            <img class="sp sp-caravel" src="${a.spCaravel}" alt="" />
            <img class="sp sp-rocket" src="${a.spRocket}" alt="" />
            <img class="sp sp-turing" src="${a.spTuring}" alt="" />
            <img class="sp sp-napoleon" src="${a.spNapoleon}" alt="" />
            <img class="sp sp-tulip" src="${a.spTulip}" alt="" />
            <img class="sp sp-scroll" src="${a.spScroll}" alt="" />
          </div>
        </div>
      </div>
      <div class="brass-trim bb"></div>
    </div>
  </body></html>`;
}

async function main() {
  const avatarArg = process.argv.find((a) => a.startsWith("--avatar="));
  const avatarRawPath = avatarArg
    ? avatarArg.split("=").slice(1).join("=").trim()
    : path.join(OUT_DIR, "world_tales_avatar_source.jpg");

  await fs.mkdir(OUT_DIR, { recursive: true });
  const assets = await loadAssets(avatarRawPath);

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--disable-gpu", "--font-render-hinting=none"],
  });

  try {
    // 1. Render 2560x1440 Banners + QA Safe-Area & Thai Typography Crops
    const page = await browser.newPage({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 1 });

    await page.setContent(buildDarkAtlasHtml(assets), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    const darkJpg = path.join(OUT_DIR, "world_tales_banner_dark_atlas.jpg");
    const darkPng = path.join(OUT_DIR, "world_tales_banner_dark_atlas.png");
    const qaSafe = path.join(OUT_DIR, "qa_banner_mobile_safe_area.png");
    const qaThaiZoom = path.join(OUT_DIR, "qa_banner_thai_typography_zoom.png");

    await page.screenshot({ path: darkJpg, type: "jpeg", quality: 92 });
    await page.screenshot({ path: darkPng, type: "png" });
    // Exact 1546x423 Mobile/All-Devices Safe Area crop!
    await page.screenshot({
      path: qaSafe,
      type: "png",
      clip: { x: 507, y: 508, width: 1546, height: 423 },
    });
    // Tight zoom on Thai text block for tone-mark & vowel-stack QA!
    await page.screenshot({
      path: qaThaiZoom,
      type: "png",
      clip: { x: 535, y: 520, width: 910, height: 400 },
    });

    // Variant 2: Warm Vintage Parchment
    await page.setContent(buildParchmentAtlasHtml(assets), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const parchJpg = path.join(OUT_DIR, "world_tales_banner_parchment_vintage.jpg");
    await page.screenshot({ path: parchJpg, type: "jpeg", quality: 92 });
    await page.close();

    // 2. Render crisp 800x800 Profile Avatar & 150x150 Video Watermark
    const avPage = await browser.newPage({ viewport: { width: 800, height: 800 }, deviceScaleFactor: 1 });
    await avPage.setContent(
      `<!doctype html><html><head><style>
        * { margin:0; padding:0; box-sizing:border-box; }
        body {
          width:800px; height:800px; overflow:hidden;
          background: radial-gradient(circle at 50% 45%, #163756 0%, #091829 75%, #050e18 100%);
          display:flex; align-items:center; justify-content:center;
        }
        img { width:800px; height:800px; object-fit:cover; display:block; }
      </style></head><body><img src="${assets.avatarUri}" /></body></html>`,
      { waitUntil: "networkidle" }
    );
    const avatarOutPng = path.join(OUT_DIR, "world_tales_avatar_800.png");
    const avatarOutJpg = path.join(OUT_DIR, "world_tales_avatar_800.jpg");
    await avPage.screenshot({ path: avatarOutPng, type: "png" });
    await avPage.screenshot({ path: avatarOutJpg, type: "jpeg", quality: 95 });
    await avPage.close();

    const wmPage = await browser.newPage({ viewport: { width: 150, height: 150 }, deviceScaleFactor: 1 });
    await wmPage.setContent(
      `<!doctype html><html><head><style>
        * { margin:0; padding:0; box-sizing:border-box; }
        html, body { width:150px; height:150px; background:transparent; display:flex; align-items:center; justify-content:center; }
        .ring {
          width:142px; height:142px; border-radius:50%; padding:4px;
          background: linear-gradient(135deg, #fbe094, #b58428);
          box-shadow: 0 4px 12px rgba(0,0,0,0.45);
        }
        .ring img { width:100%; height:100%; border-radius:50%; object-fit:cover; display:block; }
      </style></head><body><div class="ring"><img src="${assets.avatarUri}" /></div></body></html>`,
      { waitUntil: "networkidle" }
    );
    const wmOutPng = path.join(OUT_DIR, "world_tales_watermark_150.png");
    await wmPage.screenshot({ path: wmOutPng, type: "png", omitBackground: true });
    await wmPage.close();

    const stat1 = await fs.stat(darkJpg);
    const stat2 = await fs.stat(parchJpg);
    console.log(`Rendered Dark Atlas Banner: ${darkJpg} (${(stat1.size / 1024 / 1024).toFixed(2)} MB)`);
    console.log(`Rendered Parchment Banner:  ${parchJpg} (${(stat2.size / 1024 / 1024).toFixed(2)} MB)`);
    console.log(`Rendered Avatar 800x800:    ${avatarOutPng}`);
    console.log(`Rendered Watermark 150x150: ${wmOutPng}`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
