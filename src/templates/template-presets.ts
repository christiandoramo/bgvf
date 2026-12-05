import {
  type BeatManifest,
  BeatManifestSchema,
  PUZZLE_PHASES,
  STORY_PHASES,
  type TemplateId,
} from "../schemas/beat-manifest.ts";
import { ALL_LANGUAGE_CODES, BG_150_SPEC } from "../schemas/video-spec.ts";

export interface TemplatePresetDescriptor {
  readonly id: TemplateId;
  readonly label: string;
  readonly defaultMusicAssetId: string;
  readonly recommendedPhases: readonly string[];
  readonly minObservationFrames: number;
}

export const TEMPLATE_PRESETS: Readonly<Record<TemplateId, TemplatePresetDescriptor>> = {
  "BG-150-STORY": {
    id: "BG-150-STORY",
    label: "História Animada / Mistério e Suspense (BG-150)",
    defaultMusicAssetId: "mus_mystery_ps1_drone_loop_v1",
    recommendedPhases: STORY_PHASES,
    minObservationFrames: 0,
  },
  "BG-150-PUZZLE": {
    id: "BG-150-PUZZLE",
    label: "Enigma / Puzzle Visual e Descoberta de Anomalia (BG-150)",
    defaultMusicAssetId: "mus_neutral_tactical_pulse_loop_v1",
    recommendedPhases: PUZZLE_PHASES,
    // Mínimo de 6 segundos (180 frames @ 30 FPS) de janela justa de observação sem forçar pausa
    minObservationFrames: 180,
  },
} as const;

export interface TemplateAuditViolation {
  readonly code: string;
  readonly message: string;
}

export interface TemplateAuditResult {
  readonly ok: boolean;
  readonly template: TemplateId;
  readonly beatCount: number;
  readonly modesUsed: readonly string[];
  readonly observationFramesTotal: number;
  readonly hasRevealOrPayoff: boolean;
  readonly violations: readonly TemplateAuditViolation[];
}

export function validateManifestTemplateRules(manifest: BeatManifest): TemplateAuditResult {
  const violations: TemplateAuditViolation[] = [];
  const preset = TEMPLATE_PRESETS[manifest.template];
  const modesUsed = [...new Set(manifest.beats.map((b) => b.mode))];

  const observationFramesTotal = manifest.beats
    .filter((b) => b.narrativePhase === "observation")
    .reduce((acc, b) => acc + (b.endFrame - b.startFrame), 0);

  const hasRevealOrPayoff = manifest.beats.some(
    (b) => b.narrativePhase === "reveal" || b.narrativePhase === "payoff",
  );

  const isFullLengthScope =
    manifest.scope === "episode" || manifest.scope === "validation_template";

  if (isFullLengthScope) {
    if (manifest.beats.length < 4) {
      violations.push({
        code: "MIN_BEATS_FULL_TEMPLATE",
        message: `Template ${manifest.template} em escopo '${manifest.scope}' exige ao menos 4 beats estruturados; encontrados ${manifest.beats.length}.`,
      });
    }

    if (manifest.template === "BG-150-STORY") {
      const hasHook = manifest.beats.some((b) => b.narrativePhase === "hook");
      const hasPayoff = manifest.beats.some((b) => b.narrativePhase === "payoff");
      if (!hasHook) {
        violations.push({
          code: "STORY_MISSING_HOOK",
          message: "Template BG-150-STORY exige ao menos um beat inicial com narrativePhase='hook'.",
        });
      }
      if (!hasPayoff) {
        violations.push({
          code: "STORY_MISSING_PAYOFF",
          message: "Template BG-150-STORY exige ao menos um beat de fechamento com narrativePhase='payoff'.",
        });
      }
    }

    if (manifest.template === "BG-150-PUZZLE") {
      const hasHook = manifest.beats.some((b) => b.narrativePhase === "hook");
      const hasReveal = manifest.beats.some((b) => b.narrativePhase === "reveal");
      if (!hasHook) {
        violations.push({
          code: "PUZZLE_MISSING_HOOK",
          message: "Template BG-150-PUZZLE exige ao menos um beat inicial com narrativePhase='hook'.",
        });
      }
      if (observationFramesTotal < preset.minObservationFrames) {
        violations.push({
          code: "PUZZLE_OBSERVATION_TOO_SHORT",
          message: `Template BG-150-PUZZLE exige janela justa de observação >= ${preset.minObservationFrames} frames (${(preset.minObservationFrames / BG_150_SPEC.fps).toFixed(1)}s); encontrados ${observationFramesTotal} frames.`,
        });
      }
      if (!hasReveal) {
        violations.push({
          code: "PUZZLE_MISSING_REVEAL",
          message: "Template BG-150-PUZZLE exige ao menos um beat explícito de revelação (narrativePhase='reveal').",
        });
      }
    }
  }

  return {
    ok: violations.length === 0,
    template: manifest.template,
    beatCount: manifest.beats.length,
    modesUsed,
    observationFramesTotal,
    hasRevealOrPayoff,
    violations,
  };
}

function draftTranslationsFor(label: string) {
  return Object.fromEntries(
    ALL_LANGUAGE_CODES.map((code) => [code, `[DRAFT ${code}] ${label}`]),
  );
}

export interface StarterManifestOptions {
  readonly projectId: string;
  readonly template: TemplateId;
  readonly scope?: BeatManifest["scope"];
  readonly durationInFrames?: number;
}

/**
 * Constrói um esqueleto multi-beat real e validado por Zod para inicialização limpa via CLI (`cli new`),
 * respeitando a estrutura editorial específica de BG-150-STORY ou BG-150-PUZZLE sem acoplamentos ao BG001.
 */
export function buildStarterManifestForTemplate(options: StarterManifestOptions): BeatManifest {
  const { projectId, template } = options;
  const scope = options.scope ?? "episode";
  const isFullLength = scope === "episode" || scope === "validation_template";
  const totalFrames = options.durationInFrames ?? (isFullLength ? 2700 : 300);

  const s1 = Math.floor(totalFrames * 0.16);
  const s2 = Math.floor(totalFrames * 0.36);
  const s3 = Math.floor(totalFrames * 0.66);
  const s4 = Math.floor(totalFrames * 0.84);

  if (template === "BG-150-PUZZLE") {
    return BeatManifestSchema.parse({
      schemaVersion: "1.0",
      projectId,
      title: `${projectId} — Visual Puzzle (${template})`,
      template: "BG-150-PUZZLE",
      scope,
      format: BG_150_SPEC.formatId,
      width: BG_150_SPEC.width,
      height: BG_150_SPEC.height,
      fps: BG_150_SPEC.fps,
      durationInFrames: totalFrames,
      showMascotBadge: true,
      audio: {
        musicAssetId: TEMPLATE_PRESETS["BG-150-PUZZLE"].defaultMusicAssetId,
        musicVolume: 0.2,
        narrationClips: [],
      },
      beats: [
        {
          beatId: "b01_puzzle_hook",
          narrativePhase: "hook",
          mode: "tactical_2d",
          startFrame: 0,
          endFrame: s1,
          hud: {
            archiveCode: "BG-PUZZLE",
            caseLabel: projectId,
            statusTag: "CHALLENGE",
            baseHour24: 0,
          },
          sfxCues: [{ assetId: "sfx_tactical_click_01", offsetFrame: 3, volume: 0.5 }],
          tactical2d: {
            component: "title_card",
            eyebrow: projectId,
            headline: "SPOT THE ODD",
            subline: "ONE FAILS",
            badgeIconAssetId: "svg_hud_eye_observation_v1",
            accentTone: "moss",
          },
        },
        {
          beatId: "b02_puzzle_rules",
          narrativePhase: "rules",
          mode: "tactical_2d",
          startFrame: s1,
          endFrame: s2,
          hud: {
            archiveCode: "BG-PUZZLE",
            caseLabel: projectId,
            statusTag: "RULE 01",
            baseHour24: 0,
          },
          sfxCues: [{ assetId: "sfx_tactical_click_01", offsetFrame: 2, volume: 0.45 }],
          tactical2d: {
            component: "rule_card",
            ruleNumber: 1,
            totalRules: 1,
            completedRules: 0,
            severity: "observation",
            keyword: "ONE ANOMALY",
            summaryShort: "CHECK ALL OBJECTS",
            iconAssetId: "svg_hud_eye_observation_v1",
          },
        },
        {
          beatId: "b03_observation_window",
          narrativePhase: "observation",
          mode: "ps1_3d",
          startFrame: s2,
          endFrame: s3,
          hud: {
            archiveCode: "BG-PUZZLE",
            caseLabel: projectId,
            statusTag: "OBSERVE",
            baseHour24: 0,
          },
          sfxCues: [],
          ps13d: {
            environmentAssetId: "env_interior_modular_kit_v1",
            sceneVariant: "interior_room",
            cameraPreset: "slow_dolly_in",
            lightingPreset: "hallway_night",
            povHands: "hold_flashlight",
            props: [
              {
                propId: "item_left",
                assetId: "prop_clue_floorplan_board_v1",
                position: [-0.45, 0.95, -1.72],
                rotationDeg: [0, 8, 0],
                scale: 1.4,
              },
              {
                propId: "item_anomaly",
                assetId: "prop_clue_key_v1",
                position: [0.38, 0.95, -1.65],
                rotationDeg: [0, -24, 90],
                scale: 2.8,
              },
            ],
            actors: [],
          },
        },
        {
          beatId: "b04_clue_check",
          narrativePhase: "clue",
          mode: "tactical_2d",
          startFrame: s3,
          endFrame: s4,
          hud: {
            archiveCode: "BG-PUZZLE",
            caseLabel: projectId,
            statusTag: "CLUE CHECK",
            baseHour24: 0,
          },
          sfxCues: [{ assetId: "sfx_tactical_click_01", offsetFrame: 4, volume: 0.5 }],
          tactical2d: {
            component: "clue_diagram",
            centralLabel: "ROOM SCAN",
            centralIconAssetId: "svg_hud_eye_observation_v1",
            nodes: [
              {
                id: "n1",
                label: "BOARD OK",
                iconAssetId: "svg_exit_stairs_icon_v1",
                angleDeg: 210,
                highlight: false,
              },
              {
                id: "n2",
                label: "ODD KEY",
                iconAssetId: "svg_clue_key_icon_v1",
                angleDeg: 330,
                highlight: true,
              },
            ],
          },
        },
        {
          beatId: "b05_answer_reveal",
          narrativePhase: "reveal",
          mode: "ps1_3d",
          startFrame: s4,
          endFrame: totalFrames,
          hud: {
            archiveCode: "BG-PUZZLE",
            caseLabel: projectId,
            statusTag: "REVEAL",
            baseHour24: 0,
          },
          sfxCues: [{ assetId: "sfx_radio_static_short_01", offsetFrame: 3, volume: 0.48 }],
          overlay2d: {
            type: "anomaly_reticle",
            label: "ODD OBJECT",
            tone: "crimson",
            targetX: 64,
            targetY: 52,
            radiusPx: 74,
            startOffsetFrame: 6,
            durationInFrames: Math.max(24, totalFrames - s4 - 8),
          },
          ps13d: {
            environmentAssetId: "env_interior_modular_kit_v1",
            sceneVariant: "interior_room",
            cameraPreset: "static_tension",
            lightingPreset: "flashlight_cone",
            povHands: "empty",
            props: [
              {
                propId: "item_left",
                assetId: "prop_clue_floorplan_board_v1",
                position: [-0.45, 0.95, -1.72],
                rotationDeg: [0, 8, 0],
                scale: 1.4,
              },
              {
                propId: "item_anomaly",
                assetId: "prop_clue_key_v1",
                position: [0.38, 0.95, -1.65],
                rotationDeg: [0, -24, 90],
                scale: 2.8,
              },
            ],
            actors: [],
          },
        },
      ],
      captions: [
        {
          cueId: "cue_01_hook",
          startFrame: 0,
          endFrame: s1,
          reviewStatus: "draft",
          translations: draftTranslationsFor(`${projectId} hook`),
        },
        {
          cueId: "cue_02_rules",
          startFrame: s1,
          endFrame: s2,
          reviewStatus: "draft",
          translations: draftTranslationsFor(`${projectId} rules`),
        },
        {
          cueId: "cue_03_observe",
          startFrame: s2,
          endFrame: s3,
          reviewStatus: "draft",
          translations: draftTranslationsFor(`${projectId} observe`),
        },
        {
          cueId: "cue_04_clue",
          startFrame: s3,
          endFrame: s4,
          reviewStatus: "draft",
          translations: draftTranslationsFor(`${projectId} clue`),
        },
        {
          cueId: "cue_05_reveal",
          startFrame: s4,
          endFrame: totalFrames,
          reviewStatus: "draft",
          translations: draftTranslationsFor(`${projectId} reveal`),
        },
      ],
    });
  }

  // Default: BG-150-STORY
  return BeatManifestSchema.parse({
    schemaVersion: "1.0",
    projectId,
    title: `${projectId} — Mystery Story (${template})`,
    template: "BG-150-STORY",
    scope,
    format: BG_150_SPEC.formatId,
    width: BG_150_SPEC.width,
    height: BG_150_SPEC.height,
    fps: BG_150_SPEC.fps,
    durationInFrames: totalFrames,
    showMascotBadge: true,
    audio: {
      musicAssetId: TEMPLATE_PRESETS["BG-150-STORY"].defaultMusicAssetId,
      musicVolume: 0.22,
      narrationClips: [],
    },
    beats: [
      {
        beatId: "b01_story_hook",
        narrativePhase: "hook",
        mode: "tactical_2d",
        startFrame: 0,
        endFrame: s1,
        hud: {
          archiveCode: "BG-ARCHIVE",
          caseLabel: projectId,
          statusTag: "02:00 AM",
          baseHour24: 2,
        },
        sfxCues: [{ assetId: "sfx_tactical_click_01", offsetFrame: 3, volume: 0.5 }],
        tactical2d: {
          component: "title_card",
          eyebrow: projectId,
          headline: "NIGHT CASE",
          subline: "BG-150 STORY",
          badgeIconAssetId: "svg_hud_eye_observation_v1",
          accentTone: "amber",
        },
      },
      {
        beatId: "b02_story_setup",
        narrativePhase: "setup",
        mode: "ps1_3d",
        startFrame: s1,
        endFrame: s2,
        hud: {
          archiveCode: "BG-ARCHIVE",
          caseLabel: projectId,
          statusTag: "SETUP",
          baseHour24: 2,
        },
        sfxCues: [{ assetId: "sfx_footstep_wood_01", offsetFrame: 6, volume: 0.5 }],
        ps13d: {
          environmentAssetId: "env_interior_modular_kit_v1",
          sceneVariant: "interior_room",
          cameraPreset: "slow_dolly_in",
          lightingPreset: "hallway_night",
          povHands: "hold_flashlight",
          props: [],
          actors: [],
        },
      },
      {
        beatId: "b03_story_discovery",
        narrativePhase: "discovery",
        mode: "tactical_2d",
        startFrame: s2,
        endFrame: s3,
        hud: {
          archiveCode: "BG-ARCHIVE",
          caseLabel: projectId,
          statusTag: "LAYOUT",
          baseHour24: 2,
        },
        sfxCues: [{ assetId: "sfx_tactical_click_01", offsetFrame: 4, volume: 0.45 }],
        tactical2d: {
          component: "cutaway_floorplan",
          floorLabel: "2ND FLOOR",
          rooms: [
            {
              id: "r_hall",
              label: "HALL",
              x: 16,
              y: 26,
              width: 68,
              height: 44,
              variant: "corridor",
            },
          ],
          markers: [
            {
              id: "m_you",
              role: "protagonist",
              x: 34,
              y: 48,
              rotationDeg: 0,
              label: "YOU",
            },
          ],
          pathPoints: [
            [24, 48],
            [62, 48],
          ],
        },
      },
      {
        beatId: "b04_story_escalation",
        narrativePhase: "escalation",
        mode: "ps1_3d",
        startFrame: s3,
        endFrame: s4,
        hud: {
          archiveCode: "BG-ARCHIVE",
          caseLabel: projectId,
          statusTag: "ALERT",
          baseHour24: 2,
        },
        sfxCues: [{ assetId: "sfx_floor_creak_01", offsetFrame: 5, volume: 0.52 }],
        ps13d: {
          environmentAssetId: "env_interior_modular_kit_v1",
          sceneVariant: "interior_room",
          cameraPreset: "static_tension",
          lightingPreset: "cctv_feed",
          povHands: "empty",
          props: [],
          actors: [
            {
              actorId: "mascot_observer",
              modelAssetId: "char_mascot_bg_v1",
              position: [0, 0, -1.45],
              rotationYDeg: 0,
              faceState: "wide_eyes",
              idleBreath: true,
              headTrackTarget: "camera",
            },
          ],
        },
      },
      {
        beatId: "b05_story_payoff",
        narrativePhase: "payoff",
        mode: "ps1_3d",
        startFrame: s4,
        endFrame: totalFrames,
        hud: {
          archiveCode: "BG-ARCHIVE",
          caseLabel: projectId,
          statusTag: "PAYOFF",
          baseHour24: 2,
        },
        sfxCues: [{ assetId: "sfx_radio_static_short_01", offsetFrame: 4, volume: 0.5 }],
        ps13d: {
          environmentAssetId: "env_interior_modular_kit_v1",
          sceneVariant: "interior_room",
          cameraPreset: "slow_dolly_in",
          lightingPreset: "emergency_red",
          povHands: "empty",
          props: [],
          actors: [],
        },
      },
    ],
    captions: [
      {
        cueId: "cue_01_hook",
        startFrame: 0,
        endFrame: s1,
        reviewStatus: "draft",
        translations: draftTranslationsFor(`${projectId} hook`),
      },
      {
        cueId: "cue_02_setup",
        startFrame: s1,
        endFrame: s2,
        reviewStatus: "draft",
        translations: draftTranslationsFor(`${projectId} setup`),
      },
      {
        cueId: "cue_03_discovery",
        startFrame: s2,
        endFrame: s3,
        reviewStatus: "draft",
        translations: draftTranslationsFor(`${projectId} discovery`),
      },
      {
        cueId: "cue_04_escalation",
        startFrame: s3,
        endFrame: s4,
        reviewStatus: "draft",
        translations: draftTranslationsFor(`${projectId} escalation`),
      },
      {
        cueId: "cue_05_payoff",
        startFrame: s4,
        endFrame: totalFrames,
        reviewStatus: "draft",
        translations: draftTranslationsFor(`${projectId} payoff`),
      },
    ],
  });
}

