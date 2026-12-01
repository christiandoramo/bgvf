# Relatório — Sprint 3 (Motor 2D Determinístico, `BeatManifest` e CLI Local)

> Preenchido exclusivamente com evidências reais executadas e inspecionadas em 29/11/2026.

## 1. Resumo das Entregas Construídas

| Frente | Arquivos criados / atualizados |
|---|---|
| **Contratos Zod (`BeatManifest`)** | `packages/schemas/src/beat-manifest.ts`, `tests/beat-manifest.test.ts` |
| **Timeline Determinística, Timecode & Seeds** | `packages/story-engine/src/deterministic.ts`, `tests/deterministic-timeline.test.ts` |
| **Pré-carregamento Local Zero-CDN (12 Fontes + 10 SVGs + 8 WAVs)** | `apps/renderer/src/local-assets.ts`, `apps/renderer/src/asset-imports.d.ts` |
| **Biblioteca `packages/components-2d/`** | `theme.ts`, `BaseElements.tsx` (`TacticalPanel`, `ProgressBar`, `TitleCard`, `RuleProgressDots`), `TapeHeaderHUD.tsx`, `CutawayFloorplan.tsx`, `RuleCard.tsx`, `KineticCounter.tsx`, `ClueDiagram.tsx`, `index.ts` |
| **Composição Principal Remotion `9:16`** | `apps/renderer/src/Bg150Composition.tsx`, `apps/renderer/src/Root.tsx` (`Bg150Video` + preservação de `FactorySmokeTest`) |
| **CLI Operacional & Verificador de Determinismo** | `scripts/cli.mjs` (`doctor`, `new`, `validate`, `preview`, `stills`, `render-draft`, `render-final`, `package`), `scripts/verify-determinism-2d.mjs`, `projects/BG001/manifest.tactical2d-gate.json` |

## 2. Ciclo de Crítica Visual Realizado Antes do Fechamento

Durante a inspeção visual dos stills extraídos na primeira passagem (`out/BG001/stills/frame-0135.png` e `contact-sheet.png`), foi detectada sobreposição dos cantos vetoriais do `TacticalPanel` sobre o texto do `TapeHeaderHUD` (`BG-ARCHIVE` / `02:00:04:15`) e sobre o selo inferior direito do mascote.
- **Correção aplicada:** separação estrutural entre o cabeçalho `header` e a área interna emoldurada do `TacticalPanel`, ajuste de margem do selo do mascote (`right: 36, bottom: 34`) e ampliação tipográfica dos nós de `ClueDiagram` (`20 px`).
- **Revalidação:** stills (`1080×1920`, `540×960`, `360×640`), `contact-sheet.png`, MP4 final, pacote e `verify:2d` foram regenerados e reinspecionados visualmente, confirmando eliminação completa da colisão.

## 3. Comandos Executados e Resultados Reais

| Comando | Resultado | Evidência observada |
|---|---|---|
| `npm run typecheck` | **PASSOU** (exit `0`) | `tsc --noEmit` sem erros em `apps/`, `packages/` e `tests/`. |
| `npm test` | **PASSOU** (exit `0`) | `Vitest v5.1.2`: `5 passed` (**24 testes aprovados**). |
| `npm run cli -- validate projects/BG001/manifest.tactical2d-gate.json` | **PASSOU** (exit `0`) | `450 frames (15.0s)`, `5 beats`, `5 cues × 16 idiomas`, `13 assets verificados`. |
| `npm run cli -- new BG999 --template BG-150-PUZZLE` + `validate` | **PASSOU** (exit `0`) | Scaffold gerado e validado (`2700 frames / 90.0s`); diretório temporário `BG999` removido em seguida. |
| `npm run cli -- stills BG001` | **PASSOU** (exit `0`) | 5 stills (`frames 45, 135, 225, 315, 405`) exportados em `1080×1920`, `540×960` e `360×640` + `out/BG001/contact-sheet.png`. |
| `npm run cli -- render-draft BG001` | **PASSOU** (exit `0`) | `out/BG001/BG001-draft.mp4` (`540×960 @ 30/1`, `15.02 s`, H.264/AAC `48 kHz` estéreo). |
| `npm run cli -- render-final BG001` | **PASSOU** (exit `0`) | `out/BG001/BG001-final.mp4` (`1080×1920 @ 30/1`, `15.019 s`, H.264/AAC `48 kHz` 2ch, `SHA-256: 09d9dd03efb62cbd373bc2d511a59c60545bca70bbcb11661ed0faede33abcbe`). |
| `npm run cli -- package BG001` | **PASSOU** (exit `0`) | Gerou `out/BG001/package/{BG001-final.mp4, manifest.frozen.json, BG001-mix-stem.wav, contact-sheet.png, qa-summary.json}`. |
| `npm run verify:2d` | **PASSOU** (exit `0`) | **Seek aleatório:** `[405, 45, 315, 135, 0, 225]` vs `[0, 45, 135, 225, 315, 405]` com `SHA-256` PNG 100% idêntico nos 6 frames (`1fdea775...`, `4afea1d5...`, `811362e9...`, `54999318...`, `75f95430...`, `46b90edb...`). **Render repetido:** quadros `rgb24` decodificados de `run1.mp4` e `run2.mp4` 100% idênticos (`SHA-256: 0a6b346be4b000f80a832a11f3f50a9721cf499c135d21e7b5795afbb9a30ac6`). |

## 4. Status Final da Sprint 3

**APROVADA** — O motor 2D determinístico, os contratos `BeatManifest`, a CLI completa e os 16 idiomas simultâneos operam sem edição manual de componentes React e sem dependência de rede/CDN. A revisão estética/humana do preview permanece agendada na Task 4 de [SPRINT-4.5.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-4.5.md).

