// FORU Premiums — Official YouTube Channel Banner Renderer (2560x1440)
// Uses Headless Chromium (HarfBuzz/DirectWrite) + IBM Plex Sans Thai for 100% accurate Thai shaping.
// Brand assets, copy, stats, and palette grounded in https://forupremium.com/ and MASTER_PLAYBOOK.md.

import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("D:\\youtube short\\flow-mcp\\flow-mcp\\server\\node_modules\\playwright-core");

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const FONTS_DIR = "D:\\youtube short\\forupremium\\branding\\fonts";
const LOGO_PATH = "D:\\youtube short\\forupremium\\branding\\foru_logo_transparent.png";
const HERO_PRODUCTS_PATH = "D:\\youtube short\\forupremium\\branding\\hero_products_forupremium.png";
const OUT_DIR = "D:\\youtube short\\forupremium\\branding\\banner";

async function fileToDataUri(filePath, mime) {
  const buf = await fs.readFile(filePath);
  return `data:${mime};base64,${buf.toString("base64")}`;
}

async function loadAssets() {
  const [reg, med, semi, bold, logoUri, productsUri] = await Promise.all([
    fileToDataUri(path.join(FONTS_DIR, "IBMPlexSansThai-Regular.ttf"), "font/ttf"),
    fileToDataUri(path.join(FONTS_DIR, "IBMPlexSansThai-Medium.ttf"), "font/ttf"),
    fileToDataUri(path.join(FONTS_DIR, "IBMPlexSansThai-SemiBold.ttf"), "font/ttf"),
    fileToDataUri(path.join(FONTS_DIR, "IBMPlexSansThai-Bold.ttf"), "font/ttf"),
    fileToDataUri(LOGO_PATH, "image/png"),
    fileToDataUri(HERO_PRODUCTS_PATH, "image/png"),
  ]);
  return { reg, med, semi, bold, logoUri, productsUri };
}

// Authentic LINE OA icon SVG from forupremium.com
const LINE_ICON_SVG = `<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true">
  <path fill="#06C755" d="M24 6C12.95 6 4 13.22 4 22.12c0 7.98 7.09 14.65 16.68 15.91.65.14 1.54.43 1.76 1 .2.52.13 1.32.06 1.84l-.28 1.71c-.09.52-.41 2.02 1.77 1.1 2.18-.92 11.76-6.93 16.05-11.86C43.02 28.48 44 25.47 44 22.12 44 13.22 35.05 6 24 6Z"/>
  <path fill="#FFFFFF" d="M15.16 25.88h-4.37a.79.79 0 0 1-.79-.79v-6.63a.79.79 0 1 1 1.58 0v5.84h3.58a.79.79 0 1 1 0 1.58Zm3.1-.79a.79.79 0 1 1-1.58 0v-6.63a.79.79 0 1 1 1.58 0v6.63Zm8.58 0a.79.79 0 0 1-.79.79h-.18a.79.79 0 0 1-.63-.32l-3.4-4.6v4.13a.79.79 0 1 1-1.58 0v-6.63c0-.43.35-.79.79-.79h.19c.25 0 .48.12.63.32l3.39 4.6v-4.13a.79.79 0 1 1 1.58 0v6.63Zm6.74-4.1a.79.79 0 1 1 0 1.58h-2.79v1.73h2.79a.79.79 0 1 1 0 1.58h-3.58a.79.79 0 0 1-.79-.79v-6.63c0-.43.35-.79.79-.79h3.58a.79.79 0 1 1 0 1.58h-2.79v1.74h2.79Z"/>
</svg>`;

const GLOBE_ICON_SVG = (color) => `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <circle cx="12" cy="12" r="9.5"/>
  <path d="M2.8 12h18.4"/>
  <path d="M12 2.5a14.5 14.5 0 0 1 0 19 14.5 14.5 0 0 1 0-19Z"/>
</svg>`;

const PHONE_ICON_SVG = (color) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z"/>
</svg>`;

// Delicate FORU botanical leaf architectural motif echoing the gold leaf in the FORU logo
const LEAF_ORNAMENT_SVG = (strokeColor, fillColor) => `<svg viewBox="0 0 220 220" width="220" height="220" fill="none" aria-hidden="true">
  <path d="M36 184C42 104 94 48 184 36C174 126 118 178 36 184Z" stroke="${strokeColor}" stroke-width="1.4" fill="${fillColor}"/>
  <path d="M36 184C86 134 134 86 184 36" stroke="${strokeColor}" stroke-width="1.1"/>
  <path d="M76 144C96 140 116 132 134 118" stroke="${strokeColor}" stroke-width="0.9"/>
  <path d="M104 116C116 98 124 80 128 62" stroke="${strokeColor}" stroke-width="0.9"/>
</svg>`;

function sharedFontCss(assets) {
  return `
    @font-face { font-family: 'FORUThai'; src: url('${assets.reg}') format('truetype'); font-weight: 400; font-style: normal; }
    @font-face { font-family: 'FORUThai'; src: url('${assets.med}') format('truetype'); font-weight: 500; font-style: normal; }
    @font-face { font-family: 'FORUThai'; src: url('${assets.semi}') format('truetype'); font-weight: 600; font-style: normal; }
    @font-face { font-family: 'FORUThai'; src: url('${assets.bold}') format('truetype'); font-weight: 700; font-style: normal; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 2560px;
      height: 1440px;
      overflow: hidden;
      font-family: 'FORUThai', sans-serif;
      -webkit-font-smoothing: antialiased;
      text-rendering: geometricPrecision;
      font-feature-settings: "kern" 1, "liga" 1, "mark" 1, "mkmk" 1;
    }
  `;
}

// Variant 1: Editorial Warm Ivory Cream & Deep Forest Green (1:1 Signature Website Aesthetic from forupremium.com)
function buildCreamEditorialHtml(assets) {
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
    ${sharedFontCss(assets)}

    .canvas {
      position: relative;
      width: 2560px;
      height: 1440px;
      background: #13301e;
      overflow: hidden;
    }

    /* TV Top & Bottom Deep Forest Gallery Bands (outside the 423px Desktop strip with generous 28px bleed) */
    .tv-band {
      position: absolute;
      left: 0;
      width: 2560px;
      background:
        radial-gradient(ellipse 900px 360px at 50% 50%, rgba(36, 90, 56, 0.42) 0%, rgba(16, 40, 25, 0) 75%),
        linear-gradient(180deg, #10291a 0%, #163723 50%, #0f2618 100%);
      overflow: hidden;
    }
    .tv-top { top: 0; height: 478px; }
    .tv-bottom { top: 962px; height: 478px; }

    .tv-pattern-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(223, 192, 124, 0.05) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(223, 192, 124, 0.05) 1px, transparent 1px);
      background-size: 96px 96px;
    }

    .tv-top-frame {
      position: absolute;
      left: 110px;
      right: 110px;
      top: 72px;
      bottom: 52px;
      border-top: 1px solid rgba(223, 192, 124, 0.24);
      border-left: 1px solid rgba(223, 192, 124, 0.16);
      border-right: 1px solid rgba(223, 192, 124, 0.16);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 18px;
    }
    .tv-eyebrow {
      font-size: 22px;
      font-weight: 500;
      letter-spacing: 0.28em;
      color: rgba(223, 192, 124, 0.85);
      text-transform: uppercase;
    }
    .tv-top-sub {
      font-size: 28px;
      font-weight: 400;
      color: rgba(247, 242, 232, 0.84);
      letter-spacing: 0;
    }
    .tv-gold-dash {
      width: 72px;
      height: 2px;
      background: linear-gradient(90deg, transparent, #d8b56c, transparent);
    }

    .tv-bottom-frame {
      position: absolute;
      left: 110px;
      right: 110px;
      top: 52px;
      bottom: 72px;
      border-bottom: 1px solid rgba(223, 192, 124, 0.24);
      border-left: 1px solid rgba(223, 192, 124, 0.16);
      border-right: 1px solid rgba(223, 192, 124, 0.16);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .tv-stats {
      display: flex;
      align-items: center;
      gap: 64px;
    }
    .tv-stat {
      text-align: center;
      padding: 0 20px;
    }
    .tv-stat-num {
      font-size: 46px;
      font-weight: 700;
      color: #ebd094;
      line-height: 1.2;
      letter-spacing: 0.01em;
    }
    .tv-stat-label {
      margin-top: 6px;
      font-size: 22px;
      font-weight: 400;
      color: rgba(247, 242, 232, 0.82);
    }
    .tv-stat-div {
      width: 1px;
      height: 62px;
      background: linear-gradient(180deg, transparent, rgba(223, 192, 124, 0.42), transparent);
    }

    /* Gold Trim separating TV bands and Desktop Ivory Hero Band */
    .gold-trim-top {
      position: absolute;
      left: 0; top: 476px;
      width: 2560px; height: 4px;
      background: linear-gradient(90deg, #8c6a2b 0%, #e4c57e 25%, #b89146 50%, #e4c57e 75%, #8c6a2b 100%);
      z-index: 4;
    }
    .gold-trim-bottom {
      position: absolute;
      left: 0; top: 960px;
      width: 2560px; height: 4px;
      background: linear-gradient(90deg, #8c6a2b 0%, #e4c57e 25%, #b89146 50%, #e4c57e 75%, #8c6a2b 100%);
      z-index: 4;
    }

    /* Main Seamless Warm Ivory Cream Band (covers Desktop 2560x423 with 28px bleed top & bottom: y=480..960) */
    .hero-band {
      position: absolute;
      left: 0;
      top: 480px;
      width: 2560px;
      height: 480px;
      background:
        radial-gradient(ellipse 1000px 440px at 66% 52%, rgba(255, 253, 248, 0.96) 0%, rgba(250, 246, 238, 0.4) 55%, rgba(235, 226, 209, 0) 100%),
        radial-gradient(ellipse 820px 400px at 34% 48%, rgba(255, 254, 250, 0.72) 0%, rgba(250, 246, 238, 0) 75%),
        linear-gradient(90deg, #ece3d2 0%, #f8f4eb 18%, #faf6ee 50%, #f8f3e9 82%, #e9dfcc 100%);
      overflow: hidden;
      z-index: 2;
    }

    /* Subtle architectural hairline grid inside the ivory band */
    .hero-band::before {
      content: "";
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(28, 70, 43, 0.032) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(28, 70, 43, 0.032) 1px, transparent 1px);
      background-size: 72px 72px;
      pointer-events: none;
    }

    /* Subtle tactile luxury paper lighting edge bars for desktop framing */
    .wing-accent-left {
      position: absolute;
      left: 0;
      top: 0;
      width: 22px;
      height: 480px;
      background: linear-gradient(180deg, #173b24 0%, #235536 50%, #173b24 100%);
    }
    .wing-accent-right {
      position: absolute;
      right: 0;
      top: 0;
      width: 22px;
      height: 480px;
      background: linear-gradient(180deg, #173b24 0%, #235536 50%, #173b24 100%);
    }

    /* Desktop Left Wing: strictly inside x=44..338 (14px clear of Tablet crop x=352!) */
    .desktop-wing-left {
      position: absolute;
      left: 44px;
      top: 64px;
      width: 294px;
      height: 352px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding-left: 18px;
      border-left: 2px solid rgba(166, 130, 60, 0.42);
    }
    .wing-leaf-bg-l {
      position: absolute;
      left: 344px;
      top: 126px;
      opacity: 0.65;
      transform: rotate(-16deg) scale(0.92);
      pointer-events: none;
    }
    .wing-kicker {
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 0.2em;
      color: #9e7932;
      text-transform: uppercase;
    }
    .wing-title {
      margin-top: 8px;
      font-size: 23px;
      font-weight: 700;
      color: #1c462b;
      line-height: 1.36;
    }
    .wing-sep {
      margin: 14px 0;
      width: 42px;
      height: 2px;
      background: #c5a157;
    }
    .wing-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 15.5px;
      font-weight: 500;
      color: #465047;
      line-height: 1.42;
      white-space: nowrap;
    }
    .wing-list span {
      display: flex;
      align-items: center;
      gap: 9px;
    }
    .wing-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #b58d40;
      flex-shrink: 0;
    }

    /* Desktop Right Wing: strictly inside x=2222..2516 (15px clear of Tablet crop x=2207!) */
    .desktop-wing-right {
      position: absolute;
      right: 44px;
      top: 64px;
      width: 294px;
      height: 352px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding-right: 18px;
      border-right: 2px solid rgba(166, 130, 60, 0.42);
    }
    .wing-leaf-bg-r {
      position: absolute;
      right: 344px;
      top: 126px;
      opacity: 0.65;
      transform: scaleX(-1) rotate(-16deg) scale(0.92);
      pointer-events: none;
    }
    .ledger-item {
      display: flex;
      align-items: baseline;
      gap: 11px;
      padding: 12px 0;
      border-bottom: 1px solid rgba(28, 70, 43, 0.12);
    }
    .ledger-item:last-child { border-bottom: none; }
    .ledger-num {
      font-size: 16px;
      font-weight: 700;
      color: #a6823c;
      letter-spacing: 0.06em;
      flex-shrink: 0;
    }
    .ledger-title {
      font-size: 18.5px;
      font-weight: 700;
      color: #1c462b;
      line-height: 1.35;
    }
    .ledger-desc {
      font-size: 15px;
      font-weight: 400;
      color: #59635a;
      line-height: 1.4;
      margin-top: 2px;
    }

    /* =========================================================================
       CORE SAFE AREA (ALL DEVICES: Mobile + Tablet + Desktop + TV)
       Exact YouTube Safe Area is x: 507..2053 (1546px), y: 508.5..931.5 (423px)
       Inside .hero-band (top: 480px), y=508.5..931.5 maps to top: 28.5px..451.5px
       ========================================================================= */
    .safe-area {
      position: absolute;
      left: 507px;
      top: 28px;
      width: 1546px;
      height: 423px;
      padding: 20px 44px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
    }

    /* Left Copy Column inside Safe Area */
    .copy-col {
      width: 878px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      z-index: 3;
    }

    .brand-row {
      display: flex;
      align-items: center;
      gap: 22px;
    }
    .foru-logo {
      height: 82px;
      width: auto;
      display: block;
      filter: drop-shadow(0 2px 4px rgba(26, 31, 27, 0.06));
    }
    .brand-divider {
      width: 1.5px;
      height: 44px;
      background: linear-gradient(180deg, transparent, #bfa05d, transparent);
    }
    .factory-tag {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 8px 18px 9px;
      border-radius: 999px;
      background: rgba(166, 130, 60, 0.09);
      border: 1px solid rgba(166, 130, 60, 0.36);
      color: #1c462b;
      font-size: 21px;
      font-weight: 600;
      line-height: 1.3;
    }
    .factory-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #a6823c;
    }

    .headline {
      margin-top: 13px;
      font-size: 52px;
      font-weight: 700;
      line-height: 1.24;
      color: #173822;
      letter-spacing: -0.005em;
    }
    .headline .gold-accent {
      color: #967028;
    }

    .sub-products {
      margin-top: 10px;
      font-size: 23.5px;
      font-weight: 500;
      color: #465047;
      line-height: 1.42;
    }
    .sub-products strong {
      color: #1c462b;
      font-weight: 700;
    }

    .trust-strip {
      margin-top: 7px;
      display: flex;
      align-items: center;
      gap: 16px;
      font-size: 20px;
      font-weight: 600;
      color: #7c5f24;
      line-height: 1.38;
    }
    .trust-sep {
      color: rgba(166, 130, 60, 0.55);
      font-weight: 400;
    }

    .cta-row {
      margin-top: 15px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .cta-line {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 10px 24px 11px;
      border-radius: 999px;
      background: linear-gradient(135deg, #163b24 0%, #1f5032 100%);
      border: 1.5px solid #c5a157;
      box-shadow: 0 8px 20px rgba(18, 46, 28, 0.18);
      color: #fffdf8;
      font-size: 24px;
      font-weight: 700;
      line-height: 1.25;
      letter-spacing: 0.01em;
    }
    .cta-secondary {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 10px 20px 11px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.9);
      border: 1.5px solid rgba(28, 70, 43, 0.22);
      box-shadow: 0 4px 12px rgba(28, 70, 43, 0.06);
      color: #1c462b;
      font-size: 22px;
      font-weight: 600;
      line-height: 1.25;
    }

    /* Right Product Showcase inside Safe Area (generous 26px top/bottom margin inside 423px crop) */
    .product-col {
      position: relative;
      width: 556px;
      height: 382px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    /* Architectural Luxury Pedestal Arch behind products */
    .arch-backdrop {
      position: absolute;
      width: 472px;
      height: 344px;
      bottom: 14px;
      border-radius: 236px 236px 24px 24px;
      background:
        radial-gradient(ellipse 85% 75% at 50% 45%, #ffffff 0%, #f5eedf 64%, #eadec7 100%);
      border: 1.5px solid rgba(166, 130, 60, 0.34);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.9),
        0 16px 38px rgba(28, 70, 43, 0.08);
    }
    .arch-inner-ring {
      position: absolute;
      inset: 10px;
      border-radius: 226px 226px 16px 16px;
      border: 1px dashed rgba(166, 130, 60, 0.28);
    }

    .product-shadow {
      position: absolute;
      bottom: 24px;
      width: 440px;
      height: 34px;
      border-radius: 50%;
      background: radial-gradient(ellipse at center, rgba(18, 42, 26, 0.32) 0%, rgba(18, 42, 26, 0.12) 48%, transparent 74%);
      filter: blur(7px);
      z-index: 2;
    }

    .hero-products-img {
      position: relative;
      width: 520px;
      height: 346px;
      object-fit: contain;
      z-index: 3;
      transform: translateY(4px);
      filter: drop-shadow(0 12px 18px rgba(18, 40, 26, 0.14));
    }

    .trust-pill-float {
      position: absolute;
      left: 6px;
      top: 18px;
      z-index: 5;
      padding: 7px 16px 8px;
      border-radius: 999px;
      background: rgba(255, 253, 248, 0.96);
      border: 1.5px solid #caa65e;
      box-shadow: 0 6px 16px rgba(18, 46, 28, 0.12);
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 18px;
      font-weight: 700;
      color: #1c462b;
      line-height: 1.3;
    }
    .trust-pill-float .gold-star {
      color: #b08735;
      font-size: 16px;
    }
  </style></head><body>
    <div class="canvas">
      <!-- TV Top Band -->
      <div class="tv-band tv-top">
        <div class="tv-pattern-grid"></div>
        <div class="tv-top-frame">
          <div class="tv-eyebrow">FORU PREMIUM &nbsp;·&nbsp; CORPORATE GIFTS &amp; BESPOKE MERCHANDISE</div>
          <div class="tv-gold-dash"></div>
          <div class="tv-top-sub">โรงงานผู้ผลิตและจัดจำหน่ายของพรีเมียมองค์กรครบวงจร มาตรฐานสากล ส่งตรงทั่วประเทศ</div>
        </div>
      </div>

      <div class="gold-trim-top"></div>

      <!-- Main Seamless Desktop + Mobile Hero Band -->
      <div class="hero-band">
        <div class="wing-accent-left"></div>
        <div class="wing-accent-right"></div>

        <!-- Left Desktop Wing -->
        <div class="wing-leaf-bg-l">${LEAF_ORNAMENT_SVG("rgba(166,130,60,0.22)", "rgba(223,192,124,0.06)")}</div>
        <div class="desktop-wing-left">
          <div class="wing-kicker">FORU SIGNATURE</div>
          <div class="wing-title">ของพรีเมียมองค์กร<br>ครบทุกโอกาสสำคัญ</div>
          <div class="wing-sep"></div>
          <div class="wing-list">
            <span><i class="wing-dot"></i>กิฟต์เซ็ตผู้บริหาร &amp; Welcome Kit</span>
            <span><i class="wing-dot"></i>ร่ม · กระบอกน้ำ · กระเป๋าผ้า</span>
            <span><i class="wing-dot"></i>พาวเวอร์แบงค์ · ผ้าห่ม · รถเข็นพับได้</span>
          </div>
        </div>

        <!-- Right Desktop Wing -->
        <div class="wing-leaf-bg-r">${LEAF_ORNAMENT_SVG("rgba(166,130,60,0.22)", "rgba(223,192,124,0.06)")}</div>
        <div class="desktop-wing-right">
          <div class="ledger-item">
            <div class="ledger-num">01</div>
            <div>
              <div class="ledger-title">วางแบบ Mockup ฟรี</div>
              <div class="ledger-desc">ตรวจตำแหน่งและสีโลโก้ก่อนผลิตจริง</div>
            </div>
          </div>
          <div class="ledger-item">
            <div class="ledger-num">02</div>
            <div>
              <div class="ledger-title">งานโลโก้ครบ 4 ระบบ</div>
              <div class="ledger-desc">สกรีน · ยิงเลเซอร์ · ปั๊มจม · ปักด้าย</div>
            </div>
          </div>
          <div class="ledger-item">
            <div class="ledger-num">03</div>
            <div>
              <div class="ledger-title">มาตรฐาน QC 100%</div>
              <div class="ledger-desc">คัดวัสดุเกรดองค์กร ส่งตรงทั่วไทย</div>
            </div>
          </div>
        </div>

        <!-- CORE SAFE AREA (1546 x 423) -->
        <div class="safe-area">
          <div class="copy-col">
            <div class="brand-row">
              <img class="foru-logo" src="${assets.logoUri}" alt="FORU MADE FOR YOU" />
              <div class="brand-divider"></div>
              <div class="factory-tag">
                <span class="factory-dot"></span>
                <span>โรงงานผลิตของพรีเมียมองค์กร</span>
              </div>
            </div>

            <div class="headline">
              ผลิตของพรีเมียมองค์กรครบวงจร<br>
              <span class="gold-accent">พร้อมสกรีนโลโก้บริษัทคุณ</span>
            </div>

            <div class="sub-products">
              กิฟต์เซ็ต · ร่ม · กระบอกน้ำ · พาวเวอร์แบงค์ · ผ้าห่ม · <strong>12 หมวด 250+ แบบ</strong>
            </div>

            <div class="trust-strip">
              <span>สกรีน · ยิงเลเซอร์ · ปั๊มจม · ปักด้าย</span>
              <span class="trust-sep">|</span>
              <span>วางแบบ Mockup ฟรี</span>
              <span class="trust-sep">|</span>
              <span>QC 100%</span>
            </div>

            <div class="cta-row">
              <div class="cta-line">
                ${LINE_ICON_SVG}
                <span>LINE @forupremium</span>
              </div>
              <div class="cta-secondary">
                ${GLOBE_ICON_SVG("#1c462b")}
                <span>forupremium.com</span>
              </div>
              <div class="cta-secondary">
                ${PHONE_ICON_SVG("#1c462b")}
                <span>091-885-9893</span>
              </div>
            </div>
          </div>

          <div class="product-col">
            <div class="arch-backdrop">
              <div class="arch-inner-ring"></div>
            </div>
            <div class="trust-pill-float">
              <span class="gold-star">★</span>
              <span>500+ องค์กรไว้วางใจ</span>
            </div>
            <div class="product-shadow"></div>
            <img class="hero-products-img" src="${assets.productsUri}" alt="FORU Premium Corporate Gift Collection" />
          </div>
        </div>
      </div>

      <div class="gold-trim-bottom"></div>

      <!-- TV Bottom Band -->
      <div class="tv-band tv-bottom">
        <div class="tv-pattern-grid"></div>
        <div class="tv-bottom-frame">
          <div class="tv-stats">
            <div class="tv-stat">
              <div class="tv-stat-num">12 หมวด · 250+</div>
              <div class="tv-stat-label">รูปแบบสินค้าพรีเมียมให้เลือกไม่ซ้ำ</div>
            </div>
            <div class="tv-stat-div"></div>
            <div class="tv-stat">
              <div class="tv-stat-num">500+</div>
              <div class="tv-stat-label">องค์กรและแบรนด์ชั้นนำที่ไว้วางใจ</div>
            </div>
            <div class="tv-stat-div"></div>
            <div class="tv-stat">
              <div class="tv-stat-num">100,000+</div>
              <div class="tv-stat-label">ชิ้นงานผลิตและส่งมอบจริง</div>
            </div>
            <div class="tv-stat-div"></div>
            <div class="tv-stat">
              <div class="tv-stat-num">100% QC</div>
              <div class="tv-stat-label">ตรวจสอบคุณภาพทุกชิ้นก่อนจัดส่ง</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </body></html>`;
}

// Variant 2: Executive Deep Forest Green & Champagne Gold (Matches @forupremium YouTube Shorts End-Frame Aesthetic)
function buildForestLuxuryHtml(assets) {
  return `<!doctype html><html lang="th"><head><meta charset="utf-8"><style>
    ${sharedFontCss(assets)}

    .canvas {
      position: relative;
      width: 2560px;
      height: 1440px;
      background:
        radial-gradient(ellipse 1300px 640px at 66% 50%, rgba(44, 102, 65, 0.55) 0%, rgba(20, 50, 32, 0.2) 55%, transparent 100%),
        radial-gradient(ellipse 960px 540px at 34% 50%, rgba(34, 82, 52, 0.45) 0%, transparent 72%),
        linear-gradient(135deg, #0d2316 0%, #163a24 48%, #0d2215 100%);
      overflow: hidden;
    }

    .grid-overlay {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(223, 192, 124, 0.045) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(223, 192, 124, 0.045) 1px, transparent 1px);
      background-size: 88px 88px;
    }

    .outer-frame {
      position: absolute;
      inset: 58px 88px;
      border: 1px solid rgba(223, 192, 124, 0.22);
      pointer-events: none;
    }

    /* Subtle TV Header & Footer inside 16:9 canvas */
    .tv-header {
      position: absolute;
      left: 0; right: 0; top: 185px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }
    .tv-eyebrow {
      font-size: 22px;
      font-weight: 500;
      letter-spacing: 0.28em;
      color: rgba(232, 204, 142, 0.82);
    }
    .tv-line {
      width: 88px;
      height: 2px;
      background: linear-gradient(90deg, transparent, #dfc07c, transparent);
    }
    .tv-sub {
      font-size: 27px;
      font-weight: 400;
      color: rgba(247, 243, 234, 0.72);
    }

    .tv-footer {
      position: absolute;
      left: 0; right: 0; bottom: 165px;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 64px;
    }
    .tv-stat { text-align: center; }
    .tv-stat-num {
      font-size: 46px;
      font-weight: 700;
      color: #efd498;
      line-height: 1.2;
    }
    .tv-stat-label {
      margin-top: 6px;
      font-size: 22px;
      color: rgba(245, 240, 230, 0.78);
    }
    .tv-div {
      width: 1px;
      height: 60px;
      background: linear-gradient(180deg, transparent, rgba(223, 192, 124, 0.36), transparent);
    }

    /* Desktop Band Architectural Accents (y: 480..960) */
    .desktop-band {
      position: absolute;
      left: 0;
      top: 480px;
      width: 2560px;
      height: 480px;
      border-top: 1px solid rgba(223, 192, 124, 0.22);
      border-bottom: 1px solid rgba(223, 192, 124, 0.22);
      background: linear-gradient(90deg, rgba(11, 29, 18, 0.45) 0%, rgba(25, 62, 39, 0.25) 50%, rgba(11, 29, 18, 0.45) 100%);
    }

    .wing-leaf-l {
      position: absolute;
      left: 344px;
      top: 126px;
      opacity: 0.5;
      transform: rotate(-16deg) scale(0.92);
      pointer-events: none;
    }
    .wing-leaf-r {
      position: absolute;
      right: 344px;
      top: 126px;
      opacity: 0.5;
      transform: scaleX(-1) rotate(-16deg) scale(0.92);
      pointer-events: none;
    }

    /* Strictly outside Tablet crop x=352..2207 so ZERO text is ever clipped on Tablet! */
    .desktop-wing-left {
      position: absolute;
      left: 44px;
      top: 64px;
      width: 294px;
      height: 352px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding-left: 18px;
      border-left: 2px solid rgba(223, 192, 124, 0.48);
    }
    .wing-kicker {
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 0.2em;
      color: #dfc07c;
    }
    .wing-title {
      margin-top: 8px;
      font-size: 23px;
      font-weight: 700;
      color: #fffdf7;
      line-height: 1.36;
    }
    .wing-sep {
      margin: 14px 0;
      width: 42px;
      height: 2px;
      background: #dfc07c;
    }
    .wing-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 15.5px;
      color: rgba(244, 239, 229, 0.86);
      line-height: 1.42;
      white-space: nowrap;
    }
    .wing-list span {
      display: flex;
      align-items: center;
      gap: 9px;
    }
    .wing-dot {
      width: 5px; height: 5px;
      border-radius: 50%;
      background: #dfc07c;
      flex-shrink: 0;
    }

    .desktop-wing-right {
      position: absolute;
      right: 44px;
      top: 64px;
      width: 294px;
      height: 352px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding-right: 18px;
      border-right: 2px solid rgba(223, 192, 124, 0.48);
    }
    .ledger-item {
      display: flex;
      align-items: baseline;
      gap: 11px;
      padding: 12px 0;
      border-bottom: 1px solid rgba(223, 192, 124, 0.16);
    }
    .ledger-item:last-child { border-bottom: none; }
    .ledger-num {
      font-size: 16px;
      font-weight: 700;
      color: #dfc07c;
      letter-spacing: 0.06em;
    }
    .ledger-title {
      font-size: 18.5px;
      font-weight: 700;
      color: #fffdf7;
      line-height: 1.35;
    }
    .ledger-desc {
      font-size: 15px;
      color: rgba(237, 231, 219, 0.78);
      line-height: 1.4;
      margin-top: 2px;
    }

    /* CORE SAFE AREA (1546 x 423) */
    .safe-area {
      position: absolute;
      left: 507px;
      top: 28px;
      width: 1546px;
      height: 423px;
      padding: 20px 44px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
    }

    .copy-col {
      width: 878px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      z-index: 3;
    }

    .brand-row {
      display: flex;
      align-items: center;
      gap: 18px;
    }
    /* Official Logo Plaque per MASTER_PLAYBOOK.md (warm ivory surface preserves authentic black+gold FORU logo) */
    .logo-plaque {
      padding: 10px 22px 9px;
      border-radius: 16px;
      background: linear-gradient(180deg, #fdfbf6 0%, #f5efe3 100%);
      border: 1.5px solid #d5b267;
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28);
      display: inline-flex;
      align-items: center;
    }
    .foru-logo {
      height: 64px;
      width: auto;
      display: block;
    }
    .factory-tag {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 8px 18px 9px;
      border-radius: 999px;
      background: rgba(223, 192, 124, 0.14);
      border: 1px solid rgba(223, 192, 124, 0.42);
      color: #f3dca4;
      font-size: 21px;
      font-weight: 600;
      line-height: 1.3;
    }
    .factory-dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      background: #ebd094;
    }

    .headline {
      margin-top: 13px;
      font-size: 51px;
      font-weight: 700;
      line-height: 1.24;
      color: #fffdf8;
      text-shadow: 0 4px 16px rgba(0, 0, 0, 0.35);
    }
    .headline .gold-accent {
      color: #f1d48e;
    }

    .sub-products {
      margin-top: 10px;
      font-size: 23.5px;
      font-weight: 500;
      color: rgba(244, 241, 232, 0.9);
      line-height: 1.42;
    }
    .sub-products strong {
      color: #f1d48e;
      font-weight: 700;
    }

    .trust-strip {
      margin-top: 7px;
      display: flex;
      align-items: center;
      gap: 16px;
      font-size: 20px;
      font-weight: 500;
      color: rgba(235, 212, 158, 0.92);
      line-height: 1.38;
    }
    .trust-sep {
      color: rgba(223, 192, 124, 0.45);
    }

    .cta-row {
      margin-top: 15px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .cta-line {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 10px 24px 11px;
      border-radius: 999px;
      background: linear-gradient(180deg, #fdfbf6 0%, #f3ebd9 100%);
      border: 1.5px solid #e2c179;
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28);
      color: #143320;
      font-size: 24px;
      font-weight: 700;
      line-height: 1.25;
    }
    .cta-secondary {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 10px 20px 11px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      border: 1.5px solid rgba(223, 192, 124, 0.36);
      color: #faf6ec;
      font-size: 22px;
      font-weight: 600;
      line-height: 1.25;
    }

    /* Right Product Showcase: Warm Ivory Illuminated Arch so dark-green products POP brilliantly! */
    .product-col {
      position: relative;
      width: 556px;
      height: 382px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .arch-glow {
      position: absolute;
      width: 510px;
      height: 370px;
      border-radius: 50%;
      background: radial-gradient(ellipse at center, rgba(235, 206, 140, 0.26) 0%, transparent 72%);
      filter: blur(18px);
    }
    .arch-backdrop {
      position: absolute;
      width: 472px;
      height: 344px;
      bottom: 14px;
      border-radius: 236px 236px 26px 26px;
      background:
        radial-gradient(ellipse 86% 78% at 50% 44%, #fffef9 0%, #f5eedf 66%, #e7d9bc 100%);
      border: 2px solid rgba(223, 192, 124, 0.72);
      box-shadow:
        0 20px 44px rgba(0, 0, 0, 0.38),
        inset 0 2px 0 rgba(255, 255, 255, 0.9);
    }
    .arch-inner-ring {
      position: absolute;
      inset: 10px;
      border-radius: 226px 226px 18px 18px;
      border: 1px dashed rgba(166, 130, 60, 0.34);
    }
    .product-shadow {
      position: absolute;
      bottom: 24px;
      width: 440px;
      height: 34px;
      border-radius: 50%;
      background: radial-gradient(ellipse at center, rgba(18, 42, 26, 0.34) 0%, rgba(18, 42, 26, 0.14) 48%, transparent 74%);
      filter: blur(7px);
      z-index: 2;
    }
    .hero-products-img {
      position: relative;
      width: 520px;
      height: 346px;
      object-fit: contain;
      z-index: 3;
      transform: translateY(4px);
      filter: drop-shadow(0 12px 18px rgba(10, 26, 16, 0.22));
    }
    .trust-pill-float {
      position: absolute;
      left: 6px;
      top: 18px;
      z-index: 5;
      padding: 7px 16px 8px;
      border-radius: 999px;
      background: #143420;
      border: 1.5px solid #e2c179;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.32);
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 18px;
      font-weight: 700;
      color: #f6e2b0;
      line-height: 1.3;
    }
  </style></head><body>
    <div class="canvas">
      <div class="grid-overlay"></div>
      <div class="outer-frame"></div>

      <div class="tv-header">
        <div class="tv-eyebrow">FORU PREMIUM &nbsp;·&nbsp; CORPORATE GIFTS &amp; BESPOKE MERCHANDISE</div>
        <div class="tv-line"></div>
        <div class="tv-sub">โรงงานผู้ผลิตและจัดจำหน่ายของพรีเมียมองค์กรครบวงจร มาตรฐานสากล ส่งตรงทั่วประเทศ</div>
      </div>

      <div class="desktop-band">
        <div class="wing-leaf-l">${LEAF_ORNAMENT_SVG("rgba(223,192,124,0.28)", "rgba(223,192,124,0.05)")}</div>
        <div class="desktop-wing-left">
          <div class="wing-kicker">FORU SIGNATURE</div>
          <div class="wing-title">ของพรีเมียมองค์กร<br>ครบทุกโอกาสสำคัญ</div>
          <div class="wing-sep"></div>
          <div class="wing-list">
            <span><i class="wing-dot"></i>กิฟต์เซ็ตผู้บริหาร &amp; Welcome Kit</span>
            <span><i class="wing-dot"></i>ร่ม · กระบอกน้ำ · กระเป๋าผ้า</span>
            <span><i class="wing-dot"></i>พาวเวอร์แบงค์ · ผ้าห่ม · รถเข็นพับได้</span>
          </div>
        </div>

        <div class="wing-leaf-r">${LEAF_ORNAMENT_SVG("rgba(223,192,124,0.28)", "rgba(223,192,124,0.05)")}</div>
        <div class="desktop-wing-right">
          <div class="ledger-item">
            <div class="ledger-num">01</div>
            <div>
              <div class="ledger-title">วางแบบ Mockup ฟรี</div>
              <div class="ledger-desc">ตรวจตำแหน่งและสีโลโก้ก่อนผลิตจริง</div>
            </div>
          </div>
          <div class="ledger-item">
            <div class="ledger-num">02</div>
            <div>
              <div class="ledger-title">งานโลโก้ครบ 4 ระบบ</div>
              <div class="ledger-desc">สกรีน · ยิงเลเซอร์ · ปั๊มจม · ปักด้าย</div>
            </div>
          </div>
          <div class="ledger-item">
            <div class="ledger-num">03</div>
            <div>
              <div class="ledger-title">มาตรฐาน QC 100%</div>
              <div class="ledger-desc">คัดวัสดุเกรดองค์กร ส่งตรงทั่วไทย</div>
            </div>
          </div>
        </div>

        <div class="safe-area">
          <div class="copy-col">
            <div class="brand-row">
              <div class="logo-plaque">
                <img class="foru-logo" src="${assets.logoUri}" alt="FORU MADE FOR YOU" />
              </div>
              <div class="factory-tag">
                <span class="factory-dot"></span>
                <span>โรงงานผลิตของพรีเมียมองค์กร</span>
              </div>
            </div>

            <div class="headline">
              ผลิตของพรีเมียมองค์กรครบวงจร<br>
              <span class="gold-accent">พร้อมสกรีนโลโก้บริษัทคุณ</span>
            </div>

            <div class="sub-products">
              กิฟต์เซ็ต · ร่ม · กระบอกน้ำ · พาวเวอร์แบงค์ · ผ้าห่ม · <strong>12 หมวด 250+ แบบ</strong>
            </div>

            <div class="trust-strip">
              <span>สกรีน · ยิงเลเซอร์ · ปั๊มจม · ปักด้าย</span>
              <span class="trust-sep">|</span>
              <span>วางแบบ Mockup ฟรี</span>
              <span class="trust-sep">|</span>
              <span>QC 100%</span>
            </div>

            <div class="cta-row">
              <div class="cta-line">
                ${LINE_ICON_SVG}
                <span>LINE @forupremium</span>
              </div>
              <div class="cta-secondary">
                ${GLOBE_ICON_SVG("#f1d48e")}
                <span>forupremium.com</span>
              </div>
              <div class="cta-secondary">
                ${PHONE_ICON_SVG("#f1d48e")}
                <span>091-885-9893</span>
              </div>
            </div>
          </div>

          <div class="product-col">
            <div class="arch-glow"></div>
            <div class="arch-backdrop">
              <div class="arch-inner-ring"></div>
            </div>
            <div class="trust-pill-float">
              <span>★</span>
              <span>500+ องค์กรไว้วางใจ</span>
            </div>
            <div class="product-shadow"></div>
            <img class="hero-products-img" src="${assets.productsUri}" alt="FORU Premium Corporate Gift Collection" />
          </div>
        </div>
      </div>

      <div class="tv-footer">
        <div class="tv-stat">
          <div class="tv-stat-num">12 หมวด · 250+</div>
          <div class="tv-stat-label">รูปแบบสินค้าพรีเมียมให้เลือกไม่ซ้ำ</div>
        </div>
        <div class="tv-div"></div>
        <div class="tv-stat">
          <div class="tv-stat-num">500+</div>
          <div class="tv-stat-label">องค์กรและแบรนด์ชั้นนำที่ไว้วางใจ</div>
        </div>
        <div class="tv-div"></div>
        <div class="tv-stat">
          <div class="tv-stat-num">100,000+</div>
          <div class="tv-stat-label">ชิ้นงานผลิตและส่งมอบจริง</div>
        </div>
        <div class="tv-div"></div>
        <div class="tv-stat">
          <div class="tv-stat-num">100% QC</div>
          <div class="tv-stat-label">ตรวจสอบคุณภาพทุกชิ้นก่อนจัดส่ง</div>
        </div>
      </div>
    </div>
  </body></html>`;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const assets = await loadAssets();

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--font-render-hinting=none"],
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 2560, height: 1440 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    const jobs = [
      {
        name: "cream",
        outPath: path.join(OUT_DIR, "forupremium_youtube_banner_cream.png"),
        html: buildCreamEditorialHtml(assets),
      },
      {
        name: "forest",
        outPath: path.join(OUT_DIR, "forupremium_youtube_banner_forest.png"),
        html: buildForestLuxuryHtml(assets),
      },
    ];

    for (const job of jobs) {
      await page.setContent(job.html, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: job.outPath, type: "png" });
      const stat = await fs.stat(job.outPath);
      console.log(`Rendered [${job.name}]: ${job.outPath} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
