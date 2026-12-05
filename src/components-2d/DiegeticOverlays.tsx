import type { FC } from "react";
import { interpolate, spring } from "remotion";
import type {
  AnomalyReticleOverlaySchema,
  DiegeticOverlay2DSchema,
  DiegeticPhoneOverlaySchema,
  OnomatopoeiaOverlaySchema,
} from "../schemas/beat-manifest.ts";
import { seededUnitFloat } from "../engine/deterministic.ts";
import type { z } from "zod";
import { accentColorForTone, TACTICAL_PALETTE } from "./theme.ts";

export interface OnomatopoeiaBadgeProps {
  beatId: string;
  overlay: z.infer<typeof OnomatopoeiaOverlaySchema>;
  localFrame: number;
  fps: number;
  monoFontFamily: string;
}

export const OnomatopoeiaBadge: FC<OnomatopoeiaBadgeProps> = ({
  beatId,
  overlay,
  localFrame,
  fps,
  monoFontFamily,
}) => {
  const relFrame = localFrame - overlay.startOffsetFrame;
  if (relFrame < 0 || relFrame >= overlay.durationInFrames) return null;

  const pop = spring({
    frame: relFrame,
    fps,
    config: { damping: 12, stiffness: 210, mass: 0.6 },
  });
  const fadeOut = interpolate(
    relFrame,
    [overlay.durationInFrames - 8, overlay.durationInFrames - 1],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const shakeX =
    relFrame < 10 ? Math.round((seededUnitFloat(beatId, relFrame * 3) - 0.5) * 10) : 0;
  const accent = accentColorForTone(overlay.tone);

  return (
    <div
      style={{
        position: "absolute",
        left: `${overlay.anchorX}%`,
        top: `${overlay.anchorY}%`,
        transform: `translate(-50%, -50%) translateX(${shakeX}px) scale(${0.7 + 0.3 * pop}) rotate(-4deg)`,
        opacity: fadeOut,
        backgroundColor: TACTICAL_PALETTE.voidNight,
        border: `3.5px solid ${accent}`,
        borderRadius: 10,
        padding: "10px 24px",
        fontFamily: monoFontFamily,
        fontSize: 34,
        fontWeight: 700,
        letterSpacing: 3,
        color: accent,
        boxShadow: "0 8px 24px rgba(0, 0, 0, 0.65)",
        pointerEvents: "none",
      }}
    >
      {overlay.text}
    </div>
  );
};

export interface DiegeticPhoneProps {
  beatId: string;
  overlay: z.infer<typeof DiegeticPhoneOverlaySchema>;
  localFrame: number;
  fps: number;
  monoFontFamily: string;
}

export const DiegeticPhone: FC<DiegeticPhoneProps> = ({
  beatId,
  overlay,
  localFrame,
  fps,
  monoFontFamily,
}) => {
  const relFrame = localFrame - overlay.startOffsetFrame;
  if (relFrame < 0 || relFrame >= overlay.durationInFrames) return null;

  const slideIn = spring({
    frame: relFrame,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.75 },
  });
  const vibX =
    overlay.vibrate && relFrame % 8 < 4
      ? Math.round((seededUnitFloat(beatId, relFrame * 5) - 0.5) * 8)
      : 0;
  const accent = accentColorForTone(overlay.tone);
  const slideY = Math.round((1 - slideIn) * 60);

  return (
    <div
      style={{
        position: "absolute",
        left: 38,
        bottom: 34,
        width: 248,
        borderRadius: 18,
        backgroundColor: "rgba(16, 16, 24, 0.94)",
        border: `3px solid ${accent}`,
        padding: "16px 18px",
        transform: `translateY(${slideY}px) translateX(${vibX}px)`,
        opacity: slideIn,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        boxShadow: "0 10px 28px rgba(0, 0, 0, 0.7)",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: monoFontFamily,
          fontSize: 15,
          letterSpacing: 2,
          color: TACTICAL_PALETTE.mutedAsh,
          borderBottom: `1px solid ${TACTICAL_PALETTE.slateGrid}`,
          paddingBottom: 6,
        }}
      >
        {overlay.header}
      </div>
      <div
        style={{
          fontFamily: monoFontFamily,
          fontSize: 24,
          fontWeight: 700,
          letterSpacing: 1.5,
          color: accent,
        }}
      >
        {overlay.alertText}
      </div>
    </div>
  );
};

export interface AnomalyReticleProps {
  overlay: z.infer<typeof AnomalyReticleOverlaySchema>;
  localFrame: number;
  fps: number;
  monoFontFamily: string;
}

export const AnomalyReticle: FC<AnomalyReticleProps> = ({
  overlay,
  localFrame,
  fps,
  monoFontFamily,
}) => {
  const relFrame = localFrame - overlay.startOffsetFrame;
  if (relFrame < 0 || relFrame >= overlay.durationInFrames) return null;

  const lockIn = spring({
    frame: relFrame,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.7 },
  });
  const pulse = interpolate(relFrame % 24, [0, 12, 23], [0.82, 1, 0.82], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(
    relFrame,
    [overlay.durationInFrames - 8, overlay.durationInFrames - 1],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const accent = accentColorForTone(overlay.tone);
  const size = overlay.radiusPx * 2;
  const scale = 1.28 - 0.28 * lockIn;

  return (
    <div
      style={{
        position: "absolute",
        left: `${overlay.targetX}%`,
        top: `${overlay.targetY}%`,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity: fadeOut,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        pointerEvents: "none",
      }}
    >
      <svg width={size} height={size} viewBox="0 0 160 160" style={{ opacity: pulse }}>
        <circle
          cx="80"
          cy="80"
          r="62"
          fill="rgba(16, 16, 24, 0.22)"
          stroke={accent}
          strokeWidth="3.5"
          strokeDasharray="12 8"
        />
        <path
          d="M22 46V22H46 M114 22H138V46 M22 114V138H46 M114 138H138V114"
          fill="none"
          stroke={TACTICAL_PALETTE.bonePaper}
          strokeWidth="4"
        />
        <line x1="80" y1="8" x2="80" y2="28" stroke={accent} strokeWidth="3" />
        <line x1="80" y1="132" x2="80" y2="152" stroke={accent} strokeWidth="3" />
        <line x1="8" y1="80" x2="28" y2="80" stroke={accent} strokeWidth="3" />
        <line x1="132" y1="80" x2="152" y2="80" stroke={accent} strokeWidth="3" />
      </svg>
      <div
        style={{
          backgroundColor: "rgba(16, 16, 24, 0.92)",
          border: `2.5px solid ${accent}`,
          borderRadius: 6,
          padding: "5px 14px",
          fontFamily: monoFontFamily,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: 2,
          color: accent,
          boxShadow: "0 6px 20px rgba(0, 0, 0, 0.65)",
          whiteSpace: "nowrap",
        }}
      >
        {overlay.label}
      </div>
    </div>
  );
};

export const DiegeticOverlayLayer: FC<{
  beatId: string;
  overlay?: z.infer<typeof DiegeticOverlay2DSchema>;
  localFrame: number;
  fps: number;
  monoFontFamily: string;
}> = ({ beatId, overlay, localFrame, fps, monoFontFamily }) => {
  if (!overlay) return null;
  if (overlay.type === "onomatopoeia") {
    return (
      <OnomatopoeiaBadge
        beatId={beatId}
        overlay={overlay}
        localFrame={localFrame}
        fps={fps}
        monoFontFamily={monoFontFamily}
      />
    );
  }
  if (overlay.type === "anomaly_reticle") {
    return (
      <AnomalyReticle
        overlay={overlay}
        localFrame={localFrame}
        fps={fps}
        monoFontFamily={monoFontFamily}
      />
    );
  }
  return (
    <DiegeticPhone
      beatId={beatId}
      overlay={overlay}
      localFrame={localFrame}
      fps={fps}
      monoFontFamily={monoFontFamily}
    />
  );
};

