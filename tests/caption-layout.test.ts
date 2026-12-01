import { describe, expect, it } from "vitest";
import {
  auditCaptionLayoutOverflow,
  CAPTION_CELL_BUDGET,
  estimateWrappedLines,
} from "../src/captions/text-fitter.ts";
import { ALL_LANGUAGE_CODES, type LanguageCode } from "../src/schemas/video-spec.ts";

function makeCue(overrides: Partial<Record<LanguageCode, string>> = {}) {
  const translations = Object.fromEntries(
    ALL_LANGUAGE_CODES.map((code) => [code, overrides[code] ?? "Short cue text."]),
  ) as Record<LanguageCode, string>;

  return {
    cueId: "c01_test",
    startFrame: 0,
    endFrame: 90,
    translations,
  };
}

describe("16-Language Caption Layout & Overflow Gate (D-026)", () => {
  it("aprova legendas curtas nos 16 idiomas (incluindo RTL árabe, CJK, Hindi e Tailandês)", () => {
    const res = auditCaptionLayoutOverflow([
      makeCue({
        en: "First, seal your bedroom door. Do it silently.",
        "zh-CN": "首先，关紧卧室门。不要发出声音。",
        hi: "पहले, अपने कमरे का दरवाज़ा चुपचाप बंद करें।",
        ar: "أولاً، أغلق باب غرفتك بصمت تام.",
        ja: "まず、寝室のドアを静かに閉めて。",
        ko: "먼저 침실 문을 조용히 닫으세요.",
        th: "อย่างแรก ปิดประตูห้องนอนให้เงียบที่สุด",
        de: "Verschließe zuerst leise deine Schlafzimmertür.",
        ru: "Сначала тихо заприте дверь своей спальни.",
        "pt-BR": "Primeiro, tranque a porta do quarto em silêncio.",
      }),
    ]);

    expect(res.ok).toBe(true);
    expect(res.totalCellsChecked).toBe(16);
    expect(res.maxLinesObserved).toBeLessThanOrEqual(CAPTION_CELL_BUDGET.maxLinesPerCell);
  });

  it("bloqueia automaticamente overflow quando qualquer idioma excede 3 linhas na célula", () => {
    const tooLongGerman =
      "Wenn du schwere Schritte hörst, die genau vor deiner geschlossenen Schlafzimmertür plötzlich stehen bleiben, verstecke dich sofort unter dem Bett und halte den Mund zu.";
    const res = auditCaptionLayoutOverflow([makeCue({ de: tooLongGerman })]);

    expect(res.ok).toBe(false);
    expect(res.violations).toHaveLength(1);
    expect(res.violations[0].languageCode).toBe("de");
    expect(res.violations[0].estimatedLines).toBeGreaterThan(3);
  });

  it("estima corretamente quebra de CJK sem espaços", () => {
    const lines = estimateWrappedLines(
      "如果你躲起来后听到她的声音就在你耳后低语，那么协议就结束了。",
      "zh-CN",
    );
    expect(lines).toBeGreaterThanOrEqual(2);
    expect(lines).toBeLessThanOrEqual(3);
  });
});

