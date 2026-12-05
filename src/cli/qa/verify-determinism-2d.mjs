import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { webpackOverride } from "../../renderer/webpack-override.mjs";
import { BeatManifestSchema } from "../../schemas/beat-manifest.ts";

/**
 * Gate de Determinismo 2D da Sprint 3:
 * 1) Renderiza frames fora de ordem [405, 45, 315, 135, 0, 225] vs ordem crescente
 *    [0, 45, 135, 225, 315, 405] e exige SHA-256 idêntico em cada PNG.
 * 2) Executa dois renders MP4 completos independentes a partir do manifesto e
 *    compara os quadros RGB24 decodificados via FFmpeg em todos os 5 beats.
 */

const root = process.cwd();
const entryPoint = resolve(root, "src/renderer/index.ts");
const manifestPath = resolve(
  root,
  "projects/BG001/manifests/validation-2d.manifest.json",
);
const manifest = BeatManifestSchema.parse(
  JSON.parse(readFileSync(manifestPath, "utf8")),
);

const workDir = resolve(root, "out/determinism-2d-check");
rmSync(workDir, { recursive: true, force: true });
mkdirSync(workDir, { recursive: true });

console.log("1/2 Testando seek aleatório fora de ordem vs ordem linear (6 frames / 5 beats)...");
const serveUrl = await bundle({ entryPoint, webpackOverride });
const inputProps = { manifest };
const chromiumOptions = { gl: "swangle" };
const composition = await selectComposition({
  serveUrl,
  id: "Bg150Video",
  inputProps,
  chromiumOptions,
});

const scrambledOrder = [405, 45, 315, 135, 0, 225];
const sortedOrder = [0, 45, 135, 225, 315, 405];

const hashesPassA = new Map();
for (const frame of scrambledOrder) {
  const outPng = join(workDir, `seekA-${frame}.png`);
  await renderStill({
    composition,
    serveUrl,
    output: outPng,
    frame,
    inputProps,
    imageFormat: "png",
  });
  hashesPassA.set(
    frame,
    createHash("sha256").update(readFileSync(outPng)).digest("hex"),
  );
}

for (const frame of sortedOrder) {
  const outPng = join(workDir, `seekB-${frame}.png`);
  await renderStill({
    composition,
    serveUrl,
    output: outPng,
    frame,
    inputProps,
    imageFormat: "png",
  });
  const hashB = createHash("sha256").update(readFileSync(outPng)).digest("hex");
  const hashA = hashesPassA.get(frame);
  if (hashA !== hashB) {
    console.error(
      `[ERRO] Divergência de seek no frame ${frame}: ${hashA} !== ${hashB}`,
    );
    process.exit(1);
  }
  console.log(` [OK] Frame ${String(frame).padStart(3, "0")}: SHA-256 idêntico (${hashB.slice(0, 16)}...)`);
}

console.log("\n2/2 Testando dois renders completos de MP4 independentes e comparando pixels RGB24...");
const mp4Run1 = join(workDir, "run1.mp4");
const mp4Run2 = join(workDir, "run2.mp4");

for (const targetMp4 of [mp4Run1, mp4Run2]) {
  const res = spawnSync(
    "node",
    [
      "src/cli/cli.mjs",
      "render-final",
      "projects/BG001/manifests/validation-2d.manifest.json",
      "--out",
      targetMp4,
    ],
    { stdio: "inherit", shell: process.platform === "win32" },
  );
  if (res.error || res.status !== 0) {
    console.error("[ERRO] Falha ao executar render-final para teste de determinismo.");
    process.exit(1);
  }
}

const statsPath = join(workDir, "psnr-2d-per-frame.log");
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
  console.error("Falha ao comparar streams MP4 2D via SSIM/PSNR:", cmp.stderr);
  process.exit(1);
}

const ssimMatch = cmp.stderr.match(/SSIM .* All:([0-9.]+)/);
const psnrMatch = cmp.stderr.match(/PSNR .* average:([0-9.]+|inf) min:([0-9.]+|inf)/);
const ssimAll = ssimMatch ? Number(ssimMatch[1]) : 0;
const psnrAvg = psnrMatch?.[1] === "inf" ? 99 : Number(psnrMatch?.[1] ?? 0);
const psnrMin = psnrMatch?.[2] === "inf" ? 99 : Number(psnrMatch?.[2] ?? 0);

console.log(
  ` [MÉTRICAS 450 FRAMES 2D] SSIM All=${ssimAll.toFixed(6)} | PSNR avg=${psnrAvg.toFixed(2)} dB | PSNR min=${psnrMin.toFixed(2)} dB`,
);

if (ssimAll < 0.9995 || psnrMin < 55) {
  console.error(
    `[ERRO] Divergência quadro a quadro detectada entre run1.mp4 e run2.mp4 (exigido SSIM >= 0.9995 e PSNR min >= 55 dB).`,
  );
  process.exit(1);
}

rmSync(workDir, { recursive: true, force: true });
console.log("\nGate de determinismo 2D aprovado.");

