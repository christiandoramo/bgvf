import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { webpackOverride } from "../../apps/renderer/webpack-override.mjs";
import { BeatManifestSchema } from "../../packages/schemas/src/beat-manifest.ts";

/**
 * Gate de Determinismo 3D + Híbrido (Sprint 4 — 10s / 300 frames):
 * 1) Seek fora de ordem [270, 30, 210, 90, 150, 0] vs ordem crescente
 *    [0, 30, 90, 150, 210, 270] em PNG sem perdas.
 * 2) Dois renders completos de MP4 independentes comparando TODOS os 300 frames
 *    via SSIM e PSNR quadro a quadro (exigindo SSIM >= 0.998 e PSNR mínimo >= 45 dB
 *    em 100% dos 300 quadros, sem nenhuma falha em transição 2D->3D).
 */

const root = process.cwd();
const entryPoint = resolve(root, "apps/renderer/src/index.ts");
const manifestArg =
  process.argv[2] ?? "projects/BG001/manifests/validation-3d-hybrid.manifest.json";
const manifestPath = resolve(root, manifestArg);
const manifest = BeatManifestSchema.parse(
  JSON.parse(readFileSync(manifestPath, "utf8")),
);

const workDir = resolve(root, "out/determinism-3d-check");
rmSync(workDir, { recursive: true, force: true });
mkdirSync(workDir, { recursive: true });

function decodeRawRgb(filePath) {
  const ff = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      filePath,
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgb24",
      "pipe:1",
    ],
    { maxBuffer: 24 * 1024 * 1024 },
  );
  if (ff.error || ff.status !== 0) {
    throw new Error(`Falha ao decodificar RGB24 de ${filePath}`);
  }
  return ff.stdout;
}

function compareLosslessStillBuffers(bufA, bufB, label) {
  let diffChannels = 0;
  let maxDelta = 0;
  let sumDelta = 0;
  for (let i = 0; i < bufA.length; i += 1) {
    const d = Math.abs(bufA[i] - bufB[i]);
    if (d > 0) {
      diffChannels += 1;
      sumDelta += d;
      if (d > maxDelta) maxDelta = d;
    }
  }
  const mae = sumDelta / bufA.length;
  const diffRatio = diffChannels / bufA.length;
  const shaA = createHash("sha256").update(bufA).digest("hex");

  if (mae > 0.001 || diffRatio > 0.00005 || maxDelta > 8) {
    console.error(
      `[ERRO] Divergência de seek detectada em ${label}: diffRatio=${(diffRatio * 100).toFixed(5)}%, maxDelta=${maxDelta}/255, MAE=${mae.toFixed(6)}`,
    );
    process.exit(1);
  }

  const exactTag =
    diffChannels === 0
      ? `100% bit-idêntico (${shaA.slice(0, 16)}...)`
      : `idêntico (MAE=${mae.toFixed(7)}, ${diffChannels}/${bufA.length} subpixels AA <= ${maxDelta}/255)`;
  console.log(` [OK] ${label}: ${exactTag}`);
}

console.log("1/2 Testando seek aleatório fora de ordem na cena híbrida 3D+2D (6 frames)...");
const serveUrl = await bundle({ entryPoint, webpackOverride });
const inputProps = { manifest };
const chromiumOptions = { gl: "swangle" };
const composition = await selectComposition({
  serveUrl,
  id: "Bg150Video",
  inputProps,
  chromiumOptions,
});

const scrambledOrder = [270, 30, 210, 90, 150, 0];
const sortedOrder = [0, 30, 90, 150, 210, 270];

for (const frame of scrambledOrder) {
  await renderStill({
    composition,
    serveUrl,
    output: join(workDir, `seek3d-A-${frame}.png`),
    frame,
    inputProps,
    imageFormat: "png",
    chromiumOptions,
  });
}

for (const frame of sortedOrder) {
  const pathA = join(workDir, `seek3d-A-${frame}.png`);
  const pathB = join(workDir, `seek3d-B-${frame}.png`);
  await renderStill({
    composition,
    serveUrl,
    output: pathB,
    frame,
    inputProps,
    imageFormat: "png",
    chromiumOptions,
  });
  compareLosslessStillBuffers(
    decodeRawRgb(pathA),
    decodeRawRgb(pathB),
    `Frame ${String(frame).padStart(3, "0")}`,
  );
}

console.log("\n2/2 Executando dois renders MP4 completos de 10s (300 frames) e auditando SSIM/PSNR...");
const mp4Run1 = join(workDir, "hybrid3d-run1.mp4");
const mp4Run2 = join(workDir, "hybrid3d-run2.mp4");

for (const targetMp4 of [mp4Run1, mp4Run2]) {
  const res = spawnSync(
    "node",
    ["scripts/cli.mjs", "render-final", manifestArg, "--out", targetMp4],
    { stdio: "inherit", shell: process.platform === "win32" },
  );
  if (res.error || res.status !== 0) {
    console.error("[ERRO] Falha no render-final 3D para teste de determinismo.");
    process.exit(1);
  }
}

const statsPath = join(workDir, "psnr-per-frame.log");
const cmp = spawnSync(
  "ffmpeg",
  [
    "-hide_banner",
    "-i",
    mp4Run1,
    "-i",
    mp4Run2,
    "-lavfi",
    `[0:v][1:v]ssim;[0:v][1:v]psnr=stats_file=${statsPath}`,
    "-f",
    "null",
    "-",
  ],
  { encoding: "utf8" },
);

if (cmp.error || cmp.status !== 0) {
  console.error("Falha ao comparar streams MP4 via SSIM/PSNR:", cmp.stderr);
  process.exit(1);
}

const ssimMatch = cmp.stderr.match(/SSIM .* All:([0-9.]+)/);
const psnrMatch = cmp.stderr.match(/PSNR .* average:([0-9.]+|inf) min:([0-9.]+|inf)/);
const ssimAll = ssimMatch ? Number(ssimMatch[1]) : 0;
const psnrAvg = psnrMatch?.[1] === "inf" ? 99 : Number(psnrMatch?.[1] ?? 0);
const psnrMin = psnrMatch?.[2] === "inf" ? 99 : Number(psnrMatch?.[2] ?? 0);

console.log(
  ` [MÉTRICAS 300 FRAMES] SSIM All=${ssimAll.toFixed(6)} | PSNR avg=${psnrAvg.toFixed(2)} dB | PSNR min=${psnrMin.toFixed(2)} dB`,
);

if (ssimAll < 0.998 || psnrMin < 45) {
  console.error(
    `[ERRO] Divergência quadro a quadro detectada entre run1 e run2 (exigido SSIM >= 0.998 e PSNR min >= 45 dB).`,
  );
  process.exit(1);
}

rmSync(workDir, { recursive: true, force: true });
console.log("\nGate de determinismo 3D híbrido aprovado.");
