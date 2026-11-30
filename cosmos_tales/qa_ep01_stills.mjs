import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const proj = path.dirname(fileURLToPath(import.meta.url));
const qaDir = path.join(proj, "episodes/ep01_qa");
const tempDir = path.join(proj, ".remotion_temp");
fs.mkdirSync(qaDir, { recursive: true });
fs.mkdirSync(tempDir, { recursive: true });
process.env.TEMP = tempDir;
process.env.TMP = tempDir;

const require = createRequire(import.meta.url);
const { bundle } = require("./node_modules/@remotion/bundler");
const { selectComposition, renderStill } = require("./node_modules/@remotion/renderer");
const timeline = JSON.parse(fs.readFileSync(path.join(proj, "src/ep01_timeline.json"), "utf8"));

const bundled = await bundle({
  entryPoint: path.join(proj, "src/index.ts"),
  publicDir: path.join(proj, "public"),
});

// 1. Render Cover Still
const thumbComp = await selectComposition({ serveUrl: bundled, id: "Ep01CosmosThumbnail" });
await renderStill({
  composition: thumbComp,
  serveUrl: bundled,
  output: path.join(qaDir, "00_cover_thumb.jpg"),
  imageFormat: "jpeg",
  jpegQuality: 92,
});
console.log("QA Still: 00_cover_thumb.jpg");

// 2. Render key sample frames across ALL 10 scenes to verify zero Thai overlap & zero seam defects!
const mainComp = await selectComposition({ serveUrl: bundled, id: "Ep01MultiverseZoomShort" });
const picks = [
  { name: "01_shot1_paradox.jpg", frame: timeline.scenes[0].startFrame + 60 },
  { name: "02_shot2_4levels.jpg", frame: timeline.scenes[1].subs[1].startFrame + 45 },
  { name: "03_shot3_glass_rain.jpg", frame: timeline.scenes[2].subs[2].startFrame + 35 },
  { name: "04_shot4_andromeda.jpg", frame: timeline.scenes[3].subs[2].startFrame + 35 },
  { name: "05_shot5_cosmic_web.jpg", frame: timeline.scenes[4].subs[1].startFrame + 35 },
  { name: "06_shot6_horizon_93bly.jpg", frame: timeline.scenes[5].subs[0].startFrame + 60 },
  { name: "07_shot7_level1_twin.jpg", frame: timeline.scenes[6].subs[1].startFrame + 35 },
  { name: "08_shot8_level2_bubbles.jpg", frame: timeline.scenes[7].subs[1].startFrame + 35 },
  { name: "09a_shot9_level3_quantum.jpg", frame: timeline.scenes[8].subs[1].startFrame + 30 },
  { name: "09b_shot9_level4_tesseract.jpg", frame: timeline.scenes[8].subs[2].startFrame + 35 },
  { name: "10_shot10_earthrise.jpg", frame: timeline.scenes[9].subs[1].startFrame + 35 },
];

for (const p of picks) {
  const safeFrame = Math.min(timeline.totalFrames - 2, Math.max(0, p.frame));
  await renderStill({
    composition: mainComp,
    serveUrl: bundled,
    frame: safeFrame,
    output: path.join(qaDir, p.name),
    imageFormat: "jpeg",
    jpegQuality: 90,
  });
  console.log(`QA Still: ${p.name} (frame ${safeFrame})`);
}
console.log("ALL EP01 QA STILLS COMPLETE!");
