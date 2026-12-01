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

> [!NOTE]
> A revisão visual/editorial subjetiva do preview 2D pelo criador está consolidada na Task 4 de [SPRINT-4.5.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-4.5.md).

#### Tasks

- [x] **Task 1: Composição Remotion 9:16 e Schemas Zod**
	- [x] Configurar a composição principal `Bg150Video` (`1080×1920 @ 30 FPS`) em `apps/renderer/` (`Bg150Composition.tsx` e `Root.tsx` com `calculateMetadata` dinâmico por manifesto, mantendo `FactorySmokeTest`).
	- [x] Criar os schemas Zod em `packages/schemas/src/beat-manifest.ts` para configuração de projeto e `BeatManifest` (validando `startFrame`/`endFrame`, IDs, modos `tactical_2d`/`ps1_3d`, brevidade diegética e referências).
	- [x] Escrever testes unitários em Vitest (`tests/beat-manifest.test.ts`) garantindo rejeição de manifestos inválidos, lacunas ou sobreposição indevida de frames e legendas.
- [x] **Task 2: Implementação da CLI local**
	- [x] Criar os comandos base em `scripts/cli.mjs`: `doctor` (checagem de ambiente + `asset-vault/`), `new` (scaffold de projeto `BG-150-STORY`/`BG-150-PUZZLE`) e `validate` (validação Zod, integridade de assets e bloqueio de URLs remotas).
	- [x] Implementar os comandos de visualização e exportação: `preview`, `stills` (com geração automática de `contact-sheet.png` e previews reduzidos `540×960` e `360×640`), `render-draft`, `render-final` e `package`.
- [x] **Task 3: Timeline determinística e pré-carregamento**
	- [x] Implementar o resolvedor de timeline por frames (`packages/story-engine/src/deterministic.ts` + `useCurrentFrame()` / `useVideoConfig()`), garantindo ausência total de `Math.random()`, `Date.now()` ou timers.
	- [x] Implementar pré-carregamento local bloqueante (`delayRender` / `FontFace` / `Image`) de todas as 12 fontes locais e 10 SVGs (`apps/renderer/src/local-assets.ts`, zero dependência de CDN durante o render).
	- [x] Configurar timecode SMPTE por frame (`formatFrameTimecode`) e seeds pseudoaleatórias fixas (`deterministicSeed` / `seededUnitFloat`) derivadas do ID do beat/asset (`tests/deterministic-timeline.test.ts`).
- [x] **Task 4: Componentes Tactical 2D / SVG (`packages/components-2d/`)**
	- [x] Implementar elementos base (`BaseElements.tsx`): títulos (`TitleCard`), painéis (`TacticalPanel`) e barra de progresso (`ProgressBar`).
	- [x] Implementar `CutawayFloorplan` (`CutawayFloorplan.tsx` — planta baixa/corte transversal parametrizado por dados com cômodos, hachura de área vazia, trajetória animada e marcadores).
	- [x] Implementar `RuleCard` (`RuleCard.tsx`), `RuleProgressDots` (`BaseElements.tsx`), `KineticCounter` (`KineticCounter.tsx` com suporte a número omitido `missingValue`), `ClueDiagram` (`ClueDiagram.tsx`) e `TapeHeaderHUD` (`TapeHeaderHUD.tsx` com timecode por frame).
- [x] **Task 5: Gate de validação da Fase 3 (Determinismo 2D)**
	- [x] Criar um manifesto 2D de teste exercitando todos os componentes criados e os 16 idiomas (`projects/BG001/manifests/validation-2d.manifest.json`).
	- [x] Executar renderizações repetidas (`run1.mp4` vs `run2.mp4` com quadros `rgb24` decodificados 100% idênticos) e *seek* aleatório fora de ordem (`[405, 45, 315, 135, 0, 225]` vs `[0, 45, 135, 225, 315, 405]`) via `npm run verify:2d` para comprovar determinismo absoluto.
	- [x] Confirmar que o manifesto válido gera o MP4 vertical final (`out/BG001/BG001-final.mp4`, `1080×1920 @ 30 FPS`, H.264 + AAC `48 kHz` estéreo) sem alterar manualmente os componentes React.
