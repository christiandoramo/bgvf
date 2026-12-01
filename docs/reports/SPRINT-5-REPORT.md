# Relatório — Sprint 5 (Fase 5: Legendas 16 Idiomas, Pipeline de Áudio e Reorganização `src/`)

> Preenchido exclusivamente com resultados observados e validados localmente em 30/11/2026.

## 1. Correção de Escopo & Reorganização Estrutural (`D-027`)

- **Reversão de avanço indevido da Fase 7:** removidos `projects/BG001/manifests/episode.manifest.json`, `out/BG001/BG001-final.mp4` e `out/BG001/package/`, devolvendo a produção do episódio completo `BG001` para a **Fase 7** do roadmap (após a Fase 6 de Templates e QA).
- **Consolidação do código-fonte sob `src/`:** eliminada a fragmentação entre `apps/`, `packages/` e `scripts/`. Todo o código executável vive agora em:
  - `src/renderer/` · `src/schemas/` · `src/engine/` · `src/captions/` · `src/audio/` · `src/components-2d/` · `src/components-3d/` · `src/animations/` · `src/presets/` · `src/cli/`.
- **Documentação atualizada:** `docs/architecture/ARCHITECTURE.md`, `docs/architecture/DECISIONS.md` (`D-025`, `D-026`, `D-027`), `docs/specs/LANGUAGE_SPEC.md`, `docs/sprints/ROADMAP.md`, `docs/sprints/BACKLOG.md`, `docs/guides/PRODUCTION_PIPELINE.md`, `docs/guides/COMMANDS.md`, `docs/README.md` e `README.md`.

---

## 2. Entregas da Fase 5 (Legendas e Pipeline de Áudio)

| Módulo | O que foi entregue | Arquivos principais |
|---|---|---|
| **Legendas 16 Idiomas (`src/captions/`)** | `FontResolver` (16 scripts locais sem CDN, RTL árabe, CJK/Thai `break-all`), `CaptionTimeline` (eventos por idioma + `reviewStatus` / `reviewer`), `TextFitter` (gate bloqueante `<= 3` linhas/célula — `D-026`) e `TopCaptionGrid` / `BottomCaptionGrid` (`8+8`). | `src/captions/{font-resolver.ts, caption-timeline.ts, text-fitter.ts, CaptionBands.tsx, index.ts}` |
| **Pipeline de Áudio & Sync Flexível (`src/audio/`)** | `AudioTimeline` (narração via `staticFile` + música com *ducking* determinístico suave + SFX por frame), `voice-sync.ts` (modo blocos `--manifest`), `acoustic-aligner.ts` (modo contínuo `> 1 min` `--script`, 100% sem ASR) e passe EBU R128 automático em `src/cli/cli.mjs` (`-c:v copy`). | `src/audio/{audio-mix.ts, AudioTimeline.tsx, voice-sync.ts, acoustic-aligner.ts, index.ts}`, `src/cli/voice/sync-timeline.mjs` |
| **Gate Técnico da Fase 5** | Amostra real do criador (`Recording_5-fatiado.m4a`, `26.7 s`) processada em `public/audio/validation-voice-f5.wav`, sincronizada sem ASR em `timing-map-f5.json` (`5/5` pausas reais), montada com música + *ducking* + SFX + 16 idiomas em `validation-captions-audio.manifest.json` (`28.1 s` / `844 frames`), inspecionada nas 3 escalas e exportada em `out/BG001/validation-captions-audio.mp4`. | `projects/BG001/manifests/validation-captions-audio.manifest.json`, `out/BG001/validation-captions-audio.mp4` |

---

## 3. Comandos Executados e Resultados Reais

| Comando | Resultado | Evidência observada |
|---|---|---|
| `node src/cli/voice/process.mjs ... --out public/audio/validation-voice-f5.wav` + `voice:inspect` | **PASSOU** (exit `0`) | `pcm_s16le`, `48000 Hz`, `2 ch`, `26.749 s`, **`-14.00 LUFS`**, **`-1.50 dBTP`**, clipping `NÃO [OK]`. |
| `npm run voice:sync -- public/audio/validation-voice-f5.wav --script projects/BG001/editorial/script-f5-sample.json --lead-in-ms 800 --tail-ms 600 --out projects/BG001/manifests/timing-map-f5.json` | **PASSOU** (exit `0`) | `29` vales acústicos detectados; **`5/5` frases travadas em pausas reais** sem ASR (`844 frames` / `28.149 s`). |
| `npm run cli -- validate projects/BG001/manifests/validation-captions-audio.manifest.json` | **PASSOU** (exit `0`) | `844 frames`, `4` beats, `5` cues × `16` idiomas (`80` células com zero overflow), `7` assets verificados. |
| `npm run cli -- stills projects/BG001/manifests/validation-captions-audio.manifest.json` | **PASSOU** (exit `0`) | Previews gerados e inspecionados nas 3 escalas (`1080×1920`, `540×960`, `360×640`) + `out/BG001/contact-sheet.png`. |
| `npm run cli -- render-final projects/BG001/manifests/validation-captions-audio.manifest.json --out out/BG001/validation-captions-audio.mp4` + `voice:inspect` | **PASSOU** (exit `0`) | `2.7 MB`, `H.264 1080×1920 @ 30/1 FPS`, `28.200 s`, `AAC 48000 Hz 2ch`, **`-14.00 LUFS`**, **`-1.50 dBTP`**, clipping `NÃO [OK]`, `SHA-256: 6271202e...bc11ca`. |
| `npm run doctor && npm run assets:validate && npm run typecheck && npm test` | **PASSOU** (exit `0`) | `51` assets + `16/16` idiomas aprovados; `tsc --noEmit` limpo; **10/10 arquivos Vitest (`42/42` testes)** aprovados. |

---

## 4. Status Final da Sprint 5

**APROVADA** — O gate da **Fase 5** foi cumprido rigorosamente dentro do escopo (áudio humano real, música com *ducking*, SFX, sincronização sem ASR e 16 idiomas validados em 3 escalas e exportados com `-14.00 LUFS` / `-1.50 dBTP`). O próximo passo do roadmap é a **Fase 6 — Template `BG-150` e QA**.
