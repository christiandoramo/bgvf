# Arquitetura inicial

## Regra fundamental

Um único renderer: Remotion. A composição principal é responsável pela timeline final, layout multilíngue, elementos 2D e cenas 3D integradas.

## Camadas

- `apps/renderer`: entrypoint e Composition Remotion.
- `packages/schemas`: especificações Zod para projetos/manifestos.
- `packages/components-2d`: futuro local para HUD, diagramas, cartões e overlays SVG/React.
- `packages/components-3d`: futuro local para ThreeCanvas, câmeras, luz e PS1 puppetry.
- `packages/story-engine`: futuro resolvedor de beats declarativos, quando houver casos reais.
- `packages/voice-pipeline`: futuro contrato/ingestão de takes e Voice Manifest.
- `packages/localization` e `packages/caption-layout`: futuras regras de locale, fontes, shaping, células e overflow.

Não criar todos esses pacotes vazios na Sprint 0. A árvore é destino conceitual; implementar a menor unidade que resolve a necessidade atual.

## Dados e determinismo

O manifesto do vídeo será validado com Zod. O renderer deve receber dados validados e resolver beats para componentes. A aparência de cada frame depende apenas de `useCurrentFrame()`, `useVideoConfig()`, dados e seeds fixas.

## Fluxo operacional

Ideia → roteiro em PT-BR → adaptação oral em EN → revisão reversa → guia de pronúncia → ensaio → voz humana aprovada → timestamps → storyboard/stills → animatic → cenas 2D/3D → legendas → mix → render → QA → pacote do projeto.

A voz é gate anterior ao animatic final porque o criador não tem fluência em inglês nem oratória treinada.
