import type { CaptionLayoutAuditResult } from "../captions/text-fitter.ts";
import type { BeatManifest } from "../schemas/beat-manifest.ts";
import { BG_150_SPEC } from "../schemas/video-spec.ts";
import type { SafeZoneAuditResult } from "../templates/safe-zones.ts";
import type { TemplateAuditResult } from "../templates/template-presets.ts";
import {
  computeObjectiveTelemetryForCritique,
  type CritiqueEvaluationResult,
  type ObjectiveManifestTelemetry,
} from "./scorecard.ts";

export interface RenderedMediaInspection {
  readonly mp4Path: string;
  readonly durationSeconds: number;
  readonly videoCodec: string;
  readonly width: number;
  readonly height: number;
  readonly fps: string;
  readonly audioCodec: string;
  readonly sampleRateHz: number;
  readonly channels: number;
  readonly byteSize: number;
  readonly integratedLufs: number;
  readonly truePeakDbtp: number;
  readonly hasClipping: boolean;
  readonly blackSegmentsCount: number;
}

export interface VoiceAuditSummary {
  readonly ok: boolean;
  readonly approvedBlocks: number;
  readonly totalBlocks: number;
  readonly issues: readonly string[];
}

export interface VisualArtifactsPresence {
  readonly hasStills1080: boolean;
  readonly hasPreviews540: boolean;
  readonly hasPreviews360: boolean;
  readonly hasContactSheet: boolean;
  readonly hasFrameStrips: boolean;
  readonly hasAnimatic: boolean;
}

export type QaGateDomain = "technical" | "vocal_linguistic" | "editorial_template" | "visual";
export type QaCheckStatus = "pass" | "fail" | "pending_human";

export interface QaCheckItem {
  readonly id: string;
  readonly domain: QaGateDomain;
  readonly label: string;
  readonly automated: boolean;
  readonly status: QaCheckStatus;
  readonly evidence: string;
}

export interface QaFullReport {
  readonly generatedAt: string;
  readonly projectId: string;
  readonly template: BeatManifest["template"];
  readonly scope: BeatManifest["scope"];
  readonly automatedTechnicalPass: boolean;
  readonly fullEpisodePublishablePass: boolean;
  readonly overallPass: boolean;
  readonly telemetry: ObjectiveManifestTelemetry;
  readonly checks: readonly QaCheckItem[];
}

export interface BuildQaReportInput {
  readonly generatedAt?: string;
  readonly manifest: BeatManifest;
  readonly overflowAudit: CaptionLayoutAuditResult;
  readonly safeZoneAudit: SafeZoneAuditResult;
  readonly templateAudit: TemplateAuditResult;
  readonly referencedAssetsCount: number;
  readonly missingAssets: readonly string[];
  readonly mediaInspection?: RenderedMediaInspection | null;
  readonly voiceAudit?: VoiceAuditSummary | null;
  readonly visualArtifacts?: VisualArtifactsPresence | null;
  readonly scorecardEvaluation?: CritiqueEvaluationResult | null;
}

export function buildQaReport(input: BuildQaReportInput): QaFullReport {
  const { manifest } = input;
  const isEpisode = manifest.scope === "episode";
  const isFullDurationScope =
    manifest.scope === "episode" || manifest.scope === "validation_template";
  const telemetry = computeObjectiveTelemetryForCritique(manifest);
  const checks: QaCheckItem[] = [];

  // 1. Technical Gate
  const durationSec = manifest.durationInFrames / manifest.fps;
  const durationValid = isFullDurationScope
    ? durationSec >= BG_150_SPEC.minDurationSeconds &&
      durationSec <= BG_150_SPEC.maxDurationSeconds
    : manifest.durationInFrames >= 90;

  checks.push({
    id: "TECH-01",
    domain: "technical",
    label: "Formato BG-150 (1080×1920 @ 30 FPS) e duração compatível com o escopo",
    automated: true,
    status:
      manifest.width === 1080 &&
      manifest.height === 1920 &&
      manifest.fps === 30 &&
      durationValid
        ? "pass"
        : "fail",
    evidence: `${manifest.width}×${manifest.height} @ ${manifest.fps} FPS | ${manifest.durationInFrames} frames (${durationSec.toFixed(2)}s) | escopo=${manifest.scope}`,
  });

  checks.push({
    id: "TECH-02",
    domain: "technical",
    label: "Assets locais verificados no Asset Registry (zero CDN)",
    automated: true,
    status: input.missingAssets.length === 0 ? "pass" : "fail",
    evidence:
      input.missingAssets.length === 0
        ? `${input.referencedAssetsCount} asset(s) resolvido(s) localmente com licença/SHA-256.`
        : `Falhas: ${input.missingAssets.join("; ")}`,
  });

  if (input.mediaInspection) {
    const m = input.mediaInspection;
    const expectedSec = manifest.durationInFrames / manifest.fps;
    const streamsOk =
      m.videoCodec === "h264" &&
      m.width === 1080 &&
      m.height === 1920 &&
      m.fps === "30/1" &&
      m.audioCodec === "aac" &&
      m.sampleRateHz === 48_000 &&
      m.channels === 2 &&
      Math.abs(m.durationSeconds - expectedSec) <= 0.25;

    checks.push({
      id: "TECH-03",
      domain: "technical",
      label: "Streams do MP4 final (H.264 1080×1920 30 FPS + AAC 48 kHz estéreo)",
      automated: true,
      status: streamsOk ? "pass" : "fail",
      evidence: `${m.videoCodec} ${m.width}×${m.height} ${m.fps} | ${m.audioCodec} ${m.sampleRateHz} Hz ${m.channels}ch | ${m.durationSeconds.toFixed(3)}s`,
    });

    const loudnessOk =
      Number.isFinite(m.integratedLufs) &&
      m.integratedLufs >= -16.2 &&
      m.integratedLufs <= -12.3 &&
      Number.isFinite(m.truePeakDbtp) &&
      m.truePeakDbtp <= -1.45 &&
      !m.hasClipping;

    checks.push({
      id: "TECH-04",
      domain: "technical",
      label: "Loudness EBU R128 (~-14 LUFS integrado, True Peak <= -1.5 dBTP, zero clipping)",
      automated: true,
      status: loudnessOk ? "pass" : "fail",
      evidence: `I=${m.integratedLufs.toFixed(2)} LUFS | TP=${m.truePeakDbtp.toFixed(2)} dBTP | clipping=${m.hasClipping ? "SIM" : "NÃO"}`,
    });

    checks.push({
      id: "TECH-05",
      domain: "technical",
      label: "Ausência de quadros pretos acidentais no vídeo renderizado",
      automated: true,
      status: m.blackSegmentsCount === 0 ? "pass" : "fail",
      evidence: `Segmentos pretos detectados (blackdetect): ${m.blackSegmentsCount}`,
    });
  } else {
    checks.push({
      id: "TECH-03",
      domain: "technical",
      label: "Inspeção FFprobe / EBU R128 do MP4 final",
      automated: true,
      status: "fail",
      evidence: "Nenhum MP4 final informado ou encontrado para inspeção.",
    });
  }

  // 2. Vocal & Linguistic Gate
  checks.push({
    id: "LING-01",
    domain: "vocal_linguistic",
    label: "16 idiomas simultâneos (8+8) presentes e zero overflow (<= 3 linhas/célula)",
    automated: true,
    status: input.overflowAudit.ok ? "pass" : "fail",
    evidence: `${input.overflowAudit.totalCellsChecked} células auditadas | máx linhas=${input.overflowAudit.maxLinesObserved} | violações=${input.overflowAudit.violations.length}`,
  });

  const allTranslationsApproved =
    telemetry.approvedCaptionCues === manifest.captions.length && manifest.captions.length > 0;

  checks.push({
    id: "LING-02",
    domain: "vocal_linguistic",
    label: "Revisão linguística das 16 traduções (reviewStatus='approved')",
    automated: false,
    status: allTranslationsApproved
      ? "pass"
      : isEpisode
        ? "fail"
        : "pending_human",
    evidence: `${telemetry.approvedCaptionCues}/${manifest.captions.length} cues com reviewStatus='approved' (${isEpisode ? "obrigatório para episódio" : "escopo técnico de validação"}).`,
  });

  if (input.voiceAudit) {
    checks.push({
      id: "VOC-01",
      domain: "vocal_linguistic",
      label: "Gate Vocal 1–5 (todos os blocos aprovados >= 4/5, room tone e backup)",
      automated: false,
      status: input.voiceAudit.ok ? "pass" : "fail",
      evidence:
        input.voiceAudit.issues.length === 0
          ? `${input.voiceAudit.approvedBlocks}/${input.voiceAudit.totalBlocks} blocos aprovados no VoiceManifest.`
          : input.voiceAudit.issues.join("; "),
    });
  } else {
    checks.push({
      id: "VOC-01",
      domain: "vocal_linguistic",
      label: "Gate Vocal 1–5 (VoiceManifest humano aprovado)",
      automated: false,
      status: isEpisode ? "fail" : "pending_human",
      evidence: isEpisode
        ? "VoiceManifest obrigatório não informado para escopo 'episode'."
        : `Áudio sincronizado via narrationClips (${telemetry.narrationClipCount} clipe(s)); Gate 1–5 humano exigido na Fase 7/9.`,
    });
  }

  // 3. Editorial & Template Gate
  checks.push({
    id: "EDIT-01",
    domain: "editorial_template",
    label: `Regras estruturais do template ${manifest.template}`,
    automated: true,
    status: input.templateAudit.ok ? "pass" : "fail",
    evidence: input.templateAudit.ok
      ? `${input.templateAudit.beatCount} beats | modos=[${input.templateAudit.modesUsed.join(", ")}] | observação=${input.templateAudit.observationFramesTotal}f`
      : input.templateAudit.violations.map((v) => v.message).join("; "),
  });

  // 4. Visual & Critique Gate
  checks.push({
    id: "VIS-01",
    domain: "visual",
    label: "SafeZones BG-150 respeitadas sem comprimir legendas",
    automated: true,
    status: input.safeZoneAudit.ok ? "pass" : "fail",
    evidence: input.safeZoneAudit.ok
      ? `Área útil ${input.safeZoneAudit.contentWidthPx}×${input.safeZoneAudit.contentHeightPx}px | respiro=${input.safeZoneAudit.verticalBreathingPx}px`
      : input.safeZoneAudit.violations.map((v) => v.message).join("; "),
  });

  if (input.visualArtifacts) {
    const a = input.visualArtifacts;
    const allPresent =
      a.hasStills1080 &&
      a.hasPreviews540 &&
      a.hasPreviews360 &&
      a.hasContactSheet &&
      a.hasFrameStrips &&
      a.hasAnimatic;
    checks.push({
      id: "VIS-02",
      domain: "visual",
      label: "Artefatos de inspeção gerados (3 escalas, contact sheet, frame strips e animatic)",
      automated: true,
      status: allPresent ? "pass" : "fail",
      evidence: `1080p=${a.hasStills1080} | 540p=${a.hasPreviews540} | 360p=${a.hasPreviews360} | contact=${a.hasContactSheet} | strips=${a.hasFrameStrips} | animatic=${a.hasAnimatic}`,
    });
  }

  if (input.scorecardEvaluation) {
    const s = input.scorecardEvaluation;
    checks.push({
      id: "VIS-03",
      domain: "visual",
      label: "Scorecard de Crítica (>= 8/10 nos 7 eixos e 3 problemas resolvidos)",
      automated: s.evaluatorType === "technical_rehearsal",
      status: s.ok ? "pass" : "fail",
      evidence: s.ok
        ? `Ciclo ${s.latestCycleNumber} (${s.evaluatorType}) | média=${s.averageScore}/10 | mín=${s.minAxisScore}/10 | pendências=0`
        : s.reasons.join(" "),
    });
  } else {
    checks.push({
      id: "VIS-03",
      domain: "visual",
      label: "Scorecard de Crítica (>= 8/10 nos 7 eixos)",
      automated: false,
      status: "fail",
      evidence: "Nenhum scorecard.json encontrado (gere com 'npm run cli -- scorecard-init').",
    });
  }

  const automatedTechnicalPass = checks
    .filter((c) => c.automated)
    .every((c) => c.status === "pass");

  const hasAnyFail = checks.some((c) => c.status === "fail");
  const fullEpisodePublishablePass =
    isEpisode && !hasAnyFail && checks.every((c) => c.status === "pass");

  const overallPass = isEpisode ? fullEpisodePublishablePass : !hasAnyFail;

  return {
    generatedAt: input.generatedAt ?? new Date().toISOString().slice(0, 10),
    projectId: manifest.projectId,
    template: manifest.template,
    scope: manifest.scope,
    automatedTechnicalPass,
    fullEpisodePublishablePass,
    overallPass,
    telemetry,
    checks,
  };
}

export function renderQaMarkdownReport(report: QaFullReport): string {
  const statusLabel = (s: QaCheckStatus) =>
    s === "pass" ? "APROVADO" : s === "pending_human" ? "PENDENTE HUMANO (Fases 7/9)" : "REPROVADO";

  const lines: string[] = [
    `# Relatório de QA — ${report.projectId} (${report.template})`,
    "",
    `- **Data:** \`${report.generatedAt}\``,
    `- **Escopo do Manifesto:** \`${report.scope}\``,
    `- **Gate Técnico Automatizado:** **${report.automatedTechnicalPass ? "APROVADO" : "REPROVADO"}**`,
    `- **Aprovação Publicável de Episódio Humano:** **${report.fullEpisodePublishablePass ? "SIM" : "NÃO (escopo de validação ou revisão humana pendente)"}**`,
    `- **Resultado Geral para o Escopo Atual (\`${report.scope}\`):** **${report.overallPass ? "APROVADO" : "REPROVADO"}**`,
    "",
    "## 1. Telemetria Objetiva do Projeto",
    "",
    `- **Duração:** \`${report.telemetry.durationSeconds} s\` (\`${report.telemetry.beatCount}\` beats, média \`${report.telemetry.averageBeatSeconds} s/beat\`)`,
    `- **Modos Visuais:** \`${report.telemetry.visualModesUsed.join(", ")}\` (\`${report.telemetry.uniqueCameraPresets}\` câmeras 3D, \`${report.telemetry.uniqueLightingPresets}\` luzes 3D)`,
    `- **Legendas (16 idiomas):** \`${report.telemetry.captionCueCount}\` cues (cobertura \`${(report.telemetry.captionCoverageRatio * 100).toFixed(1)}%\`, máx \`${report.telemetry.maxCaptionLinesObserved}\` linhas/célula)`,
    `- **Áudio:** \`${report.telemetry.narrationClipCount}\` clipe(s) vocais · \`${report.telemetry.sfxCueCount}\` cues de SFX`,
    "",
    "## 2. Checklist de Quality Gates (Automático vs. Humano)",
    "",
    "| ID | Domínio | Natureza | Critério | Status | Evidência |",
    "| :--- | :--- | :--- | :--- | :--- | :--- |",
  ];

  for (const c of report.checks) {
    lines.push(
      `| \`${c.id}\` | \`${c.domain}\` | ${c.automated ? "Automático" : "Humano / Editorial"} | ${c.label} | **${statusLabel(c.status)}** | ${c.evidence.replace(/\|/g, "·")} |`,
    );
  }

  lines.push("");
  return lines.join("\n");
}

