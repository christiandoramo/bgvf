import type { LIGHTING_PRESETS } from "../../schemas/src/beat-manifest.ts";

export type LightingPresetName = (typeof LIGHTING_PRESETS)[number];

export interface PointLightSpec {
  position: [number, number, number];
  color: string;
  intensity: number;
  distance: number;
}

export interface SpotLightSpec {
  position: [number, number, number];
  target: [number, number, number];
  color: string;
  intensity: number;
  angleRad: number;
  penumbra: number;
  distance: number;
}

export interface LightingState {
  backgroundHex: string;
  fogHex: string;
  fogNear: number;
  fogFar: number;
  ambientHex: string;
  ambientIntensity: number;
  pointLights: PointLightSpec[];
  spotLight: SpotLightSpec | null;
  isCctvFeed: boolean;
}

/**
 * Calcula todos os parâmetros de luz, neblina e modo CCTV exclusivamente a partir do frame atual.
 */
export function computeLightingState(
  preset: LightingPresetName,
  localFrame: number,
  fps: number,
  cameraPosition: readonly [number, number, number],
): LightingState {
  const t = Math.max(0, localFrame) / Math.max(1, fps);

  switch (preset) {
    case "hallway_night": {
      const flicker = 0.94 + Math.sin(t * 7.5) * 0.06;
      return {
        backgroundHex: "#0d0d16",
        fogHex: "#0d0d16",
        fogNear: 1.4,
        fogFar: 6.4,
        ambientHex: "#5c6488",
        ambientIntensity: 0.55,
        pointLights: [
          {
            position: [0, 2.35, 0.6],
            color: "#ffd996",
            intensity: 2.1 * flicker,
            distance: 5.5,
          },
          {
            position: [0, 1.3, -1.2],
            color: "#4d5a8a",
            intensity: 0.8,
            distance: 4.0,
          },
        ],
        spotLight: null,
        isCctvFeed: false,
      };
    }

    case "door_underlight": {
      const pulse = 0.88 + Math.sin(t * 3.0) * 0.12;
      return {
        backgroundHex: "#090910",
        fogHex: "#090910",
        fogNear: 1.1,
        fogFar: 5.6,
        ambientHex: "#3e425e",
        ambientIntensity: 0.42,
        pointLights: [
          {
            // Intense warm amber spill right under the anomaly door
            position: [0, 0.14, -1.55],
            color: "#f0c75e",
            intensity: 4.4 * pulse,
            distance: 4.2,
          },
          {
            position: [0, 1.5, 0.9],
            color: "#3d466b",
            intensity: 0.75,
            distance: 4.0,
          },
        ],
        spotLight: null,
        isCctvFeed: false,
      };
    }

    case "flashlight_cone": {
      const sweepX = Math.sin(t * 1.8) * 0.18;
      const sweepY = Math.cos(t * 1.3) * 0.08;
      return {
        backgroundHex: "#07070d",
        fogHex: "#07070d",
        fogNear: 1.2,
        fogFar: 6.0,
        ambientHex: "#2e3348",
        ambientIntensity: 0.32,
        pointLights: [
          {
            position: [0, 0.25, -1.6],
            color: "#f0c75e",
            intensity: 0.9,
            distance: 2.8,
          },
        ],
        spotLight: {
          position: [
            cameraPosition[0] + 0.18,
            cameraPosition[1] - 0.14,
            cameraPosition[2] - 0.15,
          ],
          target: [sweepX, 1.12 + sweepY, -1.85],
          color: "#fff1cc",
          intensity: 11.5,
          angleRad: 0.46,
          penumbra: 0.32,
          distance: 7.5,
        },
        isCctvFeed: false,
      };
    }

    case "emergency_red": {
      const sirenWave = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2.4));
      return {
        backgroundHex: "#14060a",
        fogHex: "#14060a",
        fogNear: 1.4,
        fogFar: 6.5,
        ambientHex: "#7a303c",
        ambientIntensity: 0.85,
        pointLights: [
          {
            position: [0, 2.25, -0.75],
            color: "#ff4757",
            intensity: 6.2 * sirenWave,
            distance: 6.5,
          },
          {
            // Subtle cool-amber rim inside closet so horizontal slats read clearly in silhouette
            position: [0, 1.55, 0.32],
            color: "#ffd2a6",
            intensity: 0.65,
            distance: 1.6,
          },
        ],
        spotLight: null,
        isCctvFeed: false,
      };
    }

    case "cctv_feed": {
      return {
        backgroundHex: "#0c1414",
        fogHex: "#0c1414",
        fogNear: 1.5,
        fogFar: 7.2,
        ambientHex: "#7aa69a",
        ambientIntensity: 0.95,
        pointLights: [
          {
            position: [0.65, 2.45, 0.8],
            color: "#b8f2dc",
            intensity: 3.2,
            distance: 7.0,
          },
          {
            position: [0, 0.25, -1.6],
            color: "#d8f0c0",
            intensity: 1.4,
            distance: 3.5,
          },
        ],
        spotLight: null,
        isCctvFeed: true,
      };
    }
  }
}

