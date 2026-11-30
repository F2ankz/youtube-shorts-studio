import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const proj = path.dirname(fileURLToPath(import.meta.url));
const tempDir = path.join(proj, ".remotion_temp");
const outDir = path.join(proj, "output");
fs.mkdirSync(tempDir, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });
process.env.TEMP = tempDir;
process.env.TMP = tempDir;

const require = createRequire(import.meta.url);
const { bundle } = require("./node_modules/@remotion/bundler");
const { selectComposition, renderMedia, renderStill } = require("./node_modules/@remotion/renderer");

const outVideoSilent = path.join(tempDir, "ep01_cosmos_video_silent.mp4");
const outMp4 = path.join(outDir, "ep01_multiverse_cosmic_zoom.mp4");
const outThumb = path.join(outDir, "ep01_multiverse_cosmic_zoom_thumb.jpg");
const masterWav = path.join(proj, "public/audio/ep01_multiverse_cosmic_zoom_master.wav");
const ffmpegBin = path.join(proj, "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe");

const bundled = await bundle({
  entryPoint: path.join(proj, "src/index.ts"),
  publicDir: path.join(proj, "public"),
});

const thumbComp = await selectComposition({ serveUrl: bundled, id: "Ep01CosmosThumbnail" });
await renderStill({
  composition: thumbComp,
  serveUrl: bundled,
  output: outThumb,
  imageFormat: "jpeg",
  jpegQuality: 95,
});
console.log(`THUMB DONE: ${outThumb}`);

const comp = await selectComposition({ serveUrl: bundled, id: "Ep01MultiverseZoomShort" });
let lastPct = -1;
await renderMedia({
  composition: comp,
  serveUrl: bundled,
  codec: "h264",
  crf: 18,
  pixelFormat: "yuv420p",
  muted: true,
  concurrency: 4,
  outputLocation: outVideoSilent,
  onProgress: ({ progress }) => {
    const pct = Math.floor(progress * 100);
    if (pct >= lastPct + 10) {
      lastPct = pct;
      console.log(`Rendering Ep01MultiverseZoomShort video: ${pct}%`);
    }
  },
});

execFileSync(
  ffmpegBin,
  [
    "-y",
    "-i",
    outVideoSilent,
    "-i",
    masterWav,
    "-map",
    "0:v:0",
    "-map",
    "1:a:0",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-ar",
    "48000",
    "-shortest",
    "-movflags",
    "+faststart",
    outMp4,
  ],
  { stdio: "inherit" }
);

fs.rmSync(outVideoSilent, { force: true });
console.log(`VIDEO DONE: ${outMp4}`);
