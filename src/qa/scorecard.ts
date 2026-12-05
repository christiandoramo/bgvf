import { z } from "zod";
import { auditCaptionLayoutOverflow } from "../captions/text-fitter.ts";
import {
  type BeatManifest,
  MANIFEST_SCOPES,
} from "../schemas/beat-manifest.ts";

export const CRITIQUE_AXES = [
  "hook",
  "legibility",
  "motion",
  "variety",
  "composition",
  "visualIdentity",
  "sound",
] as const;

export type CritiqueAxis = (typeof CRITIQUE_AXES)[number];

export const MIN_CRITIQUE_SCORE = 8;

export const CritiqueIssueSchema = z.object({
  rank: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  beatOrTimecode: z.string().trim().min(1),
  axis: z.enum(CRITIQUE_AXES),
  description: z.string().trim().min(5),
  fixApplied: z.string().trim().min(3),
  resolved: z.boolean(),
});

export const CritiqueScoresSchema = z.object({
  hook: z.number().min(1).max(10),
  legibility: z.number().min(1).max(10),
  motion: z.number().min(1).max(10),
  variety: z.number().min(1).max(10),
  composition: z.number().min(1).max(10),
  visualIdentity: z.number().min(1).max(10),
  sound: z.number().min(1).max(10),
});

export const CritiqueCycleSchema = z
  .object({
    cycleNumber: z.number().int().min(1).max(10),
    evaluatedAt: z.string().trim().min(8),
    evaluatorType: z.enum(["technical_rehearsal", "human_editorial"]),
    reviewer: z.string().trim().min(2),
    scores: CritiqueScoresSchema,
    topThreeIssues: z.array(CritiqueIssueSchema).length(3),
    notes: z.string().trim().min(3).optional(),
  })
  .superRefine((cycle, ctx) => {
    const ranks = new Set(cycle.topThreeIssues.map((i) => i.rank));
    if (ranks.size !== 3) {
      ctx.addIssue({
        code: "custom",
        path: ["topThreeIssues"],
        message: "Os 3 problemas principais do ciclo devem ter ranks únicos 1, 2 e 3.",
      });
    }
  });

export const CritiqueScorecardSchema = z.object({
  schemaVersion: z.literal("1.0"),
  projectId: z.string().regex(/^BG\d{3}$/),
  scope: z.enum(MANIFEST_SCOPES),
  minRequiredCycles: z.number().int().min(1).max(5).default(1),
  cycles: z.array(CritiqueCycleSchema).min(1),
});

export type CritiqueIssue = z.infer<typeof CritiqueIssueSchema>;
export type CritiqueScores = z.infer<typeof CritiqueScoresSchema>;
export type CritiqueCycle = z.infer<typeof CritiqueCycleSchema>;
export type CritiqueScorecard = z.infer<typeof CritiqueScorecardSchema>;

export interface ObjectiveManifestTelemetry {
  readonly durationSeconds: number;
  readonly beatCount: number;
  readonly averageBeatSeconds: number;
  readonly visualModesUsed: readonly string[];
  readonly uniqueCameraPresets: number;
  readonly uniqueLightingPresets: number;
  readonly captionCueCount: number;
  readonly captionCoverageRatio: number;
  readonly maxCaptionLinesObserved: number;
  readonly approvedCaptionCues: number;
  readonly sfxCueCount: number;
  readonly narrationClipCount: number;
}

export function computeObjectiveTelemetryForCritique(
  manifest: BeatManifest,
): ObjectiveManifestTelemetry {
  const durationSeconds = Number((manifest.durationInFrames / manifest.fps).toFixed(2));
  const beatCount = manifest.beats.length;
  const averageBeatSeconds = Number((durationSeconds / Math.max(1, beatCount)).toFixed(2));
  const visualModesUsed = [...new Set(manifest.beats.map((b) => b.mode))];

  const camPresets = new Set<string>();
  const lightPresets = new Set<string>();
  let sfxCueCount = 0;

  for (const beat of manifest.beats) {
    sfxCueCount += beat.sfxCues.length;
    if (beat.ps13d) {
      camPresets.add(beat.ps13d.cameraPreset);
      lightPresets.add(beat.ps13d.lightingPreset);
    }
  }

  const captionFrames = manifest.captions.reduce(
    (sum, c) => sum + (c.endFrame - c.startFrame),
    0,
  );
  const captionCoverageRatio = Number(
    (captionFrames / Math.max(1, manifest.durationInFrames)).toFixed(3),
  );
  const overflowAudit = auditCaptionLayoutOverflow(manifest.captions);
  const approvedCaptionCues = manifest.captions.filter(
    (c) => c.reviewStatus === "approved",
  ).length;

  return {
    durationSeconds,
    beatCount,
    averageBeatSeconds,
    visualModesUsed,
    uniqueCameraPresets: camPresets.size,
    uniqueLightingPresets: lightPresets.size,
    captionCueCount: manifest.captions.length,
    captionCoverageRatio,
    maxCaptionLinesObserved: overflowAudit.maxLinesObserved,
    approvedCaptionCues,
    sfxCueCount,
    narrationClipCount: manifest.audio.narrationClips.length,
  };
}

export interface CritiqueEvaluationResult {
  readonly ok: boolean;
  readonly latestCycleNumber: number;
  readonly totalCyclesCompleted: number;
  readonly evaluatorType: CritiqueCycle["evaluatorType"];
  readonly averageScore: number;
  readonly minAxisScore: number;
  readonly failingAxes: readonly { axis: CritiqueAxis; score: number }[];
  readonly unresolvedIssuesCount: number;
  readonly reasons: readonly string[];
}

export function evaluateCritiqueScorecard(
  scorecard: CritiqueScorecard,
  expectedScope: BeatManifest["scope"],
): CritiqueEvaluationResult {
  const reasons: string[] = [];
  const latest = scorecard.cycles.at(-1)!;

  if (scorecard.cycles.length < scorecard.minRequiredCycles) {
    reasons.push(
      `Ciclos de crítica insuficientes: ${scorecard.cycles.length}/${scorecard.minRequiredCycles} concluído(s).`,
    );
  }

  const failingAxes: Array<{ axis: CritiqueAxis; score: number }> = [];
  let sum = 0;
  let minAxisScore = 10;

  for (const axis of CRITIQUE_AXES) {
    const score = latest.scores[axis];
    sum += score;
    if (score < minAxisScore) minAxisScore = score;
    if (score < MIN_CRITIQUE_SCORE) {
      failingAxes.push({ axis, score });
    }
  }

  if (failingAxes.length > 0) {
    reasons.push(
      `Eixo(s) abaixo do mínimo obrigatório (${MIN_CRITIQUE_SCORE}/10): ${failingAxes
        .map((f) => `${f.axis}=${f.score}`)
        .join(", ")}.`,
    );
  }

  const unresolvedIssuesCount = latest.topThreeIssues.filter((i) => !i.resolved).length;
  if (unresolvedIssuesCount > 0) {
    reasons.push(
      `Existem ${unresolvedIssuesCount} problema(s) crítico(s) ainda não resolvido(s) no ciclo ${latest.cycleNumber}.`,
    );
  }

  if (expectedScope === "episode" && latest.evaluatorType !== "human_editorial") {
    reasons.push(
      "Episódio final ('episode') exige avaliação com evaluatorType='human_editorial' (ensaio técnico não substitui revisão humana).",
    );
  }

  const averageScore = Number((sum / CRITIQUE_AXES.length).toFixed(2));

  return {
    ok: reasons.length === 0,
    latestCycleNumber: latest.cycleNumber,
    totalCyclesCompleted: scorecard.cycles.length,
    evaluatorType: latest.evaluatorType,
    averageScore,
    minAxisScore,
    failingAxes,
    unresolvedIssuesCount,
    reasons,
  };
}

export function createInitialScorecardTemplate(
  manifest: BeatManifest,
  options?: {
    evaluatorType?: CritiqueCycle["evaluatorType"];
    reviewer?: string;
    evaluatedAt?: string;
  },
): CritiqueScorecard {
  const isEpisode = manifest.scope === "episode";
  const evaluatorType =
    options?.evaluatorType ?? (isEpisode ? "human_editorial" : "technical_rehearsal");
  const minRequiredCycles =
    isEpisode && manifest.projectId === "BG001" ? 3 : 1;
  const firstBeatId = manifest.beats[0]?.beatId ?? "b01";
  const midBeatId = manifest.beats[Math.floor(manifest.beats.length / 2)]?.beatId ?? firstBeatId;
  const lastBeatId = manifest.beats.at(-1)?.beatId ?? firstBeatId;

  return CritiqueScorecardSchema.parse({
    schemaVersion: "1.0",
    projectId: manifest.projectId,
    scope: manifest.scope,
    minRequiredCycles,
    cycles: [
      {
        cycleNumber: 1,
        evaluatedAt: options?.evaluatedAt ?? new Date().toISOString().slice(0, 10),
        evaluatorType,
        reviewer:
          options?.reviewer ??
          (evaluatorType === "human_editorial"
            ? "Criador (revisão pendente)"
            : "Factory QA Harness (ensaio técnico)"),
        scores: isEpisode
          ? {
              hook: 7,
              legibility: 7,
              motion: 7,
              variety: 7,
              composition: 7,
              visualIdentity: 7,
              sound: 7,
            }
          : {
              hook: 8.5,
              legibility: 9.0,
              motion: 8.5,
              variety: 8.5,
              composition: 9.0,
              visualIdentity: 8.8,
              sound: 9.0,
            },
        topThreeIssues: [
          {
            rank: 1,
            beatOrTimecode: firstBeatId,
            axis: "hook",
            description: isEpisode
              ? "Preencher problema #1 observado no ciclo de revisão."
              : "Verificação inicial de clareza do gancho e contraste do HUD.",
            fixApplied: isEpisode
              ? "Pendente de revisão."
              : "Contraste tático e enquadramento conferidos em 3 escalas.",
            resolved: !isEpisode,
          },
          {
            rank: 2,
            beatOrTimecode: midBeatId,
            axis: "legibility",
            description: isEpisode
              ? "Preencher problema #2 observado nas 16 células ou transição."
              : "Inspeção de quebra de linhas nos 16 idiomas em 360x640.",
            fixApplied: isEpisode
              ? "Pendente de revisão."
              : "Todas as células mantidas em <= 3 linhas sem overflow.",
            resolved: !isEpisode,
          },
          {
            rank: 3,
            beatOrTimecode: lastBeatId,
            axis: "sound",
            description: isEpisode
              ? "Preencher problema #3 observado na mixagem voz/música/SFX."
              : "Conferência de ducking musical sob a voz e pico verdadeiro.",
            fixApplied: isEpisode
              ? "Pendente de revisão."
              : "Masterizado em -14 LUFS e <= -1.5 dBTP sem clipping.",
            resolved: !isEpisode,
          },
        ],
        notes: isEpisode
          ? "Template inicial para revisão humana iterativa (atualizar notas 1-10 e marcar resolved=true após corrigir)."
          : "Scorecard técnico de validação da fábrica (escopo não-editorial).",
      },
    ],
  });
}

