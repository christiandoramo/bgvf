# ChatGPT

O ChatGPT normalmente **não** tem Node + Chromium + ffmpeg no sandbox, então o caminho é o **modo C (Lite)** ou **B (entrega de projeto)**. Se o seu ChatGPT tiver um computador/agente com Node e Chromium (ex.: modo agente/Codex), é o **modo A**: rode `node engine/tools/doctor.mjs`.

## Opção 1 — GPT personalizado (recomendado, uma vez só)
1. *Explorar GPTs → Criar*.
2. **Instruções:** cole `agents/chatgpt-instrucoes.txt` (cabe no limite de ~8 000 caracteres).
3. **Conhecimento:** envie `AGENTS.md`, `docs/api.md`, `engine/lite/lite-template.html`, `presets/*.md`, `prompts/*.md` e (opcional) o `examples/*/index.html`.
4. **Recursos:** ligue *Code Interpreter* (para gerar arquivos/ZIP) — *Browsing* é opcional (verificar fatos).
5. **Iniciar conversa:** "Motion Studio pronto…" já vem das instruções. Peça: *"short 9:16 de 30 s sobre … estilo motion graphic"*.

## Opção 2 — Projeto (ChatGPT Projects)
Crie um Projeto, coloque as **Instruções do projeto** = `chatgpt-instrucoes.txt` e anexe os mesmos arquivos. Todo chat do projeto herda.

## Opção 3 — Chat avulso (Lite)
Cole `prompts/12-lite-chat.md` (prompt Lite) + `engine/lite/lite-template.html`. Peça o vídeo. Salve o HTML devolvido como `video.html`, abra no Chrome/Edge, clique **🔊 Com som** e **⏺ Gravar WebM**.

## Como fechar o loop de crítica no ChatGPT
Ele **não vê** os frames sozinho. Faça assim: abra o HTML, use **🖼 PNG do frame** (ou print) em 4–6 momentos, **anexe as imagens** e diga: *"Faça a passada de crítica (7 eixos, 3 piores problemas com tempo) e conserte"* (`prompts/10`). Repita 2–3 vezes.

## Com Code Interpreter / modo agente (B)
O agente pode gerar o projeto completo e um ZIP. No seu PC: extraia dentro de `motion-studio-pack/projects/`, rode `setup`, depois `node engine/tools/render.mjs projects/NOME --final`.

## Limites
Sem fontes baixadas no Lite (usa fontes do sistema); sem `D.character` no Lite; gravação em tempo real (WebM) em vez de render 60 fps com motion blur; voz só se você mixar depois.
