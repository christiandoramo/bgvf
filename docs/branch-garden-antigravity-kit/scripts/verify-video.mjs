import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import process from "node:process";

const file = process.argv[2] ?? "out/smoke-test.mp4";
if (!existsSync(file)) {
  console.error(`Arquivo não encontrado: ${file}`);
  process.exit(1);
}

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
expect(duration >= 4.8 && duration <= 5.2, `Duração esperada ~5 s; encontrada ${duration.toFixed(3)} s`);
expect(audio?.codec_name === "aac", `Codec de áudio esperado aac; encontrado ${audio?.codec_name}`);
expect(Number(audio?.sample_rate) === 48_000, `Sample rate esperado 48000; encontrado ${audio?.sample_rate}`);
expect(Number(audio?.channels) === 2, `Esperados 2 canais; encontrados ${audio?.channels}`);

console.log(`Arquivo: ${file}`);
console.log(`Formato: ${metadata.format?.format_name}`);
console.log(`Duração: ${duration.toFixed(3)} s`);
console.log(`Vídeo: ${video?.codec_name} ${video?.width}x${video?.height} ${fps} fps`);
console.log(`Áudio: ${audio?.codec_name} ${audio?.sample_rate} Hz, ${audio?.channels} canais`);

if (failures.length) {
  console.error("\nSmoke test reprovado:");
  for (const failure of failures) console.error(` - ${failure}`);
  process.exit(1);
}

console.log("\nSmoke test aprovado.");
