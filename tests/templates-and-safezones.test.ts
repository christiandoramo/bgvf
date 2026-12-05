import { describe, expect, it } from "vitest";
import { BeatManifestSchema } from "../src/schemas/beat-manifest.ts";
import {
  auditSafeZoneGeometry,
  BG_150_SAFE_ZONES,
  buildStarterManifestForTemplate,
  validateManifestTemplateRules,
} from "../src/templates/index.ts";

describe("SafeZones BG-150 e Templates BG-150-STORY / BG-150-PUZZLE", () => {
  it("mantém orçamento geométrico vertical e horizontal exato sem comprimir as 16 células", () => {
    const audit = auditSafeZoneGeometry();
    expect(audit.ok).toBe(true);
    expect(audit.contentWidthPx).toBe(960);
    expect(audit.contentHeightPx).toBe(1844);
    expect(audit.allocatedVerticalPx).toBe(1812); // 444 + 908 + 444 + 16
    expect(audit.verticalBreathingPx).toBe(32);

    // Garante não-colisão horizontal entre DiegeticPhone (esquerda) e MascotLayer (direita)
    const phoneRightEdge =
      BG_150_SAFE_ZONES.stageSafeAnchors.diegeticPhoneBox.leftPx +
      BG_150_SAFE_ZONES.stageSafeAnchors.diegeticPhoneBox.widthPx;
    const mascotLeftEdge =
      BG_150_SAFE_ZONES.contentBox.widthPx -
      BG_150_SAFE_ZONES.stageSafeAnchors.mascotBox.rightPx -
      BG_150_SAFE_ZONES.stageSafeAnchors.mascotBox.sizePx;
    expect(mascotLeftEdge).toBeGreaterThan(phoneRightEdge + 200);
  });

  it("gera starter multi-beat válido para BG-150-STORY e aprova regras do template", () => {
    const story = buildStarterManifestForTemplate({
      projectId: "BG001",
      template: "BG-150-STORY",
      scope: "validation_template",
      durationInFrames: 2760,
    });

    expect(story.beats.length).toBe(5);
    expect(story.durationInFrames).toBe(2760);
    expect(auditSafeZoneGeometry(story).ok).toBe(true);

    const templateAudit = validateManifestTemplateRules(story);
    expect(templateAudit.ok).toBe(true);
    expect(templateAudit.hasRevealOrPayoff).toBe(true);
    expect(templateAudit.modesUsed).toContain("tactical_2d");
    expect(templateAudit.modesUsed).toContain("ps1_3d");
  });

  it("gera starter multi-beat válido para BG-150-PUZZLE com interior_room, props e anomaly_reticle", () => {
    const puzzle = buildStarterManifestForTemplate({
      projectId: "BG003",
      template: "BG-150-PUZZLE",
      scope: "validation_template",
      durationInFrames: 2700,
    });

    expect(puzzle.beats.length).toBe(5);
    const obsBeat = puzzle.beats.find((b) => b.narrativePhase === "observation");
    expect(obsBeat?.ps13d?.sceneVariant).toBe("interior_room");
    expect((obsBeat?.ps13d?.props.length ?? 0)).toBeGreaterThanOrEqual(2);

    const revealBeat = puzzle.beats.find((b) => b.narrativePhase === "reveal");
    expect(revealBeat?.overlay2d?.type).toBe("anomaly_reticle");

    const templateAudit = validateManifestTemplateRules(puzzle);
    expect(templateAudit.ok).toBe(true);
    expect(templateAudit.observationFramesTotal).toBeGreaterThanOrEqual(180);
  });

  it("reprova BG-150-PUZZLE quando a janela de observação é curta demais (< 180 frames) ou sem reveal", () => {
    const base = buildStarterManifestForTemplate({
      projectId: "BG003",
      template: "BG-150-PUZZLE",
      scope: "validation_template",
      durationInFrames: 2700,
    });

    const broken = BeatManifestSchema.parse({
      ...base,
      beats: base.beats.map((b) => {
        if (b.narrativePhase === "observation") {
          return { ...b, narrativePhase: "setup" as const };
        }
        if (b.narrativePhase === "reveal") {
          return { ...b, narrativePhase: "cta" as const };
        }
        return b;
      }),
    });

    const res = validateManifestTemplateRules(broken);
    expect(res.ok).toBe(false);
    expect(res.violations.map((v) => v.code)).toContain("PUZZLE_OBSERVATION_TOO_SHORT");
    expect(res.violations.map((v) => v.code)).toContain("PUZZLE_MISSING_REVEAL");
  });

  it("rejeita validation_template com duração inferior a 90 segundos (2700 frames)", () => {
    const parsed = BeatManifestSchema.safeParse({
      schemaVersion: "1.0",
      projectId: "BG001",
      title: "Too short template validation",
      template: "BG-150-STORY",
      scope: "validation_template",
      format: "BG-150",
      width: 1080,
      height: 1920,
      fps: 30,
      durationInFrames: 900,
      showMascotBadge: true,
      audio: { musicAssetId: null, musicVolume: 0.2, narrationClips: [] },
      beats: [
        {
          beatId: "b01_short",
          mode: "tactical_2d",
          startFrame: 0,
          endFrame: 900,
          hud: { archiveCode: "BG", caseLabel: "TEST", baseHour24: 0 },
          sfxCues: [],
          tactical2d: {
            component: "title_card",
            eyebrow: "BG001",
            headline: "SHORT",
            accentTone: "amber",
          },
        },
      ],
      captions: [
        {
          cueId: "cue_01",
          startFrame: 0,
          endFrame: 900,
          translations: {
            en: "Short test",
            "zh-CN": "短测试",
            hi: "छोटा परीक्षण",
            ar: "اختبار قصير",
            tr: "Kısa test",
            id: "Tes singkat",
            vi: "Thử ngắn",
            ja: "短いテスト",
            ko: "짧은 테스트",
            th: "ทดสอบสั้น",
            pl: "Krótki test",
            ru: "Короткий тест",
            de: "Kurzer Test",
            fr: "Test court",
            "es-419": "Prueba corta",
            "pt-BR": "Teste curto",
          },
        },
      ],
    });
    expect(parsed.success).toBe(false);
  });
});

