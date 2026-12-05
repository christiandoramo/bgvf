# Relatório — Sprint 6 (Fase 6: Template `BG-150`, Ferramentas de Pré-Finalização e QA Scorecard)

> Preenchido exclusivamente com resultados observados e validados localmente em 05/12/2026.

## 1. Resumo Executivo

1. **Planejamento completo do restante do Roadmap (Fases 6 a 9):** criados os documentos oficiais [SPRINT-6.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-6.md), [SPRINT-7.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-7.md), [SPRINT-8.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-8.md) e [SPRINT-9.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-9.md), alinhando `ROADMAP.md`, `BACKLOG.md` e `docs/README.md`.
2. **Arquitetura explícita `BG-150` (`src/templates/` — `D-028`):** implementados `SafeZones` (`960×1844 px` úteis em `1080×1920`, `32 px` de respiro vertical sem comprimir as 16 células `8+8`, mais modo opcional `--safe-zones`), `MainVisualArea`, `MascotLayer`, `ProgressIndicator` e contratos/scaffolds multi-beat para `BG-150-STORY` e `BG-150-PUZZLE` (`ObservationTimerHUD` e `AnomalyReticle`).
3. **Desacoplamento preventivo do motor 3D para a Fase 9 (`BG003`):** adicionados `sceneVariant: "interior_room"` (sem porta anômala obrigatória) e posicionamento declarativo `props` em `Ps1Stage3D.tsx` + `BeatManifestSchema`, permitindo montar puzzles visuais 3D via manifesto sem alterar a engine.
4. **Inspeção rápida, correção localizada e QA (`src/qa/` + `src/cli/cli.mjs`):** entregues `frame-strips`, `animatic`, `scorecard-init`, `qa` (incluindo `FFprobe`, EBU R128, `blackdetect` e separação estrita entre gate automático e revisão humana `human_editorial`) e render parcial por `--beat` / `--frames`, além de reutilização de instância `openBrowser` em paralelo, correção de espelhamento `public/audio/` em `voice:sync` e janela `90–150 s` em `verify-video.mjs`.
5. **Correção crítica de determinismo `2D → 3D` (`src/components-3d/glb-loader.ts` + `Bg150Composition.tsx` + `MainVisualArea.tsx`):** eliminada race condition de microtask em `usePreloaded3DVault()` que podia liberar `continueRender` antes do commit do `<ThreeCanvas>` em transições `tactical_2d → ps1_3d`; agora o vault 3D é pré-carregado no topo da composição com cache síncrono (`cachedVaultSync`) e `continueRender` só dispara após o commit (`requestAnimationFrame`). Validado em `npm run verify:3d` com **`PSNR min = 61.93 dB`** nos 300 frames.

---

## 2. Entregas Técnicas por Módulo

| Módulo | O que foi entregue | Arquivos principais |
|---|---|---|
| **Templates & SafeZones (`src/templates/`)** | `BG_150_SAFE_ZONES`, `auditSafeZoneGeometry`, `SafeZones.tsx`, `MainVisualArea.tsx` (`ObservationTimerHUD`), `MascotLayer.tsx`, `ProgressIndicator.tsx`, `TEMPLATE_PRESETS`, `validateManifestTemplateRules` e `buildStarterManifestForTemplate`. | `src/templates/{safe-zones.ts, SafeZones.tsx, MainVisualArea.tsx, MascotLayer.tsx, ProgressIndicator.tsx, template-presets.ts, index.ts}`, `src/renderer/{Bg150Composition.tsx, Root.tsx}` |
| **Schemas, 3D & Overlays (`src/schemas/`, `src/components-2d/`, `src/components-3d/`)** | Escopo `validation_template` (`90–150 s`), `narrativePhase`, `AnomalyReticle` (`anomaly_reticle`), `interior_room`, `props` declarativos 3D e pré-carregamento síncrono determinístico `2D → 3D` em `usePreloaded3DVault`. | `src/schemas/beat-manifest.ts`, `src/components-2d/DiegeticOverlays.tsx`, `src/components-3d/Ps1Stage3D.tsx`, `src/components-3d/glb-loader.ts` |
| **QA & Scorecard (`src/qa/`)** | `CritiqueScorecardSchema` (7 eixos `>= 8/10`, 3 problemas por ciclo, bloqueio de `technical_rehearsal` em `scope: "episode"`), `buildQaReport` e `renderQaMarkdownReport`. | `src/qa/{scorecard.ts, checklist.ts, index.ts}` |
| **CLI & Blindagem (`src/cli/`)** | Subcomandos `frame-strips`, `animatic`, `scorecard-init`, `qa`, flags `--beat`/`--frames`/`--safe-zones`, `openBrowser` concorrente, mirror `public/audio/` e `verify-video.mjs` dual (`smoke` vs `BG-150`). | `src/cli/cli.mjs`, `src/cli/qa/verify-video.mjs`, `src/cli/qa/verify-determinism-2d.mjs`, `src/cli/voice/sync-timeline.mjs` |
| **Testes Automatizados (`tests/`)** | Novas suítes cobrindo `SafeZones`, `BG-150-STORY`, `BG-150-PUZZLE`, `CritiqueScorecard` e `QaFullReport`. | `tests/templates-and-safezones.test.ts`, `tests/qa-scorecard.test.ts`, `vitest.config.ts` |

---

## 3. Comandos Executados e Resultados Reais

| Comando | Resultado | Evidência observada |
|---|---|---|
| `npm run typecheck && npm test` | **PASSOU** (exit `0`) | `tsc --noEmit` limpo; **`12/12` suítes Vitest (`50/50` testes)** aprovadas. |
| `npm run cli -- validate` (`validation-template-story.manifest.json` e `validation-template-puzzle.manifest.json`) | **PASSOU** (exit `0`) | `STORY`: `2717 frames` (`90.6 s`), `6` beats, `18` cues × `16` idiomas (`máx 2/3 linhas`). `PUZZLE`: `2700 frames` (`90.0 s`), `5` beats (`30.0 s` de observação), `máx 2/3 linhas`. |
| `npm run cli -- stills` + `frame-strips` + `animatic` (`BG-150-PUZZLE` com `--safe-zones` e `BG-150-STORY`) | **PASSOU** (exit `0`) | Stills inspecionados em `1080×1920`, `540×960` e `360×640`, `contact-sheet.png`, `frame-strips.png` e animatics verificados (`90.100 s` e `90.600 s`, `AAC 48000 Hz`). |
| `npm run cli -- render-draft ... --beat b01_story_hook_title` e `--frames 1563-1652` | **PASSOU** (exit `0`) | Correções localizadas renderizadas isoladamente em `out/validation-f6-story/segments/` (`7.97 s` e `3.01 s`) sem re-renderizar os `90.6 s` completos. |
| `npm run cli -- render-final projects/BG001/manifests/validation-template-story.manifest.json --out-dir out/validation-f6-story` | **PASSOU** (exit `0`) | `BG001-final.mp4` (`8.14 MB`, `h264 1080×1920 @ 30/1 FPS`, `90.600 s`, `aac 48000 Hz 2ch`). |
| `npm run cli -- qa` + `verify-video.mjs` + `cli package` (`validation-template-story`) | **PASSOU** (exit `0`) | **`-14.00 LUFS`**, **`-1.50 dBTP`**, clipping `NÃO`, `blackdetect = 0`, `288` células sem overflow, Scorecard `8.76/10`, `mp4Sha256: cbc1898d...7574fb16`. |
| `npm run verify` + `npm run verify:2d` | **PASSOU** (exit `0`) | `doctor`, `51` assets + `16/16` idiomas, smoke `5 s` aprovado; determinismo 2D com seek PNG bit-idêntico e `SSIM All = 0.999976` / `PSNR avg = 67.58 dB` / `PSNR min = 61.05 dB` em `450` frames. |
| `npm run verify:3d` | **PASSOU** (exit `0`) | `6/6` frames em seek aleatório fora de ordem aprovados (`090` e `210` bit-idênticos, demais `MAE <= 0.0000172`); dois renders MP4 de `300` frames com transição `2D → 3D` em `SSIM All = 0.999958`, `PSNR avg = 70.27 dB`, `PSNR min = 61.93 dB`. |

---

## 4. Status Final da Sprint 6

**APROVADA** — A infraestrutura completa de templates `BG-150`, `SafeZones`, `animatic`, `frame-strips`, renderização parcial localizada e `QA Scorecard` está operacional e validada em ciclo completo de `90.6 s`. Próxima fase: **Sprint 7 — Produção completa do Vídeo 1 (`BG001`)**.

