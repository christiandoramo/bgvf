---
id: SPRINT-6
priority: 1
tags:
  - fase-6
  - template-bg-150
  - safe-zones
  - animatic
  - frame-strips
  - qa-scorecard
---
#### Detalhes

**Objetivo**: Consolidar a arquitetura de composição `BG-150` em camadas explícitas e reutilizáveis (`SafeZones`, `TopCaptionGrid`, `MainVisualArea`, `MascotLayer`, `BottomCaptionGrid`, `ProgressIndicator` e `AudioTimeline`), formalizar os templates declarativos `BG-150-STORY` e `BG-150-PUZZLE` sem acoplamentos específicos de episódio, implementar as ferramentas rápidas de pré-finalização e inspeção temporal (`animatic`, `frame-strips` e render parcial localizado por `--beat`/`--frames`) e entregar o sistema reproduzível de Checklist + Scorecard de Crítica (`>= 8/10`), comprovando no gate que um projeto de teste completo (`90–150 s`) vai de manifesto a MP4 final empacotado com QA reproduzível.

> [!NOTE]
> Esta sprint constrói e valida toda a infraestrutura de template, inspeção rápida e QA exigida antes da produção real do `BG001` (Fase 7) e do `BG003` (Fase 9). Os manifestos de validação da Fase 6 usam escopo técnico explícito (`validation_template`), distinguindo checagens automatizadas de aprovação editorial humana.

#### Tasks

- [x] **Task 1: Camadas explícitas da composição `BG-150` (`src/templates/`)**
	- [x] Implementar `SafeZones` (`src/templates/safe-zones.ts` e `src/templates/SafeZones.tsx`) com orçamento geométrico exato de `1080×1920`, proteção de bordas verticais/horizontais sem comprimir as 16 células (`8+8`), validador `auditSafeZoneGeometry()` e guias visuais opcionais apenas para inspeção (`showSafeZoneGuides`).
	- [x] Extrair `MainVisualArea` (`src/templates/MainVisualArea.tsx`), `MascotLayer` (`src/templates/MascotLayer.tsx`) e `ProgressIndicator` (`src/templates/ProgressIndicator.tsx`), integrando-os com `TopCaptionGrid`, `BottomCaptionGrid` e `AudioTimeline` em `src/renderer/Bg150Composition.tsx`.
- [x] **Task 2: Templates `BG-150-STORY` e `BG-150-PUZZLE` + Desacoplamento de Cena**
	- [x] Definir contratos e validadores de template (`src/templates/template-presets.ts`): fases narrativas (`hook`, `setup`, `escalation`, `payoff` para `BG-150-STORY`; `hook`, `rules`, `observation`, `clue`, `reveal` para `BG-150-PUZZLE`), `ObservationTimerHUD` para janelas justas de observação e overlay diegético `anomaly_reticle` para revelação de resposta em puzzles.
	- [x] Tornar `Ps1Stage3D` (`src/components-3d/Ps1Stage3D.tsx` e `src/schemas/beat-manifest.ts`) agnóstico de história com suporte a `sceneVariant: "interior_room"` (sem porta anômala obrigatória) e posicionamento declarativo `props` a partir do `asset-vault/`, viabilizando o `BG003` na Fase 9 sem alterar a engine.
	- [x] Evoluir `npm run cli -- new <ID> --template BG-150-STORY|BG-150-PUZZLE` para gerar esqueletos multi-beat completos e fiéis a cada template.
- [x] **Task 3: Animatic, Frame Strips e Correção Localizada sem Reconstrução Total**
	- [x] Implementar `npm run cli -- frame-strips <ID|manifest.json>` gerando tiras horizontais por beat (evolução temporal `0% → 100%` de cada beat) e prancha consolidada `out/<ID>/frame-strips.png`.
	- [x] Implementar `npm run cli -- animatic <ID|manifest.json>` gerando MP4 rápido (`30 FPS`, `AAC 48 kHz` estéreo) a partir de quadros-chave renderizados pelo próprio Remotion sincronizados à trilha real de narração, música com *ducking* e SFX.
	- [x] Adicionar suporte a `--beat <beatId>` e `--frames <inicio>-<fim>` em `stills`, `render-draft` e `render-final` para validar correções localizadas em segundos sem re-renderizar o episódio inteiro.
- [x] **Task 4: Checklist Técnico, Scorecard de Crítica (`>= 8/10`) e Blindagem da Pipeline**
	- [x] Implementar `src/qa/scorecard.ts` e `src/qa/checklist.ts` cobrindo os 7 eixos oficiais (`hook`, `legibility`, `motion`, `variety`, `composition`, `visualIdentity`, `sound`, nota mínima `8/10`), registro obrigatório dos 3 principais problemas por ciclo e separação estrita entre gate técnico automatizado e avaliação humana/editorial.
	- [x] Adicionar `npm run cli -- scorecard-init` e `npm run cli -- qa` (validando manifesto, 16 idiomas, zero overflow, fontes locais, licenças/`SHA-256`, `SafeZones`, `FFprobe`, loudness EBU R128 `-14 LUFS` / `<= -1.5 dBTP`, ausência de quadros pretos acidentais via `blackdetect` e scorecard), integrando o resultado ao `cli package`.
	- [x] Eliminar lacunas operacionais nos utilitários e guias: espelhamento automático para `public/audio/` em `voice:sync`, suporte tanto a smoke (`5 s`) quanto a episódios `BG-150` (`90–150 s`) em `src/cli/qa/verify-video.mjs` e atualização de caminhos em `docs/` e `README.md`.
- [x] **Task 5: Gate de Validação da Fase 6**
	- [x] Criar suítes automatizadas em Vitest (`tests/templates-and-safezones.test.ts` e `tests/qa-scorecard.test.ts`) cobrindo geometria `SafeZones`, templates `STORY`/`PUZZLE`, `CritiqueScorecard` e regras de bloqueio.
	- [x] Executar o ciclo completo ponta a ponta em projeto de validação `BG-150` de `90–150 s` (`validate` → `stills` em 3 escalas → `frame-strips` → `animatic` → render parcial `--beat` → `render-final` → `qa` → `package`), além de validar o template `BG-150-PUZZLE` e as suítes de verificação.
	- [x] Registrar comandos, métricas reais e evidências em [SPRINT-6-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-6-REPORT.md).
