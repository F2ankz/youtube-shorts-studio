import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const proj = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const { bundle } = require("./node_modules/@remotion/bundler");
const { selectComposition, renderMedia, renderStill } = require("./node_modules/@remotion/renderer");

const EPISODES = {
  ep01: { comp: "Ep01Ww1Short", thumb: "Ep01Thumbnail", slug: "ep01_ww1_sarajevo", wav: "ep01_master.wav" },
  ep02: { comp: "Ep02LouisianaShort", thumb: "Ep02Thumbnail", slug: "ep02_louisiana_purchase", wav: "ep02_louisiana_master.wav" },
  ep03: { comp: "Ep03TordesillasShort", thumb: "Ep03Thumbnail", slug: "ep03_tordesillas_line", wav: "ep03_tordesillas_master.wav" },
  ep04: { comp: "Ep04TulipManiaShort", thumb: "Ep04Thumbnail", slug: "ep04_tulip_mania", wav: "ep04_tulip_mania_master.wav" },
  ep05: { comp: "Ep05AlaskaShort", thumb: "Ep05Thumbnail", slug: "ep05_alaska_purchase", wav: "ep05_alaska_purchase_master.wav" },
  ep06: { comp: "Ep06CovidShort", thumb: "Ep06Thumbnail", slug: "ep06_covid19_lockdown", wav: "ep06_covid19_lockdown_master.wav" },
  ep07: { comp: "Ep07ComputerShort", thumb: "Ep07Thumbnail", slug: "ep07_computer_evolution", wav: "ep07_computer_evolution_master.wav" },
  ep08: { comp: "Ep08PanamaCanalShort", thumb: "Ep08Thumbnail", slug: "ep08_panama_canal", wav: "ep08_panama_canal_master.wav" },
  ep09: { comp: "Ep09Korea38thShort", thumb: "Ep09Thumbnail", slug: "ep09_korea_38th_parallel", wav: "ep09_korea_38th_parallel_master.wav" },
  ep10: { comp: "Ep10BerlinWallShort", thumb: "Ep10Thumbnail", slug: "ep10_berlin_wall", wav: "ep10_berlin_wall_master.wav" },
  ep11: { comp: "Ep11CubanMissileShort", thumb: "Ep11Thumbnail", slug: "ep11_cuban_missile_crisis", wav: "ep11_cuban_missile_crisis_master.wav" },
  ep12: { comp: "Ep12SiamSurvivalShort", thumb: "Ep12Thumbnail", slug: "ep12_siam_colonial_survival", wav: "ep12_siam_colonial_survival_master.wav" },
  ep13: { comp: "Ep13JapanTsunamiShort", thumb: "Ep13Thumbnail", slug: "ep13_japan_tsunami_2011", wav: "ep13_japan_tsunami_2011_master.wav" },
  ep14: { comp: "Ep14ChernobylShort", thumb: "Ep14Thumbnail", slug: "ep14_chernobyl_1986", wav: "ep14_chernobyl_1986_master.wav" },
  ep15: { comp: "Ep15AralSeaShort", thumb: "Ep15Thumbnail", slug: "ep15_aral_sea_vanished", wav: "ep15_aral_sea_vanished_master.wav" },
  ep16: { comp: "Ep16SeriThaiShort", thumb: "Ep16Thumbnail", slug: "ep16_seri_thai_ww2", wav: "ep16_seri_thai_ww2_master.wav" },
  ep17: { comp: "Ep17ThamLuangShort", thumb: "Ep17Thumbnail", slug: "ep17_tham_luang_18days", wav: "ep17_tham_luang_18days_master.wav" },
  ep18: { comp: "Ep18TaksinReconquestShort", thumb: "Ep18Thumbnail", slug: "ep18_taksin_7months_reconquest", wav: "ep18_taksin_7months_reconquest_master.wav" },
  ep19: { comp: "Ep19Ayutthaya1688Short", thumb: "Ep19Thumbnail", slug: "ep19_ayutthaya_1688_siege", wav: "ep19_ayutthaya_1688_siege_master.wav" },
  ep20: { comp: "Ep20ColdWarBorderShort", thumb: "Ep20Thumbnail", slug: "ep20_coldwar_thailand_frontline", wav: "ep20_coldwar_thailand_frontline_master.wav" },
};

function findFfmpeg() {
  const remotionScope = path.join(proj, "node_modules", "@remotion");
  if (fs.existsSync(remotionScope)) {
    for (const dir of fs.readdirSync(remotionScope)) {
      if (dir.startsWith("compositor-")) {
        for (const bin of ["ffmpeg.exe", "ffmpeg"]) {
          const full = path.join(remotionScope, dir, bin);
          if (fs.existsSync(full)) return full;
        }
      }
    }
  }
  return "ffmpeg";
}

const epKey = (process.argv[2] || "ep13").toLowerCase();
const stillOnly = process.argv.includes("--still-only");
const cfg = EPISODES[epKey];
if (!cfg) {
  console.error(`Unknown episode '${epKey}'. Available: ${Object.keys(EPISODES).join(", ")}`);
  process.exit(1);
}

const ffmpegBin = findFfmpeg();
const tempDir = path.join(proj, ".remotion_temp");
const outDir = path.join(proj, "output");
const wavDir = path.join(proj, "public", "audio");
fs.mkdirSync(tempDir, { recursive: true });
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(wavDir, { recursive: true });
process.env.TEMP = tempDir;
process.env.TMP = tempDir;

const masterWav = path.join(wavDir, cfg.wav);
const archivedMp3 = path.join(proj, "public", "audio_mp3", cfg.wav.replace(/\.wav$/i, ".mp3"));
if (!fs.existsSync(masterWav) && fs.existsSync(archivedMp3)) {
  console.log(`Restoring ${cfg.wav} from ${path.basename(archivedMp3)}...`);
  execFileSync(ffmpegBin, ["-y", "-i", archivedMp3, "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", masterWav], { stdio: "inherit" });
}

const bundled = await bundle({
  entryPoint: path.join(proj, "src/index.ts"),
  publicDir: path.join(proj, "public"),
});

const outThumb = path.join(outDir, `${cfg.slug}_thumb.jpg`);
const thumbComp = await selectComposition({ serveUrl: bundled, id: cfg.thumb });
await renderStill({
  composition: thumbComp,
  serveUrl: bundled,
  output: outThumb,
  imageFormat: "jpeg",
  jpegQuality: 95,
});
console.log(`THUMB DONE: ${outThumb}`);

if (!stillOnly) {
  const outSilent = path.join(tempDir, `${cfg.slug}_silent.mp4`);
  const outMp4 = path.join(outDir, `${cfg.slug}.mp4`);
  const comp = await selectComposition({ serveUrl: bundled, id: cfg.comp });
  let lastPct = -1;
  await renderMedia({
    composition: comp,
    serveUrl: bundled,
    codec: "h264",
    crf: 18,
    pixelFormat: "yuv420p",
    muted: true,
    concurrency: 4,
    outputLocation: outSilent,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct >= lastPct + 10) {
        lastPct = pct;
        console.log(`Rendering ${cfg.comp}: ${pct}%`);
      }
    },
  });

  execFileSync(
    ffmpegBin,
    [
      "-y", "-i", outSilent, "-i", masterWav,
      "-map", "0:v:0", "-map", "1:a:0",
      "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
      "-shortest", "-movflags", "+faststart", outMp4,
    ],
    { stdio: "inherit" }
  );
  fs.rmSync(outSilent, { force: true });
  console.log(`VIDEO DONE: ${outMp4}`);
}

try {
  fs.rmSync(tempDir, { recursive: true, force: true });
} catch {}
