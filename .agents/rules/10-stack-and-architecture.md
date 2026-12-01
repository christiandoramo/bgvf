---
trigger: model_decision
description: Apply when installing packages, changing TypeScript/React/Remotion architecture, editing package configuration, or planning modules and dependencies.
---

# Stack e arquitetura

- Siga `docs/architecture/STACK.md` e as versões exatas declaradas em `package.json`.
- Não use tags `latest`, dependências sem versão, curingas, ranges `^` ou `~` para dependências diretas.
- Não altere versão de Node, npm, React, Remotion, Three.js, R3F, TypeScript, Zod, Vite ou Vitest sem um registro de decisão e justificativa de compatibilidade.
- `remotion`, `@remotion/cli`, `@remotion/renderer` e `@remotion/three` devem ter exatamente a mesma versão.
- React e React DOM devem permanecer na mesma versão.
- Remotion é o único renderer. Use `ThreeCanvas` de `@remotion/three` para cenas R3F; React/SVG faz a camada 2D dentro da mesma composição.
- Vite é dependência de suporte ao Vitest; não criar um segundo dev server nem renderer de vídeo com Vite.
- Não adicionar monorepo/workspaces, estado global, banco de dados ou sistema de plugin sem necessidade demonstrada pela Sprint atual.
- Prefira funções puras, tipos explícitos e schemas Zod nas fronteiras dos dados.
- Gere `package-lock.json` com o npm de destino e valide a instalação limpa com `npm ci`.
