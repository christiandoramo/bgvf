---
id: SPRINT-5
priority: 1
tags:
  - fase-5
  - legendas-16-idiomas
  - pipeline-audio
  - alinhamento-acustico
  - reorganizacao-src
---
#### Detalhes

**Objetivo**: Concluir estritamente a **Fase 5 — Legendas e pipeline de áudio** do roadmap (sem antecipar a Fase 6 de Templates/QA nem a Fase 7 de produção completa do `BG001`), reorganizar todo o código-fonte de forma limpa sob `src/`, atualizar a documentação atrasada em `docs/` e comprovar no gate da Fase 5 que **uma gravação humana real + música com *ducking* + SFX + 16 idiomas simultâneos (`8+8`, RTL, CJK, sem overflow)** são sincronizados, validados nas três escalas (`1080×1920`, `540×960`, `360×640`) e exportados corretamente.

#### Tasks

- [x] **Task 1: Reorganização estrutural sob `src/` e atualização de `docs/`**
	- [x] Reverter artefatos antecipados da Fase 7 (`projects/BG001/manifests/episode.manifest.json`, `out/BG001/BG001-final.mp4` e `out/BG001/package/`) para respeitar a ordem do roadmap (Fase 5 → Fase 6 → Fase 7).
	- [x] Consolidar todo o código-fonte disperso (`apps/`, `packages/`, `scripts/`) sob uma árvore única e clara em `src/` (`renderer/`, `schemas/`, `engine/`, `captions/`, `audio/`, `components-2d/`, `components-3d/`, `animations/`, `presets/`, `cli/`).
	- [x] Atualizar a documentação atrasada em `docs/` (`ARCHITECTURE.md`, `BACKLOG.md`, `ROADMAP.md`, `LANGUAGE_SPEC.md`, `DECISIONS.md`, `COMMANDS.md`, `docs/README.md`) e `README.md`.
- [x] **Task 2: Módulo dedicado de Legendas 16 Idiomas (`src/captions/`)**
	- [x] Implementar `FontResolver` (`src/captions/font-resolver.ts`) centralizando famílias locais `SIL OFL 1.1`, direção `RTL`/`LTR`, quebra CJK/Tailandês e perfis tipográficos sem CDN.
	- [x] Implementar `CaptionTimeline` (`src/captions/caption-timeline.ts`) com eventos por idioma, estado de revisão (`draft`/`reviewed`/`approved`) + revisor no schema Zod (`src/schemas/beat-manifest.ts`).
	- [x] Implementar `TextFitter` / validador de overflow (`src/captions/text-fitter.ts`, limite estrutural `D-026`: até `3` linhas por célula) integrado como gate bloqueante no `npm run cli -- validate`.
	- [x] Extrair os componentes `TopCaptionGrid` e `BottomCaptionGrid` (`src/captions/CaptionBands.tsx`) para a composição das duas faixas `8+8`.
- [x] **Task 3: Módulo dedicado de Pipeline de Áudio e Sync Flexível sem ASR (`src/audio/`)**
	- [x] Implementar `AudioTimeline` (`src/audio/AudioTimeline.tsx`) e `audio-mix.ts` com reprodução de `narrationClips`, trilha musical com *ducking* determinístico suave e SFX por frame.
	- [x] Implementar sincronização flexível sem ASR (`src/audio/voice-sync.ts`, `src/audio/acoustic-aligner.ts`, `src/cli/voice/sync-timeline.mjs`) suportando tanto **gravação em blocos** (`--manifest`) quanto **take contínuo > 1 min** (`--script`, alinhando o texto inglês conhecido sobre o envelope RMS adaptativo da banda vocal e vales reais de pausa).
	- [x] Adicionar passe automático de masterização EBU R128 (`-14 LUFS`, sem clipping, `-c:v copy`) em `src/cli/cli.mjs` (`render-final` e `master-audio`).
- [x] **Task 4: Gate de validação da Fase 5 (Áudio humano + Música/SFX + 16 Idiomas em 3 escalas)**
	- [x] Processar o trecho vocal humano real de teste (`Recording_5-fatiado.m4a`, `26.7 s`) em `public/audio/validation-voice-f5.wav` (`48000 Hz`, `-14.00 LUFS`, `-1.50 dBTP`) e sincronizar suas 5 frases conhecidas via `npm run voice:sync` sem ASR (`5/5` pausas reais, `844 frames`).
	- [x] Montar o manifesto técnico da Fase 5 (`projects/BG001/manifests/validation-captions-audio.manifest.json`, escopo `validation_captions_audio`, `28.1 s`), validar via `npm run cli -- validate` (overflow = 0) e gerar/inspecionar stills nas 3 escalas (`1080×1920`, `540×960`, `360×640` + `contact-sheet.png`).
	- [x] Renderizar e verificar via FFprobe + EBU R128 o vídeo técnico de validação (`out/BG001/validation-captions-audio.mp4` → `-14.00 LUFS`, `-1.50 dBTP`, zero clipping), rodar toda a suíte Vitest (`10/10` arquivos, `42/42` testes) + `typecheck` + `assets:validate` e registrar os resultados em `docs/reports/SPRINT-5-REPORT.md`.
