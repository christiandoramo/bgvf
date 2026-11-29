# Preset · Dados, números e comparações

Para rankings, "X vs Y", crescimento, recordes. O número é a estrela: **grande, contando, com uma comparação visual**.

## Paleta (escolha uma dupla de contraste)
claro: `#F0EEE6` + tinta `#141413` + acento `#D97757` · escuro: `#0d0f14` + `#f2f2f2` + `#18e0ff` · explainer: marinho `#243b55` + laranja `#f4a261` + branco.

## Componentes (no motor)
- **Contador grande:** `Math.round(M.counter(t,t0,t1,0,N))` em `Archivo Black` 300–600 px, com unidade pequena abaixo.
- **Barras comparativas:** `D.rr` com largura `val/max * W * ease`, rótulos digitados, valor contando junto (`examples/02-explainer-flat`, cena 4).
- **Ranking:** linhas que reordenam com `M.track` na posição y (troca suave sem teleportar).
- **Escala de comparação** (ex.: 3,5 % vs 34 %): duas barras + um ícone por "x vezes mais".
- **Gráfico de linha que se desenha:** `D.ink(g, pts, cor, lw, {progress})` + ponto destacado e tooltip.

## Regras
Um número por plano · comparação sempre com referência · fonte/ano em letra pequena **dentro de um objeto** (placa/rodapé do cartão) · cores consistentes por entidade.
**Verifique cada dado** (fonte e data). Se não verificou, diga "aprox." ou não use.

## Som
`style:'doc'`/`hype` conforme o tom; `tick` rápido durante a contagem, `ding`/`chime` no valor final, `thump` no número maior.

## Banido
Gráfico 3D · eixos sem rótulo · número sem unidade · animação de barras linear (use mola).
