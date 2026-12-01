import { z } from "zod";

export const LANGUAGE_BANDS = {
  top: ["en", "zh-CN", "hi", "ar", "tr", "id", "vi", "ja"],
  bottom: ["ko", "th", "pl", "ru", "de", "fr", "es-419", "pt-BR"],
} as const;

export const ALL_LANGUAGE_CODES = [
  ...LANGUAGE_BANDS.top,
  ...LANGUAGE_BANDS.bottom,
] as const;

export type LanguageCode = (typeof ALL_LANGUAGE_CODES)[number];

export const BG_150_SPEC = {
  formatId: "BG-150",
  width: 1080,
  height: 1920,
  fps: 30,
  minDurationSeconds: 90,
  maxDurationSeconds: 150,
  container: "mp4",
  videoCodec: "h264",
  audioCodec: "aac",
  audioSampleRate: 48_000,
  audioChannels: 2,
  languageCount: 16,
} as const;

/**
 * Smoke test técnico da Sprint 0 (D-014). Não é vídeo editorial: usa o
 * formato BG-150 (1080×1920, 30 FPS), mas com duração técnica de 5 s.
 */
export const SMOKE_TEST_SPEC = {
  compositionId: "FactorySmokeTest",
  width: BG_150_SPEC.width,
  height: BG_150_SPEC.height,
  fps: BG_150_SPEC.fps,
  durationInFrames: 150,
} as const;

export const VideoProjectSchema = z.object({
  id: z.string().regex(/^BG\d{3}$/),
  format: z.literal("BG-150"),
  durationSeconds: z.number().min(BG_150_SPEC.minDurationSeconds).max(BG_150_SPEC.maxDurationSeconds),
  width: z.literal(BG_150_SPEC.width),
  height: z.literal(BG_150_SPEC.height),
  fps: z.literal(BG_150_SPEC.fps),
  languages: z
    .array(z.enum(ALL_LANGUAGE_CODES))
    .length(BG_150_SPEC.languageCount)
    .refine((languages) => new Set(languages).size === BG_150_SPEC.languageCount, {
      message: "Cada idioma deve aparecer exatamente uma vez.",
    }),
});

export type VideoProject = z.infer<typeof VideoProjectSchema>;
