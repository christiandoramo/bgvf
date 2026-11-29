---
id: SPRINT-5
priority: 1
tags:
  - fase-5
  - intervencao-humana
  - gravacao-vocal
  - curadoria-assets
  - revisao-visual
---
#### Detalhes

**Objetivo**: Consolidar em um único roteiro prático todas as tarefas das **Sprints 0, 1, 2, 3 e 4** que exigem **intervenção pessoal do criador** (gravação de voz humana real no Samsung Galaxy A14, curadoria/substituição opcional de músicas ou SFX e aprovação visual/editorial dos previews), com comandos de autoverificação local e prompts prontos para acionar o Antigravity quando necessário.

> [!IMPORTANT]
> **Por que esta sprint existe (`D-020`):** A IA constrói toda a engenharia, schemas, assets procedurais, fontes licenciadas e motores 2D/3D nas Sprints 0 a 4 sem travar o projeto e sem jamais fingir uma gravação humana ou revisão subjetiva. Quando você tiver tempo para gravar e revisar, basta seguir este guia na ordem abaixo.

---

#### Tasks (Checkpoints Humanos Consolidados)

- [ ] **Task 1 (Origem: Sprint 0): Conferência visual rápida do Remotion Studio**
	- [ ] Subir o Studio local (`npm run dev`), abrir `http://localhost:3000` no navegador e confirmar visualmente que a composição `FactorySmokeTest` aparece na barra lateral e toca o preview vertical `1080×1920`.
	- **Como saber sozinho se está tudo certo:** Se a página abrir sem tela vermelha de erro, mostrar `FactorySmokeTest` à esquerda e animar o emblema dourado com barra de progresso inferior por `5 s`, está 100% certo. Encerre no terminal com `Ctrl+C`. *(Não precisa enviar prompt só para isso, a menos que veja algum erro visual).*

- [ ] **Task 2 (Origem: Sprint 1 — Obrigatória para o `BG001`): Gravação da amostra vocal humana (20–30 s) no Samsung Galaxy A14**
	- [ ] Treinar 5–10 minutos abrindo [practice-trainer.html](file:///home/christiandoramo/projects/bgvf/projects/BG001/study-only/practice-trainer.html) no navegador e lendo [pronunciation-guide-s01.md](file:///home/christiandoramo/projects/bgvf/projects/BG001/pronunciation-guide-s01.md).
	- [ ] Preparar o cômodo mais silencioso (Modo Avião, sem ventilador, celular apoiado a `20 cm` e `30°–45°` fora do eixo da boca, conforme [VOICE_RECORDING_SOP.md](file:///home/christiandoramo/projects/bgvf/docs/VOICE_RECORDING_SOP.md)).
	- [ ] Gravar e copiar para `voice-recordings/raw/` (e para sua pasta externa de backup, ex.: `~/Backups/bgvf-voice/BG001/`):
		- `BG001_s01_roomtone_s01.m4a` *(ou `.wav`, 20 a 30 segundos de silêncio do quarto)*
		- `BG001_s01_b01_take01.m4a` *(2 a 4 takes das frases `l01` + `l02`: `_take01`, `_take02`...)*
		- `BG001_s01_b02_take01.m4a` *(2 a 4 takes das frases `l03` + `l04`)*
		- `BG001_s01_b03_take01.m4a` *(2 a 4 takes das frases `l05` + `l06`)*
		- `BG001_s01_b04_take01.m4a` *(2 a 4 takes das frases `l07` + `l08`)*
	- **Como saber sozinho se os arquivos brutos estão legíveis antes de chamar a IA:**
	  Rode no terminal na raiz do projeto:
	  ```bash
	  npm run voice:inspect -- voice-recordings/raw/BG001_s01_roomtone_s01.m4a
	  npm run voice:inspect -- voice-recordings/raw/BG001_s01_b01_take01.m4a
	  ```
	  Se mostrar `Clipping detectado: NÃO [OK]` e duração entre `20–35 s` no *room tone* e `~5–9 s` em cada bloco, seus brutos estão ótimos!
	- **Precisa mandar prompt? SIM** — use o **Prompt 1** na seção final deste documento para a IA processar os takes escolhidos (`-14 LUFS`), atualizar o `Voice Manifest` e conduzir o Gate de Inteligibilidade 1–5 com você.

- [ ] **Task 3 (Origem: Sprint 2 — Curadoria opcional): Audição e revisão artística do `asset-vault/`**
	- [ ] Ouvir as faixas base sintetizadas em `asset-vault/audio/music/` e os SFX em `asset-vault/audio/sfx/` (`passos`, `rangido de piso`, `rangido de porta`, `3 batidas`, `estática`, `clique`).
	- [ ] Revisar os ícones vetoriais em `asset-vault/svg/`, a paleta em `asset-vault/brand/palette.json` e as texturas/expressões pixeladas (`FaceSwapPlane`) em `asset-vault/materials-textures/`.
	- [ ] *(Opcional — somente se quiser substituir algum áudio/asset procedural por um arquivo externo gratuito CC0/licenciado que você baixou):*
		1. Confirme que a licença permite uso comercial/audiovisual sem restrição incompatível (ex.: `CC0-1.0` ou `CC-BY-4.0`);
		2. Salve o texto/comprovante da licença e a URL de origem em `asset-vault/licenses/`;
		3. Coloque o arquivo na subpasta correspondente de `asset-vault/` e peça à IA (usando o **Prompt 2** abaixo) para converter ao padrão técnico (`48 kHz` WAV / `.glb`), calcular o `SHA-256` e registrar no `asset-registry.json`.
	- **Como saber sozinho se o `asset-vault/` está íntegro:**
	  ```bash
	  npm run assets:validate
	  ```
	  Se retornar `Asset Vault aprovado` com exit code `0`, todos os hashes, licenças, fontes dos 16 idiomas, áudios e modelos `.glb` estão válidos. *(Se você aprovar os assets procedurais como estão, **não precisa** baixar nada da internet!).*

- [ ] **Task 4 (Origem: Sprint 3 — Revisão visual 2D): Aprovação humana do preview `Tactical 2D` e safe zones**
	- [ ] Assistir ao MP4 de validação 2D e revisar a *contact sheet* / *stills* gerados na Sprint 3 em três escalas (`1080×1920`, `540×960` e `360×640` ou direto na tela do celular).
	- [ ] Confirmar se `CutawayFloorplan`, `RuleCard`, `KineticCounter`, `ClueDiagram` e `TapeHeaderHUD` estão legíveis em movimento e respeitam as *safe zones*.
	- **Como saber se está certo:** A leitura dos rótulos curtos (`1–3 palavras`) precisa ser imediata mesmo em janela pequena, sem colidir com as faixas superior e inferior reservadas às 16 legendas. Se quiser ajustes visuais, envie o **Prompt 3**.

- [ ] **Task 5 (Origem: Sprint 4 — Revisão visual 3D + Voz completa do `BG001`): Aprovação da cena híbrida PS1 3D e gravação restante do `BG001`**
	- [ ] Assistir ao render de teste de `10 s` da Sprint 4 combinando POV (`FirstPersonRig`), `FaceSwapPlane`, presets de luz (`hallway_night`, `door_underlight`, `flashlight_cone`, `cctv_feed`) e transição `2D/3D`.
	- [ ] Após a aprovação da amostra vocal da **Task 2**, pedir à IA a adaptação oral + folha de pronúncia das **Cenas 2 a 6 (`s02`–`s06`)** do `BG001` e gravar os blocos restantes no Samsung Galaxy A14 seguindo o mesmo `VOICE_RECORDING_SOP.md`.

---

#### Guia Rápido de Prompts (Copie e cole quando concluir cada etapa)

##### Prompt 1 — Enviar após gravar a amostra da Cena 1 no Galaxy A14 (Task 2)
```text
Gravei os arquivos da amostra vocal do BG001 (Cena 1: room tone + blocos b01 a b04) em voice-recordings/raw/ e já fiz backup externo em <CAMINHO_DO_SEU_BACKUP> (distância usada: <EX: 20> cm, cômodo: <EX: quarto com cortina>).
Inspecione todos os takes em voice-recordings/raw/, me diga qual take de cada bloco ficou tecnicamente mais limpo, processe os escolhidos com npm run voice:process, meça LUFS/True Peak com npm run voice:inspect e conduza comigo o Gate de Inteligibilidade 1-5 da Sprint 1 (e marque a Task 2 da docs/SPRINT-5.md).
```

##### Prompt 2 — Enviar apenas se você baixar algum SFX/música externo para substituir os sintetizados (Task 3 — opcional)
```text
Coloquei novos arquivos externos em asset-vault/ para substituir assets base:
- Arquivo: <CAMINHO_DO_ARQUIVO> | Origem/Autor: <AUTOR_E_URL> | Licença: <EX: CC0-1.0>
Padronize o formato técnico se necessário (WAV 48 kHz estéreo), salve os termos em asset-vault/licenses/, atualize asset-vault/registry/asset-registry.json com o novo SHA-256 e rode npm run assets:validate.
```

##### Prompt 3 — Enviar após revisar os vídeos de teste das Sprints 3 e 4 (Tasks 4 e 5)
```text
Revisei os renders das Sprints 3 e 4 conforme docs/SPRINT-5.md:
- Ajustes visuais desejados (ou "aprovado sem ajustes"): <DESCREVA_AQUI>
Aplique os ajustes necessários mantendo o determinismo, atualize os checkboxes correspondentes em docs/SPRINT-5.md e, se a amostra vocal da Cena 1 já estiver aprovada, gere o roteiro oral + guia fonético das Cenas 2 a 6 do BG001.
```

