import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { auditCaptionLayoutOverflow } from "../captions/text-fitter.ts";
import {
  buildQaReport,
  createInitialScorecardTemplate,
  CritiqueScorecardSchema,
  evaluateCritiqueScorecard,
  renderQaMarkdownReport,
} from "../qa/index.ts";
import { webpackOverride } from "../renderer/webpack-override.mjs";
import { AssetRegistrySchema } from "../schemas/asset-registry.ts";
import { BeatManifestSchema } from "../schemas/beat-manifest.ts";
import { ALL_LANGUAGE_CODES } from "../schemas/video-spec.ts";
import { passesVoiceGate, VoiceManifestSchema } from "../schemas/voice-manifest.ts";
import { auditSafeZoneGeometry } from "../templates/safe-zones.ts";
import {
  buildStarterManifestForTemplate,
  validateManifestTemplateRules,
} from "../templates/template-presets.ts";

const root = process.cwd();
const entryPoint = resolve(root, "src/renderer/index.ts");
const registryPath = resolve(root, "asset-vault/registry/asset-registry.json");

function runSubprocess(cmd, args, inherit = true) {
  const res = spawnSync(cmd, args, {
    stdio: inherit ? "inherit" : "pipe",
    encoding: "utf8",
    shell: process.platform === "win32",
  });
  if (res.error || res.status !== 0) {
    if (!inherit) {
      console.error(res.stderr || res.stdout || res.error?.message);
    }
    process.exit(res.status ?? 1);
  }
  return res;
}

async function mapConcurrent(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  const runners = Array.from(
    { length: Math.max(1, Math.min(concurrency, items.length)) },
    async () => {
      while (cursor < items.length) {
        const idx = cursor;
        cursor += 1;
        results[idx] = await worker(items[idx], idx);
      }
    },
  );
  await Promise.all(runners);
  return results;
}

function resolveManifestPath(targetArg) {
  if (!targetArg) {
    console.error(
      "Informe o <project-id> (ex.: BG001) ou o caminho para um arquivo manifest.json.",
    );
    process.exit(1);
  }
  const direct = resolve(root, targetArg);
  if (existsSync(direct) && targetArg.endsWith(".json")) {
    return direct;
  }
  const candidates = [
    resolve(root, "projects", targetArg, "manifests", "episode.manifest.json"),
    resolve(root, "projects", targetArg, "manifest.json"),
    resolve(root, "projects", targetArg, "manifests", "validation-template-story.manifest.json"),
    resolve(root, "projects", targetArg, "manifests", "validation-captions-audio.manifest.json"),
    resolve(root, "projects", targetArg, "manifests", "validation-3d-hybrid.manifest.json"),
    resolve(root, "projects", targetArg, "manifests", "validation-2d.manifest.json"),
  ];
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  console.error(
    `Manifesto não encontrado para '${targetArg}'. Esperado em projects/${targetArg}/manifests/.`,
  );
  process.exit(1);
}

function resolveOutputBaseDir(manifest, flags) {
  if (flags["out-dir"]) {
    return resolve(root, String(flags["out-dir"]));
  }
  return resolve(root, "out", manifest.projectId);
}

function loadAndValidateManifest(manifestPath) {
  const rawText = readFileSync(manifestPath, "utf8");
  if (/https?:\/\//i.test(rawText)) {
    console.error(
      `[ERRO] URL remota detectada no manifesto (${manifestPath}). Proibido depender de CDN/rede.`,
    );
    process.exit(1);
  }

  const parsed = BeatManifestSchema.safeParse(JSON.parse(rawText));
  if (!parsed.success) {
    console.error(`[ERRO] BeatManifest inválido (${relative(root, manifestPath)}):`);
    for (const issue of parsed.error.issues) {
      console.error(` - ${issue.path.join(".") || "(raiz)"}: ${issue.message}`);
    }
    process.exit(1);
  }

  const manifest = parsed.data;
  const registry = AssetRegistrySchema.parse(
    JSON.parse(readFileSync(registryPath, "utf8")),
  );
  const assetMap = new Map(registry.assets.map((a) => [a.assetId, a]));

  const referencedIds = new Set();
  if (manifest.audio.musicAssetId) referencedIds.add(manifest.audio.musicAssetId);
  for (const beat of manifest.beats) {
    for (const cue of beat.sfxCues) referencedIds.add(cue.assetId);
    const t2d = beat.tactical2d;
    if (t2d) {
      if (t2d.component === "title_card" && t2d.badgeIconAssetId) {
        referencedIds.add(t2d.badgeIconAssetId);
      } else if (t2d.component === "rule_card" && t2d.iconAssetId) {
        referencedIds.add(t2d.iconAssetId);
      } else if (t2d.component === "clue_diagram") {
        referencedIds.add(t2d.centralIconAssetId);
        for (const n of t2d.nodes) {
          if (n.iconAssetId) referencedIds.add(n.iconAssetId);
        }
      }
    }
    if (beat.ps13d) {
      referencedIds.add(beat.ps13d.environmentAssetId);
      for (const prop of beat.ps13d.props) {
        referencedIds.add(prop.assetId);
      }
      for (const actor of beat.ps13d.actors) {
        referencedIds.add(actor.modelAssetId);
      }
    }
  }

  const missingAssets = [];
  for (const id of referencedIds) {
    const entry = assetMap.get(id);
    if (!entry) {
      missingAssets.push(`Asset '${id}' não existe em asset-registry.json.`);
    } else if (!existsSync(resolve(root, entry.localPath))) {
      missingAssets.push(`Arquivo local ausente para '${id}': ${entry.localPath}`);
    }
  }

  for (const clip of manifest.audio.narrationClips) {
    if (!existsSync(resolve(root, clip.localWavPath))) {
      missingAssets.push(`Clipe vocal ausente no disco: ${clip.localWavPath}`);
    } else if (!clip.localWavPath.startsWith("public/")) {
      missingAssets.push(
        `Clipe vocal deve estar em public/ para empacotamento determinístico via staticFile: ${clip.localWavPath}`,
      );
    }
  }

  const overflowAudit = auditCaptionLayoutOverflow(manifest.captions);
  if (!overflowAudit.ok) {
    console.error(
      `[ERRO] Gate de overflow nas legendas 8+8 reprovado (${overflowAudit.violations.length} célula(s) excedem ${overflowAudit.violations[0].maxLines} linhas):`,
    );
    for (const v of overflowAudit.violations.slice(0, 12)) {
      console.error(
        ` - ${v.cueId} [${v.languageCode}]: ${v.estimatedLines} linhas (máx ${v.maxLines}) -> "${v.text}"`,
      );
    }
    process.exit(1);
  }

  const safeZoneAudit = auditSafeZoneGeometry(manifest);
  if (!safeZoneAudit.ok) {
    console.error("[ERRO] Gate de SafeZones BG-150 reprovado:");
    for (const v of safeZoneAudit.violations) {
      console.error(` - ${v.path}: ${v.message}`);
    }
    process.exit(1);
  }

  const templateAudit = validateManifestTemplateRules(manifest);
  if (!templateAudit.ok) {
    console.error(
      `[ERRO] Regras estruturais do template ${manifest.template} reprovadas:`,
    );
    for (const v of templateAudit.violations) {
      console.error(` - [${v.code}] ${v.message}`);
    }
    process.exit(1);
  }

  if (missingAssets.length > 0) {
    console.error("[ERRO] Integridade de referências do manifesto reprovada:");
    for (const msg of missingAssets) console.error(` - ${msg}`);
    process.exit(1);
  }

  return {
    manifest,
    referencedIds: [...referencedIds],
    assetMap,
    overflowAudit,
    safeZoneAudit,
    templateAudit,
  };
}

function resolveRenderFrameRange(manifest, flags) {
  if (flags.beat) {
    const beatId = String(flags.beat);
    const beat = manifest.beats.find((b) => b.beatId === beatId);
    if (!beat) {
      console.error(
        `[ERRO] Beat '${beatId}' não encontrado no manifesto. Beats disponíveis: ${manifest.beats
          .map((b) => b.beatId)
          .join(", ")}`,
      );
      process.exit(1);
    }
    return {
      startFrame: beat.startFrame,
      endFrameInclusive: beat.endFrame - 1,
      expectedFrames: beat.endFrame - beat.startFrame,
      isPartial: true,
      tag: beat.beatId,
    };
  }

  if (flags.frames) {
    const raw = String(flags.frames).trim();
    const rangeMatch = /^(\d+)-(\d+)$/.exec(raw);
    if (!rangeMatch) {
      console.error(
        `[ERRO] Formato inválido em --frames '${raw}'. Para render parcial use <inicio>-<fim> (ex.: 0-149).`,
      );
      process.exit(1);
    }
    const startFrame = Number(rangeMatch[1]);
    const endFrameInclusive = Number(rangeMatch[2]);
    if (
      startFrame < 0 ||
      endFrameInclusive < startFrame ||
      endFrameInclusive >= manifest.durationInFrames
    ) {
      console.error(
        `[ERRO] Intervalo --frames ${startFrame}-${endFrameInclusive} fora do limite [0..${manifest.durationInFrames - 1}].`,
      );
      process.exit(1);
    }
    return {
      startFrame,
      endFrameInclusive,
      expectedFrames: endFrameInclusive - startFrame + 1,
      isPartial: true,
      tag: `f${startFrame}-${endFrameInclusive}`,
    };
  }

  return {
    startFrame: 0,
    endFrameInclusive: manifest.durationInFrames - 1,
    expectedFrames: manifest.durationInFrames,
    isPartial: false,
    tag: null,
  };
}

function verifyRenderedMp4(mp4Path, expectedWidth, expectedHeight, expectedFrames, fps) {
  const probe = runSubprocess(
    "ffprobe",
    ["-v", "error", "-show_streams", "-show_format", "-of", "json", mp4Path],
    false,
  );
  const meta = JSON.parse(probe.stdout);
  const video = meta.streams?.find((s) => s.codec_type === "video");
  const audio = meta.streams?.find((s) => s.codec_type === "audio");
  const duration = Number(meta.format?.duration ?? 0);
  const expectedSec = expectedFrames / fps;

  const errs = [];
  if (video?.codec_name !== "h264") errs.push(`Codec de vídeo inválido: ${video?.codec_name}`);
  if (video?.width !== expectedWidth || video?.height !== expectedHeight) {
    errs.push(
      `Resolução encontrada ${video?.width}x${video?.height}; esperada ${expectedWidth}x${expectedHeight}`,
    );
  }
  if (video?.avg_frame_rate !== `${fps}/1`) {
    errs.push(`FPS encontrado ${video?.avg_frame_rate}; esperado ${fps}/1`);
  }
  if (Math.abs(duration - expectedSec) > 0.25) {
    errs.push(
      `Duração encontrada ${duration.toFixed(3)}s; esperada ~${expectedSec.toFixed(3)}s`,
    );
  }
  if (audio?.codec_name !== "aac") errs.push(`Codec de áudio inválido: ${audio?.codec_name}`);
  if (Number(audio?.sample_rate) !== 48_000) {
    errs.push(`Sample rate inválido: ${audio?.sample_rate}`);
  }
  if (Number(audio?.channels) !== 2) errs.push(`Canais inválidos: ${audio?.channels}`);

  if (errs.length > 0) {
    console.error(`[ERRO] Verificação FFprobe reprovada para ${mp4Path}:`);
    for (const e of errs) console.error(` - ${e}`);
    process.exit(1);
  }

  return {
    durationSeconds: duration,
    videoCodec: video.codec_name,
    width: video.width,
    height: video.height,
    fps: video.avg_frame_rate,
    audioCodec: audio.codec_name,
    sampleRateHz: Number(audio.sample_rate),
    channels: Number(audio.channels),
    byteSize: Number(meta.format?.size ?? 0),
  };
}

function inspectMediaDeep(mp4Path, expectedWidth, expectedHeight, expectedFrames, fps) {
  const base = verifyRenderedMp4(
    mp4Path,
    expectedWidth,
    expectedHeight,
    expectedFrames,
    fps,
  );

  const r128 = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-nostats", "-i", mp4Path, "-af", "ebur128=peak=true", "-f", "null", "-"],
    { encoding: "utf8", shell: process.platform === "win32" },
  );
  const integratedMatches = [...(r128.stderr || "").matchAll(/I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/g)];
  const truePeakMatches = [...(r128.stderr || "").matchAll(/Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/g)];
  const integratedLufs = integratedMatches.length
    ? Number(integratedMatches.at(-1)[1])
    : Number.NaN;
  const truePeakDbtp = truePeakMatches.length
    ? Number(truePeakMatches.at(-1)[1])
    : Number.NaN;

  const blackRes = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-nostats",
      "-i",
      mp4Path,
      "-vf",
      "blackdetect=d=0.10:pix_th=0.02",
      "-an",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8", shell: process.platform === "win32" },
  );
  const blackMatches = [...(blackRes.stderr || "").matchAll(/black_start:/g)];

  return {
    mp4Path: relative(root, mp4Path),
    ...base,
    integratedLufs,
    truePeakDbtp,
    hasClipping: Number.isFinite(truePeakDbtp) ? truePeakDbtp >= -0.1 : false,
    blackSegmentsCount: blackMatches.length,
  };
}

function masterFinalAudioInPlace(mp4Path) {
  const pass1 = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-i",
      mp4Path,
      "-af",
      "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8", shell: process.platform === "win32" },
  );
  if (pass1.error || pass1.status !== 0) {
    console.error("[ERRO] Falha na medição EBU R128 do master final:", pass1.stderr);
    process.exit(1);
  }
  const jsonMatch = pass1.stderr.match(/\{[\s\S]*"input_i"[\s\S]*\}/);
  const measured = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
  const hasAudibleSignal =
    measured &&
    Number.isFinite(Number(measured.input_i)) &&
    Number(measured.input_i) > -70;

  if (!hasAudibleSignal) {
    return;
  }

  const loudnormFilter = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${measured.input_i}:measured_TP=${measured.input_tp}:measured_LRA=${measured.input_lra}:measured_thresh=${measured.input_thresh}:offset=${measured.target_offset}:linear=true,alimiter=limit=-1.75dB:level=false`;

  const tempOut = `${mp4Path}.mastering.mp4`;
  runSubprocess(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-i",
      mp4Path,
      "-c:v",
      "copy",
      "-af",
      loudnormFilter,
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-ar",
      "48000",
      "-ac",
      "2",
      "-movflags",
      "+faststart",
      tempOut,
    ],
    false,
  );
  renameSync(tempOut, mp4Path);
}

function buildAnimaticMixWav(manifest, assetMap, outWavPath) {
  const durationSec = manifest.durationInFrames / manifest.fps;
  const inputs = ["-f", "lavfi", "-t", durationSec.toFixed(6), "-i", "anullsrc=r=48000:cl=stereo"];
  const filterChains = ["[0:a]aformat=sample_rates=48000:channel_layouts=stereo[a0]"];
  const mixRefs = ["[a0]"];
  let inputIdx = 1;

  const hasNarration = manifest.audio.narrationClips.length > 0;
  if (manifest.audio.musicAssetId) {
    const musicEntry = assetMap.get(manifest.audio.musicAssetId);
    if (musicEntry) {
      const musicVol = Number(
        (manifest.audio.musicVolume * (hasNarration ? 0.42 : 1.0)).toFixed(4),
      );
      inputs.push(
        "-stream_loop",
        "-1",
        "-t",
        durationSec.toFixed(6),
        "-i",
        resolve(root, musicEntry.localPath),
      );
      filterChains.push(
        `[${inputIdx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${musicVol}[a${inputIdx}]`,
      );
      mixRefs.push(`[a${inputIdx}]`);
      inputIdx += 1;
    }
  }

  for (const clip of manifest.audio.narrationClips) {
    const delayMs = Math.max(0, Math.round((clip.startFrame / manifest.fps) * 1000));
    const maxClipDur = Math.max(0.05, (clip.durationInFrames / manifest.fps));
    inputs.push("-t", maxClipDur.toFixed(6), "-i", resolve(root, clip.localWavPath));
    filterChains.push(
      `[${inputIdx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${clip.volume},adelay=${delayMs}|${delayMs}[a${inputIdx}]`,
    );
    mixRefs.push(`[a${inputIdx}]`);
    inputIdx += 1;
  }

  for (const beat of manifest.beats) {
    for (const sfx of beat.sfxCues) {
      const sfxEntry = assetMap.get(sfx.assetId);
      if (!sfxEntry) continue;
      const absFrame = beat.startFrame + sfx.offsetFrame;
      const delayMs = Math.max(0, Math.round((absFrame / manifest.fps) * 1000));
      inputs.push("-i", resolve(root, sfxEntry.localPath));
      filterChains.push(
        `[${inputIdx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${sfx.volume},adelay=${delayMs}|${delayMs}[a${inputIdx}]`,
      );
      mixRefs.push(`[a${inputIdx}]`);
      inputIdx += 1;
    }
  }

  const filterComplex =
    mixRefs.length === 1
      ? `${filterChains[0]};[a0]atrim=0:${durationSec.toFixed(6)}[outa]`
      : `${filterChains.join(";")};${mixRefs.join("")}amix=inputs=${mixRefs.length}:duration=first:dropout_transition=0:normalize=0,alimiter=limit=-1.6dB:level=false[outa]`;

  mkdirSync(dirname(outWavPath), { recursive: true });
  runSubprocess(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      ...inputs,
      "-filter_complex",
      filterComplex,
      "-map",
      "[outa]",
      "-ar",
      "48000",
      "-ac",
      "2",
      "-c:a",
      "pcm_s16le",
      outWavPath,
    ],
    false,
  );
}

function computeAnimaticSegments(manifest) {
  const cutSet = new Set([0, manifest.durationInFrames]);
  for (const b of manifest.beats) {
    cutSet.add(b.startFrame);
    cutSet.add(b.endFrame);
    const dur = b.endFrame - b.startFrame;
    if (dur > 180) {
      cutSet.add(b.startFrame + Math.floor(dur / 2));
    }
  }
  for (const c of manifest.captions) {
    cutSet.add(c.startFrame);
    cutSet.add(c.endFrame);
  }

  const sorted = [...cutSet]
    .filter((f) => f >= 0 && f <= manifest.durationInFrames)
    .sort((a, b) => a - b);

  const segments = [];
  for (let i = 0; i < sorted.length - 1; i += 1) {
    const startFrame = sorted[i];
    const endFrame = sorted[i + 1];
    const durationFrames = endFrame - startFrame;
    if (durationFrames > 0) {
      const sampleFrame = Math.min(endFrame - 1, Math.floor((startFrame + endFrame) / 2));
      segments.push({ startFrame, endFrame, durationFrames, sampleFrame });
    }
  }
  return segments;
}

function parseFlags(rawArgs) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < rawArgs.length; i += 1) {
    const a = rawArgs[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = rawArgs[i + 1];
      if (next && !next.startsWith("--")) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(a);
    }
  }
  return { positional, flags };
}

const [subcommand, ...restArgs] = process.argv.slice(2);
const { positional, flags } = parseFlags(restArgs);

switch (subcommand) {
  case "doctor": {
    runSubprocess("node", ["src/cli/env/doctor.mjs"]);
    runSubprocess("node", ["src/cli/assets/validate.mjs"]);
    break;
  }

  case "new": {
    const projectId = positional[0];
    if (!projectId || !/^BG\d{3}$/.test(projectId)) {
      console.error(
        "Uso: npm run cli -- new <BG001|BG003> [--template BG-150-STORY|BG-150-PUZZLE] [--scope episode|validation_template|validation_2d]",
      );
      process.exit(1);
    }
    const template =
      flags.template === "BG-150-PUZZLE" ? "BG-150-PUZZLE" : "BG-150-STORY";
    const scope = flags.scope ? String(flags.scope) : "episode";
    const durationInFrames = flags.frames ? Number(flags.frames) : undefined;
    const manifestsDir = resolve(root, "projects", projectId, "manifests");
    const outManifest = flags.out
      ? resolve(root, String(flags.out))
      : join(manifestsDir, "episode.manifest.json");

    if (existsSync(outManifest) && !flags.force) {
      console.error(
        `Manifesto já existe em ${relative(root, outManifest)}. Use --force apenas se quiser sobrescrever.`,
      );
      process.exit(1);
    }

    const starter = buildStarterManifestForTemplate({
      projectId,
      template,
      scope,
      durationInFrames,
    });

    mkdirSync(dirname(outManifest), { recursive: true });
    writeFileSync(outManifest, `${JSON.stringify(starter, null, 2)}\n`, "utf8");
    console.log(
      `[OK] Projeto inicializado (${template}, ${starter.beats.length} beats, ${starter.durationInFrames} frames) em ${relative(root, outManifest)}`,
    );
    break;
  }

  case "validate": {
    const manifestPath = resolveManifestPath(positional[0]);
    const {
      manifest,
      referencedIds,
      overflowAudit,
      safeZoneAudit,
      templateAudit,
    } = loadAndValidateManifest(manifestPath);
    console.log(`[OK] Manifesto válido: ${relative(root, manifestPath)}`);
    console.log(
      `Projeto: ${manifest.projectId} | Template: ${manifest.template} | Escopo: ${manifest.scope} | Frames: ${manifest.durationInFrames} (${(manifest.durationInFrames / manifest.fps).toFixed(1)}s)`,
    );
    console.log(
      `Beats: ${manifest.beats.length} (modos: ${templateAudit.modesUsed.join(", ")}) | Legendas (16 idiomas): ${manifest.captions.length} (máx ${overflowAudit.maxLinesObserved}/3 linhas) | SafeZones: ${safeZoneAudit.contentWidthPx}x${safeZoneAudit.contentHeightPx}px | Assets verificados: ${referencedIds.length}`,
    );
    break;
  }

  case "preview": {
    const target = positional[0];
    const studioArgs = ["remotion", "studio", "src/renderer/index.ts"];
    if (target) {
      const manifestPath = resolveManifestPath(target);
      const { manifest } = loadAndValidateManifest(manifestPath);
      const tempPropsPath = resolve(root, "out", `${manifest.projectId}-preview-props.json`);
      mkdirSync(dirname(tempPropsPath), { recursive: true });
      writeFileSync(
        tempPropsPath,
        JSON.stringify({
          manifest,
          showSafeZoneGuides: Boolean(flags["safe-zones"]),
        }),
        "utf8",
      );
      studioArgs.push(`--props=${tempPropsPath}`);
    }
    runSubprocess("npx", studioArgs);
    break;
  }

  case "stills": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest } = loadAndValidateManifest(manifestPath);

    const outBase = resolveOutputBaseDir(manifest, flags);
    const stillsDir = join(outBase, "stills");
    const preview540Dir = join(outBase, "previews-540x960");
    const preview360Dir = join(outBase, "previews-360x640");
    mkdirSync(stillsDir, { recursive: true });
    mkdirSync(preview540Dir, { recursive: true });
    mkdirSync(preview360Dir, { recursive: true });

    let framesToRender;
    if (flags.beat) {
      const beat = manifest.beats.find((b) => b.beatId === String(flags.beat));
      if (!beat) {
        console.error(`[ERRO] Beat '${flags.beat}' não encontrado no manifesto.`);
        process.exit(1);
      }
      const mid = Math.floor((beat.startFrame + beat.endFrame - 1) / 2);
      framesToRender = [...new Set([beat.startFrame, mid, beat.endFrame - 1])];
    } else if (flags.frames) {
      framesToRender = String(flags.frames)
        .split(",")
        .map((n) => Number(n.trim()));
    } else {
      framesToRender = manifest.beats.map((b) => Math.floor((b.startFrame + b.endFrame) / 2));
    }

    console.log(`Empacotando bundle Remotion para extrair ${framesToRender.length} still(s)...`);
    const serveUrl = await bundle({
      entryPoint,
      publicDir: resolve(root, "public"),
      webpackOverride,
    });
    const inputProps = {
      manifest,
      showSafeZoneGuides: Boolean(flags["safe-zones"]),
    };
    const chromiumOptions = { gl: "swangle" };
    const browser = await openBrowser("chrome", { chromiumOptions });
    let generatedPngs = [];
    try {
      const composition = await selectComposition({
        serveUrl,
        id: "Bg150Video",
        inputProps,
        chromiumOptions,
        puppeteerInstance: browser,
      });

      generatedPngs = await mapConcurrent(framesToRender, 3, async (f) => {
        const padded = String(f).padStart(4, "0");
        const pngPath = join(stillsDir, `frame-${padded}.png`);
        await renderStill({
          composition,
          serveUrl,
          output: pngPath,
          frame: f,
          inputProps,
          imageFormat: "png",
          chromiumOptions,
          puppeteerInstance: browser,
        });

        runSubprocess(
          "ffmpeg",
          [
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-i",
            pngPath,
            "-vf",
            "scale=540:960",
            join(preview540Dir, `frame-${padded}-540x960.png`),
          ],
          false,
        );
        runSubprocess(
          "ffmpeg",
          [
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-i",
            pngPath,
            "-vf",
            "scale=360:640",
            join(preview360Dir, `frame-${padded}-360x640.png`),
          ],
          false,
        );
        console.log(`[OK] Still frame ${f} -> 1080x1920, 540x960 e 360x640`);
        return pngPath;
      });
    } finally {
      await browser.close({ silent: true });
    }

    const cols = Math.min(5, generatedPngs.length);
    const rows = Math.ceil(generatedPngs.length / cols);
    const contactSheetPath = join(
      outBase,
      flags.beat ? `contact-sheet-${flags.beat}.png` : "contact-sheet.png",
    );
    const inputs = generatedPngs.flatMap((p) => ["-i", p]);
    const filterInputs = generatedPngs
      .map((_, idx) => `[${idx}:v]scale=360:640[v${idx}]`)
      .join(";");
    const xstackInputs = generatedPngs.map((_, idx) => `[v${idx}]`).join("");
    const layout = generatedPngs
      .map((_, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        return `${col * 360}_${row * 640}`;
      })
      .join("|");

    if (generatedPngs.length === 1) {
      copyFileSync(generatedPngs[0], contactSheetPath);
    } else {
      runSubprocess(
        "ffmpeg",
        [
          "-hide_banner",
          "-loglevel",
          "error",
          "-y",
          ...inputs,
          "-filter_complex",
          `${filterInputs};${xstackInputs}xstack=inputs=${generatedPngs.length}:layout=${layout}:fill=0x101018[out]`,
          "-map",
          "[out]",
          "-frames:v",
          "1",
          contactSheetPath,
        ],
        false,
      );
    }
    console.log(
      `[OK] Contact sheet salva em ${relative(root, contactSheetPath)} (${cols}x${rows})`,
    );
    break;
  }

  case "frame-strips": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest } = loadAndValidateManifest(manifestPath);
    const outBase = resolveOutputBaseDir(manifest, flags);
    const stripsDir = join(outBase, "strips");
    const tempCellsDir = join(stripsDir, ".tmp-cells");
    mkdirSync(tempCellsDir, { recursive: true });

    const samplesPerBeat = Math.max(3, Math.min(8, Number(flags.samples ?? 5)));
    const targetBeats = flags.beat
      ? manifest.beats.filter((b) => b.beatId === String(flags.beat))
      : manifest.beats;

    if (targetBeats.length === 0) {
      console.error(`[ERRO] Beat '${flags.beat}' não encontrado no manifesto.`);
      process.exit(1);
    }

    console.log(
      `Empacotando bundle Remotion para gerar frame strips (${targetBeats.length} beat(s) × ${samplesPerBeat} amostras)...`,
    );
    const serveUrl = await bundle({
      entryPoint,
      publicDir: resolve(root, "public"),
      webpackOverride,
    });
    const inputProps = {
      manifest,
      showSafeZoneGuides: Boolean(flags["safe-zones"]),
    };
    const chromiumOptions = { gl: "swangle" };
    const browser = await openBrowser("chrome", { chromiumOptions });
    const beatStripPngs = [];
    try {
      const composition = await selectComposition({
        serveUrl,
        id: "Bg150Video",
        inputProps,
        chromiumOptions,
        puppeteerInstance: browser,
      });

      for (let bIdx = 0; bIdx < targetBeats.length; bIdx += 1) {
        const beat = targetBeats[bIdx];
        const dur = beat.endFrame - beat.startFrame;
        const sampleFrames = [];
        for (let s = 0; s < samplesPerBeat; s += 1) {
          const ratio = samplesPerBeat === 1 ? 0.5 : s / (samplesPerBeat - 1);
          const offset =
            s === 0 && dur > 16
              ? Math.min(8, Math.floor(dur * 0.06))
              : Math.round((dur - 1) * ratio);
          const f = Math.min(beat.endFrame - 1, beat.startFrame + offset);
          sampleFrames.push(f);
        }

        const cellPngs = await mapConcurrent(sampleFrames, 3, async (f, s) => {
          const cellPath = join(
            tempCellsDir,
            `b${String(bIdx).padStart(2, "0")}-s${s}-f${String(f).padStart(4, "0")}.png`,
          );
          await renderStill({
            composition,
            serveUrl,
            output: cellPath,
            frame: f,
            scale: 0.25,
            inputProps,
            imageFormat: "png",
            chromiumOptions,
            puppeteerInstance: browser,
          });
          return cellPath;
        });

        const stripPath = join(
          stripsDir,
          `strip-${String(bIdx + 1).padStart(2, "0")}-${beat.beatId}.png`,
        );
        const cellW = 270;
        const gapX = 6;
        const inputs = cellPngs.flatMap((p) => ["-i", p]);
        const xInputs = cellPngs.map((_, idx) => `[${idx}:v]`).join("");
        const layout = cellPngs.map((_, idx) => `${idx * (cellW + gapX)}_0`).join("|");

        runSubprocess(
          "ffmpeg",
          [
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            ...inputs,
            "-filter_complex",
            `${xInputs}xstack=inputs=${cellPngs.length}:layout=${layout}:fill=0x101018[out]`,
            "-map",
            "[out]",
            "-frames:v",
            "1",
            stripPath,
          ],
          false,
        );
        beatStripPngs.push(stripPath);
        console.log(
          `[OK] Frame strip ${beat.beatId} (frames ${sampleFrames.join(", ")}) -> ${relative(root, stripPath)}`,
        );
      }
    } finally {
      await browser.close({ silent: true });
    }

    const masterStripPath = join(
      outBase,
      flags.beat ? `frame-strips-${flags.beat}.png` : "frame-strips.png",
    );
    if (beatStripPngs.length === 1) {
      copyFileSync(beatStripPngs[0], masterStripPath);
    } else {
      const stripH = 480;
      const gapY = 10;
      const inputs = beatStripPngs.flatMap((p) => ["-i", p]);
      const vInputs = beatStripPngs.map((_, idx) => `[${idx}:v]`).join("");
      const layout = beatStripPngs.map((_, idx) => `0_${idx * (stripH + gapY)}`).join("|");
      runSubprocess(
        "ffmpeg",
        [
          "-hide_banner",
          "-loglevel",
          "error",
          "-y",
          ...inputs,
          "-filter_complex",
          `${vInputs}xstack=inputs=${beatStripPngs.length}:layout=${layout}:fill=0x101018[out]`,
          "-map",
          "[out]",
          "-frames:v",
          "1",
          masterStripPath,
        ],
        false,
      );
    }

    rmSync(tempCellsDir, { recursive: true, force: true });
    console.log(`[OK] Prancha consolidada de frame strips: ${relative(root, masterStripPath)}`);
    break;
  }

  case "animatic": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest, assetMap } = loadAndValidateManifest(manifestPath);
    const outBase = resolveOutputBaseDir(manifest, flags);
    const tempAnimDir = join(outBase, ".tmp-animatic");
    mkdirSync(tempAnimDir, { recursive: true });

    const scale = flags["full-res"] ? 1 : 0.5;
    const expectedW = Math.round(manifest.width * scale);
    const expectedH = Math.round(manifest.height * scale);
    const outMp4 = flags.out
      ? resolve(root, String(flags.out))
      : join(outBase, `${manifest.projectId}-animatic.mp4`);

    const segments = computeAnimaticSegments(manifest);
    console.log(
      `Gerando animatic rápido (${segments.length} cortes sincronizados, ${manifest.durationInFrames} frames @ ${manifest.fps} FPS, ${expectedW}x${expectedH})...`,
    );

    const serveUrl = await bundle({
      entryPoint,
      publicDir: resolve(root, "public"),
      webpackOverride,
    });
    const inputProps = { manifest, showSafeZoneGuides: false };
    const chromiumOptions = { gl: "swangle" };
    const browser = await openBrowser("chrome", { chromiumOptions });
    const renderedFrameMap = new Map();
    const segmentMp4Paths = [];

    try {
      const composition = await selectComposition({
        serveUrl,
        id: "Bg150Video",
        inputProps,
        chromiumOptions,
        puppeteerInstance: browser,
      });

      const uniqueSampleFrames = [...new Set(segments.map((s) => s.sampleFrame))];
      await mapConcurrent(uniqueSampleFrames, 3, async (sampleFrame) => {
        const stillPath = join(
          tempAnimDir,
          `still-${String(sampleFrame).padStart(4, "0")}.png`,
        );
        await renderStill({
          composition,
          serveUrl,
          output: stillPath,
          frame: sampleFrame,
          scale,
          inputProps,
          imageFormat: "png",
          chromiumOptions,
          puppeteerInstance: browser,
        });
        renderedFrameMap.set(sampleFrame, stillPath);
      });
    } finally {
      await browser.close({ silent: true });
    }

    for (let i = 0; i < segments.length; i += 1) {
      const seg = segments[i];
      const stillPath = renderedFrameMap.get(seg.sampleFrame);
      const segMp4 = join(tempAnimDir, `seg-${String(i).padStart(4, "0")}.mp4`);
      runSubprocess(
        "ffmpeg",
        [
          "-hide_banner",
          "-loglevel",
          "error",
          "-y",
          "-loop",
          "1",
          "-framerate",
          String(manifest.fps),
          "-i",
          stillPath,
          "-frames:v",
          String(seg.durationFrames),
          "-r",
          String(manifest.fps),
          "-c:v",
          "libx264",
          "-pix_fmt",
          "yuv420p",
          "-preset",
          "veryfast",
          "-crf",
          "23",
          segMp4,
        ],
        false,
      );
      segmentMp4Paths.push(segMp4);
    }

    const concatListPath = join(tempAnimDir, "concat.txt");
    writeFileSync(
      concatListPath,
      `${segmentMp4Paths.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join("\n")}\n`,
      "utf8",
    );

    const mixWavPath = join(tempAnimDir, "animatic-mix.wav");
    buildAnimaticMixWav(manifest, assetMap, mixWavPath);

    mkdirSync(dirname(outMp4), { recursive: true });
    runSubprocess(
      "ffmpeg",
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        concatListPath,
        "-i",
        mixWavPath,
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-movflags",
        "+faststart",
        outMp4,
      ],
      false,
    );

    masterFinalAudioInPlace(outMp4);
    const info = verifyRenderedMp4(
      outMp4,
      expectedW,
      expectedH,
      manifest.durationInFrames,
      manifest.fps,
    );
    rmSync(tempAnimDir, { recursive: true, force: true });
    console.log(
      `[OK] Animatic verificado: ${relative(root, outMp4)} (${info.width}x${info.height} @ ${info.fps}, ${info.durationSeconds.toFixed(3)}s, AAC ${info.sampleRateHz} Hz)`,
    );
    break;
  }

  case "render-draft": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest } = loadAndValidateManifest(manifestPath);
    const range = resolveRenderFrameRange(manifest, flags);
    const outDir = resolveOutputBaseDir(manifest, flags);
    mkdirSync(outDir, { recursive: true });
    const propsFile = join(outDir, "render-props.json");
    const defaultOut = range.isPartial
      ? join(outDir, "segments", `${manifest.projectId}-${range.tag}-draft.mp4`)
      : join(outDir, `${manifest.projectId}-draft.mp4`);
    const outMp4 = flags.out ? resolve(root, String(flags.out)) : defaultOut;
    mkdirSync(dirname(outMp4), { recursive: true });

    writeFileSync(
      propsFile,
      JSON.stringify({ manifest, showSafeZoneGuides: Boolean(flags["safe-zones"]) }),
      "utf8",
    );
    const renderArgs = [
      "remotion",
      "render",
      "src/renderer/index.ts",
      "Bg150Video",
      outMp4,
      "--codec=h264",
      "--scale=0.5",
      "--crf=26",
      `--props=${propsFile}`,
    ];
    if (range.isPartial) {
      renderArgs.push(`--frames=${range.startFrame}-${range.endFrameInclusive}`);
    }
    runSubprocess("npx", renderArgs);
    const info = verifyRenderedMp4(outMp4, 540, 960, range.expectedFrames, manifest.fps);
    console.log(
      `[OK] Render draft ${range.isPartial ? `parcial (${range.tag}) ` : ""}verificado: ${relative(root, outMp4)} (${info.durationSeconds.toFixed(2)}s)`,
    );
    break;
  }

  case "render-final": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest } = loadAndValidateManifest(manifestPath);
    const range = resolveRenderFrameRange(manifest, flags);
    const outDir = resolveOutputBaseDir(manifest, flags);
    mkdirSync(outDir, { recursive: true });
    const propsFile = join(outDir, "render-props.json");
    const defaultOut = range.isPartial
      ? join(outDir, "segments", `${manifest.projectId}-${range.tag}-final.mp4`)
      : join(outDir, `${manifest.projectId}-final.mp4`);
    const outMp4 = flags.out ? resolve(root, String(flags.out)) : defaultOut;
    mkdirSync(dirname(outMp4), { recursive: true });

    writeFileSync(propsFile, JSON.stringify({ manifest, showSafeZoneGuides: false }), "utf8");
    const renderArgs = [
      "remotion",
      "render",
      "src/renderer/index.ts",
      "Bg150Video",
      outMp4,
      "--codec=h264",
      `--props=${propsFile}`,
    ];
    if (range.isPartial) {
      renderArgs.push(`--frames=${range.startFrame}-${range.endFrameInclusive}`);
    }
    runSubprocess("npx", renderArgs);
    masterFinalAudioInPlace(outMp4);
    const info = verifyRenderedMp4(
      outMp4,
      manifest.width,
      manifest.height,
      range.expectedFrames,
      manifest.fps,
    );
    console.log(
      `[OK] Render final BG-150 ${range.isPartial ? `parcial (${range.tag}) ` : ""}verificado: ${relative(root, outMp4)} (${info.width}x${info.height} @ ${info.fps}, ${info.durationSeconds.toFixed(3)}s, AAC ${info.sampleRateHz} Hz ${info.channels}ch)`,
    );
    break;
  }

  case "master-audio": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest } = loadAndValidateManifest(manifestPath);
    const outDir = resolveOutputBaseDir(manifest, flags);
    const targetMp4 = flags.out
      ? resolve(root, String(flags.out))
      : join(outDir, `${manifest.projectId}-final.mp4`);
    if (!existsSync(targetMp4)) {
      console.error(`MP4 não encontrado: ${relative(root, targetMp4)}`);
      process.exit(1);
    }
    masterFinalAudioInPlace(targetMp4);
    const info = verifyRenderedMp4(
      targetMp4,
      manifest.width,
      manifest.height,
      manifest.durationInFrames,
      manifest.fps,
    );
    console.log(
      `[OK] Áudio masterizado (-14 LUFS / <= -1.5 dBTP, vídeo copiado sem perdas): ${relative(root, targetMp4)} (${info.durationSeconds.toFixed(3)}s)`,
    );
    break;
  }

  case "scorecard-init": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest } = loadAndValidateManifest(manifestPath);
    const defaultScorecardPath = resolve(
      dirname(manifestPath),
      manifest.scope === "episode"
        ? "scorecard.json"
        : `${basename(manifestPath, ".json")}.scorecard.json`,
    );
    const outScorecard = flags.out ? resolve(root, String(flags.out)) : defaultScorecardPath;

    if (existsSync(outScorecard) && !flags.force) {
      console.error(
        `Scorecard já existe em ${relative(root, outScorecard)}. Use --force apenas se quiser recriar.`,
      );
      process.exit(1);
    }

    const scorecard = createInitialScorecardTemplate(manifest, {
      evaluatorType:
        flags.evaluator === "human_editorial"
          ? "human_editorial"
          : flags.evaluator === "technical_rehearsal"
            ? "technical_rehearsal"
            : undefined,
      reviewer: flags.reviewer ? String(flags.reviewer) : undefined,
    });
    mkdirSync(dirname(outScorecard), { recursive: true });
    writeFileSync(outScorecard, `${JSON.stringify(scorecard, null, 2)}\n`, "utf8");
    console.log(`[OK] Scorecard inicializado em ${relative(root, outScorecard)}`);
    break;
  }

  case "qa": {
    const manifestPath = resolveManifestPath(positional[0]);
    const {
      manifest,
      referencedIds,
      overflowAudit,
      safeZoneAudit,
      templateAudit,
    } = loadAndValidateManifest(manifestPath);

    const outBase = resolveOutputBaseDir(manifest, flags);
    mkdirSync(outBase, { recursive: true });

    const candidateMp4 = flags.mp4
      ? resolve(root, String(flags.mp4))
      : join(outBase, `${manifest.projectId}-final.mp4`);

    const mediaInspection = existsSync(candidateMp4)
      ? inspectMediaDeep(
          candidateMp4,
          manifest.width,
          manifest.height,
          manifest.durationInFrames,
          manifest.fps,
        )
      : null;

    // Voice Manifest check (optional in validation scopes, mandatory in episode scope)
    const defaultVoiceManifest = resolve(
      root,
      "projects",
      manifest.projectId,
      "manifests",
      "voice-manifest.json",
    );
    const voiceManifestPath = flags["voice-manifest"]
      ? resolve(root, String(flags["voice-manifest"]))
      : existsSync(defaultVoiceManifest)
        ? defaultVoiceManifest
        : null;

    let voiceAudit = null;
    if (voiceManifestPath && existsSync(voiceManifestPath)) {
      const parsedVoice = VoiceManifestSchema.safeParse(
        JSON.parse(readFileSync(voiceManifestPath, "utf8")),
      );
      if (!parsedVoice.success) {
        voiceAudit = {
          ok: false,
          approvedBlocks: 0,
          totalBlocks: 0,
          issues: parsedVoice.error.issues.map((i) => i.message),
        };
      } else {
        const vm = parsedVoice.data;
        const approved = vm.blocks.filter(
          (b) => b.status === "approved" && b.gate && passesVoiceGate(b.gate),
        ).length;
        const issues = [];
        if (approved !== vm.blocks.length) {
          issues.push(`Apenas ${approved}/${vm.blocks.length} blocos aprovados no Gate 1–5.`);
        }
        voiceAudit = {
          ok: issues.length === 0,
          approvedBlocks: approved,
          totalBlocks: vm.blocks.length,
          issues,
        };
      }
    }

    // Visual artifacts check
    const stillsDir = join(outBase, "stills");
    const p540Dir = join(outBase, "previews-540x960");
    const p360Dir = join(outBase, "previews-360x640");
    const hasPngsIn = (dir) =>
      existsSync(dir) && readdirSync(dir).some((f) => f.endsWith(".png"));

    const visualArtifacts = {
      hasStills1080: hasPngsIn(stillsDir),
      hasPreviews540: hasPngsIn(p540Dir),
      hasPreviews360: hasPngsIn(p360Dir),
      hasContactSheet: existsSync(join(outBase, "contact-sheet.png")),
      hasFrameStrips: existsSync(join(outBase, "frame-strips.png")),
      hasAnimatic: existsSync(
        flags.animatic
          ? resolve(root, String(flags.animatic))
          : join(outBase, `${manifest.projectId}-animatic.mp4`),
      ),
    };

    // Scorecard check
    const scorecardCandidates = [
      flags.scorecard ? resolve(root, String(flags.scorecard)) : null,
      resolve(dirname(manifestPath), `${basename(manifestPath, ".json")}.scorecard.json`),
      resolve(dirname(manifestPath), "scorecard.json"),
    ].filter(Boolean);
    const scorecardPath = scorecardCandidates.find((p) => existsSync(p)) ?? null;

    let scorecardEvaluation = null;
    if (scorecardPath) {
      const parsedSc = CritiqueScorecardSchema.parse(
        JSON.parse(readFileSync(scorecardPath, "utf8")),
      );
      scorecardEvaluation = evaluateCritiqueScorecard(parsedSc, manifest.scope);
    }

    const report = buildQaReport({
      manifest,
      overflowAudit,
      safeZoneAudit,
      templateAudit,
      referencedAssetsCount: referencedIds.length,
      missingAssets: [],
      mediaInspection,
      voiceAudit,
      visualArtifacts,
      scorecardEvaluation,
    });

    const outReportJson = join(outBase, "qa-report.json");
    const outReportMd = join(outBase, "qa-report.md");
    writeFileSync(outReportJson, `${JSON.stringify(report, null, 2)}\n`, "utf8");
    writeFileSync(outReportMd, renderQaMarkdownReport(report), "utf8");

    console.log(
      `=== QA GATE (${report.projectId} | ${report.template} | escopo=${report.scope}) ===`,
    );
    for (const c of report.checks) {
      const tag =
        c.status === "pass" ? "[OK]  " : c.status === "pending_human" ? "[HUM] " : "[ERRO]";
      console.log(`${tag} ${c.id} (${c.automated ? "auto" : "humano"}): ${c.label} -> ${c.evidence}`);
    }
    console.log(
      `Relatórios salvos em: ${relative(root, outReportJson)} e ${relative(root, outReportMd)}`,
    );

    if (!report.overallPass) {
      console.error(`[REPROVADO] Gate de QA falhou para o escopo '${report.scope}'.`);
      process.exit(1);
    }
    console.log(`[APROVADO] Gate de QA concluído com sucesso para o escopo '${report.scope}'.`);
    break;
  }

  case "package": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest, referencedIds } = loadAndValidateManifest(manifestPath);
    const outBase = resolveOutputBaseDir(manifest, flags);
    const finalMp4 = flags.mp4
      ? resolve(root, String(flags.mp4))
      : join(outBase, `${manifest.projectId}-final.mp4`);
    const contactSheet = join(outBase, "contact-sheet.png");
    const frameStrips = join(outBase, "frame-strips.png");
    const qaReportJson = join(outBase, "qa-report.json");
    const qaReportMd = join(outBase, "qa-report.md");

    if (!existsSync(finalMp4)) {
      console.error(
        `MP4 final não encontrado (${relative(root, finalMp4)}). Execute 'render-final' antes de 'package'.`,
      );
      process.exit(1);
    }

    const mediaInfo = inspectMediaDeep(
      finalMp4,
      manifest.width,
      manifest.height,
      manifest.durationInFrames,
      manifest.fps,
    );

    const pkgDir = join(outBase, "package");
    mkdirSync(pkgDir, { recursive: true });

    const pkgMp4 = join(pkgDir, basename(finalMp4));
    const pkgManifest = join(pkgDir, "manifest.frozen.json");
    const pkgTranslations = join(pkgDir, "translations.frozen.json");
    const pkgAudioStem = join(pkgDir, `${manifest.projectId}-mix-stem.wav`);

    copyFileSync(finalMp4, pkgMp4);
    copyFileSync(manifestPath, pkgManifest);
    writeFileSync(
      pkgTranslations,
      `${JSON.stringify(
        {
          projectId: manifest.projectId,
          languageCount: ALL_LANGUAGE_CODES.length,
          cues: manifest.captions,
        },
        null,
        2,
      )}\n`,
      "utf8",
    );

    if (existsSync(contactSheet)) {
      copyFileSync(contactSheet, join(pkgDir, "contact-sheet.png"));
    }
    if (existsSync(frameStrips)) {
      copyFileSync(frameStrips, join(pkgDir, "frame-strips.png"));
    }
    if (existsSync(qaReportJson)) {
      copyFileSync(qaReportJson, join(pkgDir, "qa-report.json"));
    }
    if (existsSync(qaReportMd)) {
      copyFileSync(qaReportMd, join(pkgDir, "qa-report.md"));
    }

    runSubprocess(
      "ffmpeg",
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-i",
        finalMp4,
        "-vn",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-c:a",
        "pcm_s16le",
        pkgAudioStem,
      ],
      false,
    );

    const mp4Sha256 = createHash("sha256").update(readFileSync(pkgMp4)).digest("hex");
    const manifestSha256 = createHash("sha256")
      .update(readFileSync(pkgManifest))
      .digest("hex");
    const stemSha256 = createHash("sha256")
      .update(readFileSync(pkgAudioStem))
      .digest("hex");

    const qaSummary = {
      packagedAt: new Date().toISOString().slice(0, 10),
      projectId: manifest.projectId,
      scope: manifest.scope,
      template: manifest.template,
      mp4File: relative(root, pkgMp4),
      mp4Sha256,
      manifestSha256,
      mixStemSha256: stemSha256,
      streams: mediaInfo,
      referencedAssets: referencedIds,
      languageCount: ALL_LANGUAGE_CODES.length,
    };

    writeFileSync(
      join(pkgDir, "qa-summary.json"),
      `${JSON.stringify(qaSummary, null, 2)}\n`,
      "utf8",
    );
    console.log(`[OK] Pacote reproduzível gerado em ${relative(root, pkgDir)}`);
    break;
  }

  default: {
    console.error(
      "Comandos disponíveis: doctor | new | validate | preview | stills | frame-strips | animatic | render-draft | render-final | master-audio | scorecard-init | qa | package",
    );
    process.exit(1);
  }
}
