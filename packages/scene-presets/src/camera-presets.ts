import type { CAMERA_PRESETS } from "../../schemas/src/beat-manifest.ts";
import { seededUnitFloat } from "../../story-engine/src/deterministic.ts";

export type CameraPresetName = (typeof CAMERA_PRESETS)[number];

export interface CameraTransform {
  position: [number, number, number];
  lookAt: [number, number, number];
  rollRad: number;
  fov: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(v: number): number {
  const c = clamp01(v);
  return c * c * (3 - 2 * c);
}

/**
 * Calcula a pose exata da câmera apenas como função de (preset, localFrame, beatDuration, fps, beatId).
 */
export function computeCameraTransform(
  preset: CameraPresetName,
  localFrame: number,
  beatDuration: number,
  fps: number,
  beatId: string,
): CameraTransform {
  const progress = beatDuration <= 1 ? 1 : clamp01(localFrame / (beatDuration - 1));
  const t = Math.max(0, localFrame) / Math.max(1, fps);

  switch (preset) {
    case "static_tension": {
      const microDriftY = Math.sin(t * 0.9) * 0.008;
      return {
        position: [0, 1.44 + microDriftY, 1.75],
        lookAt: [0, 1.18, -1.85],
        rollRad: 0,
        fov: 52 - progress * 3.5,
      };
    }

    case "slow_dolly_in": {
      const eased = smoothstep(progress);
      const z = 2.15 - eased * 1.15;
      const stepBob = Math.sin(t * 3.2) * 0.012;
      return {
        position: [0, 1.42 + stepBob, z],
        lookAt: [0, 1.15, -1.9],
        rollRad: 0,
        fov: 50,
      };
    }

    case "whip_pan": {
      // Rapid whip pan during first ~14 frames from right hallway wall onto the anomaly door
      const whip = smoothstep(localFrame / 14);
      const lookX = (1 - whip) * 1.65;
      const overshoot = localFrame >= 12 && localFrame <= 22
        ? Math.sin(((localFrame - 12) / 10) * Math.PI) * -0.08
        : 0;
      return {
        position: [0.05 * (1 - whip), 1.44, 1.55],
        lookAt: [lookX + overshoot, 1.2, -1.85],
        rollRad: (1 - whip) * -0.09,
        fov: 54,
      };
    }

    case "handheld_run": {
      // Quantized at 15 visual FPS for authentic PS1 urgent POV movement
      const stepIdx = Math.floor(t * 15);
      const jitterX = (seededUnitFloat(beatId, stepIdx * 2) - 0.5) * 0.07;
      const jitterY = Math.abs(Math.sin(stepIdx * 0.9)) * 0.065;
      const roll = (seededUnitFloat(beatId, stepIdx * 2 + 1) - 0.5) * 0.055;
      const z = 2.35 - progress * 1.35;
      return {
        position: [jitterX, 1.38 + jitterY, z],
        lookAt: [jitterX * 0.5, 1.16, -1.9],
        rollRad: roll,
        fov: 58,
      };
    }

    case "peek_slat": {
      // Inside closet aligned with the horizontal gap (y = 1.445) between slats #3 and #4
      const swayX = Math.sin(t * 0.8) * 0.03;
      return {
        position: [swayX, 1.445, 0.46],
        lookAt: [0, 1.32, -1.2],
        rollRad: 0.012,
        fov: 50,
      };
    }
  }
}

