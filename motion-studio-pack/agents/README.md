# Usando o pack em cada agente

O pack é **agnóstico de agente**: a "lei" está em `AGENTS.md` (padrão lido por Codex, Cursor, Copilot, Gemini CLI, opencode, Windsurf e outros) e há arquivos finos para os que usam nome próprio (`CLAUDE.md`, `GEMINI.md`, `.cursor/rules`, `.github/copilot-instructions.md`, `.windsurfrules`) — todos mandam ler `AGENTS.md`.

| agente | modo | como começar | arquivo |
|---|---|---|---|
| **Claude Code** | A | abra a pasta, rode `claude`, use **`/video`** (ou cole `MASTER_PROMPT.md`) | `claude-code.md` |
| **ChatGPT** | C/B (A com computador) | GPT personalizado com `chatgpt-instrucoes.txt` + arquivos; ou Projeto | `chatgpt.md` |
| **Codex CLI** | A | `codex` dentro da pasta; ele lê `AGENTS.md` sozinho | `codex-cli.md` |
| **Gemini CLI / Gems** | A / C | `gemini` na pasta (lê `GEMINI.md`); ou Gem com as instruções | `gemini.md` |
| **Cursor · Windsurf · Copilot Agent** | A | abra a pasta; regras carregam sozinhas | `cursor-windsurf-copilot.md` |
| **opencode · Ollama · LM Studio** | A | `opencode` na pasta; modelo local com `/ollama` | `local-llm-opencode.md` |

## Teste de 1 minuto (qualquer agente)
```text
Leia AGENTS.md e docs/api.md. Rode `node engine/tools/doctor.mjs`. Depois renderize um rascunho do examples/01-reel-9x16 e me diga o caminho do MP4 e o LUFS.
```
Se isso funcionar, o ambiente está pronto. Se o agente não puder rodar comandos, use o **modo Lite** (`prompts/12-lite-chat.md`).

## Recomendações de modelo
- **Melhor:** Claude **Opus 5.5** em esforço `xhigh` (filmes novos) ou `max` (quando os 3 primeiros segundos carregam um lançamento); `medium` para ajustes pequenos.
- Outros modelos de ponta servem (GPT, Gemini), mas **erram mais em coordenadas/tempo**: use rascunhos curtos, `check.mjs` com frequência e a folha de contato para dar feedback visual.
- Modelos locais pequenos: peça **cenas curtas**, copie de `examples/` e evite estilos muito detalhados.
