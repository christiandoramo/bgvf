---
id: SPRINT-2
priority: 1
tags:
  - fase-2
  - assets
  - ps1-3d
  - audio
  - fontes
---
#### Detalhes

**Objetivo**: Produzir, reunir e catalogar no `asset-vault/` apenas os recursos audiovisuais, gráficos e tipográficos estritamente necessários para a produção do `BG001` (*The Door That Shouldn't Exist*), com origem, versão, hash e licença formalmente registrados.

> [!NOTE]
> Conforme a decisão `D-019` (`docs/architecture/DECISIONS.md`), todos os modelos `.glb`, texturas `.png`, ícones `.svg` e áudios `.wav` base foram gerados proceduralmente por código determinístico local (sem usar Blender), mantendo compatibilidade total com o loader `GLB` da Sprint 4. Eventual substituição opcional por curadoria artística humana está documentada na Task 3 de [SPRINT-4.5.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-4.5.md).

#### Tasks

- [x] **Task 1: Mascote e assets 3D principais (`GLB` procedural via `Three.js` — `D-019`)**
	- [x] Modelar/preparar o mascote original com as expressões e poses essenciais (incluindo suporte a `FaceSwapPlane` via nó `face_swap_plane` e mãos POV em `char_pov_hands_rig_v1.glb`).
	- [x] Criar um kit modular de interior (`parede`, `corredor`, `porta`, `armário`, `escada`, `janela`) em estilo low-poly/PS1 (`env_interior_modular_kit_v1.glb`).
	- [x] Criar um ambiente externo simples para suporte narrativo (`env_exterior_yard_night_v1.glb`).
	- [x] Modelar os props essenciais do `BG001`: porta (`prop_door_anomaly_v1.glb`), maçaneta (`prop_doorknob_brass_v1.glb`), telefone (`prop_phone_diegetic_v1.glb`), lanterna (`prop_flashlight_v1.glb`), chave (`prop_clue_key_v1.glb`) e objeto de pista (`prop_clue_floorplan_board_v1.glb`).
- [x] **Task 2: Materiais, texturas e pacote 2D/SVG**
	- [x] Definir a paleta visual oficial da marca (`asset-vault/brand/palette.json`) e criar materiais/texturas low-poly reutilizáveis (`5` texturas PS1 com dithering Bayer 4×4 + `5` estados faciais do `FaceSwapPlane` em `asset-vault/materials-textures/`).
	- [x] Produzir o pacote inicial de ícones e silhuetas SVG para diagramas, plantas baixas (`CutawayFloorplan`), personagens, pistas, ameaças e saídas (`10` arquivos `.svg` em `asset-vault/svg/`).
- [x] **Task 3: Áudio base (Música e SFX)**
	- [x] Sintetizar faixas iniciais originais de música (`mistério` 16s e `neutra` 12s em `48 kHz` estéreo, `asset-vault/audio/music/`).
	- [x] Reunir conjunto inicial sintetizado de SFX essenciais para o `BG001` (`passos`, `rangido de piso`, `rangido de porta`, `3 batidas`, `estática`, `cliques` em `asset-vault/audio/sfx/`).
- [x] **Task 4: Fontes licenciadas para os 16 idiomas**
	- [x] Selecionar e instalar localmente em `asset-vault/fonts/` fontes licenciadas (`SIL OFL 1.1` — família Google Noto) com cobertura completa para os 16 idiomas (`en`, `zh-CN`, `hi`, `ar`, `tr`, `id`, `vi`, `ja`, `ko`, `th`, `pl`, `ru`, `de`, `fr`, `es-419`, `pt-BR`).
	- [x] Validar suporte a glifos especiais (`cmap`), RTL (`ar`), tabelas OpenType de shaping (`GSUB`/`GPOS` para `arab`, `deva`, `thai`) e faces dedicadas CJK (`sc`, `jp`, `kr`) sem depender de CDN (`npm run assets:validate`).
- [x] **Task 5: Gate de validação da Fase 2 (Asset Registry)**
	- [x] Organizar todos os arquivos na estrutura oficial do `asset-vault/` (`brand/`, `characters/`, `environments/`, `props/`, `materials-textures/`, `svg/`, `audio/`, `fonts/`, `licenses/`, `registry/`).
	- [x] Preencher o `Asset Registry` (`asset-vault/registry/asset-registry.json`) registrando ID, versão, origem, autor, licença, hash `SHA-256`, tamanho e localização de cada um dos 51 itens.
	- [x] Confirmar automaticamente (`npm run assets:validate` + Vitest) que todos os recursos necessários ao `BG001` existem localmente, com paridade 1:1 no disco e zero arquivos órfãos ou desnecessários.
