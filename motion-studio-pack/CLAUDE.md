# Motion Studio (Claude Code)

@AGENTS.md

## Específico do Claude Code
- Comandos: `/video <pedido>` (fluxo completo), `/critique <projeto>`, `/render <projeto> [draft|final]`.
- Skill `motion-reel` (em `.claude/skills/`) dispara quando o usuário pede vídeo/showreel/explainer/short/intro/animação.
- Use o **Opus 5.5** em esforço `xhigh` para filmes novos (`max` quando o gancho carrega um lançamento); `medium` para ajustes.
- Lista de tarefas e subagentes: para vídeos longos, divida por capítulo e peça `docs/ANIMATION_GUIDE.md` antes.
- Imagens: **leia os PNGs** de `out/review/` com a ferramenta Read — é o loop de crítica.
