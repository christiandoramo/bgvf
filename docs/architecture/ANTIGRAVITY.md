# Antigravity — como este repositório carrega contexto

Esta estrutura usa os caminhos nativos de workspace do Antigravity, conforme a documentação oficial: https://antigravity.google/docs/rules/ e https://antigravity.google/docs/skills/.

- `AGENTS.md` e `GEMINI.md` na raiz: instruções sempre ativas.
- `.agents/rules/*.md`: regras modulares; cada arquivo tem frontmatter YAML com `trigger` válido.
- `.agents/skills/<skill-name>/SKILL.md`: procedimento reutilizável com `name` e `description` em YAML.

As rules são restrições permanentes ou condicionais. As skills são procedimentos de várias etapas. Os arquivos estão no primeiro nível de profundidade esperado pelo scanner do Antigravity; não movê-los para subpastas sem atualizar manifests.

Para conferir no Antigravity App, abra Customizations/Settings do workspace e confirme que Rules e Skills aparecem. No Antigravity CLI, `/skills` lista as skills; depois de alterar uma skill numa sessão CLI, use `/skills reload` ou abra uma nova conversa.

O histórico das decisões de setup e reorganização do workspace está documentado em [DECISIONS.md](file:///home/christiandoramo/projects/bgvf/docs/architecture/DECISIONS.md) (`D-016` e `D-022`).
