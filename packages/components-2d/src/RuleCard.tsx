import type { FC } from "react";
import { Img, spring } from "remotion";
import type { RuleCardPayloadSchema } from "../../schemas/src/beat-manifest.ts";
import type { z } from "zod";
import { RuleProgressDots } from "./BaseElements.tsx";
import { TACTICAL_PALETTE } from "./theme.ts";

export interface RuleCardProps {
  payload: z.infer<typeof RuleCardPayloadSchema>;
  localFrame: number;
  fps: number;
  iconUrl?: string;
  sansFontFamily: string;
  monoFontFamily: string;
}

export const RuleCard: FC<RuleCardProps> = ({
  payload,
  localFrame,
  fps,
  iconUrl,
  sansFontFamily,
  monoFontFamily,
}) => {
  const accent =
    payload.severity === "critical"
      ? TACTICAL_PALETTE.alertCrimson
      : payload.severity === "observation"
        ? TACTICAL_PALETTE.gardenMoss
        : TACTICAL_PALETTE.amberSignal;

  const reveal = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 150, mass: 0.85 },
  });

  const paddedNum = String(payload.ruleNumber).padStart(2, "0");

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "44px 52px",
      }}
    >
      <RuleProgressDots
        totalRules={payload.totalRules}
        completedRules={payload.completedRules}
        activeRuleNumber={payload.ruleNumber}
        localFrame={localFrame}
        accentColor={accent}
      />

      <div
        style={{
          backgroundColor: TACTICAL_PALETTE.voidNight,
          border: `3px solid ${accent}`,
          borderRadius: 18,
          padding: "42px 40px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
          transform: `scale(${0.92 + 0.08 * reveal})`,
          opacity: reveal,
        }}
      >
        <div
          style={{
            fontFamily: monoFontFamily,
            fontSize: 26,
            letterSpacing: 3,
            color: accent,
            fontWeight: 700,
          }}
        >
          RULE {paddedNum} • {payload.severity.toUpperCase()}
        </div>

        {iconUrl ? (
          <Img src={iconUrl} style={{ width: 112, height: 112 }} />
        ) : null}

        <div
          style={{
            fontFamily: sansFontFamily,
            fontSize: 64,
            fontWeight: 700,
            color: TACTICAL_PALETTE.bonePaper,
            letterSpacing: 1.5,
            textAlign: "center",
          }}
        >
          {payload.keyword}
        </div>

        <div
          style={{
            fontFamily: monoFontFamily,
            fontSize: 28,
            color: TACTICAL_PALETTE.mutedAsh,
            letterSpacing: 1.5,
            textAlign: "center",
          }}
        >
          {payload.summaryShort}
        </div>
      </div>

      <div
        style={{
          fontFamily: monoFontFamily,
          fontSize: 20,
          color: TACTICAL_PALETTE.mutedAsh,
          textAlign: "center",
          letterSpacing: 2,
        }}
      >
        PROTOCOL STEP {paddedNum}/{String(payload.totalRules).padStart(2, "0")}
      </div>
    </div>
  );
};

