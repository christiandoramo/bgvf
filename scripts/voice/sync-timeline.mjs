import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { BG_150_SPEC } from "../../packages/schemas/src/video-spec.ts";
import { VoiceManifestSchema } from "../../packages/schemas/src/voice-manifest.ts";
import {
  assembleBlockTimeline,
  deriveSpeechSegmentsFromSilences,
  parseSilenceDetectLog,
} from "../../packages/story-engine/src/voice-sync.ts";

/**
 * Extrai mapa determinístico de tempo por frames (30 FPS) diretamente do áudio real gravado.
 * Implementa o pivô "Audio-First / Voice Lock" (D-023): a voz gravada e aprovada define os
 * frames exatos de cada beat e legenda, sem jamais acelerar ou esticar a narração humana.
 *
 * Modos de uso:
 *   1) Arquivo único (detecção automática de falas/pausas):
 *      npm run voice:sync -- <arquivoAudio> [--noise-db -28] [--min-silence 0.45] [--out timing-map.json]
 *   2) Manifesto vocal por blocos (monta timeline contígua pelos WAVs processados + concatenação opcional):
 *      npm run voice:sync -- --manifest <voice-manifest.json> [--gap-ms 350] [--concat-out master.wav] [--out timing-map.json]
 */

function probeDurationSeconds(absPath) {
  const probe = spawnSync(
    "ffprobe",
    ["-v", "error", "-show_format", "-of", "json", absPath],
    { encoding: "utf8", shell: process.platform === "win32" },
  );
  if (probe.error || probe.status !== 0) {
    throw new Error(`FFprobe falhou em ${absPath}: ${probe.error?.message ?? probe.stderr}`);
  }
  const meta = JSON.parse(probe.stdout);
  const duration = Number(meta.format?.duration ?? 0);
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(`Duração inválida obtida pelo FFprobe em ${absPath}`);
  }
  return duration;
}

function detectSilences(absPath, noiseDb, minSilenceSec) {
  const res = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-nostats",
      "-i",
      absPath,
      "-af",
      `silencedetect=noise=${noiseDb}dB:d=${minSilenceSec}`,
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8", shell: process.platform === "win32" },
  );
  if (res.error || res.status !== 0) {
    throw new Error(`silencedetect falhou em ${absPath}: ${res.error?.message ?? res.stderr}`);
  }
  return parseSilenceDetectLog(res.stderr);
}

function concatBlocksToMaster(blockFiles, outMasterAbs, leadInSec, gapSec, tailSec) {
  mkdirSync(dirname(outMasterAbs), { recursive: true });
  const inputs = [];
  const filterParts = [];
  const concatRefs = [];
  let streamIdx = 0;

  if (leadInSec > 0) {
    inputs.push("-f", "lavfi", "-t", String(leadInSec), "-i", "anullsrc=r=48000:cl=stereo");
    concatRefs.push(`[${streamIdx}:a]`);
    streamIdx += 1;
  }

  for (let i = 0; i < blockFiles.length; i += 1) {
    inputs.push("-i", blockFiles[i]);
    filterParts.push(`[${streamIdx}:a]aformat=sample_rates=48000:channel_layouts=stereo[b${i}]`);
    concatRefs.push(`[b${i}]`);
    streamIdx += 1;

    if (i < blockFiles.length - 1 && gapSec > 0) {
      inputs.push("-f", "lavfi", "-t", String(gapSec), "-i", "anullsrc=r=48000:cl=stereo");
      concatRefs.push(`[${streamIdx}:a]`);
      streamIdx += 1;
    }
  }

  if (tailSec > 0) {
    inputs.push("-f", "lavfi", "-t", String(tailSec), "-i", "anullsrc=r=48000:cl=stereo");
    concatRefs.push(`[${streamIdx}:a]`);
    streamIdx += 1;
  }

  const filterGraph = `${filterParts.join(";")};${concatRefs.join("")}concat=n=${concatRefs.length}:v=0:a=1[outa]`;
  const res = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      ...inputs,
      "-filter_complex",
      filterGraph,
      "-map",
      "[outa]",
      "-ar",
      String(BG_150_SPEC.audioSampleRate),
      "-ac",
      String(BG_150_SPEC.audioChannels),
      "-c:a",
      "pcm_s16le",
      outMasterAbs,
    ],
    { encoding: "utf8", shell: process.platform === "win32" },
  );

  if (res.error || res.status !== 0) {
    throw new Error(`Concatenação falhou: ${res.error?.message ?? res.stderr}`);
  }
}

const args = process.argv.slice(2);
let manifestPathArg = null;
let audioPathArg = null;
let outJsonArg = null;
let concatOutArg = null;
let noiseDb = -26;
let minSilenceSec = 0.45;
let gapMs = 350;
let leadInMs = 400;
let tailMs = 600;

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--manifest") {
    manifestPathArg = args[++i] ?? null;
  } else if (arg === "--out") {
    outJsonArg = args[++i] ?? null;
  } else if (arg === "--concat-out") {
    concatOutArg = args[++i] ?? null;
  } else if (arg === "--noise-db") {
    noiseDb = Number(args[++i]);
  } else if (arg === "--min-silence") {
    minSilenceSec = Number(args[++i]);
  } else if (arg === "--gap-ms") {
    gapMs = Number(args[++i]);
  } else if (arg === "--lead-in-ms") {
    leadInMs = Number(args[++i]);
  } else if (arg === "--tail-ms") {
    tailMs = Number(args[++i]);
  } else if (!audioPathArg) {
    audioPathArg = arg;
  }
}

if (!manifestPathArg && !audioPathArg) {
  console.error(
    "Uso:\n  npm run voice:sync -- <arquivoAudio> [--noise-db -26] [--min-silence 0.45] [--out timing-map.json]\n  npm run voice:sync -- --manifest <voice-manifest.json> [--gap-ms 350] [--concat-out master.wav] [--out timing-map.json]",
  );
  process.exit(1);
}

const repoRoot = process.cwd();
let payload;

if (manifestPathArg) {
  const absManifest = resolve(repoRoot, manifestPathArg);
  if (!existsSync(absManifest)) {
    console.error(`[ERRO] Manifesto vocal não encontrado: ${manifestPathArg}`);
    process.exit(1);
  }
  const manifest = VoiceManifestSchema.parse(JSON.parse(readFileSync(absManifest, "utf8")));
  const blockInputs = [];
  const blockAbsPaths = [];

  for (const block of manifest.blocks) {
    const fileRel = block.processedFile ?? block.selectedTake;
    if (!fileRel) {
      console.error(
        `[ERRO] Bloco ${block.blockId} ainda não possui processedFile nem selectedTake registrado.`,
      );
      process.exit(1);
    }
    const absFile = resolve(repoRoot, fileRel);
    if (!existsSync(absFile)) {
      console.error(`[ERRO] Arquivo de áudio ausente para ${block.blockId}: ${fileRel}`);
      process.exit(1);
    }
    blockAbsPaths.push(absFile);
    blockInputs.push({
      blockId: block.blockId,
      durationSeconds: probeDurationSeconds(absFile),
      spokenEn: block.lines.map((l) => l.oralEn).join(" "),
    });
  }

  const timeline = assembleBlockTimeline(blockInputs, {
    fps: BG_150_SPEC.fps,
    leadInSeconds: leadInMs / 1000,
    gapSeconds: gapMs / 1000,
    tailSeconds: tailMs / 1000,
  });

  if (concatOutArg) {
    const outMasterAbs = resolve(repoRoot, concatOutArg);
    concatBlocksToMaster(
      blockAbsPaths,
      outMasterAbs,
      leadInMs / 1000,
      gapMs / 1000,
      tailMs / 1000,
    );
    console.log(`[OK] Faixa master concatenada: ${concatOutArg}`);
  }

  payload = {
    mode: "voice_manifest_blocks",
    projectId: manifest.projectId,
    sourceManifest: manifestPathArg,
    ...timeline,
  };

  console.log(
    `[OK] Voice Sync por blocos (${manifest.projectId}): ${timeline.blocks.length} bloco(s) | ${timeline.totalDurationSeconds.toFixed(3)} s (${timeline.totalDurationFrames} frames @ ${timeline.fps} FPS)`,
  );
  for (const b of timeline.blocks) {
    console.log(
      ` - ${b.blockId}: ${b.startSeconds.toFixed(2)}s–${b.endSeconds.toFixed(2)}s | frames ${b.startFrame}–${b.endFrame} (${b.durationFrames}f)`,
    );
  }
} else {
  const absAudio = resolve(repoRoot, audioPathArg);
  if (!existsSync(absAudio)) {
    console.error(`[ERRO] Arquivo de áudio não encontrado: ${audioPathArg}`);
    process.exit(1);
  }
  const durationSeconds = probeDurationSeconds(absAudio);
  const silences = detectSilences(absAudio, noiseDb, minSilenceSec);
  const segments = deriveSpeechSegmentsFromSilences(durationSeconds, silences, {
    fps: BG_150_SPEC.fps,
    idPrefix: "cue",
  });

  payload = {
    mode: "single_audio_silencedetect",
    sourceAudio: audioPathArg,
    fileName: basename(absAudio),
    fps: BG_150_SPEC.fps,
    noiseThresholdDb: noiseDb,
    minSilenceSeconds: minSilenceSec,
    totalDurationSeconds: Number(durationSeconds.toFixed(3)),
    totalDurationFrames: Math.round(durationSeconds * BG_150_SPEC.fps),
    silencesDetected: silences.length,
    segments,
  };

  console.log(
    `[OK] Voice Sync (áudio único): ${audioPathArg} | ${durationSeconds.toFixed(3)} s (${payload.totalDurationFrames} frames @ ${BG_150_SPEC.fps} FPS)`,
  );
  console.log(
    `     Pausas detectadas (${noiseDb} dB, >= ${minSilenceSec}s): ${silences.length} | Blocos de fala derivados: ${segments.length}`,
  );
  for (const seg of segments) {
    console.log(
      ` - ${seg.segmentId}: ${seg.startSeconds.toFixed(2)}s–${seg.endSeconds.toFixed(2)}s (${seg.durationSeconds.toFixed(2)}s) | frames ${seg.startFrame}–${seg.endFrame} (${seg.durationFrames}f)`,
    );
  }
}

if (outJsonArg) {
  const outAbs = resolve(repoRoot, outJsonArg);
  mkdirSync(dirname(outAbs), { recursive: true });
  writeFileSync(outAbs, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`[OK] Timing map salvo em: ${outJsonArg}`);
}

