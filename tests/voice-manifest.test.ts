import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  countSpokenWords,
  OralScriptLineSchema,
  passesVoiceGate,
  stripPerformanceMarkers,
  VoiceManifestSchema,
  type VoiceManifest,
} from "../packages/schemas/src/voice-manifest.ts";

const sampleManifestPath = resolve(
  process.cwd(),
  "projects/BG001/manifests/voice-manifest.sample.json",
);
const sampleManifestRaw = JSON.parse(
  readFileSync(sampleManifestPath, "utf8"),
) as VoiceManifest;

function buildApprovedClone(overrides?: Partial<VoiceManifest>): VoiceManifest {
  const clone = structuredClone(sampleManifestRaw);
  clone.recordingSession = {
    device: "Samsung Galaxy A14",
    distanceCm: 20,
    angleDegrees: 35,
    roomDescription: "Quarto silencioso com cortina fechada e colchão",
    roomToneFile: "voice-recordings/raw/BG001_s01_roomtone_s01.m4a",
    roomToneDurationSeconds: 25,
    backupLocation: "/home/christiandoramo/Backups/bgvf-voice/BG001",
  };

  clone.blocks = clone.blocks.map((block, index) => ({
    ...block,
    status: "approved",
    rawTakes: [
      `voice-recordings/raw/${block.blockId}_take01.m4a`,
      `voice-recordings/raw/${block.blockId}_take02.m4a`,
    ],
    selectedTake: `voice-recordings/selected/${block.blockId}_selected.wav`,
    processedFile: `voice-recordings/processed/${block.blockId}_processed.wav`,
    processedSha256: String(index + 1).repeat(64).slice(0, 64),
    durationSeconds: 6.5,
    loudness: {
      integratedLufs: -14.1,
      truePeakDbtp: -1.8,
      sampleRateHz: 48_000,
      channels: 2,
    },
    gate: {
      scores: {
        intelligibility: 4,
        keywordPronunciation: 4,
        rhythmAndPauses: 4,
        volumeStability: 5,
        naturalnessAndComfort: 4,
      },
      hasClipping: false,
      noiseCompetesWithSpeech: false,
      unintelligibleKeywords: [],
      blindListeningNotes: "Todas as palavras compreendidas na primeira audição cega.",
    },
  }));

  return { ...clone, ...overrides };
}

describe("Voice pipeline & BG001 Sprint 1 sample manifest", () => {
  it("strips performance markers without altering punctuation or words", () => {
    const directed =
      "[LOWER] [SLOWER] This door should [EMPHASIS: not] be here. [PAUSE]";
    expect(stripPerformanceMarkers(directed)).toBe("This door should not be here.");
    expect(countSpokenWords("This door should not be here.")).toBe(6);
  });

  it("validates the real BG001 Sprint 1 sample manifest (4 blocks, 8 lines, 5-12 words each)", () => {
    const parsed = VoiceManifestSchema.safeParse(sampleManifestRaw);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    expect(parsed.data.blocks).toHaveLength(4);
    const allLines = parsed.data.blocks.flatMap((b) => b.lines);
    expect(allLines).toHaveLength(8);

    for (const line of allLines) {
      const words = countSpokenWords(line.oralEn);
      expect(words).toBeGreaterThanOrEqual(5);
      expect(words).toBeLessThanOrEqual(12);
    }
  });

  it("rejects oral lines with ambiguous negative contractions (-n't) or invalid markers", () => {
    const contractionAttempt = OralScriptLineSchema.safeParse({
      lineId: "BG001_s01_l08",
      intentPtBr: "Esta porta não deveria existir.",
      oralEn: "This door shouldn't exist right here.",
      directedEn: "[LOWER] This door shouldn't exist right here. [PAUSE]",
      reversePtBr: "Esta porta não deveria existir bem aqui.",
      keywords: ["door", "exist"],
    });
    expect(contractionAttempt.success).toBe(false);

    const invalidMarkerAttempt = OralScriptLineSchema.safeParse({
      lineId: "BG001_s01_l08",
      intentPtBr: "Esta porta não deveria estar aqui.",
      oralEn: "This door should not be here.",
      directedEn: "[SHOUTING] This door should not be here.",
      reversePtBr: "Esta porta não deveria estar aqui.",
      keywords: ["door", "not"],
    });
    expect(invalidMarkerAttempt.success).toBe(false);
  });

  it("accepts a complete approved Sprint 1 sample when all 5 gate axes >= 4 and duration is 20-30s", () => {
    const approved = buildApprovedClone();
    const result = VoiceManifestSchema.safeParse(approved);
    expect(result.success).toBe(true);
  });

  it("fails closed if any gate axis is below 4, clipping occurs, or study-only paths are used", () => {
    const lowScore = buildApprovedClone();
    lowScore.blocks[1].gate!.scores.keywordPronunciation = 3;
    expect(passesVoiceGate(lowScore.blocks[1].gate!)).toBe(false);
    expect(VoiceManifestSchema.safeParse(lowScore).success).toBe(false);

    const clipped = buildApprovedClone();
    clipped.blocks[0].gate!.hasClipping = true;
    expect(VoiceManifestSchema.safeParse(clipped).success).toBe(false);

    const studyAudioSneakAttempt = buildApprovedClone();
    studyAudioSneakAttempt.blocks[0].processedFile =
      "projects/BG001/study-only/audio/BG001_s01_l01.wav";
    expect(VoiceManifestSchema.safeParse(studyAudioSneakAttempt).success).toBe(false);
  });

  it("enforces room tone duration (20-35s) and Sprint 1 sample total duration (20-30s)", () => {
    const shortRoomTone = buildApprovedClone();
    shortRoomTone.recordingSession.roomToneDurationSeconds = 12;
    expect(VoiceManifestSchema.safeParse(shortRoomTone).success).toBe(false);

    const tooShortSample = buildApprovedClone();
    for (const block of tooShortSample.blocks) {
      block.durationSeconds = 3.5; // 4 * 3.5 = 14s < 20s
    }
    expect(VoiceManifestSchema.safeParse(tooShortSample).success).toBe(false);
  });
});

