import { z } from "zod";
import { BG_150_SPEC } from "./video-spec.ts";

export const PROJECT_ID_REGEX = /^BG\d{3}$/;
export const LINE_ID_REGEX = /^BG\d{3}_s\d{2}_l\d{2}$/;
export const BLOCK_ID_REGEX = /^BG\d{3}_s\d{2}_b\d{2}$/;

export const RAW_TAKE_PATH_REGEX =
  /^voice-recordings\/raw\/(BG\d{3}_s\d{2}_b\d{2})_take\d{2}\.(wav|m4a|flac)$/;
export const ROOM_TONE_PATH_REGEX =
  /^voice-recordings\/raw\/(BG\d{3})_s\d{2}_roomtone_s\d{2}\.(wav|m4a|flac)$/;
export const SELECTED_TAKE_PATH_REGEX =
  /^voice-recordings\/selected\/(BG\d{3}_s\d{2}_b\d{2})_selected\.wav$/;
export const PROCESSED_BLOCK_PATH_REGEX =
  /^voice-recordings\/processed\/(BG\d{3}_s\d{2}_b\d{2})_processed\.wav$/;

export const PERFORMANCE_MARKER_TOKEN_REGEX =
  /\[(PAUSE|LOWER|FASTER|SLOWER|EMPHASIS:\s*[A-Za-z0-9'.-]+)\]/g;

const ANY_BRACKET_REGEX = /\[[^\]]*\]/;
const AMBIGUOUS_NEGATIVE_CONTRACTION_REGEX = /\b[A-Za-z]+n't\b/i;

export const ORAL_LINE_LIMITS = {
  minWords: 5,
  maxWords: 12,
  minGateScore: 4,
  maxTruePeakDbtp: -1.5,
  targetIntegratedLufs: -14,
  minRoomToneSeconds: 20,
  maxRoomToneSeconds: 35,
  minSampleDurationSeconds: 20,
  maxSampleDurationSeconds: 30,
  requiredSampleRate: BG_150_SPEC.audioSampleRate,
} as const;

export function stripPerformanceMarkers(directedText: string): string {
  return directedText
    .replace(/\[EMPHASIS:\s*([A-Za-z0-9'.-]+)\]/g, "$1")
    .replace(/\[(PAUSE|LOWER|FASTER|SLOWER)\]/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export function hasOnlyValidPerformanceMarkers(directedText: string): boolean {
  const withoutValidMarkers = directedText.replace(PERFORMANCE_MARKER_TOKEN_REGEX, "");
  return !ANY_BRACKET_REGEX.test(withoutValidMarkers);
}

export function countSpokenWords(cleanText: string): number {
  const trimmed = cleanText.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export const OralScriptLineSchema = z
  .object({
    lineId: z.string().regex(LINE_ID_REGEX, "Formato esperado: BG001_s01_l01"),
    intentPtBr: z.string().trim().min(5),
    oralEn: z.string().trim().min(5),
    directedEn: z.string().trim().min(5),
    reversePtBr: z.string().trim().min(5),
    keywords: z.array(z.string().trim().min(1)).min(1),
  })
  .superRefine((line, ctx) => {
    if (ANY_BRACKET_REGEX.test(line.oralEn)) {
      ctx.addIssue({
        code: "custom",
        path: ["oralEn"],
        message: "oralEn não deve conter marcações entre colchetes; use directedEn.",
      });
    }

    if (AMBIGUOUS_NEGATIVE_CONTRACTION_REGEX.test(line.oralEn)) {
      ctx.addIssue({
        code: "custom",
        path: ["oralEn"],
        message:
          "Evite contrações negativas ambíguas (-n't) no inglês oral; escreva a forma aberta (ex.: was not, should not).",
      });
    }

    const words = countSpokenWords(line.oralEn);
    if (words < ORAL_LINE_LIMITS.minWords || words > ORAL_LINE_LIMITS.maxWords) {
      ctx.addIssue({
        code: "custom",
        path: ["oralEn"],
        message: `Frase oral deve ter entre ${ORAL_LINE_LIMITS.minWords} e ${ORAL_LINE_LIMITS.maxWords} palavras; encontradas ${words}.`,
      });
    }

    if (!hasOnlyValidPerformanceMarkers(line.directedEn)) {
      ctx.addIssue({
        code: "custom",
        path: ["directedEn"],
        message:
          "Marcação inválida em directedEn. Permitidas: [PAUSE], [LOWER], [FASTER], [SLOWER], [EMPHASIS: word].",
      });
    }

    if (stripPerformanceMarkers(line.directedEn) !== line.oralEn) {
      ctx.addIssue({
        code: "custom",
        path: ["directedEn"],
        message: "directedEn sem marcações deve coincidir exatamente com oralEn.",
      });
    }
  });

export const VoiceScoreAxisSchema = z.number().int().min(1).max(5);

export const VoiceGateEvaluationSchema = z.object({
  scores: z.object({
    intelligibility: VoiceScoreAxisSchema,
    keywordPronunciation: VoiceScoreAxisSchema,
    rhythmAndPauses: VoiceScoreAxisSchema,
    volumeStability: VoiceScoreAxisSchema,
    naturalnessAndComfort: VoiceScoreAxisSchema,
  }),
  hasClipping: z.boolean(),
  noiseCompetesWithSpeech: z.boolean(),
  unintelligibleKeywords: z.array(z.string().trim().min(1)),
  blindListeningNotes: z.string().trim().min(3),
});

export type VoiceGateEvaluation = z.infer<typeof VoiceGateEvaluationSchema>;

export function passesVoiceGate(gate: VoiceGateEvaluation): boolean {
  const allAxesPass = Object.values(gate.scores).every(
    (score) => score >= ORAL_LINE_LIMITS.minGateScore,
  );
  return (
    allAxesPass &&
    !gate.hasClipping &&
    !gate.noiseCompetesWithSpeech &&
    gate.unintelligibleKeywords.length === 0
  );
}

export const VoiceLoudnessMetricsSchema = z.object({
  integratedLufs: z.number().min(-40).max(0),
  truePeakDbtp: z.number().max(0),
  sampleRateHz: z.literal(ORAL_LINE_LIMITS.requiredSampleRate),
  channels: z.union([z.literal(1), z.literal(2)]),
});

export const VoiceBlockEntrySchema = z
  .object({
    blockId: z.string().regex(BLOCK_ID_REGEX, "Formato esperado: BG001_s01_b01"),
    lines: z.array(OralScriptLineSchema).min(1).max(2),
    status: z.enum(["pending_recording", "recorded", "rejected", "approved"]),
    rawTakes: z.array(z.string().regex(RAW_TAKE_PATH_REGEX)),
    selectedTake: z.string().regex(SELECTED_TAKE_PATH_REGEX).nullable(),
    processedFile: z.string().regex(PROCESSED_BLOCK_PATH_REGEX).nullable(),
    processedSha256: z
      .string()
      .regex(/^[a-f0-9]{64}$/)
      .nullable(),
    durationSeconds: z.number().positive().max(45).nullable(),
    loudness: VoiceLoudnessMetricsSchema.nullable(),
    gate: VoiceGateEvaluationSchema.nullable(),
  })
  .superRefine((block, ctx) => {
    const scenePrefix = block.blockId.slice(0, 9); // ex.: BG001_s01
    for (const [idx, line] of block.lines.entries()) {
      if (!line.lineId.startsWith(scenePrefix)) {
        ctx.addIssue({
          code: "custom",
          path: ["lines", idx, "lineId"],
          message: `lineId (${line.lineId}) deve pertencer à mesma cena de ${block.blockId}.`,
        });
      }
    }

    for (const [idx, rawPath] of block.rawTakes.entries()) {
      const match = RAW_TAKE_PATH_REGEX.exec(rawPath);
      if (!match || match[1] !== block.blockId) {
        ctx.addIssue({
          code: "custom",
          path: ["rawTakes", idx],
          message: `Take bruto (${rawPath}) deve corresponder ao bloco ${block.blockId}.`,
        });
      }
    }

    if (block.selectedTake) {
      const match = SELECTED_TAKE_PATH_REGEX.exec(block.selectedTake);
      if (!match || match[1] !== block.blockId) {
        ctx.addIssue({
          code: "custom",
          path: ["selectedTake"],
          message: `selectedTake (${block.selectedTake}) deve corresponder ao bloco ${block.blockId}.`,
        });
      }
    }

    if (block.processedFile) {
      const match = PROCESSED_BLOCK_PATH_REGEX.exec(block.processedFile);
      if (!match || match[1] !== block.blockId) {
        ctx.addIssue({
          code: "custom",
          path: ["processedFile"],
          message: `processedFile (${block.processedFile}) deve corresponder ao bloco ${block.blockId}.`,
        });
      }
    }

    if (block.status === "approved") {
      if (block.rawTakes.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["rawTakes"],
          message: "Bloco aprovado exige ao menos um take humano bruto registrado.",
        });
      }
      if (!block.selectedTake || !block.processedFile || !block.processedSha256) {
        ctx.addIssue({
          code: "custom",
          path: ["status"],
          message:
            "Bloco aprovado exige selectedTake, processedFile e processedSha256 preenchidos.",
        });
      }
      if (block.durationSeconds === null) {
        ctx.addIssue({
          code: "custom",
          path: ["durationSeconds"],
          message: "Bloco aprovado exige durationSeconds medido.",
        });
      }
      if (!block.loudness) {
        ctx.addIssue({
          code: "custom",
          path: ["loudness"],
          message: "Bloco aprovado exige métricas de loudness medidas.",
        });
      } else if (block.loudness.truePeakDbtp > ORAL_LINE_LIMITS.maxTruePeakDbtp) {
        ctx.addIssue({
          code: "custom",
          path: ["loudness", "truePeakDbtp"],
          message: `True peak (${block.loudness.truePeakDbtp} dBTP) excede o teto de ${ORAL_LINE_LIMITS.maxTruePeakDbtp} dBTP.`,
        });
      }
      if (!block.gate) {
        ctx.addIssue({
          code: "custom",
          path: ["gate"],
          message: "Bloco aprovado exige avaliação completa do gate vocal 1–5.",
        });
      } else if (!passesVoiceGate(block.gate)) {
        ctx.addIssue({
          code: "custom",
          path: ["gate"],
          message:
            "Bloco não pode ter status 'approved' com nota < 4, clipping, ruído competitivo ou palavras-chave incompreensíveis.",
        });
      }
    }
  });

export const RecordingSessionSchema = z
  .object({
    device: z.string().trim().min(2),
    distanceCm: z.number().min(10).max(50).nullable(),
    angleDegrees: z.number().min(0).max(90).nullable(),
    roomDescription: z.string().trim().min(3).nullable(),
    roomToneFile: z.string().regex(ROOM_TONE_PATH_REGEX).nullable(),
    roomToneDurationSeconds: z
      .number()
      .min(ORAL_LINE_LIMITS.minRoomToneSeconds)
      .max(ORAL_LINE_LIMITS.maxRoomToneSeconds)
      .nullable(),
    backupLocation: z.string().trim().min(3).nullable(),
  })
  .superRefine((session, ctx) => {
    if (session.roomToneFile && session.roomToneDurationSeconds === null) {
      ctx.addIssue({
        code: "custom",
        path: ["roomToneDurationSeconds"],
        message: "Informe a duração medida (20–30 s) do arquivo de room tone.",
      });
    }
  });

export const VoiceManifestSchema = z
  .object({
    schemaVersion: z.literal("1.0"),
    projectId: z.string().regex(PROJECT_ID_REGEX),
    scope: z.enum(["sprint1_sample", "full_episode"]),
    presetId: z.literal("bgvf_vocal_conservative_v1"),
    recordingSession: RecordingSessionSchema,
    blocks: z.array(VoiceBlockEntrySchema).min(1),
  })
  .superRefine((manifest, ctx) => {
    const seen = new Set<string>();
    for (const [idx, block] of manifest.blocks.entries()) {
      if (!block.blockId.startsWith(`${manifest.projectId}_`)) {
        ctx.addIssue({
          code: "custom",
          path: ["blocks", idx, "blockId"],
          message: `Bloco ${block.blockId} não pertence ao projeto ${manifest.projectId}.`,
        });
      }
      if (seen.has(block.blockId)) {
        ctx.addIssue({
          code: "custom",
          path: ["blocks", idx, "blockId"],
          message: `blockId duplicado: ${block.blockId}.`,
        });
      }
      seen.add(block.blockId);
    }

    if (manifest.recordingSession.roomToneFile) {
      const match = ROOM_TONE_PATH_REGEX.exec(manifest.recordingSession.roomToneFile);
      if (!match || match[1] !== manifest.projectId) {
        ctx.addIssue({
          code: "custom",
          path: ["recordingSession", "roomToneFile"],
          message: `roomToneFile deve pertencer ao projeto ${manifest.projectId}.`,
        });
      }
    }

    const allApproved = manifest.blocks.every((block) => block.status === "approved");
    if (allApproved) {
      if (
        !manifest.recordingSession.roomToneFile ||
        manifest.recordingSession.roomToneDurationSeconds === null ||
        !manifest.recordingSession.backupLocation
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["recordingSession"],
          message:
            "Manifesto com todos os blocos aprovados exige roomToneFile, roomToneDurationSeconds (20–30 s) e backupLocation registrados.",
        });
      }

      if (manifest.scope === "sprint1_sample") {
        const totalDuration = manifest.blocks.reduce(
          (acc, block) => acc + (block.durationSeconds ?? 0),
          0,
        );
        if (
          totalDuration < ORAL_LINE_LIMITS.minSampleDurationSeconds ||
          totalDuration > ORAL_LINE_LIMITS.maxSampleDurationSeconds
        ) {
          ctx.addIssue({
            code: "custom",
            path: ["blocks"],
            message: `Amostra da Sprint 1 totalmente aprovada deve somar entre ${ORAL_LINE_LIMITS.minSampleDurationSeconds} e ${ORAL_LINE_LIMITS.maxSampleDurationSeconds} s; encontrado ${totalDuration.toFixed(2)} s.`,
          });
        }
      }
    }
  });

export type OralScriptLine = z.infer<typeof OralScriptLineSchema>;
export type VoiceBlockEntry = z.infer<typeof VoiceBlockEntrySchema>;
export type VoiceManifest = z.infer<typeof VoiceManifestSchema>;
