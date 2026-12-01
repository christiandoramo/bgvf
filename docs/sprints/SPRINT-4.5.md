---
id: SPRINT-4.5
priority: 1
tags:
  - fase-4.5
  - intervencao-humana
  - gravacao-vocal
  - direcao-de-arte-ps1
  - audio-first
  - revisao-visual
---
#### Detalhes

**Objetivo**: Fechar a ponte entre a fábrica técnica pronta (Sprints 0–4) e a produção real do `BG001` (*The Door That Shouldn't Exist*), consolidando:
1. O **realinhamento do pipeline *Audio-First / Voice Lock*** (`D-023`, `npm run voice:sync`, fluxograma no `README.md` e [PRODUCTION_PIPELINE.md](file:///home/christiandoramo/projects/bgvf/docs/guides/PRODUCTION_PIPELINE.md));
2. A **auditoria técnica do dry-run vocal humano** (`Recording_5-fatiado.m4a` e `Recording_5.m4a`) e a **especificação visual PS1** extraída das referências do criador (`D-024`, [PS1_STYLE_SPEC.md](file:///home/christiandoramo/projects/bgvf/docs/specs/PS1_STYLE_SPEC.md));
3. Os **checkpoints humanos pendentes** estritamente necessários para gravar o texto original do `BG001` (sem copyright) e aprovar a direção visual antes de produzir o episódio completo.

---

#### Tasks — Engenharia & Dry-Run Concluídos na Sprint 4.5

- [x] **Task 0A (Pipeline *Audio-First / Voice Lock* — `D-023`):**
	- [x] Implementar `packages/story-engine/src/voice-sync.ts`, `scripts/voice/sync-timeline.mjs` (`npm run voice:sync`) e suíte `tests/voice-sync.test.ts` para derivar `startFrame`/`endFrame` em `30 FPS` e concatenar blocos gravados aprovados sem acelerar a fala.
	- [x] Documentar o fluxograma completo (Etapas 1 a 7) com inputs humanos, prompts prontos para a IA, processamento e saídas em [README.md](file:///home/christiandoramo/projects/bgvf/README.md) e [PRODUCTION_PIPELINE.md](file:///home/christiandoramo/projects/bgvf/docs/guides/PRODUCTION_PIPELINE.md).
- [x] **Task 0B (Auditoria do Dry-Run Vocal em `asset-vault/inspiration and examples/voices/`):**
	- [x] Inspecionar e ouvir `Recording_5-fatiado.m4a` (`26.732 s`) e `Recording_5.m4a` (`84.557 s`), validar o processamento conservador (`out/practice/recording5-fatiado-processed.wav` → `-14.00 LUFS`, `-1.50 dBTP`, `48000 Hz`, zero clipping) e registrar diagnóstico detalhado em [SPRINT-4.5-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-4.5-REPORT.md).
- [x] **Task 0C (Direção de Arte PS1 & Isolamento Legal — `D-024`):**
	- [x] Analisar tecnicamente os 3 modelos PS1 de inspiração (*Resident Evil*, *Digimon World 2*, *Silent Hill*), isolar a pasta com `asset-vault/inspiration and examples/README.md` (proibido em renders comerciais) e gerar [PS1_STYLE_SPEC.md](file:///home/christiandoramo/projects/bgvf/docs/specs/PS1_STYLE_SPEC.md).

---

#### Tasks — Checkpoints Humanos Restantes para Abrir o `BG001` Real

- [ ] **Task 1 (Origem: Sprint 0 — Rápida, opcional):** Conferir o Remotion Studio localmente (`npm run dev` → abrir `http://localhost:3000` e confirmar `Bg150Video` e `FactorySmokeTest` na barra lateral; encerrar com `Ctrl+C`).
- [ ] **Task 2 (Origem: Sprint 1 — Obrigatória para o `BG001` publicável):** Gravação da amostra vocal **original** da Cena 1 do `BG001` (`20–30 s`) no Samsung Galaxy A14
	- > [!IMPORTANT]
	  > Os arquivos `Recording_5*.m4a` validaram o pipeline em modo de prática (*dry-run*), mas usam texto de terceiros (copyright) e apresentaram **ruído contínuo de ambiente/ventilador acima de `-15 dB`** + **clipping (`+0.40 dBTP`)** em `44.1 kHz`. Para o `BG001` real, grave em **blocos curtos separados** (`b01` a `b04`) seguindo as 3 correções abaixo:
	  > 1. **Ambiente silencioso:** desligar ventilador/ar-condicionado e fechar janelas + gravar `20–30 s` de `roomtone`.
	  > 2. **Sem clipping e em `48 kHz`:** manter distância de `20 cm`, `30°–45°` fora do eixo da boca e modo `Padrão` (*High / 48 kHz*) no gravador.
	  > 3. **Um arquivo por bloco curto** (1–2 frases cada), conforme [pronunciation-guide-s01.md](file:///home/christiandoramo/projects/bgvf/projects/BG001/editorial/pronunciation-guide-s01.md) e [practice-trainer.html](file:///home/christiandoramo/projects/bgvf/projects/BG001/study-only/practice-trainer.html):
	- [ ] Salvar em `voice-recordings/raw/` (e copiar para seu backup externo):
		- `BG001_s01_roomtone_s01.m4a` *(ou `.wav`, 20–30 s de silêncio do cômodo)*
		- `BG001_s01_b01_take01.m4a` *(2–4 takes das frases `l01` + `l02`)*
		- `BG001_s01_b02_take01.m4a` *(2–4 takes das frases `l03` + `l04`)*
		- `BG001_s01_b03_take01.m4a` *(2–4 takes das frases `l05` + `l06`)*
		- `BG001_s01_b04_take01.m4a` *(2–4 takes das frases `l07` + `l08`)*
	- **Autoverificação rápida no terminal:**
	  ```bash
	  npm run voice:inspect -- voice-recordings/raw/BG001_s01_b01_take01.m4a
	  ```
	  Deve exibir `Clipping detectado: NÃO [OK]`. Depois envie o **Prompt 1**.
- [ ] **Task 3 (Origem: Sprint 2 — Opcional):** Ouvir `asset-vault/audio/music/` e `asset-vault/audio/sfx/`. Se aprovar os áudios procedurais atuais, não precisa fazer nada (use o **Prompt 2** apenas se substituir algum áudio por arquivo externo licenciado).
- [ ] **Task 4 & 5 (Origem: Sprints 3 e 4 — Revisão visual + Direção PS1):**
	- [ ] Assistir a `out/BG001/BG001-final.mp4` (teste 2D) e `out/BG001/BG001-hybrid3d-10s.mp4` (teste híbrido 3D) e revisar [contact-sheet.png](file:///home/christiandoramo/projects/bgvf/out/BG001/contact-sheet.png).
	- [ ] Informar (via **Prompt 3**) se deseja evoluir o visual dos modelos procedurais de `asset-vault/` agora para ficar mais próximo do nível de detalhe pintado de [PS1_STYLE_SPEC.md](file:///home/christiandoramo/projects/bgvf/docs/specs/PS1_STYLE_SPEC.md) (atlas `256×256` pintado, membros articulados facetados e textura suja à moda *Silent Hill* / *RE1*) antes da produção das Cenas 2–6 do `BG001`.

---

#### Guia Rápido de Prompts (Copie e cole quando concluir cada etapa)

##### Prompt 1 — Enviar após gravar a amostra original da Cena 1 do `BG001` (Task 2)
```text
Gravei os arquivos originais da Cena 1 do BG001 (room tone + blocos b01 a b04) em voice-recordings/raw/ e fiz backup externo em <CAMINHO_DO_SEU_BACKUP> (distância: <EX: 20> cm, cômodo: <EX: quarto fechado sem ventilador>).
Execute a Etapa 3 e 4 do pipeline Audio-First:
1. Inspecione todos os takes com npm run voice:inspect e selecione o melhor de cada bloco;
2. Processe com npm run voice:process;
3. Ouça os blocos processados, concilie o texto realmente falado e conduza comigo o Gate 1-5;
4. Se aprovado, rode npm run voice:sync -- --manifest projects/BG001/manifests/voice-manifest.sample.json e atualize docs/sprints/SPRINT-1.md e docs/sprints/SPRINT-4.5.md.
```

##### Prompt 2 — Enviar apenas se substituir algum áudio por download externo licenciado (Task 3 — opcional)
```text
Coloquei novos arquivos externos em asset-vault/ para substituir assets base:
- Arquivo: <CAMINHO_DO_ARQUIVO> | Origem/Autor: <AUTOR_E_URL> | Licença: <EX: CC0-1.0>
Padronize para WAV 48 kHz estéreo se aplicável, salve os termos em asset-vault/licenses/, atualize asset-vault/registry/asset-registry.json e rode npm run assets:validate.
```

##### Prompt 3 — Enviar após revisar os previews 2D/3D (Tasks 4 e 5)
```text
Revisei os renders das Sprints 3 e 4 (out/BG001/BG001-final.mp4 e out/BG001/BG001-hybrid3d-10s.mp4):
- Desejo aplicar o upgrade visual de PS1_STYLE_SPEC.md (atlas 256x256 pintado + membros facetados + sujeira Silent Hill/RE1) antes do BG001 completo? <SIM ou NÃO>
- Outros ajustes visuais desejados (ou "aprovado"): <DESCREVA_AQUI>
Aplique os ajustes mantendo o determinismo, marque as Tasks 4 e 5 em docs/sprints/SPRINT-4.5.md e, com a Cena 1 vocal aprovada, gere a Etapa 1 das Cenas 2 a 6 do BG001.
```
