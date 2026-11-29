import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const proj = path.dirname(fileURLToPath(import.meta.url));
const tempDir = path.join(proj, ".remotion_temp");
const qaDir = path.join(proj, "episodes/ep14_qa");
fs.mkdirSync(tempDir, { recursive: true });
fs.mkdirSync(qaDir, { recursive: true });
process.env.TEMP = tempDir;
process.env.TMP = tempDir;

const require = createRequire(import.meta.url);
const { bundle } = require("./node_modules/@remotion/bundler");
const { selectComposition, renderStill } = require("./node_modules/@remotion/renderer");
const timeline = JSON.parse(fs.readFileSync(path.join(proj, "src/ep14_timeline.json"), "utf8"));

const bundled = await bundle({
  entryPoint: path.join(proj, "src/index.ts"),
  publicDir: path.join(proj, "public"),
});

const thumbComp = await selectComposition({ serveUrl: bundled, id: "Ep14Thumbnail" });
await renderStill({
  composition: thumbComp,
  serveUrl: bundled,
  output: path.join(qaDir, "ep14_thumb_qa.jpg"),
  imageFormat: "jpeg",
  jpegQuality: 95,
});

const mainComp = await selectComposition({ serveUrl: bundled, id: "Ep14ChernobylShort" });
// Sample late-mid frame of key shots so all labels, badges, and subtitles are active!
const sampleShots = [
  ["qa_shot01_paradox.jpg", 0],
  ["qa_shot03_pripyat_map.jpg", 2],
  ["qa_shot04_lid_blast.jpg", 3],
  ["qa_shot05_sweden.jpg", 4],
  ["qa_shot06_ghost_city.jpg", 5],
  ["qa_shot07_lava_europe.jpg", 6],
  ["qa_shot08_divers.jpg", 7],
];

for (const [fname, sIdx] of sampleShots) {
  const sc = timeline.scenes[sIdx];
  const frame = Math.min(sc.endFrame - 12, sc.subs[sc.subs.length - 1].startFrame + 24);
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
