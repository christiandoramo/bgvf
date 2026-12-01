import { describe, expect, it, vi } from "vitest";
import {
  headTrack,
  idleBreath,
  setDeterministicMixerTime,
  uncannyStretch,
  walkBob,
} from "../packages/animations/src/index.ts";

describe("Sprint 4 PS1 Procedural Animations", () => {
  it("computes deterministic idleBreath regardless of call sequence", () => {
    const f24First = idleBreath(24, 30);
    idleBreath(99, 30);
    const f24Second = idleBreath(24, 30);
    expect(f24First).toEqual(f24Second);
    expect(f24First.scaleY).toBeGreaterThan(0.95);
    expect(f24First.scaleY).toBeLessThan(1.05);
  });

  it("quantizes walkBob into stepped visual frames (12 FPS inside 30 FPS)", () => {
    // At 30 FPS and 12 visual FPS, frame 0 (t=0.000s) and frame 1 (t=0.033s) both map to steppedFrame 0
    const step0a = walkBob(0, 90, 30, 12);
    const step0b = walkBob(1, 90, 30, 12);
    const step1 = walkBob(3, 90, 30, 12); // t=0.100s -> floor(1.2) = 1

    expect(step0a).toEqual(step0b);
    expect(step1.steppedFrame).toBe(1);
    expect(step1.bobY).not.toBe(step0a.bobY);
  });

  it("tracks target coordinates with clamped yaw/pitch angles", () => {
    const center = headTrack([0, 1.2, -2], [0, 1.2, 1]);
    expect(center.yawRad).toBeCloseTo(0, 5);
    expect(center.pitchRad).toBeCloseTo(0, 5);

    const rightLook = headTrack([0, 1.2, -2], [2, 1.2, 0]);
    expect(rightLook.yawRad).toBeGreaterThan(0);
  });

  it("clamps uncannyStretch cleanly before startOffset and after endOffset", () => {
    expect(uncannyStretch(0, 10, 40, 1.5).scaleY).toBe(1);
    expect(uncannyStretch(10, 10, 40, 1.5).scaleY).toBe(1);
    const mid = uncannyStretch(25, 10, 40, 1.5);
    expect(mid.scaleY).toBeCloseTo(1.25, 3);
    expect(uncannyStretch(55, 10, 40, 1.5).scaleY).toBeCloseTo(1.5, 5);
  });

  it("drives AnimationMixer strictly by absolute time (frame / fps)", () => {
    const setTime = vi.fn();
    const t = setDeterministicMixerTime({ setTime }, 45, 30);
    expect(t).toBe(1.5);
    expect(setTime).toHaveBeenCalledWith(1.5);
  });
});

