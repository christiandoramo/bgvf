import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { BLOCK_ID_REGEX } from "../../packages/schemas/src/voice-manifest.ts";

/**
 * Preset conservador oficial (VOICE_RECORDING_SOP.md §4.3):
 *  - highpass 80 Hz
 *  - afftdn leve (6 dB)
 *  - EQ corretiva sutil (-1.5 dB @ 240 Hz, +1.5 dB @ 3.6 kHz)
 *  - de-esser leve
 *  - compressor moderado (2.5:1)
 *  - normalização EBU R128 em 2 passadas (-14 LUFS, -1.5 dBTP) + limiter de segurança
 *
 * Uso:
 *   npm run voice:process -- <inputFile> <blockId> [--out <customOutWav>] [--no-select]
 * Exemplo:
 *   npm run voice:process -- voice-recordings/raw/BG001_s01_b01_take02.m4a BG001_s01_b01
 */

const args = process.argv.slice(2);
const positional = [];
let customOut = null;
let writeSelected = true;

for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--out") {
    customOut = args[i + 1] ?? null;
    i += 1;
  } else if (args[i] === "--no-select") {
    writeSelected = false;
  } else {
    positional.push(args[i]);
  }
}

const [inputArg, blockId] = positional;
if (!inputArg || !blockId) {
  console.error(
    "Uso: node scripts/voice/process.mjs <arquivoEntrada> <BG001_s01_b01> [--out saida.wav] [--no-select]",
  );
  process.exit(1);
}

if (!BLOCK_ID_REGEX.test(blockId)) {
  console.error(`blockId inválido: ${blockId} (esperado ex.: BG001_s01_b01)`);
  process.exit(1);
}

const repoRoot = process.cwd();
const rawDir = resolve(repoRoot, "voice-recordings", "raw");
const inputPath = resolve(repoRoot, inputArg);

if (!existsSync(inputPath)) {
  console.error(`Arquivo de entrada não encontrado: ${inputPath}`);
  process.exit(1);
}

const selectedPath = resolve(
  repoRoot,
  "voice-recordings",
  "selected",
  `${blockId}_selected.wav`,
);
const processedPath = customOut
  ? resolve(repoRoot, customOut)
  : resolve(repoRoot, "voice-recordings", "processed", `${blockId}_processed.wav`);

for (const target of [selectedPath, processedPath]) {
  const relToRaw = relative(rawDir, target);
  if (!relToRaw.startsWith("..") && relToRaw !== "") {
    console.error(
      `Operação bloqueada: é proibido gravar saídas dentro de voice-recordings/raw/ (${target}).`,
    );
    process.exit(1);
  }
  if (target === inputPath) {
    console.error("Operação bloqueada: o arquivo de saída nunca pode sobrescrever a entrada.");
    process.exit(1);
  }
}

if (writeSelected && !customOut) {
  mkdirSync(dirname(selectedPath), { recursive: true });
  const copyRes = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-i",
      inputPath,
      "-ar",
      "48000",
      "-ac",
      "2",
      "-c:a",
      "pcm_s16le",
      selectedPath,
    ],
    { encoding: "utf8", shell: process.platform === "win32" },
  );
  if (copyRes.error || copyRes.status !== 0) {
    console.error(
      "Falha ao exportar cópia selecionada sem filtro:",
      copyRes.error?.message ?? copyRes.stderr,
    );
    process.exit(1);
  }
  console.log(`[OK] Cópia sem filtro salva em: ${relative(repoRoot, selectedPath)}`);
}

const baseChain = [
  "highpass=f=80:poles=2",
  "afftdn=nr=6:nf=-45:tn=1",
  "equalizer=f=240:t=q:w=1.2:g=-1.5",
  "equalizer=f=3600:t=q:w=1.0:g=1.5",
  "deesser=i=0.15:m=0.5:f=0.5:s=o",
  "acompressor=threshold=-18dB:ratio=2.5:attack=15:release=150:makeup=1",
].join(",");

const pass1 = spawnSync(
  "ffmpeg",
  [
    "-hide_banner",
    "-i",
    inputPath,
    "-af",
    `${baseChain},loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json`,
    "-f",
    "null",
    "-",
  ],
  { encoding: "utf8", shell: process.platform === "win32" },
);

if (pass1.error || pass1.status !== 0) {
  console.error("Falha na medição EBU R128 (passada 1):", pass1.error?.message ?? pass1.stderr);
  process.exit(1);
}

const jsonMatch = pass1.stderr.match(/\{\s*"input_i"[\s\S]*?\}/);
if (!jsonMatch) {
  console.error("Não foi possível extrair o JSON de loudnorm da passada 1.");
  process.exit(1);
}
const measured = JSON.parse(jsonMatch[0]);

const loudnormPass2 = [
  "loudnorm=I=-14:TP=-1.5:LRA=11",
  `measured_I=${measured.input_i}`,
  `measured_TP=${measured.input_tp}`,
  `measured_LRA=${measured.input_lra}`,
  `measured_thresh=${measured.input_thresh}`,
  `offset=${measured.target_offset}`,
  "linear=true:print_format=summary",
].join(":");

mkdirSync(dirname(processedPath), { recursive: true });
const pass2 = spawnSync(
  "ffmpeg",
  [
    "-hide_banner",
    "-y",
    "-i",
    inputPath,
    "-af",
    `${baseChain},${loudnormPass2},alimiter=limit=-1.5dB:level=false`,
    "-ar",
    "48000",
    "-ac",
    "2",
    "-c:a",
    "pcm_s16le",
    processedPath,
  ],
  { encoding: "utf8", shell: process.platform === "win32" },
);

if (pass2.error || pass2.status !== 0) {
  console.error("Falha no processamento conservador (passada 2):", pass2.error?.message ?? pass2.stderr);
  process.exit(1);
}

const sha256 = createHash("sha256").update(readFileSync(processedPath)).digest("hex");
console.log(`[OK] Arquivo processado salvo em: ${relative(repoRoot, processedPath)}`);
console.log(`SHA-256: ${sha256}`);

