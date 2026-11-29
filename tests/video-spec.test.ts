import { describe, expect, it } from "vitest";
import {
  ALL_LANGUAGE_CODES,
  BG_150_SPEC,
  LANGUAGE_BANDS,
  SMOKE_TEST_SPEC,
  VideoProjectSchema,
} from "../packages/schemas/src/video-spec";

describe("BG-150 base specification", () => {
  it("uses the declared vertical format", () => {
    expect(BG_150_SPEC).toMatchObject({
      width: 1080,
      height: 1920,
      fps: 30,
      minDurationSeconds: 90,
      maxDurationSeconds: 150,
      languageCount: 16,
    });
  });

  it("defines 8 languages in each band and 16 unique codes", () => {
    expect(LANGUAGE_BANDS.top).toHaveLength(8);
    expect(LANGUAGE_BANDS.bottom).toHaveLength(8);
    expect(ALL_LANGUAGE_CODES).toHaveLength(16);
    expect(new Set(ALL_LANGUAGE_CODES).size).toBe(16);
  });

  it("accepts a valid BG-150 project manifest", () => {
    const result = VideoProjectSchema.safeParse({
      id: "BG001",
      format: "BG-150",
      durationSeconds: 120,
      width: 1080,
      height: 1920,
      fps: 30,
      languages: [...ALL_LANGUAGE_CODES],
    });

    expect(result.success).toBe(true);
  });


  it("rejects duplicated language codes", () => {
    const result = VideoProjectSchema.safeParse({
      id: "BG001",
      format: "BG-150",
      durationSeconds: 120,
      width: 1080,
      height: 1920,
      fps: 30,
      languages: Array(16).fill("en"),
    });

    expect(result.success).toBe(false);
  });

  it("keeps the technical smoke test in BG-150 frame format with 5 s / 150 frames", () => {
    expect(SMOKE_TEST_SPEC.compositionId).toBe("FactorySmokeTest");
    expect(SMOKE_TEST_SPEC.width).toBe(BG_150_SPEC.width);
    expect(SMOKE_TEST_SPEC.height).toBe(BG_150_SPEC.height);
    expect(SMOKE_TEST_SPEC.fps).toBe(BG_150_SPEC.fps);
    expect(SMOKE_TEST_SPEC.durationInFrames).toBe(150);
    expect(SMOKE_TEST_SPEC.durationInFrames / SMOKE_TEST_SPEC.fps).toBe(5);
  });

  it("rejects duration outside 90–150 seconds", () => {
    const result = VideoProjectSchema.safeParse({
      id: "BG001",
      format: "BG-150",
      durationSeconds: 151,
      width: 1080,
      height: 1920,
      fps: 30,
      languages: [...ALL_LANGUAGE_CODES],
    });

    expect(result.success).toBe(false);
  });
});
