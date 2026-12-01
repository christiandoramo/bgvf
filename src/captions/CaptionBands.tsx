import type { FC } from "react";
import { TACTICAL_PALETTE } from "../components-2d/theme.ts";
import { LANGUAGE_BANDS, type LanguageCode } from "../schemas/video-spec.ts";
import { resolveLanguageTypography } from "./font-resolver.ts";

export interface CaptionBandGridProps {
  codes: readonly LanguageCode[];
  translations: Record<LanguageCode, string> | null;
  monoFontFamily: string;
}

export const CaptionBandGrid: FC<CaptionBandGridProps> = ({
  codes,
  translations,
  monoFontFamily,
}) => {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "repeat(4, 1fr)",
        gap: 8,
        height: 444,
        width: "100%",
      }}
    >
      {codes.map((code) => {
        const typo = resolveLanguageTypography(code);
        const text = translations ? translations[code] : "";
        return (
          <div
            key={code}
            dir={typo.direction}
            style={{
              backgroundColor: TACTICAL_PALETTE.stageShadow,
              border: `2px solid ${TACTICAL_PALETTE.slateGrid}`,
              borderRadius: 8,
              padding: "6px 10px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              overflow: "hidden",
              fontFamily: typo.fontFamily,
              fontSize: typo.fontSizePx,
              lineHeight: typo.lineHeight,
              color: TACTICAL_PALETTE.bonePaper,
              textAlign: typo.textAlign,
            }}
          >
            <span
              dir="ltr"
              style={{
                fontFamily: monoFontFamily,
                fontSize: 13,
                color: TACTICAL_PALETTE.amberSignal,
                backgroundColor: "rgba(240, 199, 94, 0.12)",
                border: `1px solid rgba(240, 199, 94, 0.35)`,
                borderRadius: 4,
                padding: "1px 5px",
                flexShrink: 0,
              }}
            >
              {code}
            </span>
            <span
              style={{
                flex: 1,
                overflow: "hidden",
                wordBreak: typo.wordBreak,
                overflowWrap: "break-word",
                unicodeBidi: typo.unicodeBidi,
              }}
            >
              {text}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const TopCaptionGrid: FC<{
  translations: Record<LanguageCode, string> | null;
  monoFontFamily: string;
}> = ({ translations, monoFontFamily }) => (
  <CaptionBandGrid
    codes={LANGUAGE_BANDS.top}
    translations={translations}
    monoFontFamily={monoFontFamily}
  />
);

export const BottomCaptionGrid: FC<{
  translations: Record<LanguageCode, string> | null;
  monoFontFamily: string;
}> = ({ translations, monoFontFamily }) => (
  <CaptionBandGrid
    codes={LANGUAGE_BANDS.bottom}
    translations={translations}
    monoFontFamily={monoFontFamily}
  />
);

