# Preset · Recorte de papel / stop-motion de papel

**Sensação:** colagem de papel e feltro, calor humano, histórias curtas (estilo do "feed de TikTok em papel" do Pleometric e do filme da Mable). Movimento **em dois/três** (stop-motion) com leve tremor.

## Paleta (colorida, quente)
fundo noturno `#2a2a6b` ou papel `#f3ead8` · rosa `#c08ab8` · laranja `#f0a560` · azul `#5b8bd6` · amarelo `#e9c46a` · verde `#6aa86b` · marrom `#8a5a3c` · tinta `#2b2433`.

## Regras
- Todo objeto é uma **peça de papel**: forma + **borda branca fina irregular** (`D.ink` com `wobble` 1.5) + sombra projetada curta e suave (offset 4–8 px).
- **Costuras/pontilhado** em tecidos (`g.setLineDash([10,8])`), **recortes sobrepostos** (cada camada 6–10 px de deslocamento).
- Textura: `D.paper` com `amt` alto + `D.grain` forte. Tremor: `M.hold(t,8)` para posição/rotação ±1–2 px / ±0.01 rad.
- Personagens simples (bolinha, estrela, "sol de dedos") com **olhos de ponto** e expressão mínima.

## Movimento
Tudo em **dois/três** (`const tt=M.hold(t,10)`). Entradas "pulam" no lugar (playful). Câmera: pan com tremor de mesa. Sem blur de movimento exagerado (final com `--sub 2`).

## Som
`style:'playful'` ou `lofi`; `paper` (farfalhar) nas entradas, `pop`, `click`, `sparkle` sutil. Sem sub grave.

## Banido
Gradientes suaves · sombras longas/realistas · brilho · linhas perfeitas (use `D.ink`).
