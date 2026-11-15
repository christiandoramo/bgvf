# Codex CLI (OpenAI) — modo A

O Codex lê **`AGENTS.md`** da pasta automaticamente. Nada para configurar além do ambiente.

```bash
cd motion-studio-pack && ./setup.sh        # Windows: .\setup.ps1
codex                                       # inicia na pasta
```
Cole o `MASTER_PROMPT.md` (ou apenas peça: *"Use o Motion Studio. Short 9:16 de 30 s sobre …"*).

## Dicas
- Se pedir confirmação para cada comando, conceda por sessão a `node`, `ffmpeg`, `python` e escrita em `projects/`.
- Dê feedback visual: o Codex lê imagens — peça que **abra `out/review/contact.png`** (ou anexe) a cada rodada de crítica.
- Para tarefas longas, peça **capítulos** e `docs/ANIMATION_GUIDE.md`.
- Modelo: escolha o mais capaz disponível; use esforço alto para filmes novos.
