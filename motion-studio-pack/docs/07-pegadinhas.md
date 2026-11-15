# 07 · Pegadinhas (aprendidas na prática)

Algumas vêm do estudo, outras foram **descobertas ao construir e testar este pack**.

## Determinismo
| pegadinha | sintoma | correção |
|---|---|---|
| `Math.random`, `Date`, timers, `rAF`, CSS `transition/animation` | frame muda ao revisitar; render ≠ preview | `M.rng(seed)` / `M.hash(i,seed)`; tudo por `t`. `check.mjs` acusa |
| **fonte que carrega tarde** | 1º frame com fonte de reserva, depois muda (não determinístico!) | o `stage.js` já pré-carrega **todas** as faces de `fonts.css`; não use fontes que não estejam declaradas |
| estado entre frames (`let x` mutável no draw) | frames dependem da ordem | calcule tudo a partir de `t` |
| texturas geradas na 1ª chamada | ok **se** semente fixa (o cache do `D.paper/grain` é assim) | nunca semeie com tempo/ordem |

## Navegador / arquivos
- **`type="module"` e `fetch()` de arquivo local são bloqueados em `file://`.** Use `<script src>` clássico. Dados (beats/palavras) viram `.js` (`window.BEATS=…`).
- `--allow-file-access-from-files` já é passado pelo render. Para abrir o `.html` direto no Chrome sem servidor, imagens locais funcionam; `fetch` não.
- **Imagens/áudio externos:** só locais. Sem CDN (render offline, reprodutível).
- **Chromium não instalado:** o `launch()` tenta Playwright → qualquer Chromium em `ms-playwright` → Chrome/Edge do sistema (`CHROME=` para forçar). Rode `npx playwright install chromium` se nada achar.

## Texto
- **Nunca** `will-change` em algo que a câmera escala → texto borrado. Desenhe em coordenadas lógicas (o stage já escala o contexto).
- Meça antes de escrever: `D.fit(g,s,maxW,{size,weight,family})` e `D.wrap`. Texto longo em título **sempre** com `fit`.
- `letterSpacing` do canvas só existe no Chromium moderno (ok no render); o `ls` do `D.text` já trata.
- Palavras repetidas na voz → n-ésima ocorrência (`docs/04`).
- Escreva em placas **em branco** (meça o retângulo) — nunca num cartão flutuando sobre a arte.

## Render
- **Saída lenta?** PNG 1080×1920 × subframes. `--draft` para ritmo; `--final` só no fim; `--from/--to` para trechos.
- **`tmix` + `select`**: o render monta `tmix=frames=N,select=eq(mod(n,N),N-1)`; subframes ficam centrados no instante do frame (obturador `--shutter`, padrão 0.5).
- **Cores:** `--force-color-profile=srgb` já é passado (evita deslocamento de cor entre máquinas).
- **Dimensões ímpares** quebram `yuv420p` — o render força par (`& ~1`).
- Se um check de "salto não planejado" acusar um corte intencional → registre `Film.cut(t)`.

## Som
- **Autoplay:** o preview só toca depois de clicar em **🔊 Com som** (gesto do usuário).
- A voz (`Film.voice`) **só entra no render** (o preview do navegador não a mistura).
- Efeitos com pico > 1 são normalizados; use `gain` (0.4–1.0) para dosar.
- Música loopa até `dur`; `fadeOut` padrão 1.5 s.

## Design
- **Texto centralizado + gradiente + tudo com fade** é a cara do "vídeo de IA". Use papel/grão, mola e cortes.
- **Quadros uniformes** (cor chapada) só em pico de wipe/flash: marque com `Film.cut`.
- **Rostos/objetos importantes cobertos por texto** — respeite a zona segura.
- **Cumulus grandes demais engolem o céu** (aconteceu no `examples/03`): proporção importa; olhe a folha de contato.
- Personagens: o `D.character` não faz costas nem 3/4; desenhe outras poses em código quando precisar.

## Agentes
- Chat sem arquivos? Modo Lite (`prompts/12-lite-chat.md`).
- O agente "esquece" regras em sessões longas: reenvie `AGENTS.md` ou use o comando/skill do pack.
- **Nunca** cole chave de API em prompt; use `.env`.
