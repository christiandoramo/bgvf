import type { LanguageCode } from "../schemas/video-spec.ts";

export const BGVF_FONT_FAMILIES = {
  latinCyrillic: "BGVF Noto Sans",
  arabic: "BGVF Noto Sans Arabic",
  devanagari: "BGVF Noto Sans Devanagari",
  thai: "BGVF Noto Sans Thai",
  cjkSc: "BGVF Noto Sans CJK SC",
  cjkJp: "BGVF Noto Sans CJK JP",
  cjkKr: "BGVF Noto Sans CJK KR",
  mono: "BGVF Noto Mono",
} as const;

export type ScriptCategory =
  | "latin"
  | "cyrillic"
  | "arabic"
  | "devanagari"
  | "thai"
  | "cjk-sc"
  | "cjk-jp"
  | "cjk-kr";

export interface LanguageTypographyProfile {
  readonly code: LanguageCode;
  readonly script: ScriptCategory;
  readonly direction: "ltr" | "rtl";
  readonly fontFamily: string;
  readonly fontSizePx: number;
  readonly lineHeight: number;
  readonly wordBreak: "normal" | "break-all";
  readonly textAlign: "left" | "right";
  readonly unicodeBidi: "normal" | "plaintext";
}

export const CAPTION_TYPOGRAPHY_DEFAULTS = {
  latinFontSizePx: 19,
  complexScriptFontSizePx: 18.5,
  lineHeight: 1.22,
} as const;

export function fontFamilyForLanguage(code: LanguageCode): string {
  switch (code) {
    case "ar":
      return `"${BGVF_FONT_FAMILIES.arabic}", "${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
    case "hi":
      return `"${BGVF_FONT_FAMILIES.devanagari}", "${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
    case "th":
      return `"${BGVF_FONT_FAMILIES.thai}", "${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
    case "zh-CN":
      return `"${BGVF_FONT_FAMILIES.cjkSc}", "${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
    case "ja":
      return `"${BGVF_FONT_FAMILIES.cjkJp}", "${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
    case "ko":
      return `"${BGVF_FONT_FAMILIES.cjkKr}", "${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
    default:
      return `"${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
  }
}

export function scriptForLanguage(code: LanguageCode): ScriptCategory {
  switch (code) {
    case "ar":
      return "arabic";
    case "hi":
      return "devanagari";
    case "th":
      return "thai";
    case "zh-CN":
      return "cjk-sc";
    case "ja":
      return "cjk-jp";
    case "ko":
      return "cjk-kr";
    case "ru":
      return "cyrillic";
    default:
      return "latin";
  }
}

export function resolveLanguageTypography(code: LanguageCode): LanguageTypographyProfile {
  const script = scriptForLanguage(code);
  const isRtl = code === "ar";
  const isComplex =
    code === "ar" ||
    code === "hi" ||
    code === "th" ||
    code === "zh-CN" ||
    code === "ja" ||
    code === "ko";
  const isNoSpaceBreak = code === "zh-CN" || code === "ja" || code === "th";

  return {
    code,
    script,
    direction: isRtl ? "rtl" : "ltr",
    fontFamily: fontFamilyForLanguage(code),
    fontSizePx: isComplex
      ? CAPTION_TYPOGRAPHY_DEFAULTS.complexScriptFontSizePx
      : CAPTION_TYPOGRAPHY_DEFAULTS.latinFontSizePx,
    lineHeight: CAPTION_TYPOGRAPHY_DEFAULTS.lineHeight,
    wordBreak: isNoSpaceBreak ? "break-all" : "normal",
    textAlign: isRtl ? "right" : "left",
    unicodeBidi: isRtl ? "plaintext" : "normal",
  };
}

