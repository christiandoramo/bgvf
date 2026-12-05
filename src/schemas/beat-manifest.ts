import { z } from "zod";
import { ASSET_ID_REGEX } from "./asset-registry.ts";
import { ALL_LANGUAGE_CODES, BG_150_SPEC } from "./video-spec.ts";

export const TEMPLATE_IDS = ["BG-150-STORY", "BG-150-PUZZLE"] as const;
export const MANIFEST_SCOPES = [
  "episode",
  "validation_2d",
  "validation_3d_hybrid",
  "validation_captions_audio",
  "validation_template",
] as const;
export const VISUAL_MODES = ["tactical_2d", "ps1_3d"] as const;
export const STORY_PHASES = [
  "hook",
  "setup",
  "discovery",
  "escalation",
  "payoff",
  "cta",
] as const;
export const PUZZLE_PHASES = [
  "hook",
  "rules",
  "observation",
  "clue",
  "reveal",
  "cta",
] as const;
export const NARRATIVE_PHASES = [
  "hook",
  "setup",
  "discovery",
  "rules",
  "observation",
  "clue",
  "escalation",
  "reveal",
  "payoff",
  "cta",
] as const;
export const BEAT_ID_REGEX = /^[a-z0-9]+(?:_[a-z0-9]+)+$/;
export const CUE_ID_REGEX = /^[a-z0-9]+(?:_[a-z0-9]+)+$/;

const MAX_DIEGETIC_WORDS = 4;
const MAX_CAPTION_CHARS_PER_CELL = 110;

function countWords(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

const DiegeticTriggerSchema = z
  .string()
  .trim()
  .min(1)
  .max(36)
  .refine(
    (s) => countWords(s) <= MAX_DIEGETIC_WORDS,
    `Texto diegético central deve ser curto (até ${MAX_DIEGETIC_WORDS} palavras) para não competir com as 16 legendas.`,
  );

export const TapeHudConfigSchema = z.object({
  archiveCode: DiegeticTriggerSchema,
  caseLabel: DiegeticTriggerSchema,
  statusTag: DiegeticTriggerSchema.optional(),
  baseHour24: z.number().int().min(0).max(23).default(2),
});

export const SfxCueSchema = z.object({
  assetId: z.string().regex(ASSET_ID_REGEX),
  offsetFrame: z.number().int().min(0),
  volume: z.number().min(0).max(1).default(0.65),
});

// --- Tactical 2D Component Payloads ---

export const TitleCardPayloadSchema = z.object({
  component: z.literal("title_card"),
  eyebrow: DiegeticTriggerSchema,
  headline: DiegeticTriggerSchema,
  subline: DiegeticTriggerSchema.optional(),
  badgeIconAssetId: z.string().regex(ASSET_ID_REGEX).optional(),
  accentTone: z.enum(["amber", "crimson", "moss"]).default("amber"),
});

export const FloorplanRoomSchema = z.object({
  id: z.string().trim().min(1),
  label: DiegeticTriggerSchema,
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  width: z.number().gt(0).max(100),
  height: z.number().gt(0).max(100),
  variant: z.enum(["normal", "corridor", "void_air", "anomaly"]),
});

export const FloorplanMarkerSchema = z.object({
  id: z.string().trim().min(1),
  role: z.enum(["protagonist", "threat", "door_anomaly", "stairs", "clue"]),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  rotationDeg: z.number().min(-360).max(360).default(0),
  label: DiegeticTriggerSchema.optional(),
});

export const CutawayFloorplanPayloadSchema = z.object({
  component: z.literal("cutaway_floorplan"),
  floorLabel: DiegeticTriggerSchema,
  rooms: z.array(FloorplanRoomSchema).min(1),
  markers: z.array(FloorplanMarkerSchema).min(1),
  pathPoints: z.array(z.tuple([z.number().min(0).max(100), z.number().min(0).max(100)])).default([]),
});

export const RuleCardPayloadSchema = z.object({
  component: z.literal("rule_card"),
  ruleNumber: z.number().int().min(1).max(20),
  totalRules: z.number().int().min(1).max(20),
  completedRules: z.number().int().min(0).max(20),
  severity: z.enum(["caution", "critical", "observation"]),
  keyword: DiegeticTriggerSchema,
  summaryShort: DiegeticTriggerSchema,
  iconAssetId: z.string().regex(ASSET_ID_REGEX).optional(),
});

export const KineticCounterPayloadSchema = z.object({
  component: z.literal("kinetic_counter"),
  label: DiegeticTriggerSchema,
  fromValue: z.number().int().min(0).max(9999),
  toValue: z.number().int().min(0).max(9999),
  missingValue: z.number().int().nullable().default(null),
  unit: DiegeticTriggerSchema.optional(),
  tone: z.enum(["amber", "crimson", "moss"]).default("amber"),
});

export const ClueNodeSchema = z.object({
  id: z.string().trim().min(1),
  label: DiegeticTriggerSchema,
  iconAssetId: z.string().regex(ASSET_ID_REGEX).optional(),
  angleDeg: z.number().min(0).max(360),
  highlight: z.boolean().default(false),
});

export const ClueDiagramPayloadSchema = z.object({
  component: z.literal("clue_diagram"),
  centralLabel: DiegeticTriggerSchema,
  centralIconAssetId: z.string().regex(ASSET_ID_REGEX),
  nodes: z.array(ClueNodeSchema).min(2).max(6),
});

export const Tactical2DPayloadSchema = z.discriminatedUnion("component", [
  TitleCardPayloadSchema,
  CutawayFloorplanPayloadSchema,
  RuleCardPayloadSchema,
  KineticCounterPayloadSchema,
  ClueDiagramPayloadSchema,
]);

// --- Hybrid 2D Diegetic Overlays (OnomatopoeiaBadge & DiegeticPhone) ---

export const OnomatopoeiaOverlaySchema = z.object({
  type: z.literal("onomatopoeia"),
  text: DiegeticTriggerSchema,
  tone: z.enum(["amber", "crimson", "moss"]).default("crimson"),
  anchorX: z.number().min(10).max(90).default(50),
  anchorY: z.number().min(12).max(88).default(38),
  startOffsetFrame: z.number().int().min(0).default(0),
  durationInFrames: z.number().int().min(6).default(45),
});

export const DiegeticPhoneOverlaySchema = z.object({
  type: z.literal("diegetic_phone"),
  header: DiegeticTriggerSchema,
  alertText: DiegeticTriggerSchema,
  tone: z.enum(["amber", "crimson"]).default("crimson"),
  vibrate: z.boolean().default(true),
  startOffsetFrame: z.number().int().min(0).default(0),
  durationInFrames: z.number().int().min(12).default(60),
});

export const AnomalyReticleOverlaySchema = z.object({
  type: z.literal("anomaly_reticle"),
  label: DiegeticTriggerSchema,
  tone: z.enum(["amber", "crimson", "moss"]).default("crimson"),
  targetX: z.number().min(12).max(88).default(50),
  targetY: z.number().min(14).max(86).default(50),
  radiusPx: z.number().int().min(36).max(160).default(72),
  startOffsetFrame: z.number().int().min(0).default(0),
  durationInFrames: z.number().int().min(12).default(60),
});

export const DiegeticOverlay2DSchema = z.discriminatedUnion("type", [
  OnomatopoeiaOverlaySchema,
  DiegeticPhoneOverlaySchema,
  AnomalyReticleOverlaySchema,
]);

// --- PS1 3D Procedural Stage Payload ---

export const FACE_SWAP_STATES = [
  "neutral",
  "wide_eyes",
  "fear",
  "uncanny_smile",
  "wide_mouth",
] as const;

export const CAMERA_PRESETS = [
  "static_tension",
  "slow_dolly_in",
  "whip_pan",
  "handheld_run",
  "peek_slat",
] as const;

export const LIGHTING_PRESETS = [
  "hallway_night",
  "door_underlight",
  "flashlight_cone",
  "emergency_red",
  "cctv_feed",
] as const;

export const POV_HAND_POSES = [
  "empty",
  "hold_phone",
  "hold_flashlight",
  "push_door",
] as const;

const Vec3Schema = z.tuple([z.number(), z.number(), z.number()]);

export const Ps1ActorSchema = z.object({
  actorId: z.string().trim().min(1),
  modelAssetId: z.string().regex(ASSET_ID_REGEX).default("char_mascot_bg_v1"),
  position: Vec3Schema,
  rotationYDeg: z.number().min(-360).max(360).default(0),
  faceState: z.enum(FACE_SWAP_STATES).default("neutral"),
  idleBreath: z.boolean().default(true),
  headTrackTarget: z.union([z.literal("camera"), z.literal("door"), Vec3Schema]).optional(),
  walkBob: z
    .object({
      deltaZ: z.number().min(-5).max(5).default(0),
      visualFps: z.number().int().min(8).max(20).default(12),
    })
    .optional(),
  uncannyStretch: z
    .object({
      startOffsetFrame: z.number().int().min(0).default(0),
      endOffsetFrame: z.number().int().min(1).default(45),
      maxScaleY: z.number().min(1.0).max(2.2).default(1.38),
    })
    .optional(),
});

export const Ps1PropPlacementSchema = z.object({
  propId: z.string().trim().min(1),
  assetId: z.string().regex(ASSET_ID_REGEX),
  position: Vec3Schema,
  rotationDeg: Vec3Schema.default([0, 0, 0]),
  scale: z.number().gt(0).max(6).default(1),
});

export const Ps13DPayloadSchema = z.object({
  environmentAssetId: z.string().regex(ASSET_ID_REGEX),
  sceneVariant: z
    .enum(["hallway_anomaly", "closet_hideout", "exterior_yard", "interior_room"])
    .default("hallway_anomaly"),
  cameraPreset: z.enum(CAMERA_PRESETS),
  lightingPreset: z.enum(LIGHTING_PRESETS),
  povHands: z.enum(POV_HAND_POSES).default("empty"),
  doorOpenRange: z
    .tuple([z.number().min(0).max(1), z.number().min(0).max(1)])
    .default([0, 0]),
  knobTurnDegRange: z
    .tuple([z.number().min(-180).max(180), z.number().min(-180).max(180)])
    .default([0, 0]),
  showClueKeyOnFloor: z.boolean().default(false),
  props: z.array(Ps1PropPlacementSchema).default([]),
  actors: z.array(Ps1ActorSchema).default([]),
});

export const BeatEntrySchema = z
  .object({
    beatId: z.string().regex(BEAT_ID_REGEX, "Use snake_case estável (ex.: b01_hook_title)"),
    narrativePhase: z.enum(NARRATIVE_PHASES).optional(),
    mode: z.enum(VISUAL_MODES),
    startFrame: z.number().int().min(0),
    endFrame: z.number().int().min(1),
    hud: TapeHudConfigSchema,
    sfxCues: z.array(SfxCueSchema).default([]),
    overlay2d: DiegeticOverlay2DSchema.optional(),
    tactical2d: Tactical2DPayloadSchema.optional(),
    ps13d: Ps13DPayloadSchema.optional(),
  })
  .superRefine((beat, ctx) => {
    if (beat.endFrame <= beat.startFrame) {
      ctx.addIssue({
        code: "custom",
        path: ["endFrame"],
        message: `endFrame (${beat.endFrame}) deve ser maior que startFrame (${beat.startFrame}).`,
      });
    }

    const beatDuration = beat.endFrame - beat.startFrame;
    for (const [idx, cue] of beat.sfxCues.entries()) {
      if (cue.offsetFrame >= beatDuration) {
        ctx.addIssue({
          code: "custom",
          path: ["sfxCues", idx, "offsetFrame"],
          message: `SFX offsetFrame (${cue.offsetFrame}) excede a duração do beat (${beatDuration} frames).`,
        });
      }
    }

    if (beat.mode === "tactical_2d" && !beat.tactical2d) {
      ctx.addIssue({
        code: "custom",
        path: ["tactical2d"],
        message: "Beat em modo 'tactical_2d' exige configuração 'tactical2d'.",
      });
    }
    if (beat.mode === "ps1_3d" && !beat.ps13d) {
      ctx.addIssue({
        code: "custom",
        path: ["ps13d"],
        message: "Beat em modo 'ps1_3d' exige configuração 'ps13d'.",
      });
    }
  });

const TranslationsRecordSchema = z.object(
  Object.fromEntries(
    ALL_LANGUAGE_CODES.map((code) => [
      code,
      z
        .string()
        .trim()
        .min(1, `Tradução obrigatória ausente para ${code}`)
        .max(
          MAX_CAPTION_CHARS_PER_CELL,
          `Texto de legenda em ${code} excede o teto preventivo de célula (${MAX_CAPTION_CHARS_PER_CELL} caracteres).`,
        ),
    ]),
  ) as Record<
    (typeof ALL_LANGUAGE_CODES)[number],
    z.ZodString
  >,
);

export const CaptionCueSchema = z
  .object({
    cueId: z.string().regex(CUE_ID_REGEX),
    startFrame: z.number().int().min(0),
    endFrame: z.number().int().min(1),
    reviewStatus: z.enum(["draft", "reviewed", "approved"]).optional(),
    reviewer: z.string().trim().min(1).optional(),
    translations: TranslationsRecordSchema,
  })
  .refine((c) => c.endFrame > c.startFrame, {
    path: ["endFrame"],
    message: "Caption endFrame deve ser maior que startFrame.",
  });

export const AudioTimelineConfigSchema = z.object({
  musicAssetId: z.string().regex(ASSET_ID_REGEX).nullable().default(null),
  musicVolume: z.number().min(0).max(1).default(0.22),
  narrationClips: z
    .array(
      z.object({
        clipId: z.string().trim().min(1),
        localWavPath: z.string().trim().min(1),
        startFrame: z.number().int().min(0),
        durationInFrames: z.number().int().min(1),
        volume: z.number().min(0).max(1.5).default(1.0),
      }),
    )
    .default([]),
});

export const BeatManifestSchema = z
  .object({
    schemaVersion: z.literal("1.0"),
    projectId: z.string().regex(/^BG\d{3}$/),
    title: z.string().trim().min(3),
    template: z.enum(TEMPLATE_IDS),
    scope: z.enum(MANIFEST_SCOPES),
    format: z.literal(BG_150_SPEC.formatId),
    width: z.literal(BG_150_SPEC.width),
    height: z.literal(BG_150_SPEC.height),
    fps: z.literal(BG_150_SPEC.fps),
    durationInFrames: z.number().int().min(90).max(BG_150_SPEC.maxDurationSeconds * BG_150_SPEC.fps),
    showMascotBadge: z.boolean().default(true),
    audio: AudioTimelineConfigSchema,
    beats: z.array(BeatEntrySchema).min(1),
    captions: z.array(CaptionCueSchema).min(1),
  })
  .superRefine((manifest, ctx) => {
    const minEpisodeFrames = BG_150_SPEC.minDurationSeconds * BG_150_SPEC.fps; // 2700
    const maxEpisodeFrames = BG_150_SPEC.maxDurationSeconds * BG_150_SPEC.fps; // 4500

    if (manifest.scope === "episode" || manifest.scope === "validation_template") {
      if (
        manifest.durationInFrames < minEpisodeFrames ||
        manifest.durationInFrames > maxEpisodeFrames
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["durationInFrames"],
          message: `Projeto BG-150 (${manifest.scope}) exige entre ${minEpisodeFrames} e ${maxEpisodeFrames} frames (90–150 s @ 30 FPS); encontrado ${manifest.durationInFrames}.`,
        });
      }
    }

    // Validate beats: unique IDs, contiguous [0 .. durationInFrames], no overlap, no gaps
    const beatIds = new Set<string>();
    for (let i = 0; i < manifest.beats.length; i += 1) {
      const beat = manifest.beats[i];
      if (beatIds.has(beat.beatId)) {
        ctx.addIssue({
          code: "custom",
          path: ["beats", i, "beatId"],
          message: `beatId duplicado: ${beat.beatId}.`,
        });
      }
      beatIds.add(beat.beatId);

      if (i === 0 && beat.startFrame !== 0) {
        ctx.addIssue({
          code: "custom",
          path: ["beats", 0, "startFrame"],
          message: `O primeiro beat deve iniciar no frame 0; encontrado ${beat.startFrame}.`,
        });
      }

      if (i > 0) {
        const prev = manifest.beats[i - 1];
        if (beat.startFrame < prev.endFrame) {
          ctx.addIssue({
            code: "custom",
            path: ["beats", i, "startFrame"],
            message: `Sobreposição de frames entre ${prev.beatId} (termina em ${prev.endFrame}) e ${beat.beatId} (inicia em ${beat.startFrame}).`,
          });
        } else if (beat.startFrame > prev.endFrame) {
          ctx.addIssue({
            code: "custom",
            path: ["beats", i, "startFrame"],
            message: `Lacuna não declarada na timeline entre ${prev.beatId} (${prev.endFrame}) e ${beat.beatId} (${beat.startFrame}).`,
          });
        }
      }

      if (beat.endFrame > manifest.durationInFrames) {
        ctx.addIssue({
          code: "custom",
          path: ["beats", i, "endFrame"],
          message: `Beat ${beat.beatId} ultrapassa durationInFrames (${manifest.durationInFrames}).`,
        });
      }
    }

    const lastBeat = manifest.beats.at(-1);
    if (lastBeat && lastBeat.endFrame !== manifest.durationInFrames) {
      ctx.addIssue({
        code: "custom",
        path: ["beats", manifest.beats.length - 1, "endFrame"],
        message: `O último beat deve encerrar exatamente em durationInFrames (${manifest.durationInFrames}); encontrado ${lastBeat.endFrame}.`,
      });
    }

    // Validate caption cues: unique IDs, ordered, no overlap, within durationInFrames
    const cueIds = new Set<string>();
    for (let i = 0; i < manifest.captions.length; i += 1) {
      const cue = manifest.captions[i];
      if (cueIds.has(cue.cueId)) {
        ctx.addIssue({
          code: "custom",
          path: ["captions", i, "cueId"],
          message: `cueId duplicado: ${cue.cueId}.`,
        });
      }
      cueIds.add(cue.cueId);

      if (i > 0) {
        const prev = manifest.captions[i - 1];
        if (cue.startFrame < prev.endFrame) {
          ctx.addIssue({
            code: "custom",
            path: ["captions", i, "startFrame"],
            message: `Sobreposição de legendas entre ${prev.cueId} (${prev.endFrame}) e ${cue.cueId} (${cue.startFrame}).`,
          });
        }
      }

      if (cue.endFrame > manifest.durationInFrames) {
        ctx.addIssue({
          code: "custom",
          path: ["captions", i, "endFrame"],
          message: `Legenda ${cue.cueId} ultrapassa durationInFrames (${manifest.durationInFrames}).`,
        });
      }
    }
  });

export type NarrativePhase = (typeof NARRATIVE_PHASES)[number];
export type TemplateId = (typeof TEMPLATE_IDS)[number];
export type BeatEntry = z.infer<typeof BeatEntrySchema>;
export type CaptionCue = z.infer<typeof CaptionCueSchema>;
export type BeatManifest = z.infer<typeof BeatManifestSchema>;

