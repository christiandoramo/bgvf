import type { FC } from "react";
import { interpolate, spring } from "remotion";
import type {
  DiegeticOverlay2DSchema,
  DiegeticPhoneOverlaySchema,
  OnomatopoeiaOverlaySchema,
} from "../../schemas/src/beat-manifest.ts";
import { seededUnitFloat } from "../../story-engine/src/deterministic.ts";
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

