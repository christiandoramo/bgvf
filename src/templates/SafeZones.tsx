import type { FC, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { TACTICAL_PALETTE } from "../components-2d/theme.ts";
import { BG_150_SAFE_ZONES } from "./safe-zones.ts";

export interface SafeZonesProps {
  children: ReactNode;
  showGuides?: boolean;
  monoFontFamily?: string;
}

export const SafeZones: FC<SafeZonesProps> = ({
  children,
  showGuides = false,
  monoFontFamily = "monospace",
}) => {
  const { outerPadding, contentBox, bands } = BG_150_SAFE_ZONES;
  const gapPx = (contentBox.heightPx - (bands.topCaptionGridHeightPx + bands.mainVisualAreaHeightPx + bands.bottomCaptionGridHeightPx + bands.progressIndicatorHeightPx)) / 3;
  const stageTopY = outerPadding.topPx + bands.topCaptionGridHeightPx + gapPx;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: TACTICAL_PALETTE.voidNight,
        padding: `${outerPadding.topPx}px ${outerPadding.rightPx}px ${outerPadding.bottomPx}px ${outerPadding.leftPx}px`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {children}

      {showGuides ? (
        <svg
          width={BG_150_SAFE_ZONES.canvasWidthPx}
          height={BG_150_SAFE_ZONES.canvasHeightPx}
          viewBox={`0 0 ${BG_150_SAFE_ZONES.canvasWidthPx} ${BG_150_SAFE_ZONES.canvasHeightPx}`}
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 50,
          }}
        >
          {/* Outer Safe Content Box (960 x 1844) */}
          <rect
            x={contentBox.xPx}
            y={contentBox.yPx}
            width={contentBox.widthPx}
            height={contentBox.heightPx}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeDasharray="10 6"
          />
          {/* Central Visual Stage Safe Boundary */}
          <rect
            x={contentBox.xPx + 24}
            y={stageTopY + bands.tapeHeaderHeightPx + 18}
            width={contentBox.widthPx - 48}
            height={bands.stageBodyHeightPx - 36}
            fill="none"
            stroke={TACTICAL_PALETTE.amberSignal}
            strokeWidth="1.8"
            strokeDasharray="6 6"
            opacity="0.85"
          />
          <text
            x={contentBox.xPx + 12}
            y={contentBox.yPx - 10}
            fill="#38bdf8"
            fontSize="16"
            fontFamily={monoFontFamily}
          >
            BG-150 SAFE ZONE • 960x1844
          </text>
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

