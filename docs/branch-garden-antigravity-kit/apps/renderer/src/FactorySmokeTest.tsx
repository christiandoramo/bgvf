import type { FC } from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

export const FactorySmokeTest: FC = () => {
  const frame = useCurrentFrame();
  const pulse = interpolate(frame, [0, 30, 60, 90, 120, 149], [0.35, 1, 0.55, 1, 0.55, 0.9], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const progress = interpolate(frame, [0, 149], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#101018", overflow: "hidden" }}>
      <Audio src={staticFile("audio/smoke-tone.wav")} volume={0.12} />
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
        aria-label="Deterministic render test"
      >
        <rect x="42" y="42" width="996" height="1836" rx="20" fill="none" stroke="#6b6b80" strokeWidth="4" />
        <rect x="170" y="350" width="740" height="740" rx="48" fill="#191927" stroke="#414153" strokeWidth="4" />
        <circle cx="540" cy="720" r="230" fill="#252536" stroke="#f0c75e" strokeWidth="8" opacity={pulse} />
        <circle cx="540" cy="720" r="150" fill="none" stroke="#f0c75e" strokeWidth="18" opacity={pulse} />
        <path d="M540 500 C430 580 430 860 540 940 C650 860 650 580 540 500Z" fill="#f0c75e" opacity={pulse * 0.8} />
        <path d="M540 570 L540 870" stroke="#101018" strokeWidth="12" strokeLinecap="round" />
        <rect x="150" y="1510" width="780" height="16" rx="8" fill="#333342" />
        <rect x="150" y="1510" width={780 * (progress / 100)} height="16" rx="8" fill="#f0c75e" />
        <g fill="#77778b" opacity="0.8">
          <circle cx="240" cy="1320" r="12" />
          <circle cx="320" cy="1320" r="12" />
          <circle cx="400" cy="1320" r="12" />
          <circle cx="480" cy="1320" r="12" />
          <circle cx="560" cy="1320" r="12" />
          <circle cx="640" cy="1320" r="12" />
          <circle cx="720" cy="1320" r="12" />
          <circle cx="800" cy="1320" r="12" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
