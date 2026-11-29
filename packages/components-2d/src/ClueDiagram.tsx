import type { FC } from "react";
import { Img, interpolate } from "remotion";
import type { ClueDiagramPayloadSchema } from "../../schemas/src/beat-manifest.ts";
import type { z } from "zod";
import { TACTICAL_PALETTE } from "./theme.ts";

export interface ClueDiagramProps {
  payload: z.infer<typeof ClueDiagramPayloadSchema>;
  localFrame: number;
  iconResolver: (assetId?: string) => string | undefined;
  monoFontFamily: string;
}

export const ClueDiagram: FC<ClueDiagramProps> = ({
  payload,
  localFrame,
  iconResolver,
  monoFontFamily,
}) => {
  const cx = 440;
  const cy = 340;
  const radius = 235;
  const centralIcon = iconResolver(payload.centralIconAssetId);

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      <div style={{ position: "relative", width: 880, height: 680 }}>
        <svg width="880" height="680" viewBox="0 0 880 680">
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={TACTICAL_PALETTE.slateGrid}
            strokeWidth="2"
            strokeDasharray="8 8"
          />

          {payload.nodes.map((node, index) => {
            const rad = ((node.angleDeg - 90) * Math.PI) / 180;
            const nx = cx + Math.cos(rad) * radius;
            const ny = cy + Math.sin(rad) * radius;
            const lineReveal = interpolate(
              localFrame,
              [index * 8, index * 8 + 18],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );

            return (
              <line
                key={node.id}
                x1={cx}
                y1={cy}
                x2={cx + (nx - cx) * lineReveal}
                y2={cy + (ny - cy) * lineReveal}
                stroke={
                  node.highlight
                    ? TACTICAL_PALETTE.alertCrimson
                    : TACTICAL_PALETTE.amberSignal
                }
                strokeWidth={node.highlight ? 4 : 2.5}
              />
            );
          })}
        </svg>

        {/* Central Hub */}
        <div
          style={{
            position: "absolute",
            left: cx - 92,
            top: cy - 92,
            width: 184,
            height: 184,
            borderRadius: "50%",
            backgroundColor: TACTICAL_PALETTE.voidNight,
            border: `4px solid ${TACTICAL_PALETTE.amberSignal}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {centralIcon ? (
            <Img src={centralIcon} style={{ width: 76, height: 76 }} />
          ) : null}
          <span
            style={{
              fontFamily: monoFontFamily,
              fontSize: 19,
              fontWeight: 700,
              color: TACTICAL_PALETTE.bonePaper,
              textAlign: "center",
            }}
          >
            {payload.centralLabel}
          </span>
        </div>

        {/* Radial Clue Nodes */}
        {payload.nodes.map((node, index) => {
          const rad = ((node.angleDeg - 90) * Math.PI) / 180;
          const nx = cx + Math.cos(rad) * radius;
          const ny = cy + Math.sin(rad) * radius;
          const nodeOpacity = interpolate(
            localFrame,
            [index * 8 + 8, index * 8 + 20],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          const icon = iconResolver(node.iconAssetId);
          const borderCol = node.highlight
            ? TACTICAL_PALETTE.alertCrimson
            : TACTICAL_PALETTE.slateGrid;

          return (
            <div
              key={node.id}
              style={{
                position: "absolute",
                left: nx - 90,
                top: ny - 54,
                width: 180,
                height: 108,
                borderRadius: 12,
                backgroundColor: TACTICAL_PALETTE.voidNight,
                border: `3px solid ${borderCol}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                opacity: nodeOpacity,
              }}
            >
              {icon ? <Img src={icon} style={{ width: 42, height: 42 }} /> : null}
              <span
                style={{
                  fontFamily: monoFontFamily,
                  fontSize: 20,
                  fontWeight: 700,
                  color: node.highlight
                    ? TACTICAL_PALETTE.alertCrimson
                    : TACTICAL_PALETTE.bonePaper,
                  textAlign: "center",
                }}
              >
                {node.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

