---
trigger: model_decision
description: Apply when creating tests, running validation, exporting MP4, reviewing a render, or reporting sprint completion.
---

# Qualidade e relato

- Use os comandos descritos em `docs/guides/COMMANDS.md`.
- Para concluir Sprint 0, exigir `doctor`, typecheck, Vitest, render de fumaça e inspeção FFprobe bem-sucedidos.
- Não marcar um teste como aprovado se foi ignorado, simulado ou não executado.
- Inspecione os streams reais do MP4: resolução, FPS, duração, codec de vídeo, codec de áudio, taxa de amostragem e canais.
- Separe resultados técnicos automatizados de julgamento humano/editorial.
- Cada mudança que toque o pipeline deve vir acompanhada de teste relevante.
- Relate comandos completos, status de saída, versões efetivamente instaladas e pendências.
- Nunca invente que abriu Studio, inspecionou preview, viu frames ou mediu loudness se isso não foi feito.
