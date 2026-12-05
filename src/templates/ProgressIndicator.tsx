import type { FC } from "react";
import { interpolate } from "remotion";
import { TACTICAL_PALETTE } from "../components-2d/theme.ts";
import type { BeatEntry } from "../schemas/beat-manifest.ts";
import { BG_150_SAFE_ZONES } from "./safe-zones.ts";

export interface ProgressIndicatorProps {
  frame: number;
  durationInFrames: number;
  beats: readonly BeatEntry[];
}

export const ProgressIndicator: FC<ProgressIndicatorProps> = ({
  frame,
  durationInFrames,
  beats,
}) => {
  const safeTotal = Math.max(1, durationInFrames);
  const widthPx = BG_150_SAFE_ZONES.contentBox.widthPx;
  const heightPx = BG_150_SAFE_ZONES.bands.progressIndicatorHeightPx;

  const ratio = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const beatBoundaries = beats.slice(1).map((b) => b.startFrame);

  return (
    <svg
      width={widthPx}
      height={heightPx}
      viewBox={`0 0 ${widthPx} ${heightPx}`}
      aria-label="Timeline progress"
    >
      {/* Track background */}
      <rect x="0" y="4" width={widthPx} height="8" rx="4" fill={TACTICAL_PALETTE.slateGrid} />

      {/* Subtle phase markers for observation / reveal / payoff */}
      {beats.map((beat) => {
        if (
          beat.narrativePhase !== "observation" &&
          beat.narrativePhase !== "reveal" &&
          beat.narrativePhase !== "payoff"
        ) {
          return null;
        }
        const startX = (beat.startFrame / safeTotal) * widthPx;
        const segW = Math.max(4, ((beat.endFrame - beat.startFrame) / safeTotal) * widthPx);
        const tint =
          beat.narrativePhase === "observation"
            ? "rgba(59, 110, 86, 0.55)"
            : "rgba(217, 72, 84, 0.45)";
        return (
          <rect
            key={`phase_${beat.beatId}`}
            x={startX}
            y="4"
            width={segW}
            height="8"
            fill={tint}
          />
        );
      })}

      {/* Real-time deterministic progress fill */}
      <rect
        x="0"
        y="4"
        width={Math.max(8, widthPx * ratio)}
        height="8"
        rx="4"
        fill={TACTICAL_PALETTE.amberSignal}
      />

      {/* Beat boundary ticks */}
      {beatBoundaries.map((boundaryFrame) => {
        const x = (boundaryFrame / safeTotal) * widthPx;
        return (
          <line
            key={boundaryFrame}
            x1={x}
            y1="1"
            x2={x}
            y2="15"
            stroke={TACTICAL_PALETTE.voidNight}
            strokeWidth="3"
          />
        );
      })}
    </svg>
  );
};

