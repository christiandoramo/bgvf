---
id: SPRINT-3
priority: 1
tags:
  - fase-3
  - motor-2d
  - remotion
  - cli
  - determinismo
---
#### Detalhes

**Objetivo**: Construir a base determinística da engine em Remotion (9:16), os contratos de dados em Zod (`BeatManifest`), a CLI operacional e a biblioteca de componentes SVG/React (*Tactical Motion Graphics 2D*), validando a geração de um MP4 vertical a partir de um manifesto sem edição manual de código.

#### Tasks

- [ ] **Task 1: Composição Remotion 9:16 e Schemas Zod**
	- [ ] Configurar a composição principal 1080×1920 @ 30 FPS em `apps/renderer/`.
	- [ ] Criar os schemas Zod em `packages/schemas/` para configuração de projeto e `BeatManifest` (validando `startFrame`/`endFrame`, IDs, modos e referências).
	- [ ] Escrever testes unitários em Vitest para garantir rejeição de manifestos inválidos ou com sobreposição indevida de frames.
- [ ] **Task 2: Implementação da CLI local**
	- [ ] Criar os comandos base em `scripts/`: `doctor` (checagem de ambiente), `new` (scaffold de projeto) e `validate` (validação de schema e integridade).
	- [ ] Implementar os comandos de visualização e exportação: `preview`, `stills`, `render-draft`, `render-final` e `package`.
- [ ] **Task 3: Timeline determinística e pré-carregamento**
	- [ ] Implementar o resolvedor de timeline por frames (`useCurrentFrame()` / `useVideoConfig()`), garantindo ausência total de `Math.random()`, `Date.now()` ou timers.
	- [ ] Implementar pré-carregamento local de fontes, imagens e mídias (sem dependência de CDN durante o render).
	- [ ] Configurar timecode e seeds pseudoaleatórias fixas derivadas do ID do beat/asset.
- [ ] **Task 4: Componentes Tactical 2D / SVG (`packages/components-2d/`)**
	- [ ] Implementar elementos base: títulos, painéis, barra de progresso e cartões.
	- [ ] Implementar `CutawayFloorplan` (planta baixa/corte transversal parametrizado por dados).
	- [ ] Implementar `RuleCard`, `RuleProgressDots`, `KineticCounter`, `ClueDiagram` e `TapeHeaderHUD` (com timecode por frame).
- [ ] **Task 5: Gate de validação da Fase 3 (Determinismo 2D)**
	- [ ] Criar um manifesto 2D de teste exercitando os componentes criados.
	- [ ] Executar renderizações repetidas e *seek* aleatório de frames para comprovar determinismo absoluto.
	- [ ] Confirmar que o manifesto válido gera o MP4 vertical final sem necessidade de alterar manualmente os componentes React.