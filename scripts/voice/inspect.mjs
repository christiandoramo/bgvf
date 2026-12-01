import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import {
  countSpokenWords,
  ORAL_LINE_LIMITS,
  passesVoiceGate,
  VoiceManifestSchema,
} from "../../packages/schemas/src/voice-manifest.ts";

/**
 * Inspeciona um arquivo de áudio vocal (duração, sample rate, canais, LUFS integrado,
 * True Peak dBTP e detecção de clipping) e/ou valida um Voice Manifest JSON.
 *
 * Exemplos:
 *   npm run voice:inspect -- --manifest projects/BG001/manifests/voice-manifest.sample.json
 *   npm run voice:inspect -- voice-recordings/processed/BG001_s01_b01_processed.wav
 */

function inspectAudioFile(filePath) {
  const absPath = resolve(process.cwd(), filePath);
  if (!existsSync(absPath)) {
    throw new Error(`Arquivo de áudio não encontrado: ${absPath}`);
  }

  const probe = spawnSync(
    "ffprobe",
    ["-v", "error", "-show_streams", "-show_format", "-of", "json", absPath],
    { encoding: "utf8", shell: process.platform === "win32" },
  );
  if (probe.error || probe.status !== 0) {
    throw new Error(`FFprobe falhou: ${probe.error?.message ?? probe.stderr}`);
  }
  const meta = JSON.parse(probe.stdout);
  const audio = meta.streams?.find((s) => s.codec_type === "audio");
  if (!audio) {
    throw new Error(`Nenhuma trilha de áudio encontrada em: ${filePath}`);
  }

  const r128 = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-nostats",
      "-i",
      absPath,
      "-af",
      "ebur128=peak=true",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8", shell: process.platform === "win32" },
  );
  if (r128.error || r128.status !== 0) {
    throw new Error(`Medição EBU R128 falhou: ${r128.error?.message ?? r128.stderr}`);
  }

  const integratedMatches = [...r128.stderr.matchAll(/I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/g)];
  const truePeakMatches = [...r128.stderr.matchAll(/Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/g)];

  const integratedLufs = integratedMatches.length
    ? Number(integratedMatches.at(-1)[1])
    : Number.NaN;
  const truePeakDbtp = truePeakMatches.length
    ? Number(truePeakMatches.at(-1)[1])
    : Number.NaN;

  const sha256 = createHash("sha256").update(readFileSync(absPath)).digest("hex");
  return {
    file: filePath,
    codec: audio.codec_name,
    sampleRateHz: Number(audio.sample_rate),
    channels: Number(audio.channels),
    durationSeconds: Number(meta.format?.duration ?? audio.duration ?? 0),
    integratedLufs,
    truePeakDbtp,
    hasClipping: Number.isFinite(truePeakDbtp) ? truePeakDbtp >= -0.1 : false,
    sha256,
  };
}

function validateManifestFile(manifestPath) {
  const absPath = resolve(process.cwd(), manifestPath);
  if (!existsSync(absPath)) {
    console.error(`[ERRO] Manifesto não encontrado: ${manifestPath}`);
    process.exit(1);
  }

  const parsed = VoiceManifestSchema.safeParse(JSON.parse(readFileSync(absPath, "utf8")));
  if (!parsed.success) {
    console.error(`[ERRO] Manifesto inválido (${manifestPath}):`);
    for (const issue of parsed.error.issues) {
      console.error(` - ${issue.path.join(".") || "(raiz)"}: ${issue.message}`);
    }
    process.exit(1);
  }

  const manifest = parsed.data;
  const totalLines = manifest.blocks.reduce((sum, b) => sum + b.lines.length, 0);
  const totalWords = manifest.blocks.reduce(
    (sum, b) => sum + b.lines.reduce((acc, l) => acc + countSpokenWords(l.oralEn), 0),
    0,
  );
  const approvedCount = manifest.blocks.filter((b) => b.status === "approved").length;

  console.log(`[OK] Schema VoiceManifest válido: ${manifestPath}`);
  console.log(
    `Projeto: ${manifest.projectId} | Escopo: ${manifest.scope} | Blocos: ${manifest.blocks.length} | Frases: ${totalLines} | Palavras: ${totalWords}`,
  );
  console.log(
    `Status dos blocos: ${approvedCount}/${manifest.blocks.length} aprovados no gate vocal.`,
  );

  let diskErrors = 0;
  for (const block of manifest.blocks) {
    if (block.status === "pending_recording") continue;
    for (const take of block.rawTakes) {
      if (!existsSync(resolve(process.cwd(), take))) {
        console.error(`[ERRO] Take bruto ausente no disco: ${take}`);
        diskErrors += 1;
      }
    }
    if (block.selectedTake && !existsSync(resolve(process.cwd(), block.selectedTake))) {
      console.error(`[ERRO] selectedTake ausente no disco: ${block.selectedTake}`);
      diskErrors += 1;
    }
    if (block.processedFile && !existsSync(resolve(process.cwd(), block.processedFile))) {
      console.error(`[ERRO] processedFile ausente no disco: ${block.processedFile}`);
      diskErrors += 1;
    }
    if (block.gate) {
      console.log(
        ` - ${block.blockId}: gate=${passesVoiceGate(block.gate) ? "APROVADO" : "REPROVADO"}`,
      );
    }
  }

  if (diskErrors > 0) {
    process.exit(1);
  }
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error(
    "Uso: node scripts/voice/inspect.mjs [--manifest <caminho.json>] [<arquivoAudio.wav>]",
  );
  process.exit(1);
}

for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--manifest") {
    const target = args[i + 1];
    if (!target) {
      console.error("Informe o caminho do JSON após --manifest.");
      process.exit(1);
    }
    validateManifestFile(target);
    i += 1;
  } else {
    const info = inspectAudioFile(args[i]);
    console.log(`Arquivo: ${info.file}`);
    console.log(
      `Formato: ${info.codec} | ${info.sampleRateHz} Hz | ${info.channels} canal(is) | ${info.durationSeconds.toFixed(3)} s`,
    );
    console.log(
      `Loudness: ${info.integratedLufs.toFixed(2)} LUFS (alvo ~${ORAL_LINE_LIMITS.targetIntegratedLufs} LUFS) | True Peak: ${info.truePeakDbtp.toFixed(2)} dBTP (teto ${ORAL_LINE_LIMITS.maxTruePeakDbtp} dBTP)`,
    );
    console.log(`Clipping detectado: ${info.hasClipping ? "SIM [REPROVA]" : "NÃO [OK]"}`);
    console.log(`SHA-256: ${info.sha256}`);
  }
}

