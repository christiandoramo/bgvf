# Gemini

## Gemini CLI (modo A)
O CLI carrega **`GEMINI.md`** da pasta (que manda ler `AGENTS.md`).
```bash
cd motion-studio-pack && ./setup.sh
gemini
```
Cole `MASTER_PROMPT.md`. Para imagens (folha de contato), cite o caminho (`@projects/NOME/out/review/contact.png`).

## Gem (app Gemini, modo C/B)
1. *Gems → Novo Gem*. **Instruções:** use `agents/chatgpt-instrucoes.txt` (serve igual).
2. **Arquivos de conhecimento:** `AGENTS.md`, `docs/api.md`, `engine/lite/lite-template.html`, `presets/*.md`.
3. Use como o ChatGPT Lite: salve o HTML, abra no navegador, grave. Para crítica, anexe prints.

## Dica
Gemini tem janela de contexto grande: dá para anexar **toda** a pasta `docs/` + `prompts/` de uma vez.
