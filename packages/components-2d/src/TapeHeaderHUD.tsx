import type { FC } from "react";
import type { TapeHudConfigSchema } from "../../schemas/src/beat-manifest.ts";
import { formatFrameTimecode } from "../../story-engine/src/deterministic.ts";
import type { z } from "zod";
import { TACTICAL_PALETTE } from "./theme.ts";

export interface TapeHeaderHUDProps {
  config: z.infer<typeof TapeHudConfigSchema>;
  frame: number;
  fps: number;
  monoFontFamily: string;
}

export const TapeHeaderHUD: FC<TapeHeaderHUDProps> = ({
  config,
  frame,
  fps,
  monoFontFamily,
}) => {
  const recVisible = Math.floor(frame / 15) % 2 === 0;
  const timecode = formatFrameTimecode(frame, fps, config.baseHour24);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 20px",
        backgroundColor: "rgba(16, 16, 24, 0.88)",
        borderBottom: `2px solid ${TACTICAL_PALETTE.slateGrid}`,
        fontFamily: monoFontFamily,
        fontSize: 21,
        letterSpacing: 1.4,
        color: TACTICAL_PALETTE.bonePaper,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            backgroundColor: TACTICAL_PALETTE.alertCrimson,
            opacity: recVisible ? 1 : 0.22,
            display: "inline-block",
          }}
        />
        <span style={{ color: TACTICAL_PALETTE.amberSignal, fontWeight: 700 }}>
          {config.archiveCode}
        </span>
        <span style={{ color: TACTICAL_PALETTE.mutedAsh }}>•</span>
        <span>{config.caseLabel}</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {config.statusTag ? (
          <span
            style={{
              padding: "2px 10px",
              borderRadius: 4,
              border: `1.5px solid ${TACTICAL_PALETTE.amberSignal}`,
              color: TACTICAL_PALETTE.amberSignal,
              fontSize: 18,
            }}
          >
            {config.statusTag}
          </span>
        ) : null}
        <span style={{ color: TACTICAL_PALETTE.mutedAsh }}>{timecode}</span>
      </div>
    </div>
  );
};

