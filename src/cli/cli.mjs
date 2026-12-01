import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { webpackOverride } from "../renderer/webpack-override.mjs";
import { AssetRegistrySchema } from "../schemas/asset-registry.ts";
import { BeatManifestSchema } from "../schemas/beat-manifest.ts";
import { auditCaptionLayoutOverflow } from "../captions/text-fitter.ts";
import { ALL_LANGUAGE_CODES } from "../schemas/video-spec.ts";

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

function resolveManifestPath(targetArg) {
  if (!targetArg) {
    console.error("Informe o <project-id> (ex.: BG001) ou o caminho para um arquivo manifest.json.");
    process.exit(1);
  }
  const direct = resolve(root, targetArg);
  if (existsSync(direct) && targetArg.endsWith(".json")) {
    return direct;
  }
  const candidates = [
    resolve(root, "projects", targetArg, "manifests", "episode.manifest.json"),
    resolve(root, "projects", targetArg, "manifest.json"),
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

  if (missingAssets.length > 0) {
    console.error("[ERRO] Integridade de referências do manifesto reprovada:");
    for (const msg of missingAssets) console.error(` - ${msg}`);
    process.exit(1);
  }

  return { manifest, referencedIds: [...referencedIds] };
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
    errs.push(`Resolução encontrada ${video?.width}x${video?.height}; esperada ${expectedWidth}x${expectedHeight}`);
  }
  if (video?.avg_frame_rate !== `${fps}/1`) {
    errs.push(`FPS encontrado ${video?.avg_frame_rate}; esperado ${fps}/1`);
  }
  if (Math.abs(duration - expectedSec) > 0.25) {
    errs.push(`Duração encontrada ${duration.toFixed(3)}s; esperada ~${expectedSec.toFixed(3)}s`);
  }
  if (audio?.codec_name !== "aac") errs.push(`Codec de áudio inválido: ${audio?.codec_name}`);
  if (Number(audio?.sample_rate) !== 48_000) errs.push(`Sample rate inválido: ${audio?.sample_rate}`);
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
  const loudnormFilter = measured
    ? `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${measured.input_i}:measured_TP=${measured.input_tp}:measured_LRA=${measured.input_lra}:measured_thresh=${measured.input_thresh}:offset=${measured.target_offset}:linear=true,alimiter=limit=-1.6dB:level=false`
    : "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=-1.6dB:level=false";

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
      console.error("Uso: npm run cli -- new <BG001|BG003> [--template BG-150-STORY|BG-150-PUZZLE]");
      process.exit(1);
    }
    const template =
      flags.template === "BG-150-PUZZLE" ? "BG-150-PUZZLE" : "BG-150-STORY";
    const scope = flags.scope === "validation_2d" ? "validation_2d" : "episode";
    const durationInFrames = scope === "episode" ? 2700 : 300;
    const manifestsDir = resolve(root, "projects", projectId, "manifests");
    const outManifest = join(manifestsDir, "episode.manifest.json");

    if (existsSync(outManifest) && !flags.force) {
      console.error(
        `Manifesto já existe em ${relative(root, outManifest)}. Use --force apenas se quiser sobrescrever.`,
      );
      process.exit(1);
    }

    const starterTranslations = Object.fromEntries(
      ALL_LANGUAGE_CODES.map((c) => [c, `[DRAFT ${c}] ${projectId}`]),
    );

    const starter = BeatManifestSchema.parse({
      schemaVersion: "1.0",
      projectId,
      title: `${projectId} — Starter (${template})`,
      template,
      scope,
      format: "BG-150",
      width: 1080,
      height: 1920,
      fps: 30,
      durationInFrames,
      showMascotBadge: true,
      audio: {
        musicAssetId:
          template === "BG-150-PUZZLE"
            ? "mus_neutral_tactical_pulse_loop_v1"
            : "mus_mystery_ps1_drone_loop_v1",
        musicVolume: 0.22,
        narrationClips: [],
      },
      beats: [
        {
          beatId: "b01_opening",
          mode: "tactical_2d",
          startFrame: 0,
          endFrame: durationInFrames,
          hud: {
            archiveCode: "BG-ARCHIVE",
            caseLabel: projectId,
            statusTag: template === "BG-150-PUZZLE" ? "OBSERVE" : "02:00 AM",
            baseHour24: 2,
          },
          sfxCues: [{ assetId: "sfx_tactical_click_01", offsetFrame: 4, volume: 0.5 }],
          tactical2d: {
            component: "title_card",
            eyebrow: projectId,
            headline: template === "BG-150-PUZZLE" ? "FIND ODD" : "THE DOOR",
            subline: "BG-150",
            badgeIconAssetId: "svg_hud_eye_observation_v1",
            accentTone: "amber",
          },
        },
      ],
      captions: [
        {
          cueId: "cue_01",
          startFrame: 0,
          endFrame: durationInFrames,
          translations: starterTranslations,
        },
      ],
    });

    mkdirSync(manifestsDir, { recursive: true });
    writeFileSync(outManifest, `${JSON.stringify(starter, null, 2)}\n`, "utf8");
    console.log(`[OK] Projeto inicializado em ${relative(root, outManifest)}`);
    break;
  }

  case "validate": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest, referencedIds } = loadAndValidateManifest(manifestPath);
    console.log(`[OK] Manifesto válido: ${relative(root, manifestPath)}`);
    console.log(
      `Projeto: ${manifest.projectId} | Template: ${manifest.template} | Escopo: ${manifest.scope} | Frames: ${manifest.durationInFrames} (${(manifest.durationInFrames / manifest.fps).toFixed(1)}s)`,
    );
    console.log(
      `Beats: ${manifest.beats.length} | Legendas (16 idiomas): ${manifest.captions.length} | Assets verificados: ${referencedIds.length}`,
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
      writeFileSync(tempPropsPath, JSON.stringify({ manifest }), "utf8");
      studioArgs.push(`--props=${tempPropsPath}`);
    }
    runSubprocess("npx", studioArgs);
    break;
  }

  case "stills": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest } = loadAndValidateManifest(manifestPath);

    const outBase = resolve(root, "out", manifest.projectId);
    const stillsDir = join(outBase, "stills");
    const preview540Dir = join(outBase, "previews-540x960");
    const preview360Dir = join(outBase, "previews-360x640");
    mkdirSync(stillsDir, { recursive: true });
    mkdirSync(preview540Dir, { recursive: true });
    mkdirSync(preview360Dir, { recursive: true });

    const framesToRender = flags.frames
      ? String(flags.frames)
          .split(",")
          .map((n) => Number(n.trim()))
      : manifest.beats.map((b) => Math.floor((b.startFrame + b.endFrame) / 2));

    console.log(`Empacotando bundle Remotion para extrair ${framesToRender.length} still(s)...`);
    const serveUrl = await bundle({
      entryPoint,
      publicDir: resolve(root, "public"),
      webpackOverride,
    });
    const inputProps = { manifest };
    const chromiumOptions = { gl: "swangle" };
    const composition = await selectComposition({
      serveUrl,
      id: "Bg150Video",
      inputProps,
      chromiumOptions,
    });

    const generatedPngs = [];
    for (const f of framesToRender) {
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
      });
      generatedPngs.push(pngPath);

      // Generate 540x960 (50%) and 360x640 (33.3%) mobile legibility previews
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
    }

    // Build tiled contact sheet via FFmpeg
    const cols = Math.min(5, generatedPngs.length);
    const rows = Math.ceil(generatedPngs.length / cols);
    const contactSheetPath = join(outBase, "contact-sheet.png");
    const inputs = generatedPngs.flatMap((p) => ["-i", p]);
    const filterInputs = generatedPngs.map((_, idx) => `[${idx}:v]scale=360:640[v${idx}]`).join(";");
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
    console.log(`[OK] Contact sheet salva em ${relative(root, contactSheetPath)} (${cols}x${rows})`);
    break;
  }

  case "render-draft": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest } = loadAndValidateManifest(manifestPath);
    const outDir = resolve(root, "out", manifest.projectId);
    mkdirSync(outDir, { recursive: true });
    const propsFile = join(outDir, "render-props.json");
    const outMp4 = flags.out
      ? resolve(root, String(flags.out))
      : join(outDir, `${manifest.projectId}-draft.mp4`);

    writeFileSync(propsFile, JSON.stringify({ manifest }), "utf8");
    runSubprocess("npx", [
      "remotion",
      "render",
      "src/renderer/index.ts",
      "Bg150Video",
      outMp4,
      "--codec=h264",
      "--scale=0.5",
      "--crf=26",
      `--props=${propsFile}`,
    ]);
    const info = verifyRenderedMp4(outMp4, 540, 960, manifest.durationInFrames, manifest.fps);
    console.log(`[OK] Render draft verificado: ${relative(root, outMp4)} (${info.durationSeconds.toFixed(2)}s)`);
    break;
  }

  case "render-final": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest } = loadAndValidateManifest(manifestPath);
    const outDir = resolve(root, "out", manifest.projectId);
    mkdirSync(outDir, { recursive: true });
    const propsFile = join(outDir, "render-props.json");
    const outMp4 = flags.out
      ? resolve(root, String(flags.out))
      : join(outDir, `${manifest.projectId}-final.mp4`);

    writeFileSync(propsFile, JSON.stringify({ manifest }), "utf8");
    runSubprocess("npx", [
      "remotion",
      "render",
      "src/renderer/index.ts",
      "Bg150Video",
      outMp4,
      "--codec=h264",
      `--props=${propsFile}`,
    ]);
    masterFinalAudioInPlace(outMp4);
    const info = verifyRenderedMp4(
      outMp4,
      manifest.width,
      manifest.height,
      manifest.durationInFrames,
      manifest.fps,
    );
    console.log(
      `[OK] Render final BG-150 verificado: ${relative(root, outMp4)} (${info.width}x${info.height} @ ${info.fps}, ${info.durationSeconds.toFixed(3)}s, AAC ${info.sampleRateHz} Hz ${info.channels}ch)`,
    );
    break;
  }

  case "master-audio": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest } = loadAndValidateManifest(manifestPath);
    const targetMp4 = flags.out
      ? resolve(root, String(flags.out))
      : resolve(root, "out", manifest.projectId, `${manifest.projectId}-final.mp4`);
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

  case "package": {
    const manifestPath = resolveManifestPath(positional[0]);
    const { manifest, referencedIds } = loadAndValidateManifest(manifestPath);
    const outBase = resolve(root, "out", manifest.projectId);
    const finalMp4 = join(outBase, `${manifest.projectId}-final.mp4`);
    const contactSheet = join(outBase, "contact-sheet.png");

    if (!existsSync(finalMp4)) {
      console.error(
        `MP4 final não encontrado (${relative(root, finalMp4)}). Execute 'render-final' antes de 'package'.`,
      );
      process.exit(1);
    }

    const streamInfo = verifyRenderedMp4(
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
    const pkgAudioStem = join(pkgDir, `${manifest.projectId}-mix-stem.wav`);

    copyFileSync(finalMp4, pkgMp4);
    copyFileSync(manifestPath, pkgManifest);
    if (existsSync(contactSheet)) {
      copyFileSync(contactSheet, join(pkgDir, "contact-sheet.png"));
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

    const qaSummary = {
      packagedAt: "2026-11-29",
      projectId: manifest.projectId,
      scope: manifest.scope,
      template: manifest.template,
      mp4File: relative(root, pkgMp4),
      mp4Sha256,
      manifestSha256,
      streams: streamInfo,
      referencedAssets: referencedIds,
      languageCount: ALL_LANGUAGE_CODES.length,
    };

    writeFileSync(
      join(pkgDir, "qa-summary.json"),
      `${JSON.stringify(qaSummary, null, 2)}\n`,
      "utf8",
    );
    console.log(`[OK] Pacote gerado em ${relative(root, pkgDir)}`);
    break;
  }

  default: {
    console.error(
      "Comandos disponíveis: doctor | new | validate | preview | stills | render-draft | render-final | package",
    );
    process.exit(1);
  }
}

