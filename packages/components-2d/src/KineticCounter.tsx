import type { FC } from "react";
import { interpolate } from "remotion";
import type { KineticCounterPayloadSchema } from "../../schemas/src/beat-manifest.ts";
import { seededUnitFloat } from "../../story-engine/src/deterministic.ts";
import type { z } from "zod";
import { accentColorForTone, TACTICAL_PALETTE } from "./theme.ts";

export interface KineticCounterProps {
  beatId: string;
  payload: z.infer<typeof KineticCounterPayloadSchema>;
  localFrame: number;
  beatDuration: number;
  monoFontFamily: string;
}

export const KineticCounter: FC<KineticCounterProps> = ({
  beatId,
  payload,
  localFrame,
  beatDuration,
  monoFontFamily,
}) => {
  const accent = accentColorForTone(payload.tone);
  const progress = interpolate(
    localFrame,
    [6, Math.max(18, beatDuration - 12)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  let currentInt = Math.round(
    payload.fromValue + (payload.toValue - payload.fromValue) * progress,
  );
  const isSkippingGap =
    payload.missingValue !== null && currentInt === payload.missingValue;
  if (isSkippingGap) {
    const step = payload.toValue >= payload.fromValue ? 1 : -1;
    currentInt += step;
  }

  // Deterministic subtle jitter on missing-number anomaly frames
  const jitterX = isSkippingGap
    ? (seededUnitFloat(beatId, localFrame) - 0.5) * 14
    : 0;

  const circumference = 2 * Math.PI * 190;
  const dashOffset = circumference * (1 - progress);

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
      }}
    >
      <div
        style={{
          fontFamily: monoFontFamily,
          fontSize: 26,
          letterSpacing: 3,
          color: TACTICAL_PALETTE.mutedAsh,
        }}
      >
        {payload.label}
      </div>

      <div style={{ position: "relative", width: 440, height: 440 }}>
        <svg width="440" height="440" viewBox="0 0 440 440">
          <circle
            cx="220"
            cy="220"
            r="190"
            fill="none"
            stroke={TACTICAL_PALETTE.slateGrid}
            strokeWidth="14"
          />
          <circle
            cx="220"
            cy="220"
            r="190"
            fill="none"
            stroke={isSkippingGap ? TACTICAL_PALETTE.alertCrimson : accent}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 220 220)"
          />
        </svg>

        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transform: `translateX(${jitterX}px)`,
          }}
        >
          <div
            style={{
              fontFamily: monoFontFamily,
              fontSize: 136,
              fontWeight: 700,
              lineHeight: 1,
              color: TACTICAL_PALETTE.bonePaper,
            }}
          >
            {String(currentInt).padStart(2, "0")}
          </div>
          {payload.unit ? (
            <div
              style={{
                fontFamily: monoFontFamily,
                fontSize: 26,
                letterSpacing: 2,
                color: accent,
                marginTop: 10,
              }}
            >
              {payload.unit}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

