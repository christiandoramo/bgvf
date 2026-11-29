# Preset · Retrô PC-98 / terminal / pixel

**Sensação:** computador japonês dos anos 90 — "PC-9801 SYSTEM ✱ 1996 · MEMORY CHECK · 1 MB OK", barras azul-ciano, pixel art, scanlines (referência: versão Pleometric do filme "p(doom)").

## Paleta (16 cores, saturadas)
preto `#000000` (aqui pode) · branco `#ffffff` · ciano `#00d5ff` · azul `#2a4bff` · magenta `#ff3ea5` · amarelo `#ffe033` · verde `#2bff7a` · vermelho `#ff2a2a`.

## Regras
- **Resolução baixa:** desenhe em 640×400 e amplie sem suavizar: `g.imageSmoothingEnabled=false` (ou `Film.config({w:640,h:400})` e escale no render com `--scale 3`).
- Fonte pixel (use `Space Mono` ou desenhe bitmap por `fillRect`), **grade de 8 px**. Digitação linha a linha, cursor piscando por `Math.floor(t*2)%2`.
- Scanlines (`rgba(0,0,0,.25)` a cada 2 px), leve curvatura/vinheta, tremor de sincronismo raro (`M.shake` 1 px a cada ~2 s).
- Barras de progresso em blocos (`■`), contadores que sobem (`M.counter`), "OK" que pisca.

## Movimento
**Sem easing suave:** passos discretos (`M.hold(t,8)`), cortes secos, "carregando" lento e depois explosão.

## Som
Bipes quadrados (`click`/`key`), `glitch`, `zap`, trilha chiptune simples (`style:'playful'` com `scale:'pent'`), HDD "seek" com `tick` rápido.

## Banido
Anti-aliasing em pixel art · gradientes · fontes modernas suaves · glow.
