import { describe, expect, it } from "vitest";
import {
  computeMusicVolumeAtFrame,
  resolveStaticNarrationPath,
} from "../src/audio/audio-mix.ts";
import {
  buildCaptionTimelineByLanguage,
  resolveActiveCaptionState,
} from "../src/captions/caption-timeline.ts";
import { resolveLanguageTypography } from "../src/captions/font-resolver.ts";
import { BeatManifestSchema } from "../src/schemas/beat-manifest.ts";
import { ALL_LANGUAGE_CODES, type LanguageCode } from "../src/schemas/video-spec.ts";

describe("Fase 5 — Audio Mix & CaptionTimeline", () => {
  it("aplica ducking determinístico com rampa suave durante a narração e restaura após o término", () => {
    const clips = [{ startFrame: 60, durationInFrames: 120 }]; // frames 60..180
    const base = 0.25;

    // Antes da rampa (frame 30): volume cheio
    expect(computeMusicVolumeAtFrame(30, base, clips)).toBe(0.25);
    // Meio da rampa de entrada (frame 54, 6/12): intermediário
    const midIn = computeMusicVolumeAtFrame(54, base, clips);
    expect(midIn).toBeLessThan(0.25);
    expect(midIn).toBeGreaterThan(0.09);
    // Durante a fala (frame 100): ducked para 0.36 * 0.25 = 0.09
    expect(computeMusicVolumeAtFrame(100, base, clips)).toBe(0.09);
    // Após a rampa de saída (frame 200): volume restaurado
    expect(computeMusicVolumeAtFrame(200, base, clips)).toBe(0.25);
  });

  it("normaliza caminho public/ para staticFile no Remotion", () => {
    expect(resolveStaticNarrationPath("public/audio/BG001_narration_master.wav")).toBe(
      "audio/BG001_narration_master.wav",
    );
  });

  it("resolve perfil tipográfico correto para RTL árabe, CJK, Devanagari, Tailandês e Latin", () => {
    const ar = resolveLanguageTypography("ar");
    expect(ar.direction).toBe("rtl");
    expect(ar.textAlign).toBe("right");
    expect(ar.unicodeBidi).toBe("plaintext");

    const zh = resolveLanguageTypography("zh-CN");
    expect(zh.wordBreak).toBe("break-all");
    expect(zh.script).toBe("cjk-sc");

    const th = resolveLanguageTypography("th");
    expect(th.wordBreak).toBe("break-all");

    const en = resolveLanguageTypography("en");
    expect(en.direction).toBe("ltr");
    expect(en.wordBreak).toBe("normal");
  });

  it("constrói CaptionTimeline por idioma preservando status de revisão e resolvendo progresso por frame", () => {
    const translations = Object.fromEntries(
      ALL_LANGUAGE_CODES.map((c) => [c, `Cue ${c}`]),
    ) as Record<LanguageCode, string>;

    const manifest = BeatManifestSchema.parse({
      schemaVersion: "1.0",
      projectId: "BG001",
      title: "Captions & Audio Gate",
      template: "BG-150-STORY",
      scope: "validation_captions_audio",
      format: "BG-150",
      width: 1080,
      height: 1920,
      fps: 30,
      durationInFrames: 180,
      audio: {
        musicAssetId: "mus_mystery_ps1_drone_loop_v1",
        musicVolume: 0.22,
        narrationClips: [],
      },
      beats: [
        {
          beatId: "b01_test",
          mode: "tactical_2d",
          startFrame: 0,
          endFrame: 180,
          hud: { archiveCode: "BG", caseLabel: "F5", baseHour24: 2 },
          tactical2d: {
            component: "title_card",
            eyebrow: "FASE 5",
            headline: "AUDIO GATE",
          },
        },
      ],
      captions: [
        {
          cueId: "c01_first",
          startFrame: 30,
          endFrame: 150,
          reviewStatus: "reviewed",
          reviewer: "creator",
          translations,
        },
      ],
    });

    const byLang = buildCaptionTimelineByLanguage(manifest.captions);
    expect(byLang.ar).toHaveLength(1);
    expect(byLang.ar[0].reviewStatus).toBe("reviewed");
    expect(byLang.ar[0].reviewer).toBe("creator");

    expect(resolveActiveCaptionState(manifest, 10)).toBeNull();
    const active = resolveActiveCaptionState(manifest, 90);
    expect(active?.cue.cueId).toBe("c01_first");
    expect(active?.progress).toBeCloseTo(0.5, 4);
  });
});

