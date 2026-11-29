import type { FC } from "react";
import { interpolate } from "remotion";
import type { CutawayFloorplanPayloadSchema } from "../../schemas/src/beat-manifest.ts";
import type { z } from "zod";
import { TACTICAL_PALETTE } from "./theme.ts";

export interface CutawayFloorplanProps {
  payload: z.infer<typeof CutawayFloorplanPayloadSchema>;
  localFrame: number;
  beatDuration: number;
  monoFontFamily: string;
}

export const CutawayFloorplan: FC<CutawayFloorplanProps> = ({
  payload,
  localFrame,
  beatDuration,
  monoFontFamily,
}) => {
  const pathProgress = interpolate(
    localFrame,
    [8, Math.max(24, Math.floor(beatDuration * 0.65))],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const anomalyPulse = interpolate(
    localFrame % 30,
    [0, 15, 29],
    [0.5, 1, 0.5],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Blueprint coordinate space: 0..100 mapped into 760x560 drawing box
  const mapX = (x: number) => 60 + (x / 100) * 760;
  const mapY = (y: number) => 60 + (y / 100) * 560;
  const mapW = (w: number) => (w / 100) * 760;
  const mapH = (h: number) => (h / 100) * 560;

  const polylinePoints = payload.pathPoints
    .map(([px, py]) => `${mapX(px)},${mapY(py)}`)
    .join(" ");

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 24px",
      }}
    >
      <svg width="880" height="680" viewBox="0 0 880 680" aria-label={payload.floorLabel}>
        <defs>
          <pattern id="bgvf-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke={TACTICAL_PALETTE.slateGrid}
              strokeWidth="1"
              opacity="0.55"
            />
          </pattern>
          <pattern id="bgvf-void-hatch" width="24" height="24" patternUnits="userSpaceOnUse">
            <rect width="24" height="24" fill={TACTICAL_PALETTE.voidNight} />
            <path
              d="M0 24L24 0M-6 6L6 -6M18 30L30 18"
              stroke={TACTICAL_PALETTE.alertCrimson}
              strokeWidth="2.5"
              opacity="0.6"
            />
          </pattern>
        </defs>

        <rect
          x="24"
          y="24"
          width="832"
          height="632"
          rx="12"
          fill="url(#bgvf-grid)"
          stroke={TACTICAL_PALETTE.slateGrid}
          strokeWidth="2"
        />

        <text
          x="48"
          y="62"
          fill={TACTICAL_PALETTE.amberSignal}
          fontFamily={monoFontFamily}
          fontSize="24"
          fontWeight="700"
          letterSpacing="2"
        >
          {payload.floorLabel}
        </text>

        {/* Rooms */}
        {payload.rooms.map((room) => {
          const rx = mapX(room.x);
          const ry = mapY(room.y);
          const rw = mapW(room.width);
          const rh = mapH(room.height);

          const isVoid = room.variant === "void_air";
          const isAnomaly = room.variant === "anomaly";
          const stroke = isVoid || isAnomaly
            ? TACTICAL_PALETTE.alertCrimson
            : room.variant === "corridor"
              ? TACTICAL_PALETTE.amberSignal
              : TACTICAL_PALETTE.bonePaper;
          const fill = isVoid
            ? "url(#bgvf-void-hatch)"
            : isAnomaly
              ? "rgba(217, 72, 84, 0.16)"
              : room.variant === "corridor"
                ? "rgba(240, 199, 94, 0.08)"
                : "rgba(44, 44, 62, 0.55)";

          return (
            <g key={room.id}>
              <rect
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                fill={fill}
                stroke={stroke}
                strokeWidth={isVoid || isAnomaly ? 4 : 3}
                strokeDasharray={isVoid ? "10 6" : undefined}
                opacity={isAnomaly ? anomalyPulse : 1}
              />
              <text
                x={rx + rw / 2}
                y={ry + rh / 2 + 8}
                textAnchor="middle"
                fill={isVoid || isAnomaly ? TACTICAL_PALETTE.alertCrimson : TACTICAL_PALETTE.bonePaper}
                fontFamily={monoFontFamily}
                fontSize="22"
                fontWeight="700"
                letterSpacing="1.5"
              >
                {room.label}
              </text>
            </g>
          );
        })}

        {/* Trajectory Path */}
        {payload.pathPoints.length >= 2 ? (
          <polyline
            points={polylinePoints}
            fill="none"
            stroke={TACTICAL_PALETTE.amberSignal}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset={100 * (1 - pathProgress)}
          />
        ) : null}

        {/* Markers */}
        {payload.markers.map((m) => {
          const cx = mapX(m.x);
          const cy = mapY(m.y);
          const color =
            m.role === "protagonist"
              ? TACTICAL_PALETTE.gardenMoss
              : m.role === "door_anomaly" || m.role === "threat"
                ? TACTICAL_PALETTE.alertCrimson
                : TACTICAL_PALETTE.amberSignal;

          return (
            <g key={m.id} transform={`translate(${cx}, ${cy})`}>
              {m.role === "protagonist" ? (
                <g transform={`rotate(${m.rotationDeg})`}>
                  <polygon
                    points="0,-46 -26,-8 26,-8"
                    fill={TACTICAL_PALETTE.amberSignal}
                    opacity="0.26"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="13"
                    fill={color}
                    stroke={TACTICAL_PALETTE.bonePaper}
                    strokeWidth="3"
                  />
                </g>
              ) : m.role === "door_anomaly" ? (
                <g opacity={anomalyPulse}>
                  <rect
                    x="-24"
                    y="-8"
                    width="48"
                    height="16"
                    rx="3"
                    fill={TACTICAL_PALETTE.ps1WoodDark}
                    stroke={TACTICAL_PALETTE.alertCrimson}
                    strokeWidth="4"
                  />
                  <circle cx="0" cy="0" r="24" fill="none" stroke={TACTICAL_PALETTE.alertCrimson} strokeWidth="2.5" />
                </g>
              ) : (
                <polygon
                  points="0,-16 16,0 0,16 -16,0"
                  fill={color}
                  stroke={TACTICAL_PALETTE.bonePaper}
                  strokeWidth="2.5"
                />
              )}

              {m.label ? (
                <text
                  x="0"
                  y="36"
                  textAnchor="middle"
                  fill={TACTICAL_PALETTE.bonePaper}
                  fontFamily={monoFontFamily}
                  fontSize="19"
                  fontWeight="700"
                >
                  {m.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

