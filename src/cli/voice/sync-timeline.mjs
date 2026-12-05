import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, relative, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { BG_150_SPEC } from "../../schemas/video-spec.ts";
import { VoiceManifestSchema } from "../../schemas/voice-manifest.ts";
import {
  alignScriptToAcousticEnvelope,
  computeRmsEnvelopeFromPcm16,
} from "../../audio/acoustic-aligner.ts";
import {
  assembleBlockTimeline,
  deriveSpeechSegmentsFromSilences,
  parseSilenceDetectLog,
} from "../../audio/voice-sync.ts";

/**
 * Extrai mapa determinístico de tempo por frames (30 FPS) diretamente dos dados sonoros
 * do áudio real gravado — SEM ASR e SEM APIs pagas (D-023 e D-025).
 *
 * Modos flexíveis suportados:
 *   1) Modo por blocos (--manifest): concatena WAVs por bloco + duração exata de cada bloco.
 *      npm run voice:sync -- --manifest <voice-manifest.json> [--gap-ms 350] [--concat-out master.wav] [--out timing-map.json]
 *   2) Modo contínuo > 1 min (--script): alinha lista conhecida de frases em inglês sobre o envelope RMS
 *      adaptativo da banda vocal (280–3200 Hz) e vales reais de pausa (sem reconhecimento de palavras).
 *      npm run voice:sync -- <arquivoAudio> --script <script-full.json> [--lead-in-ms 3000] [--tail-ms 3000] [--out timing-map.json]
 *   3) Modo diagnóstico simples (arquivo único sem --script): lista intervalos por silencedetect.
 *      npm run voice:sync -- <arquivoAudio> [--noise-db -26] [--min-silence 0.45] [--out timing-map.json]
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

function extractVoiceBandPcm16(absPath, sampleRate = 8000) {
  const res = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      absPath,
      "-af",
      "highpass=f=280:poles=2,lowpass=f=3200:poles=2",
      "-ac",
      "1",
      "-ar",
      String(sampleRate),
      "-f",
      "s16le",
      "pipe:1",
    ],
    { encoding: null, maxBuffer: 64 * 1024 * 1024, shell: process.platform === "win32" },
  );
  if (res.error || res.status !== 0) {
    throw new Error(
      `Extração PCM de banda vocal falhou em ${absPath}: ${res.error?.message ?? res.stderr?.toString("utf8")}`,
    );
  }
  return new Uint8Array(res.stdout.buffer, res.stdout.byteOffset, res.stdout.byteLength);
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
let scriptPathArg = null;
let audioPathArg = null;
let outJsonArg = null;
let concatOutArg = null;
let mirrorToPublic = true;
let noiseDb = -26;
let minSilenceSec = 0.45;
let minPauseMs = 160;
let thresholdRatio = 0.24;
let gapMs = 350;
let leadInMs = 400;
let tailMs = 600;

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--manifest") {
    manifestPathArg = args[++i] ?? null;
  } else if (arg === "--script") {
    scriptPathArg = args[++i] ?? null;
  } else if (arg === "--out") {
    outJsonArg = args[++i] ?? null;
  } else if (arg === "--concat-out") {
    concatOutArg = args[++i] ?? null;
  } else if (arg === "--no-public-mirror") {
    mirrorToPublic = false;
  } else if (arg === "--noise-db") {
    noiseDb = Number(args[++i]);
  } else if (arg === "--min-silence") {
    minSilenceSec = Number(args[++i]);
  } else if (arg === "--min-pause-ms") {
    minPauseMs = Number(args[++i]);
  } else if (arg === "--threshold-ratio") {
    thresholdRatio = Number(args[++i]);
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
    [
      "Uso:",
      "  1) Blocos:   npm run voice:sync -- --manifest <voice-manifest.json> [--gap-ms 350] [--concat-out master.wav] [--out timing-map.json]",
      "  2) Contínuo: npm run voice:sync -- <arquivoAudio> --script <script-full.json> [--lead-in-ms 3000] [--tail-ms 3000] [--out timing-map.json]",
      "  3) Simples:  npm run voice:sync -- <arquivoAudio> [--noise-db -26] [--min-silence 0.45] [--out timing-map.json]",
    ].join("\n"),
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

    if (mirrorToPublic) {
      const publicAudioAbs = resolve(repoRoot, "public", "audio", basename(outMasterAbs));
      if (publicAudioAbs !== outMasterAbs) {
        mkdirSync(dirname(publicAudioAbs), { recursive: true });
        copyFileSync(outMasterAbs, publicAudioAbs);
        console.log(
          `[OK] Cópia pronta para staticFile do Remotion: ${relative(repoRoot, publicAudioAbs)}`,
        );
      }
    }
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
} else if (scriptPathArg) {
  const absAudio = resolve(repoRoot, audioPathArg);
  const absScript = resolve(repoRoot, scriptPathArg);
  if (!existsSync(absAudio)) {
    console.error(`[ERRO] Arquivo de áudio não encontrado: ${audioPathArg}`);
    process.exit(1);
  }
  if (!existsSync(absScript)) {
    console.error(`[ERRO] Script JSON não encontrado: ${scriptPathArg}`);
    process.exit(1);
  }

  const scriptData = JSON.parse(readFileSync(absScript, "utf8"));
  const sentences = Array.isArray(scriptData) ? scriptData : scriptData.cues;
  if (!Array.isArray(sentences) || sentences.length === 0) {
    console.error(`[ERRO] ${scriptPathArg} precisa conter um array de frases ou { cues: [...] }.`);
    process.exit(1);
  }

  const durationSeconds = probeDurationSeconds(absAudio);
  const pcm = extractVoiceBandPcm16(absAudio, 8000);
  const envelope = computeRmsEnvelopeFromPcm16(pcm, 8000, 20);
  const report = alignScriptToAcousticEnvelope(sentences, envelope, {
    fps: BG_150_SPEC.fps,
    windowMs: 20,
    audioDurationSeconds: durationSeconds,
    leadInSeconds: leadInMs / 1000,
    tailSeconds: tailMs / 1000,
    minPauseMs,
    thresholdRatio,
  });

  payload = {
    mode: "continuous_acoustic_alignment_no_asr",
    projectId: scriptData.projectId ?? "BG001",
    sourceAudio: audioPathArg,
    sourceScript: scriptPathArg,
    ...report,
  };

  console.log(
    `[OK] Voice Sync acústico sem ASR: ${audioPathArg} (${durationSeconds.toFixed(3)} s) + ${sentences.length} frases`,
  );
  console.log(
    `     Timeline BG-150: ${report.totalTimelineSeconds.toFixed(3)} s (${report.totalTimelineFrames} frames @ ${report.fps} FPS) | Vales acústicos: ${report.pausesDetected} | Cortes travados em pausas reais: ${report.cuesSnappedToPause}/${report.cues.length}`,
  );
  for (const cue of report.cues) {
    console.log(
      ` - ${cue.cueId} [${cue.snappedToAcousticPause ? "PAUSE" : "EST  "}]: audio ${cue.audioStartSeconds.toFixed(2)}–${cue.audioEndSeconds.toFixed(2)}s | frames ${cue.startFrame}–${cue.endFrame} (${cue.durationFrames}f) | "${cue.text}"`,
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
