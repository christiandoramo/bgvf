---
id: SPRINT-9
priority: 1
tags:
  - fase-9
  - bg003
  - producao-video-2
  - puzzle-visual
  - repetibilidade
---
#### Detalhes

**Objetivo**: Produzir e aprovar o **Vídeo 2 obrigatório de M0 — `BG003` (*Find the Object That Doesn't Belong*)** (`90–150 s`, `1080×1920 @ 30 FPS`, 16 idiomas simultâneos `8+8`, narração humana real em inglês) sobre a fábrica congelada **`factory-v1.0`** usando o template `BG-150-PUZZLE` **sem reconstruir a arquitetura nem refazer componentes nucleares**, encerrando a meta M0 com o relatório comparativo formal de esforço e retrabalho entre `BG001` e `BG003`.

> [!IMPORTANT]
> **Regra de ouro da Fase 9 (Prova de Repetibilidade):**
> O `BG003` deve usar a mesma CLI, o mesmo motor Remotion híbrido, os mesmos schemas centrais e os componentes estabilizados em `factory-v1.0`. Qualquer eventual componente ou ajuste estrutural novo precisa ser explicitamente registrado e justificado como lacuna real na contabilização de engenharia do relatório comparativo. Assim como no `BG001`, a gravação vocal humana real do criador e o Gate Vocal 1–5 (`>= 4/5`) são obrigatórios.

#### Tasks

- [ ] **Task 1: Inicialização Limpa (`BG-150-PUZZLE`) e Design do Puzzle Visual**
	- [ ] Inicializar `projects/BG003/` com `npm run cli -- new BG003 --template BG-150-PUZZLE`.
	- [ ] Escrever `projects/BG003/editorial/editorial-brief.md` definindo o cenário, o objeto único que não pertence (com justificativa lógica inequívoca), as pistas visuais justas, o nível de dificuldade, a janela real de observação (participação sem exigir pausas repetidas) e o beat claro de revelação.
- [ ] **Task 2: Esteira Vocal Completa do `BG003` (*Audio-First / Voice Lock*)**
	- [ ] Produzir o roteiro completo em inglês oral simples (`projects/BG003/editorial/script-full-oral.md`: 5–12 palavras por frase, sem contrações `-n't`, marcações de pausa/ênfase e tradução reversa PT-BR), o guia fonético frase a frase (`pronunciation-guide-full.md`), `study-only/practice-trainer.html` e os WAVs privados de estudo (`npm run voice:study`).
	- [ ] Processar os takes humanos gravados pelo criador em `voice-recordings/raw/BG003_*` (+ `roomtone` e backup externo) com `npm run voice:inspect` e `npm run voice:process` (`-14 LUFS`, `<= -1.5 dBTP`, `48000 Hz`).
	- [ ] Conduzir audição crítica, conciliação *as-spoken* e Gate Vocal 1–5 (`>= 4/5` em todos os blocos), aprovar `projects/BG003/manifests/voice-manifest.json` e extrair os tempos reais com `npm run voice:sync` (`public/audio/BG003_narration_master.wav` + `timing-map.json`).
- [ ] **Task 3: Assets Específicos Mínimos do Puzzle (se necessários)**
	- [ ] Reutilizar ao máximo `asset-vault/` existente; caso o puzzle exija 1–3 props específicos originais, gerá-los proceduralmente em `src/cli/assets/`, registrá-los com licença e `SHA-256` em `asset-registry.json` e validar com `npm run assets:validate` (sem quebrar `BG001`).
- [ ] **Task 4: Montagem Declarativa (`BG-150-PUZZLE`), Janela de Observação e 16 Idiomas**
	- [ ] Preencher `projects/BG003/manifests/episode.manifest.json` combinando hook, regras (`RuleCard`), janela de observação (`ObservationTimerHUD` + cena `ps1_3d` / `tactical_2d`), checagem de pistas (`ClueDiagram`) e revelação (`anomaly_reticle`), sincronizados ao `timing-map.json`.
	- [ ] Traduzir e revisar os 16 idiomas oficiais preservando exatamente as pistas e a resposta do puzzle sem entregá-la antes da hora (`reviewStatus: "approved"`, zero overflow nas 3 escalas).
- [ ] **Task 5: Inspeção, Crítica, QA Completo e Exportação Reproduzível**
	- [ ] Gerar `stills` (3 escalas + `contact-sheet.png`), `frame-strips.png`, `animatic` e `render-draft`, executando ciclo(s) de crítica até atingir `>= 8/10` em todos os 7 eixos de `projects/BG003/manifests/scorecard.json`.
	- [ ] Executar `npm run cli -- render-final BG003`, `npm run cli -- qa BG003` e `npm run cli -- package BG003`, validando `out/BG003/BG003-final.mp4` (`1080×1920 @ 30 FPS`, `90–150 s`, `-14 LUFS`, `<= -1.5 dBTP`) e confirmando que `npm run cli -- validate BG001` continua 100% aprovado.
- [ ] **Task 6: Relatório da Sprint 9 e Relatório Comparativo Final (`BG001` vs `BG003`)**
	- [ ] Registrar evidências técnicas, metadados e gates do `BG003` em [SPRINT-9-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-9-REPORT.md).
	- [ ] Produzir [M0-COMPARATIVE-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/M0-COMPARATIVE-REPORT.md) comparando lado a lado `BG001` e `BG003` nas **10 categorias oficiais do Roadmap** (infraestrutura/engenharia, roteiro, pronúncia/ensaio, gravação/edição vocal, storyboard/direção, assets específicos, animação/composição, tradução/revisão, QA/correções, render/export), demonstrando objetivamente a redução do esforço de engenharia em M0.

