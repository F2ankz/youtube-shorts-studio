import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const proj = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { bundle } = require("./node_modules/@remotion/bundler");
const { selectComposition, renderStill } = require("./node_modules/@remotion/renderer");

const EP_CFG = {
  ep16: { comp: "Ep16SeriThaiShort", thumb: "Ep16Thumbnail", timeline: "src/ep16_timeline.json", shots: [0, 2, 3, 4, 6, 7] },
  ep17: { comp: "Ep17ThamLuangShort", thumb: "Ep17Thumbnail", timeline: "src/ep17_timeline.json", shots: [0, 1, 2, 3, 6, 7] },
  ep18: { comp: "Ep18TaksinReconquestShort", thumb: "Ep18Thumbnail", timeline: "src/ep18_timeline.json", shots: [0, 2, 4, 5, 7, 8] },
  ep19: { comp: "Ep19Ayutthaya1688Short", thumb: "Ep19Thumbnail", timeline: "src/ep19_timeline.json", shots: [0, 2, 3, 5, 7, 8] },
  ep20: { comp: "Ep20ColdWarBorderShort", thumb: "Ep20Thumbnail", timeline: "src/ep20_timeline.json", shots: [0, 2, 3, 5, 6, 8] },
};

const epKey = (process.argv[2] || "ep16").toLowerCase();
const cfg = EP_CFG[epKey];
if (!cfg) {
  console.error(`Unknown epKey: ${epKey}`);
  process.exit(1);
}

const tempDir = path.join(proj, ".remotion_temp_qa");
const qaDir = path.join(proj, `episodes/${epKey}_qa`);
fs.mkdirSync(tempDir, { recursive: true });
fs.mkdirSync(qaDir, { recursive: true });
process.env.TEMP = tempDir;
process.env.TMP = tempDir;

const timeline = JSON.parse(fs.readFileSync(path.join(proj, cfg.timeline), "utf8"));
const bundled = await bundle({
  entryPoint: path.join(proj, "src/index.ts"),
  publicDir: path.join(proj, "public"),
});

const thumbComp = await selectComposition({ serveUrl: bundled, id: cfg.thumb });
await renderStill({
  composition: thumbComp,
  serveUrl: bundled,
  output: path.join(qaDir, `${epKey}_thumb_qa.jpg`),
  imageFormat: "jpeg",
  jpegQuality: 95,
});
console.log(`THUMB QA DONE: ${epKey}_thumb_qa.jpg`);

const mainComp = await selectComposition({ serveUrl: bundled, id: cfg.comp });
for (const sIdx of cfg.shots) {
  const sc = timeline.scenes[sIdx];
  const frame = Math.min(sc.endFrame - 12, sc.subs[sc.subs.length - 1].startFrame + 24);
  const fname = `qa_shot${String(sIdx + 1).padStart(2, "0")}.jpg`;
  await renderStill({
    composition: mainComp,
    serveUrl: bundled,
    frame,
    output: path.join(qaDir, fname),
    imageFormat: "jpeg",
    jpegQuality: 92,
  });
  console.log(`QA STILL DONE: ${fname} (frame ${frame})`);
}

try {
  fs.rmSync(tempDir, { recursive: true, force: true });
} catch {}
