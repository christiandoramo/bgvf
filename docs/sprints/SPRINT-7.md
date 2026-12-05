---
id: SPRINT-7
priority: 1
tags:
  - fase-7
  - bg001
  - producao-video-1
  - audio-first
  - critica-iterativa
---
#### Detalhes

**Objetivo**: Concluir o **Vídeo 1 obrigatório de M0 — `BG001` (*The Door That Shouldn't Exist*)** (`90–150 s`, `1080×1920 @ 30 FPS`, 16 idiomas simultâneos `8+8`, narração em inglês pela voz humana real do criador) usando o template `BG-150-STORY` e o pipeline *Audio-First / Voice Lock* (`D-023`/`D-025`), executando no mínimo **3 ciclos formais de crítica**, validando todos os gates (técnico, vocal, editorial e visual `>= 8/10`), comprovando reconstrução integral a partir do projeto-fonte e registrando métricas reais de esforço, bugs e retrabalho para comparação na Fase 9.

> [!IMPORTANT]
> **Pré-requisito obrigatório de entrada (Checkpoints Humanos):**
> Conforme `D-009`, `D-010` e [SPRINT-4.5.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-4.5.md), a produção final publicável do `BG001` exige os takes humanos originais gravados pelo criador no Samsung Galaxy A14 (sem texto de terceiros, sem TTS, com `roomtone` de `20–30 s` e backup externo). A animação final não avança antes do `Voice Lock` (`>= 4/5` em todos os blocos).

#### Tasks

- [x] **Task 1: Fechamento Editorial e Pré-Produção Vocal Completa (`s01` a `s06`)**
	- [x] Consolidar a estrutura narrativa completa das 6 cenas em português simples (`projects/BG001/editorial/editorial-brief.md`) mantendo os fatos imutáveis do episódio e meta natural de `90–150 s`.
	- [x] Escrever e revisar o roteiro integral em inglês oral simples (`projects/BG001/editorial/script-full-oral.md`: 5–12 palavras por frase, sem contrações negativas `-n't`, sem trava-línguas, com marcações de performance e tradução reversa PT-BR).
	- [x] Gerar o guia fonético completo frase a frase (`projects/BG001/editorial/pronunciation-guide-full.md`), atualizar `projects/BG001/study-only/practice-trainer.html`, montar `projects/BG001/manifests/voice-manifest.json` (`scope: "full_episode"`) e gerar os WAVs privados de treino (`npm run voice:study`).
- [ ] **Task 2: Gravação Humana em Blocos, Processamento e `Voice Lock`**
	- [ ] Receber os takes brutos originais em `voice-recordings/raw/` (`BG001_s01..s06_bXX_takeYY.m4a` + `roomtone`) com confirmação de backup externo.
	- [ ] Inspecionar todos os takes (`npm run voice:inspect`), selecionar o melhor take de cada bloco e aplicar o preset conservador (`npm run voice:process` → `-14 LUFS`, `<= -1.5 dBTP`, `48000 Hz`, zero clipping).
	- [ ] Realizar audição crítica e conciliação *as-spoken* (atualizando `oralEn` para variações naturais claras ou solicitando regravação pontual apenas de blocos reprovados) e registrar notas do Gate Vocal 1–5 (`>= 4/5` em todos os 5 eixos).
	- [ ] Executar `npm run voice:sync` gerando o master vocal `public/audio/BG001_narration_master.wav` (espelhado em `voice-recordings/processed/`) e `projects/BG001/manifests/timing-map.json` em `30 FPS` sem alterar a velocidade da fala.
- [ ] **Task 3: Direção PS1 (`ART-01`), Storyboard e Animatic com Voz Real**
	- [x] Aplicar o refinamento visual de texturas UV e silhuetas procedurais (`ART-01` conforme [PS1_STYLE_SPEC.md](file:///home/christiandoramo/projects/bgvf/docs/specs/PS1_STYLE_SPEC.md)) em `src/cli/assets/`, validando com `npm run assets:validate` e `npm run verify:3d`.
	- [ ] Montar a primeira versão completa de `projects/BG001/manifests/episode.manifest.json` (`template: "BG-150-STORY"`, `scope: "episode"`) guiada pelos frames exatos do `timing-map.json`.
	- [ ] Gerar `stills`, `contact-sheet.png`, `frame-strips.png` e `animatic` com voz real (`npm run cli -- animatic BG001`), corrigindo enquadramentos, cortes e ritmo narrativo antes do render completo.
- [ ] **Task 4: Localização 16 Idiomas (`8+8`), Composição Híbrida e Mixagem**
	- [ ] Produzir e revisar as traduções dos 16 idiomas oficiais (`en`, `zh-CN`, `hi`, `ar` RTL, `tr`, `id`, `vi`, `ja`, `ko`, `th`, `pl`, `ru`, `de`, `fr`, `es-419`, `pt-BR`) a partir do texto inglês travado no `Voice Lock`, marcando `reviewStatus: "approved"` e `reviewer`.
	- [ ] Validar `npm run cli -- validate BG001` (zero overflow nas 16 células, zero URLs remotas, 100% dos assets com hash e licença) e inspecionar legibilidade nas 3 escalas (`1080×1920`, `540×960`, `360×640`).
	- [ ] Ajustar *ducking* musical (`mus_mystery_ps1_drone_loop_v1`) e cues de SFX para que nenhuma consoante ou palavra-chave seja mascarada.
- [ ] **Task 5: Três Ciclos Obrigatórios de Crítica Iterativa**
	- [ ] **Ciclo de Crítica 1:** Renderizar draft completo, avaliar os 7 eixos no scorecard, registrar os **3 maiores problemas** em `projects/BG001/editorial/critique-log.md`, corrigir usando render parcial (`--beat`) e revalidar.
	- [ ] **Ciclo de Crítica 2:** Reavaliar vídeo em movimento + 3 escalas de legenda, identificar os **3 maiores problemas restantes**, aplicar correções e revalidar.
	- [ ] **Ciclo de Crítica 3:** Executar revisão final de polimento visual/auditivo/editorial, corrigir os **3 últimos pontos** e confirmar nota `>= 8/10` em todos os 7 eixos (`projects/BG001/manifests/scorecard.json`).
- [ ] **Task 6: Render Final, Reconstruibilidade e Registro de Métricas do Vídeo 1**
	- [ ] Executar `npm run cli -- render-final BG001`, `npm run cli -- qa BG001` e `npm run cli -- package BG001`, validando `out/BG001/BG001-final.mp4` (`1080×1920 @ 30 FPS`, `90–150 s`, `H.264` + `AAC 48 kHz` estéreo, `~ -14 LUFS`, `<= -1.5 dBTP`, zero quadros pretos acidentais).
	- [ ] Comprovar reconstruibilidade limpa (remover temporariamente o artefato em `out/BG001/` e regenerá-lo integralmente a partir do projeto-fonte com determinismo confirmado).
	- [ ] Registrar em [SPRINT-7-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-7-REPORT.md) a tabela das **10 categorias de tempo/esforço** do Vídeo 1, além da lista completa de bugs, ajustes manuais e retrabalho encontrados para insumo direto da Sprint 8.

