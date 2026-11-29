import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const proj = path.dirname(fileURLToPath(import.meta.url));
const tempDir = path.join(proj, ".remotion_temp");
const qaDir = path.join(proj, "episodes/ep13_qa");
fs.mkdirSync(tempDir, { recursive: true });
fs.mkdirSync(qaDir, { recursive: true });
process.env.TEMP = tempDir;
process.env.TMP = tempDir;

const require = createRequire(import.meta.url);
const { bundle } = require("./node_modules/@remotion/bundler");
const { selectComposition, renderStill } = require("./node_modules/@remotion/renderer");

const bundled = await bundle({
  entryPoint: path.join(proj, "src/index.ts"),
  publicDir: path.join(proj, "public"),
});

const thumbComp = await selectComposition({ serveUrl: bundled, id: "Ep13Thumbnail" });
await renderStill({
  composition: thumbComp,
  serveUrl: bundled,
  output: path.join(qaDir, "ep13_thumb_qa.jpg"),
  imageFormat: "jpeg",
  jpegQuality: 95,
});

const mainComp = await selectComposition({ serveUrl: bundled, id: "Ep13JapanTsunamiShort" });
const qaFrames = [
  ["qa_shot01_axis.jpg", 420],
  ["qa_shot03_trench.jpg", 1380],
  ["qa_shot04_tohoku.jpg", 1980],
  ["qa_shot05_seawall.jpg", 2480],
  ["qa_shot06_fukushima.jpg", 3060],
  ["qa_shot08_aneyoshi.jpg", 4120],
];

for (const [fname, frame] of qaFrames) {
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
