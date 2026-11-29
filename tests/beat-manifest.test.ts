import { describe, expect, it } from "vitest";
import { BeatManifestSchema, type BeatManifest } from "../packages/schemas/src/beat-manifest.ts";
import { ALL_LANGUAGE_CODES } from "../packages/schemas/src/video-spec.ts";

function makeSampleTranslations(prefix: string) {
  return Object.fromEntries(
    ALL_LANGUAGE_CODES.map((code) => [code, `${prefix} [${code}]`]),
  ) as BeatManifest["captions"][number]["translations"];
}

function buildValid2DManifest(): BeatManifest {
  return {
    schemaVersion: "1.0",
    projectId: "BG001",
    title: "The Door That Shouldn't Exist — 2D Validation",
    template: "BG-150-STORY",
    scope: "validation_2d",
    format: "BG-150",
    width: 1080,
    height: 1920,
    fps: 30,
    durationInFrames: 300,
    showMascotBadge: true,
    audio: {
      musicAssetId: "mus_neutral_tactical_pulse_loop_v1",
      musicVolume: 0.2,
      narrationClips: [],
    },
    beats: [
      {
        beatId: "b01_title_hook",
        mode: "tactical_2d",
        startFrame: 0,
        endFrame: 150,
        hud: {
          archiveCode: "BG-ARCHIVE",
          caseLabel: "CASE 01",
          statusTag: "02:00 AM",
          baseHour24: 2,
        },
        sfxCues: [{ assetId: "sfx_tactical_click_01", offsetFrame: 5, volume: 0.5 }],
        tactical2d: {
          component: "title_card",
          eyebrow: "CASE 01",
          headline: "NEW DOOR",
          subline: "2ND FLOOR",
          badgeIconAssetId: "svg_door_anomaly_icon_v1",
          accentTone: "amber",
        },
      },
      {
        beatId: "b02_floorplan_anomaly",
        mode: "tactical_2d",
        startFrame: 150,
        endFrame: 300,
        hud: {
          archiveCode: "BG-ARCHIVE",
          caseLabel: "CASE 01",
          statusTag: "NO ROOM",
          baseHour24: 2,
        },
        sfxCues: [],
        tactical2d: {
          component: "cutaway_floorplan",
          floorLabel: "2ND FLOOR",
          rooms: [
            { id: "r1", label: "HALL", x: 35, y: 25, width: 30, height: 55, variant: "corridor" },
            { id: "r2", label: "EMPTY AIR", x: 35, y: 6, width: 30, height: 19, variant: "void_air" },
          ],
          markers: [
            { id: "m1", role: "protagonist", x: 50, y: 60, rotationDeg: 0, label: "YOU" },
            { id: "m2", role: "door_anomaly", x: 50, y: 25, rotationDeg: 0, label: "DOOR" },
          ],
          pathPoints: [
            [50, 72],
            [50, 34],
          ],
        },
      },
    ],
    captions: [
      {
        cueId: "cue_01",
        startFrame: 0,
        endFrame: 150,
        translations: makeSampleTranslations("You know every room in your house."),
      },
      {
        cueId: "cue_02",
        startFrame: 150,
        endFrame: 300,
        translations: makeSampleTranslations("Behind that wall, there is no room."),
      },
    ],
  };
}

describe("Sprint 3 BeatManifestSchema", () => {
  it("accepts a valid contiguous 2D BeatManifest with 16 languages", () => {
    const parsed = BeatManifestSchema.safeParse(buildValid2DManifest());
    expect(parsed.success).toBe(true);
  });

  it("rejects overlapping beats on the timeline", () => {
    const m = buildValid2DManifest();
    m.beats[1].startFrame = 120; // overlaps b01 (0..150)
    const parsed = BeatManifestSchema.safeParse(m);
    expect(parsed.success).toBe(false);
  });

  it("rejects timeline gaps or endFrame mismatch with durationInFrames", () => {
    const gap = buildValid2DManifest();
    gap.beats[0].endFrame = 140; // leaves 140..150 uncovered
    expect(BeatManifestSchema.safeParse(gap).success).toBe(false);

    const shortEnd = buildValid2DManifest();
    shortEnd.beats[1].endFrame = 280; // durationInFrames is 300
    expect(BeatManifestSchema.safeParse(shortEnd).success).toBe(false);
  });

  it("rejects overlapping caption cues or missing language translations", () => {
    const overlapCaptions = buildValid2DManifest();
    overlapCaptions.captions[1].startFrame = 100;
    expect(BeatManifestSchema.safeParse(overlapCaptions).success).toBe(false);

    const emptyAr = buildValid2DManifest();
    emptyAr.captions[0].translations.ar = "   ";
    expect(BeatManifestSchema.safeParse(emptyAr).success).toBe(false);
  });

  it("enforces 90–150 s (2700–4500 frames) strictly when scope is 'episode'", () => {
    const tooShortEpisode = buildValid2DManifest();
    tooShortEpisode.scope = "episode";
    expect(BeatManifestSchema.safeParse(tooShortEpisode).success).toBe(false);
  });

  it("rejects verbose central diegetic paragraphs (> 4 words) that compete with captions", () => {
    const verbose = buildValid2DManifest();
    if (verbose.beats[0].tactical2d?.component === "title_card") {
      verbose.beats[0].tactical2d.headline =
        "THIS IS A VERY LONG PARAGRAPH IN THE STAGE";
    }
    expect(BeatManifestSchema.safeParse(verbose).success).toBe(false);
  });
});

