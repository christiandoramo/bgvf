# Cursor · Windsurf · GitHub Copilot (agent mode) — modo A

Abra a pasta `motion-studio-pack` como workspace. As regras carregam sozinhas:
- **Cursor:** `.cursor/rules/motion-studio.mdc` (sempre aplicada) → manda ler `AGENTS.md`.
- **Windsurf:** `.windsurfrules` → idem.
- **Copilot (VS Code):** `.github/copilot-instructions.md` → idem. Use o **modo Agent** (não só chat) para ele rodar comandos.

1. No terminal integrado: `./setup.sh` (Windows: `.\setup.ps1`).
2. No chat/agent: cole `MASTER_PROMPT.md` e peça o vídeo.
3. Para ver o resultado: abra `projects/NOME/index.html` no navegador (player com play/som) ou o MP4 em `out/`.
4. Feedback visual: arraste `out/review/contact.png` para o chat.

Dica: selecione **um modelo forte** (Claude Opus/Sonnet, GPT de ponta, Gemini Pro). Modelos "rápidos" erram mais em tempo/coordenadas.
