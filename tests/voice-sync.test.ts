import { describe, expect, it } from "vitest";
import {
  assembleBlockTimeline,
  deriveSpeechSegmentsFromSilences,
  parseSilenceDetectLog,
} from "../packages/story-engine/src/voice-sync.ts";

describe("Audio-First Voice Sync (D-023)", () => {
  it("interpreta logs do silencedetect do FFmpeg e deriva segmentos de fala em 30 FPS", () => {
    const sampleLog = [
      "[silencedetect @ 0x1] silence_start: 0.000",
      "[silencedetect @ 0x1] silence_end: 0.500 | silence_duration: 0.500",
      "[silencedetect @ 0x1] silence_start: 4.200",
      "[silencedetect @ 0x1] silence_end: 5.000 | silence_duration: 0.800",
      "[silencedetect @ 0x1] silence_start: 9.500",
      "[silencedetect @ 0x1] silence_end: 10.000 | silence_duration: 0.500",
    ].join("\n");

    const silences = parseSilenceDetectLog(sampleLog);
    expect(silences).toHaveLength(3);
    expect(silences[1]).toEqual({
      startSeconds: 4.2,
      endSeconds: 5,
      durationSeconds: 0.8,
    });

    const segments = deriveSpeechSegmentsFromSilences(10.0, silences, {
      fps: 30,
      idPrefix: "cue",
    });

    expect(segments).toEqual([
      {
        segmentId: "cue_01",
        startSeconds: 0.5,
        endSeconds: 4.2,
        durationSeconds: 3.7,
        startFrame: 15,
        endFrame: 126,
        durationFrames: 111,
      },
      {
        segmentId: "cue_02",
        startSeconds: 5,
        endSeconds: 9.5,
        durationSeconds: 4.5,
        startFrame: 150,
        endFrame: 285,
        durationFrames: 135,
      },
    ]);
  });

  it("monta timeline contígua por blocos gravados preservando a duração real sem acelerar a voz", () => {
    const timeline = assembleBlockTimeline(
      [
        { blockId: "BG001_s01_b01", durationSeconds: 5.2, spokenEn: "First block." },
        { blockId: "BG001_s01_b02", durationSeconds: 6.4, spokenEn: "Second block." },
        { blockId: "BG001_s01_b03", durationSeconds: 4.8, spokenEn: "Third block." },
      ],
      { fps: 30, leadInSeconds: 0.5, gapSeconds: 0.4, tailSeconds: 0.6 },
    );

    expect(timeline.blocks).toHaveLength(3);
    expect(timeline.blocks[0].startFrame).toBe(15);
    expect(timeline.blocks[0].endFrame).toBe(171);
    expect(timeline.blocks[1].startFrame).toBe(183);
    expect(timeline.blocks[1].endFrame).toBe(375);
    expect(timeline.blocks[2].startFrame).toBe(387);
    expect(timeline.blocks[2].endFrame).toBe(531);
    expect(timeline.totalDurationSeconds).toBe(18.3);
    expect(timeline.totalDurationFrames).toBe(549);
  });

  it("falha explicitamente ao receber bloco com duração inválida", () => {
    expect(() =>
      assembleBlockTimeline([{ blockId: "BG001_s01_b01", durationSeconds: 0 }]),
    ).toThrow(/Duração inválida/);
  });
});

