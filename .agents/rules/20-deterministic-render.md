---
trigger: glob
globs: "*.ts, *.tsx, *.js, *.jsx, *.mjs"
description: Determinismo obrigatório para composição Remotion, animação SVG/React, cenas Three.js/R3F, áudio e renderização por frame.
---

# Contrato determinístico

- Toda imagem é função do frame atual, da configuração do projeto, dos dados declarados e de seeds fixas.
- Use `useCurrentFrame()` e `useVideoConfig()` para posicionar e animar elementos no Remotion.
- Não determine aparência final com `Math.random()`, `Date.now()`, `setTimeout`, `setInterval`, `requestAnimationFrame`, relógio de sistema, estado incremental ou rede.
- Em cenas Three.js/R3F integradas via `ThreeCanvas`, derive transformações a partir do frame Remotion. Não usar `useFrame()` como relógio independente da renderização final.
- Para clips/rigs importados, posicione o mixer em tempo absoluto por frame; não acumule `deltaTime`.
- Use seeds determinísticas derivadas de identificadores estáveis (projeto/beat/asset).
- Pré-carregue imagens, áudio, fontes e modelos; proíba CDN/rede no render.
- Não capturar canvas em tempo real como entrada do próprio render. Para imagens de cena reutilizadas na UI, use still determinístico pré-gerado.
- Faça teste de seek em frames fora de ordem e render repetido antes de chamar a implementação de determinística.
