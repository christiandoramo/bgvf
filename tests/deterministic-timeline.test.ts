import { describe, expect, it } from "vitest";
import type { BeatManifest } from "../packages/schemas/src/beat-manifest.ts";
import { ALL_LANGUAGE_CODES } from "../packages/schemas/src/video-spec.ts";
import {
  deterministicSeed,
  formatFrameTimecode,
  resolveBeatAtFrame,
  resolveCaptionAtFrame,
  seededUnitFloat,
} from "../packages/story-engine/src/deterministic.ts";

const sampleManifest: BeatManifest = {
  schemaVersion: "1.0",
  projectId: "BG001",
  title: "Determinism Test",
  template: "BG-150-STORY",
  scope: "validation_2d",
  format: "BG-150",
  width: 1080,
  height: 1920,
  fps: 30,
  durationInFrames: 180,
  showMascotBadge: true,
  audio: { musicAssetId: null, musicVolume: 0.2, narrationClips: [] },
  beats: [
    {
      beatId: "b01_first",
      mode: "tactical_2d",
      startFrame: 0,
      endFrame: 90,
      hud: { archiveCode: "BG", caseLabel: "CASE 01", baseHour24: 2 },
      sfxCues: [],
      tactical2d: {
        component: "title_card",
        eyebrow: "CASE 01",
        headline: "THE DOOR",
        accentTone: "amber",
      },
    },
    {
      beatId: "b02_second",
      mode: "tactical_2d",
      startFrame: 90,
      endFrame: 180,
      hud: { archiveCode: "BG", caseLabel: "CASE 01", baseHour24: 2 },
      sfxCues: [],
      tactical2d: {
        component: "kinetic_counter",
        label: "SECONDS",
        fromValue: 0,
        toValue: 5,
        missingValue: null,
        tone: "crimson",
      },
    },
  ],
  captions: [
    {
      cueId: "cue_01",
      startFrame: 0,
      endFrame: 90,
      translations: Object.fromEntries(
        ALL_LANGUAGE_CODES.map((c) => [c, `Line 1 (${c})`]),
      ) as BeatManifest["captions"][number]["translations"],
    },
  ],
};

describe("Deterministic timeline, timecode & seeds", () => {
  it("produces identical seeds and floats regardless of invocation order", () => {
    const firstA = seededUnitFloat("b01_first", 3);
    const other = seededUnitFloat("b02_second", 99);
    const firstB = seededUnitFloat("b01_first", 3);

    expect(deterministicSeed("BG001")).toBe(deterministicSeed("BG001"));
    expect(firstA).toBe(firstB);
    expect(firstA).not.toBe(other);
    expect(firstA).toBeGreaterThanOrEqual(0);
    expect(firstA).toBeLessThan(1);
  });

  it("formats SMPTE timecodes strictly from frame and fps", () => {
    expect(formatFrameTimecode(0, 30, 2)).toBe("02:00:00:00");
    expect(formatFrameTimecode(29, 30, 2)).toBe("02:00:00:29");
    expect(formatFrameTimecode(30, 30, 2)).toBe("02:00:01:00");
    expect(formatFrameTimecode(1845, 30, 2)).toBe("02:01:01:15");
  });

  it("resolves beats and captions identically during out-of-order frame seeks", () => {
    const seek150 = resolveBeatAtFrame(sampleManifest, 150);
    const seek15 = resolveBeatAtFrame(sampleManifest, 15);
    const seek150Again = resolveBeatAtFrame(sampleManifest, 150);

    expect(seek15.beat.beatId).toBe("b01_first");
    expect(seek15.localFrame).toBe(15);
    expect(seek150).toEqual(seek150Again);
    expect(seek150.beat.beatId).toBe("b02_second");
    expect(seek150.localFrame).toBe(60);

    expect(resolveCaptionAtFrame(sampleManifest, 45)?.cueId).toBe("cue_01");
    expect(resolveCaptionAtFrame(sampleManifest, 120)).toBeNull();
  });
});

