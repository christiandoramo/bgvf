import { describe, expect, it } from "vitest";
import { auditCaptionLayoutOverflow } from "../src/captions/text-fitter.ts";
import {
  buildQaReport,
  createInitialScorecardTemplate,
  CritiqueScorecardSchema,
  evaluateCritiqueScorecard,
  renderQaMarkdownReport,
} from "../src/qa/index.ts";
import {
  auditSafeZoneGeometry,
  buildStarterManifestForTemplate,
  validateManifestTemplateRules,
} from "../src/templates/index.ts";

describe("QA Checklist e Critique Scorecard (>= 8/10)", () => {
  it("aprova scorecard de ensaio técnico quando todos os 7 eixos são >= 8 e 3 issues estão resolvidos", () => {
    const manifest = buildStarterManifestForTemplate({
      projectId: "BG001",
      template: "BG-150-STORY",
      scope: "validation_template",
      durationInFrames: 2760,
    });

    const scorecard = createInitialScorecardTemplate(manifest, {
      evaluatedAt: "2026-12-05",
    });
    const evalRes = evaluateCritiqueScorecard(scorecard, "validation_template");
    expect(evalRes.ok).toBe(true);
    expect(evalRes.minAxisScore).toBeGreaterThanOrEqual(8);
    expect(evalRes.unresolvedIssuesCount).toBe(0);
  });

  it("bloqueia escopo 'episode' quando avaliado como 'technical_rehearsal' ou com menos de 3 ciclos no BG001", () => {
    const manifest = buildStarterManifestForTemplate({
      projectId: "BG001",
      template: "BG-150-STORY",
      scope: "episode",
      durationInFrames: 2700,
    });

    const rehearsalOnEpisode = CritiqueScorecardSchema.parse({
      schemaVersion: "1.0",
      projectId: "BG001",
      scope: "episode",
      minRequiredCycles: 3,
      cycles: [
        {
          cycleNumber: 1,
          evaluatedAt: "2026-12-05",
          evaluatorType: "technical_rehearsal",
          reviewer: "Bot",
          scores: {
            hook: 9,
            legibility: 9,
            motion: 9,
            variety: 9,
            composition: 9,
            visualIdentity: 9,
            sound: 9,
          },
          topThreeIssues: [
            {
              rank: 1,
              beatOrTimecode: "b01",
              axis: "hook",
              description: "Ajuste 1",
              fixApplied: "Corrigido",
              resolved: true,
            },
            {
              rank: 2,
              beatOrTimecode: "b02",
              axis: "motion",
              description: "Ajuste 2",
              fixApplied: "Corrigido",
              resolved: true,
            },
            {
              rank: 3,
              beatOrTimecode: "b03",
              axis: "sound",
              description: "Ajuste 3",
              fixApplied: "Corrigido",
              resolved: true,
            },
          ],
        },
      ],
    });

    const res = evaluateCritiqueScorecard(rehearsalOnEpisode, "episode");
    expect(res.ok).toBe(false);
    expect(res.reasons.some((r) => r.includes("Ciclos de crítica insuficientes"))).toBe(true);
    expect(res.reasons.some((r) => r.includes("human_editorial"))).toBe(true);
  });

  it("consolida QaFullReport separando claramente checks automáticos de humanos e detecta quadros pretos", () => {
    const manifest = buildStarterManifestForTemplate({
      projectId: "BG003",
      template: "BG-150-PUZZLE",
      scope: "validation_template",
      durationInFrames: 2700,
    });

    const overflowAudit = auditCaptionLayoutOverflow(manifest.captions);
    const safeZoneAudit = auditSafeZoneGeometry(manifest);
    const templateAudit = validateManifestTemplateRules(manifest);
    const scorecard = createInitialScorecardTemplate(manifest, {
      evaluatedAt: "2026-12-05",
    });
    const scorecardEval = evaluateCritiqueScorecard(scorecard, manifest.scope);

    const passingReport = buildQaReport({
      generatedAt: "2026-12-05",
      manifest,
      overflowAudit,
      safeZoneAudit,
      templateAudit,
      referencedAssetsCount: 6,
      missingAssets: [],
      mediaInspection: {
        mp4Path: "out/BG003/BG003-final.mp4",
        durationSeconds: 90.0,
        videoCodec: "h264",
        width: 1080,
        height: 1920,
        fps: "30/1",
        audioCodec: "aac",
        sampleRateHz: 48_000,
        channels: 2,
        byteSize: 4_200_000,
        integratedLufs: -14.0,
        truePeakDbtp: -1.65,
        hasClipping: false,
        blackSegmentsCount: 0,
      },
      visualArtifacts: {
        hasStills1080: true,
        hasPreviews540: true,
        hasPreviews360: true,
        hasContactSheet: true,
        hasFrameStrips: true,
        hasAnimatic: true,
      },
      scorecardEvaluation: scorecardEval,
    });

    expect(passingReport.automatedTechnicalPass).toBe(true);
    expect(passingReport.fullEpisodePublishablePass).toBe(false);
    expect(passingReport.overallPass).toBe(true);

    const md = renderQaMarkdownReport(passingReport);
    expect(md).toContain("Gate Técnico Automatizado");
    expect(md).toContain("PENDENTE HUMANO");

    // Se houver quadro preto acidental, deve reprovar imediatamente
    const blackFrameReport = buildQaReport({
      generatedAt: "2026-12-05",
      manifest,
      overflowAudit,
      safeZoneAudit,
      templateAudit,
      referencedAssetsCount: 6,
      missingAssets: [],
      mediaInspection: {
        mp4Path: "out/BG003/BG003-final.mp4",
        durationSeconds: 90.0,
        videoCodec: "h264",
        width: 1080,
        height: 1920,
        fps: "30/1",
        audioCodec: "aac",
        sampleRateHz: 48_000,
        channels: 2,
        byteSize: 4_200_000,
        integratedLufs: -14.0,
        truePeakDbtp: -1.65,
        hasClipping: false,
        blackSegmentsCount: 2,
      },
      scorecardEvaluation: scorecardEval,
    });
    expect(blackFrameReport.automatedTechnicalPass).toBe(false);
    expect(blackFrameReport.overallPass).toBe(false);
  });
});

