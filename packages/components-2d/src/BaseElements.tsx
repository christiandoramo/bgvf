import type { FC, ReactNode } from "react";
import { Img, interpolate, spring } from "remotion";
import type { TitleCardPayloadSchema } from "../../schemas/src/beat-manifest.ts";
import type { z } from "zod";
import { accentColorForTone, TACTICAL_PALETTE } from "./theme.ts";

export interface TacticalPanelProps {
  header?: ReactNode;
  children: ReactNode;
  accentColor?: string;
}

export const TacticalPanel: FC<TacticalPanelProps> = ({
  header,
  children,
  accentColor = TACTICAL_PALETTE.amberSignal,
}) => {
  return (
    <div
      style={{
        position: "relative",
        flex: 1,
        display: "flex",
        flexDirection: "column",
        backgroundColor: TACTICAL_PALETTE.stageShadow,
        border: `2px solid ${TACTICAL_PALETTE.slateGrid}`,
        borderRadius: 16,
        overflow: "hidden",
      }}
    >
      {header}
      <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Tactical corner brackets inside stage body (never colliding with TapeHeaderHUD) */}
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 940 720"
          preserveAspectRatio="none"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <path
            d="M20 48V20H48 M892 20H920V48 M20 672V700H48 M892 700H920V672"
            stroke={accentColor}
            strokeWidth="3.5"
            fill="none"
            opacity="0.85"
          />
        </svg>
        {children}
      </div>
    </div>
  );
};

export interface ProgressBarProps {
  frame: number;
  durationInFrames: number;
  beatBoundaries: readonly number[];
}

export const ProgressBar: FC<ProgressBarProps> = ({
  frame,
  durationInFrames,
  beatBoundaries,
}) => {
  const ratio = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <svg width="960" height="16" viewBox="0 0 960 16" aria-label="Timeline progress">
      <rect x="0" y="4" width="960" height="8" rx="4" fill={TACTICAL_PALETTE.slateGrid} />
      <rect
        x="0"
        y="4"
        width={Math.max(8, 960 * ratio)}
        height="8"
        rx="4"
        fill={TACTICAL_PALETTE.amberSignal}
      />
      {beatBoundaries.map((boundaryFrame) => {
        const x = (boundaryFrame / Math.max(1, durationInFrames)) * 960;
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

export interface RuleProgressDotsProps {
  totalRules: number;
  completedRules: number;
  activeRuleNumber: number;
  localFrame: number;
  accentColor: string;
}

export const RuleProgressDots: FC<RuleProgressDotsProps> = ({
  totalRules,
  completedRules,
  activeRuleNumber,
  localFrame,
  accentColor,
}) => {
  const pulse = interpolate(
    localFrame % 30,
    [0, 15, 29],
    [0.65, 1, 0.65],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, justifyContent: "center" }}>
      {Array.from({ length: totalRules }, (_, idx) => {
        const num = idx + 1;
        const isActive = num === activeRuleNumber;
        const isDone = num <= completedRules && !isActive;
        const fill = isActive
          ? accentColor
          : isDone
            ? TACTICAL_PALETTE.gardenMoss
            : TACTICAL_PALETTE.slateGrid;
        return (
          <div
            key={num}
            style={{
              width: isActive ? 34 : 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: fill,
              opacity: isActive ? pulse : 1,
              border: `2px solid ${isActive ? TACTICAL_PALETTE.bonePaper : "transparent"}`,
            }}
          />
        );
      })}
    </div>
  );
};

export interface TitleCardProps {
  payload: z.infer<typeof TitleCardPayloadSchema>;
  localFrame: number;
  fps: number;
  iconUrl?: string;
  sansFontFamily: string;
  monoFontFamily: string;
}

export const TitleCard: FC<TitleCardProps> = ({
  payload,
  localFrame,
  fps,
  iconUrl,
  sansFontFamily,
  monoFontFamily,
}) => {
  const accent = accentColorForTone(payload.accentTone);
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 140, mass: 0.8 },
  });
  const lineWidth = interpolate(localFrame, [0, 22], [0, 420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 40,
        gap: 24,
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: monoFontFamily,
          fontSize: 24,
          letterSpacing: 3,
          color: accent,
          padding: "6px 18px",
          border: `2px solid ${accent}`,
          borderRadius: 6,
          opacity: enter,
        }}
      >
        {payload.eyebrow}
      </div>

      {iconUrl ? (
        <Img
          src={iconUrl}
          style={{
            width: 132,
            height: 132,
            transform: `scale(${0.82 + 0.18 * enter})`,
            opacity: enter,
          }}
        />
      ) : null}

      <div
        style={{
          fontFamily: sansFontFamily,
          fontWeight: 700,
          fontSize: 74,
          lineHeight: 1.08,
          letterSpacing: 1.5,
          color: TACTICAL_PALETTE.bonePaper,
          transform: `translateY(${(1 - enter) * 22}px)`,
          opacity: enter,
        }}
      >
        {payload.headline}
      </div>

      <div
        style={{
          width: lineWidth,
          height: 4,
          backgroundColor: accent,
          borderRadius: 2,
        }}
      />

      {payload.subline ? (
        <div
          style={{
            fontFamily: monoFontFamily,
            fontSize: 30,
            letterSpacing: 2,
            color: TACTICAL_PALETTE.mutedAsh,
            opacity: enter,
          }}
        >
          {payload.subline}
        </div>
      ) : null}
    </div>
  );
};

