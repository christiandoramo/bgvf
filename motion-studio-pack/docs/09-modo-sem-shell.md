# 09 · Modo sem shell (B e C) — quando o agente não roda comandos

Nem todo agente tem terminal. O pack funciona em **3 modos**:

| modo | o agente… | você… | resultado |
|---|---|---|---|
| **A · Estúdio** | roda comandos, lê/escreve arquivos | só pede o vídeo | MP4 final com som −14 LUFS + folha de contato |
| **B · Entrega de projeto** | escreve arquivos (e talvez roda Python), **sem navegador** | roda 1–2 comandos | o agente entrega `projects/NOME/`; você renderiza |
| **C · Chat puro (Lite)** | só conversa | salva 1 `.html` e abre no navegador | player com som + gravação WebM |

## Modo B — o agente gera o projeto, você renderiza
Típico: ChatGPT com Code Interpreter/Projects (Python sem Chromium), Gemini com arquivos, Claude.ai com criação de arquivos.
1. Anexe/deixe acessível a pasta (ou ao menos `AGENTS.md`, `docs/api.md`, `engine/runtime/*`, `examples/` e `engine/templates/`).
2. Cole `MASTER_PROMPT.md`. O agente escreve `projects/NOME/index.html` + `docs/` (+ `voice.py` se houver voz) e **lhe entrega os arquivos**.
3. No seu computador (uma vez: `setup.ps1`/`setup.sh`), coloque `projects/NOME/` na pasta do pack e rode:
```bash
cd engine
node tools/snap.mjs projects/NOME --every 0.5     # veja out/review/contact.png (e mostre ao agente para ele corrigir!)
node tools/render.mjs projects/NOME --draft
node tools/render.mjs projects/NOME --final
```
4. **Feche o loop de crítica manualmente:** envie `contact.png`/`strip.png`/`phone.png` de volta ao agente (ele lê imagens) e peça a passada de crítica (`prompts/10`). Repita até as notas ≥ 8.

## Modo C — Lite (arquivo único)
Veja `prompts/12-lite-chat.md`: cole o prompt Lite + o conteúdo de `engine/lite/lite-template.html`. O agente devolve **um HTML**; você o abre no Chrome/Edge, clica **🔊 Com som** e **⏺ Gravar WebM**.
Para refinar: tire print/GIF do resultado e mostre ao agente ("o texto da cena 3 estoura", "a transição 2 desliza").

## Como migrar do Lite para o pack completo
As `scene(a,b,(t,T,dur)=>{…})` do Lite viram `Film.scene(a,b,(g,t,c)=>{…})` (o contexto `g` passa a ser parâmetro; `sp/track/rr/txt` → `M.sp/M.track/D.rr/D.text`). A estrutura é a mesma.

## O que muda por agente (resumo; detalhes em `agents/`)
| agente | modo típico | observação |
|---|---|---|
| Claude Code | A | melhor experiência; use `/video` e a skill `motion-reel` |
| Codex CLI · Gemini CLI · opencode · Cursor · Windsurf · Copilot Agent | A | leem `AGENTS.md`/regras da pasta |
| ChatGPT (chat) | C ou B | GPT personalizado com `agents/chatgpt-instrucoes.txt` + arquivos de conhecimento |
| ChatGPT/Claude "com computador" na nuvem | A (se tiver Node+Chromium+ffmpeg) | rode `doctor` primeiro |
| LLM local (Ollama/LM Studio) via agente CLI | A | modelos pequenos erram mais: use rascunhos + `check` com frequência |
