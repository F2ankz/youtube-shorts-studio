import { fileURLToPath } from "node:url";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { bundle } = require("./node_modules/@remotion/bundler");
const { selectComposition, renderMedia, renderStill } = require("./node_modules/@remotion/renderer");

const proj = path.dirname(fileURLToPath(import.meta.url));
const outMp4 = path.join(proj, "output/ep04_tulip_mania.mp4");
const outThumb = path.join(proj, "output/ep04_tulip_mania_thumb.jpg");

const bundled = await bundle({
  entryPoint: path.join(proj, "src/index.ts"),
  publicDir: path.join(proj, "public"),
});

const thumbComp = await selectComposition({ serveUrl: bundled, id: "Ep04Thumbnail" });
await renderStill({
  composition: thumbComp,
  serveUrl: bundled,
  output: outThumb,
  imageFormat: "jpeg",
  jpegQuality: 95,
});
console.log(`THUMB DONE: ${outThumb}`);

const comp = await selectComposition({ serveUrl: bundled, id: "Ep04TulipManiaShort" });
let lastPct = -1;
await renderMedia({
  composition: comp,
  serveUrl: bundled,
  codec: "h264",
  crf: 18,
  pixelFormat: "yuv420p",
  audioCodec: "aac",
  audioBitrate: "192k",
  outputLocation: outMp4,
  onProgress: ({ progress }) => {
    const pct = Math.floor(progress * 100);
    if (pct >= lastPct + 10) {
      lastPct = pct;
      console.log(`Rendering Ep04TulipManiaShort: ${pct}%`);
    }
  },
});

console.log(`VIDEO DONE: ${outMp4}`);
