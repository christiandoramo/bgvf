# Relatório — Sprint 1 (Preparação Editorial, Fonética e Pipeline Vocal)

> Preenchido apenas com evidências verificadas em 29/11/2026. As Tasks 3 e 5 dependem de gravação humana real pelo criador no Samsung Galaxy A14 (`D-009`) e, portanto, permanecem abertas até que os arquivos sejam gravados.

## 1. Resumo das entregas concluídas (Tasks 1, 2 e 4)

| Frente | Entrega | Arquivo(s) |
|---|---|---|
| **Task 1 — Editorial e Inglês Oral (`BG001`)** | Premissa, arco completo de 6 cenas em PT-BR e recorte da Cena 1 (`s01`, 4 blocos, 8 frases, 59 palavras, todas entre 6 e 10 palavras, sem contrações `-n't`, com marcações `[PAUSE]`, `[LOWER]`, `[FASTER]`, `[SLOWER]`, `[EMPHASIS: word]`, revisão linguística e tradução reversa). | `projects/BG001/editorial-brief.md`, `projects/BG001/sample-script-s01.md` |
| **Task 2 — Guia Fonético e Estudo Privado** | Tabela frase a frase nos 9 campos da skill `english-voice-preproduction`, lista das 10 palavras críticas para falante brasileiro, treinador HTML local e gerador offline `flite`/FFmpeg isolado em `study-only/audio/` (ignorado no Git). | `projects/BG001/pronunciation-guide-s01.md`, `projects/BG001/study-only/practice-trainer.html`, `scripts/generate-study-audio.mjs` |
| **Task 4 — Padronização, Preset, Backup e `Voice Manifest`** | `VOICE_RECORDING_SOP.md` completo (ambiente, Galaxy A14, distâncias `15/20/28 cm`, *room tone* `20–30 s`, nomenclatura, backup externo, fluxo Audacity e fluxo FFmpeg), schema Zod *fail-closed* `VoiceManifestSchema`, manifesto inicial da amostra e utilitários CLI (`voice:process` e `voice:inspect`). | `docs/VOICE_RECORDING_SOP.md`, `packages/schemas/src/voice-manifest.ts`, `projects/BG001/voice-manifest.sample.json`, `scripts/voice-process.mjs`, `scripts/voice-inspect.mjs`, `tests/voice-manifest.test.ts` |

## 2. Comandos executados e resultados reais

| Comando | Resultado | Evidência observada |
|---|---|---|
| `npm run typecheck` | **PASSOU** (exit `0`) | `tsc --noEmit` sem erros em `apps/`, `packages/` e `tests/`. |
| `npm test` | **PASSOU** (exit `0`) | `Vitest v5.1.2`: `2 passed` (`tests/video-spec.test.ts` 6 testes + `tests/voice-manifest.test.ts` 6 testes = **12 passed**). |
| `npm run voice:study` | **PASSOU** (exit `0`) | Gerou 8 WAVs privados de estudo (`BG001_s01_l01.wav` a `l08.wav`) em `projects/BG001/study-only/audio/` (`20.00 s` de fala pura a `0.90×`; ~`26.00 s` com pausas naturais). |
| `npm run voice:inspect -- --manifest projects/BG001/voice-manifest.sample.json` | **PASSOU** (exit `0`) | Manifesto válido (`BG001`, `sprint1_sample`, 4 blocos, 8 frases, 59 palavras, `0/4` aprovados aguardando captação). |
| Teste técnico isolado em `/tmp` de `voice:process` + `voice:inspect` | **PASSOU** (exit `0`) | Saída `pcm_s16le | 48000 Hz | 2 canais`, `Loudness: -14.00 LUFS`, `True Peak: -12.90 dBTP`, zero clipping; tentativa de escrita em `voice-recordings/raw/` bloqueada com sucesso; arquivos temporários removidos de `/tmp`. |

## 3. Falha encontrada durante o desenvolvimento e correção aplicada

- **Causa:** na primeira versão de `stripPerformanceMarkers`, o token `[EMPHASIS: word]` era removido por completo em vez de preservar a palavra enfatizada `word`, transformando `"This door should [EMPHASIS: not] be here."` em `"This door should be here."`.
- **Evidência:** detectado imediatamente por `tests/voice-manifest.test.ts` (3 asserções falharam na primeira execução do Vitest).
- **Correção:** `stripPerformanceMarkers` passou a substituir `[EMPHASIS: word]` por `word` antes de remover os marcadores puros (`[PAUSE]`, `[LOWER]`, `[FASTER]`, `[SLOWER]`), e `sample-script-s01.md` documentou explicitamente esse comportamento. Todos os 12 testes passaram na reexecução.

## 4. Pendências humanas para encerrar 100% da Sprint 1 (Tasks 3 e 5)

1. Preparar o cômodo silencioso e testar `15 cm`, `20 cm` e `28 cm` no Samsung Galaxy A14 conforme `docs/VOICE_RECORDING_SOP.md` (§1).
2. Gravar e salvar em `voice-recordings/raw/`:
   - `BG001_s01_roomtone_s01.m4a` (ou `.wav`, `20–30 s` de silêncio da sala);
   - 2 a 4 takes de cada um dos 4 blocos:
     - `BG001_s01_b01_take01.m4a` (`l01` + `l02`)
     - `BG001_s01_b02_take01.m4a` (`l03` + `l04`)
     - `BG001_s01_b03_take01.m4a` (`l05` + `l06`)
     - `BG001_s01_b04_take01.m4a` (`l07` + `l08`)
3. Fazer cópia de backup externa e rodar `npm run voice:process` + `npm run voice:inspect` nos takes escolhidos, seguido da audição cega e avaliação `1–5` do gate vocal.

**Status atual da Sprint 1:** EM ANDAMENTO — Infraestrutura editorial, fonética, documental e de validação concluída (`Tasks 1, 2 e 4` aprovadas); aguardando captação física da voz humana (`Tasks 3 e 5`).

