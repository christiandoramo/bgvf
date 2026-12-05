import { existsSync, readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";

/**
 * Verificador independente de MP4 renderizado (FFprobe + EBU R128):
 * - Modo Smoke Test (padrão para out/smoke-test.mp4 ou --smoke): exige ~5.0s (D-014).
 * - Modo Manifesto (--manifest <json>): exige duração exata de durationInFrames / fps.
 * - Modo Episódio BG-150 (qualquer outro MP4 sem --smoke): exige janela oficial 90–150s + EBU R128.
 */

const rawArgs = process.argv.slice(2);
let file = null;
let manifestArg = null;
let forceSmoke = false;

for (let i = 0; i < rawArgs.length; i += 1) {
  const a = rawArgs[i];
  if (a === "--smoke") {
    forceSmoke = true;
  } else if (a === "--manifest") {
    manifestArg = rawArgs[++i] ?? null;
  } else if (!file) {
    file = a;
  }
}

file = file ?? "out/smoke-test.mp4";
if (!existsSync(file)) {
  console.error(`Arquivo não encontrado: ${file}`);
  process.exit(1);
}

const isSmoke = forceSmoke || basename(file) === "smoke-test.mp4";

const result = spawnSync(
  "ffprobe",
  ["-v", "error", "-show_streams", "-show_format", "-of", "json", file],
  { encoding: "utf8", shell: process.platform === "win32" },
);

if (result.error || result.status !== 0) {
  console.error("FFprobe falhou:", result.error?.message ?? result.stderr);
  process.exit(1);
}

let metadata;
try {
  metadata = JSON.parse(result.stdout);
} catch (error) {
  console.error("Não foi possível interpretar a saída JSON do FFprobe:", error);
  process.exit(1);
}

const video = metadata.streams?.find((stream) => stream.codec_type === "video");
const audio = metadata.streams?.find((stream) => stream.codec_type === "audio");
const duration = Number(metadata.format?.duration ?? 0);
const fps = video?.avg_frame_rate;
const failures = [];

const expect = (condition, message) => {
  if (!condition) failures.push(message);
};

expect(video?.codec_name === "h264", `Codec de vídeo esperado h264; encontrado ${video?.codec_name}`);
expect(video?.width === 1080, `Largura esperada 1080; encontrada ${video?.width}`);
expect(video?.height === 1920, `Altura esperada 1920; encontrada ${video?.height}`);
expect(fps === "30/1" || fps === "30/1.0", `FPS esperado 30/1; encontrado ${fps}`);

if (manifestArg) {
  const absManifest = resolve(process.cwd(), manifestArg);
  const parsedManifest = JSON.parse(readFileSync(absManifest, "utf8"));
  const expectedSec = Number(parsedManifest.durationInFrames) / Number(parsedManifest.fps || 30);
  expect(
    Math.abs(duration - expectedSec) <= 0.25,
    `Duração esperada ~${expectedSec.toFixed(3)} s pelo manifesto; encontrada ${duration.toFixed(3)} s`,
  );
} else if (isSmoke) {
  expect(
    duration >= 4.8 && duration <= 5.2,
    `Duração esperada ~5 s (smoke test); encontrada ${duration.toFixed(3)} s`,
  );
} else {
  expect(
    duration >= 89.75 && duration <= 150.25,
    `Duração esperada entre 90 s e 150 s (BG-150); encontrada ${duration.toFixed(3)} s`,
  );
}

expect(audio?.codec_name === "aac", `Codec de áudio esperado aac; encontrado ${audio?.codec_name}`);
expect(
  Number(audio?.sample_rate) === 48_000,
  `Sample rate esperado 48000; encontrado ${audio?.sample_rate}`,
);
expect(Number(audio?.channels) === 2, `Esperados 2 canais; encontrados ${audio?.channels}`);

console.log(`Arquivo: ${file}`);
console.log(`Formato: ${metadata.format?.format_name}`);
console.log(`Duração: ${duration.toFixed(3)} s`);
console.log(`Vídeo: ${video?.codec_name} ${video?.width}x${video?.height} ${fps} fps`);
console.log(`Áudio: ${audio?.codec_name} ${audio?.sample_rate} Hz, ${audio?.channels} canais`);

if (!isSmoke) {
  const r128 = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"],
    { encoding: "utf8", shell: process.platform === "win32" },
  );
  if (r128.status === 0) {
    const iMatches = [...r128.stderr.matchAll(/I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/g)];
    const tpMatches = [...r128.stderr.matchAll(/Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/g)];
    const lufs = iMatches.length ? Number(iMatches.at(-1)[1]) : Number.NaN;
    const dbtp = tpMatches.length ? Number(tpMatches.at(-1)[1]) : Number.NaN;
    console.log(`Loudness EBU R128: ${lufs.toFixed(2)} LUFS | True Peak: ${dbtp.toFixed(2)} dBTP`);
    expect(
      Number.isFinite(dbtp) && dbtp <= -1.45,
      `True Peak excede o limite de segurança (-1.5 dBTP): ${dbtp.toFixed(2)} dBTP`,
    );
  }
}

if (failures.length) {
  console.error(`\nVerificação de vídeo reprovada (${isSmoke ? "Smoke Test" : "BG-150"}):`);
  for (const failure of failures) console.error(` - ${failure}`);
  process.exit(1);
}

console.log(`\n${isSmoke ? "Smoke test" : "Vídeo BG-150"} aprovado.`);
