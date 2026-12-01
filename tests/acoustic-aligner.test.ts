import { describe, expect, it } from "vitest";
import {
  alignScriptToAcousticEnvelope,
  detectAcousticPauseValleys,
  estimateSentenceAcousticWeight,
} from "../src/audio/acoustic-aligner.ts";

function buildSyntheticEnvelope(
  segments: Array<{ durationSec: number; energy: number }>,
  windowMs = 20,
): number[] {
  const out: number[] = [];
  for (const seg of segments) {
    const count = Math.round((seg.durationSec * 1000) / windowMs);
    for (let i = 0; i < count; i += 1) {
      out.push(seg.energy);
    }
  }
  return out;
}

describe("Zero-ASR Adaptive Acoustic Aligner (D-025)", () => {
  it("detecta vales de pausa mesmo com piso de ruído ambiente alto (ex.: ventilador constante)", () => {
    // Piso constante alto (0.18) com fala em 0.45 e duas pausas reais de 0.6s
    const env = buildSyntheticEnvelope([
      { durationSec: 0.4, energy: 0.18 },
      { durationSec: 2.2, energy: 0.46 },
      { durationSec: 0.6, energy: 0.18 },
      { durationSec: 3.1, energy: 0.44 },
      { durationSec: 0.7, energy: 0.18 },
      { durationSec: 2.0, energy: 0.47 },
      { durationSec: 0.4, energy: 0.18 },
    ]);

    const res = detectAcousticPauseValleys(env, 20);
    expect(res.noiseFloor).toBeCloseTo(0.18, 2);
    expect(res.valleys).toHaveLength(2);
    expect(res.valleys[0].centerSeconds).toBeGreaterThan(2.5);
    expect(res.valleys[0].centerSeconds).toBeLessThan(3.3);
    expect(res.valleys[1].centerSeconds).toBeGreaterThan(6.2);
    expect(res.valleys[1].centerSeconds).toBeLessThan(7.1);
  });

  it("alinha frases conhecidas nos vales reais de pausa sem usar ASR e gera frames monotônicos", () => {
    const env = buildSyntheticEnvelope([
      { durationSec: 0.5, energy: 0.12 },
      { durationSec: 2.5, energy: 0.52 }, // frase 1
      { durationSec: 0.6, energy: 0.12 }, // pausa 1 (t ~ 3.3s)
      { durationSec: 3.6, energy: 0.50 }, // frase 2 (mais longa)
      { durationSec: 0.7, energy: 0.12 }, // pausa 2 (t ~ 7.55s)
      { durationSec: 2.1, energy: 0.48 }, // frase 3
      { durationSec: 0.5, energy: 0.12 },
    ]);

    const report = alignScriptToAcousticEnvelope(
      [
        { cueId: "c01_seal", text: "First, seal your bedroom door." },
        {
          cueId: "c02_confirm",
          text: "Any sound you make is a confirmation of your presence.",
        },
        { cueId: "c03_phone", text: "Second, use your phone." },
      ],
      env,
      { fps: 30, windowMs: 20, leadInSeconds: 3.0, tailSeconds: 2.0 },
    );

    expect(report.cues).toHaveLength(3);
    expect(report.cuesSnappedToPause).toBe(3);
    expect(report.cues[0].audioEndSeconds).toBeGreaterThan(2.9);
    expect(report.cues[0].audioEndSeconds).toBeLessThan(3.7);
    expect(report.cues[1].audioEndSeconds).toBeGreaterThan(7.0);
    expect(report.cues[1].audioEndSeconds).toBeLessThan(8.0);
    // Lead-in de 3.0 s (90 frames) aplicado corretamente
    expect(report.cues[0].startFrame).toBeGreaterThanOrEqual(90);
    expect(report.cues[1].startFrame).toBeGreaterThanOrEqual(report.cues[0].endFrame);
    expect(report.cues[2].startFrame).toBeGreaterThanOrEqual(report.cues[1].endFrame);
  });

  it("atribui peso acústico maior a frases longas com vírgulas do que a frases curtas", () => {
    const shortW = estimateSentenceAcousticWeight("Hide.");
    const longW = estimateSentenceAcousticWeight(
      "If she begins to scream that you are being disrespectful, do not break.",
    );
    expect(longW).toBeGreaterThan(shortW * 5);
  });
});

