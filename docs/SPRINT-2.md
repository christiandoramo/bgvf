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

#### Tasks

- [ ] **Task 1: Mascote e assets 3D principais (Blender -> GLB)**
	- [ ] Modelar/preparar o mascote original com as expressões e poses essenciais (incluindo suporte a `FaceSwapPlane` se aplicável).
	- [ ] Criar um kit modular de interior (parede, corredor, porta, armário, escada, janela) em estilo low-poly/PS1.
	- [ ] Criar um ambiente externo simples para suporte narrativo.
	- [ ] Modelar os props essenciais do `BG001`: porta, maçaneta, telefone, lanterna, chave e objetos de pista.
- [ ] **Task 2: Materiais, texturas e pacote 2D/SVG**
	- [ ] Definir a paleta visual oficial da marca e criar materiais/texturas low-poly reutilizáveis.
	- [ ] Produzir o pacote inicial de ícones e silhuetas SVG para diagramas, plantas baixas (`CutawayFloorplan`), personagens, pistas, ameaças e saídas.
- [ ] **Task 3: Áudio base (Música e SFX)**
	- [ ] Selecionar ou sintetizar faixas iniciais de música (mistério e neutra), originais ou devidamente licenciadas.
	- [ ] Reunir conjunto inicial de SFX essenciais para o `BG001` (passos, rangido de piso/porta, batidas, estática, cliques).
- [ ] **Task 4: Fontes licenciadas para os 16 idiomas**
	- [ ] Selecionar e baixar localmente fontes licenciadas com cobertura completa para os 16 idiomas (`en`, `zh-CN`, `hi`, `ar`, `tr`, `id`, `vi`, `ja`, `ko`, `th`, `pl`, `ru`, `de`, `fr`, `es-419`, `pt-BR`).
	- [ ] Validar suporte a glifos especiais, RTL (árabe), shaping e caracteres CJK sem depender de CDN.
- [ ] **Task 5: Gate de validação da Fase 2 (Asset Registry)**
	- [ ] Organizar todos os arquivos na estrutura oficial do `asset-vault/` (`characters/`, `environments/`, `props/`, `audio/`, `fonts/`, `licenses/`, etc.).
	- [ ] Preencher o `Asset Registry` registrando ID, versão, origem, licença, hash e localização de cada item.
	- [ ] Confirmar que todos os recursos necessários ao `BG001` existem localmente e que nenhum asset genérico desnecessário foi criado.