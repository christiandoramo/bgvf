# BG001 — The Door That Shouldn't Exist

- **Formato:** `BG-150` (`1080×1920`, `30 FPS`, `90–150 s`, vertical `9:16`, 16 idiomas `8+8`)
- **Template:** `BG-150-STORY`
- **Pilar editorial principal:** História animada de mistério
- **Status atual (Sprint 7 em execução):** Pré-produção vocal integral das 6 cenas (`14 blocos`, `28 frases`, `229 palavras`) e upgrade visual PS1 (`ART-01`) concluídos; aguardando gravação humana em `voice-recordings/raw/` conforme [SPRINT-7-MANUAL-GUIDE.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-7-MANUAL-GUIDE.md).

## Estrutura organizada do projeto `BG001`

- `editorial/`
  - [editorial-brief.md](file:///home/christiandoramo/projects/bgvf/projects/BG001/editorial/editorial-brief.md) — Premissa, fatos imutáveis e arco das 6 cenas em português simples.
  - [script-full-oral.md](file:///home/christiandoramo/projects/bgvf/projects/BG001/editorial/script-full-oral.md) — **Roteiro oral completo das Cenas 1 a 6** (`14 blocos`, `28 frases`, tradução reversa e contingências).
  - [pronunciation-guide-full.md](file:///home/christiandoramo/projects/bgvf/projects/BG001/editorial/pronunciation-guide-full.md) — **Guia fonético completo frase a frase** + lista das 12 palavras críticas.
  - [sample-script-s01.md](file:///home/christiandoramo/projects/bgvf/projects/BG001/editorial/sample-script-s01.md) & [pronunciation-guide-s01.md](file:///home/christiandoramo/projects/bgvf/projects/BG001/editorial/pronunciation-guide-s01.md) — Recorte original da amostra da Cena 1 (Sprint 1).
- `manifests/`
  - [voice-manifest.json](file:///home/christiandoramo/projects/bgvf/projects/BG001/manifests/voice-manifest.json) — **Manifesto vocal completo do episódio (`full_episode`, 14 blocos)** pronto para receber os takes humanos.
  - [validation-template-story.manifest.json](file:///home/christiandoramo/projects/bgvf/projects/BG001/manifests/validation-template-story.manifest.json) & [validation-template-puzzle.manifest.json](file:///home/christiandoramo/projects/bgvf/projects/BG001/manifests/validation-template-puzzle.manifest.json) — Manifestos técnicos de validação da Fase 6 (`90–150 s`).
  - [validation-captions-audio.manifest.json](file:///home/christiandoramo/projects/bgvf/projects/BG001/manifests/validation-captions-audio.manifest.json), [validation-3d-hybrid.manifest.json](file:///home/christiandoramo/projects/bgvf/projects/BG001/manifests/validation-3d-hybrid.manifest.json) & [validation-2d.manifest.json](file:///home/christiandoramo/projects/bgvf/projects/BG001/manifests/validation-2d.manifest.json) — Manifestos de gates anteriores (Fases 3 a 5).
- `study-only/`
  - [practice-trainer.html](file:///home/christiandoramo/projects/bgvf/projects/BG001/study-only/practice-trainer.html) — **Painel interativo local das 6 cenas (`b01`–`b14`)** com síntese do navegador, player dos 28 WAVs offline, gravador de ensaio em RAM e marcação de progresso.
