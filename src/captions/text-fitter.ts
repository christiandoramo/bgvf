import type { CaptionCue } from "../schemas/beat-manifest.ts";
import { ALL_LANGUAGE_CODES, type LanguageCode } from "../schemas/video-spec.ts";
import {
  CAPTION_TYPOGRAPHY_DEFAULTS,
  resolveLanguageTypography,
} from "./font-resolver.ts";

/**
 * Orçamento geométrico oficial de cada célula da grade 8+8 (BG-150 — D-026):
 * - Largura útil da faixa: 960 px (1080 - 60*2), 2 colunas (gap 8 px) -> célula externa 476 px
 * - Altura da faixa: 444 px, 4 linhas (gap 8 px) -> célula externa 105 px
 * - Descontando padding (10 px * 2), badge de código (~54 px) e gap (8 px): ~394 px úteis x 91 px altura
 * - A 19 px (line-height 1.22 -> ~23.2 px/linha), 3 linhas ocupam ~70 px com margem segura para diacríticos.
 */
export const CAPTION_CELL_BUDGET = {
  usableWidthPx: 392,
  usableHeightPx: 91,
  maxLinesPerCell: 3,
  latinFontSizePx: CAPTION_TYPOGRAPHY_DEFAULTS.latinFontSizePx,
  complexScriptFontSizePx: CAPTION_TYPOGRAPHY_DEFAULTS.complexScriptFontSizePx,
  lineHeight: CAPTION_TYPOGRAPHY_DEFAULTS.lineHeight,
} as const;

const COMBINING_MARK_REGEX = /[\u0300-\u036F\u064B-\u065F\u0670\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962-\u0963\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/;
const CJK_FULLWIDTH_REGEX = /[\u3000-\u30FF\u3400-\u9FFF\uAC00-\uD7AF\uFF00-\uFFEF]/;
const ARABIC_REGEX = /[\u0600-\u06FF]/;
const DEVANAGARI_REGEX = /[\u0900-\u097F]/;
const THAI_REGEX = /[\u0E00-\u0E7F]/;

export function fontSizeForCaptionLanguage(code: LanguageCode): number {
  return resolveLanguageTypography(code).fontSizePx;
}

function estimateCharWidthPx(ch: string, fontSizePx: number): number {
  if (ch === " ") return fontSizePx * 0.28;
  if (COMBINING_MARK_REGEX.test(ch)) return 0;
  if (CJK_FULLWIDTH_REGEX.test(ch)) return fontSizePx * 1.03;
  if (DEVANAGARI_REGEX.test(ch)) return fontSizePx * 0.64;
  if (THAI_REGEX.test(ch)) return fontSizePx * 0.60;
  if (ARABIC_REGEX.test(ch)) return fontSizePx * 0.54;
  if (/[ilI1.,':;!|()\[\]\/\\]/.test(ch)) return fontSizePx * 0.34;
  if (/[mwMW@#%&]/.test(ch)) return fontSizePx * 0.84;
  if (/[A-ZА-ЯЁ]/.test(ch)) return fontSizePx * 0.66;
  return fontSizePx * 0.55;
}

function measureRunWidthPx(run: string, fontSizePx: number): number {
  let width = 0;
  for (const ch of run) {
    width += estimateCharWidthPx(ch, fontSizePx);
  }
  return width;
}

export function estimateWrappedLines(
  text: string,
  code: LanguageCode,
  maxWidthPx: number = CAPTION_CELL_BUDGET.usableWidthPx,
): number {
  const clean = text.trim().replace(/\s+/g, " ");
  if (!clean) return 0;

  const fontSizePx = fontSizeForCaptionLanguage(code);

  // CJK (zh-CN, ja) e tailandês (th) quebram sem depender de espaços entre palavras
  if (code === "zh-CN" || code === "ja" || code === "th") {
    let lines = 1;
    let lineWidth = 0;
    for (const ch of clean) {
      const w = estimateCharWidthPx(ch, fontSizePx);
      if (lineWidth + w > maxWidthPx && lineWidth > 0) {
        lines += 1;
        lineWidth = w;
      } else {
        lineWidth += w;
      }
    }
    return lines;
  }

  // Idiomas separados por espaço (Latin, Cyrillic, Arabic RTL, Hindi, Korean)
  const words = clean.split(" ");
  const spaceWidth = estimateCharWidthPx(" ", fontSizePx);
  let lines = 1;
  let lineWidth = 0;

  for (const word of words) {
    const wordWidth = measureRunWidthPx(word, fontSizePx);
    if (lineWidth === 0) {
      if (wordWidth <= maxWidthPx) {
        lineWidth = wordWidth;
      } else {
        const extraLines = Math.ceil(wordWidth / maxWidthPx);
        lines += extraLines - 1;
        lineWidth = wordWidth % maxWidthPx || maxWidthPx;
      }
    } else if (lineWidth + spaceWidth + wordWidth <= maxWidthPx) {
      lineWidth += spaceWidth + wordWidth;
    } else {
      lines += 1;
      if (wordWidth <= maxWidthPx) {
        lineWidth = wordWidth;
      } else {
        const extraLines = Math.ceil(wordWidth / maxWidthPx);
        lines += extraLines - 1;
        lineWidth = wordWidth % maxWidthPx || maxWidthPx;
      }
    }
  }

  return lines;
}

export interface CaptionOverflowViolation {
  readonly cueId: string;
  readonly languageCode: LanguageCode;
  readonly estimatedLines: number;
  readonly maxLines: number;
  readonly text: string;
}

export interface CaptionLayoutAuditResult {
  readonly ok: boolean;
  readonly totalCellsChecked: number;
  readonly maxLinesObserved: number;
  readonly violations: readonly CaptionOverflowViolation[];
}

export function auditCaptionLayoutOverflow(
  captions: readonly CaptionCue[],
  maxLines: number = CAPTION_CELL_BUDGET.maxLinesPerCell,
): CaptionLayoutAuditResult {
  const violations: CaptionOverflowViolation[] = [];
  let totalCellsChecked = 0;
  let maxLinesObserved = 0;

  for (const cue of captions) {
    for (const code of ALL_LANGUAGE_CODES) {
      const text = cue.translations[code];
      const estimatedLines = estimateWrappedLines(text, code);
      totalCellsChecked += 1;
      if (estimatedLines > maxLinesObserved) {
        maxLinesObserved = estimatedLines;
      }
      if (estimatedLines > maxLines) {
        violations.push({
          cueId: cue.cueId,
          languageCode: code,
          estimatedLines,
          maxLines,
          text,
        });
      }
    }
  }

  return {
    ok: violations.length === 0,
    totalCellsChecked,
    maxLinesObserved,
    violations,
  };
}

