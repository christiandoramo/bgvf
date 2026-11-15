# 03 · Spec em XML — "escreva a lista de estados, não a vibe" (nível L3)

O prompt mais salvo da semana do estudo **não** foi uma linha: foi um template XML (inputs · direction · structure · build · gotchas · start). Ele funcionou para o *UI morph* do @twoclipping (907 mil views) e para o filme do MakerMap.

**Conceito: um formato, nunca corta.** Um único elemento muda de tamanho, raio e cor de estado para estado (botão → loader → check → painel → gráfico → paleta de comando). O cursor dirige cada mudança com cliques reais. O **último frame é igual ao primeiro**, então faz loop perfeito.

## Template (versão Motion Studio)
```xml
<inputs>
Pergunte-me: meu produto + URL, 8 a 12 estados de UI que contam a história, o texto real de cada estado, cores da marca + fontes + UM acento, e uma faixa livre de direitos perto de 120 BPM (ou "sintetize").
</inputs>

<direction>
Movimento de UI de filme de produto. UM container nunca corta: cada estado é o mesmo elemento mudando de tamanho, raio e preenchimento enquanto o conteúdo troca atrás de um blur curto. Um cursor dirige cada mudança. Tela quente neutra, um acento. Molas com no máximo um pequeno overshoot.
Banido: easing "bouncy", brilhos, gradientes em chrome de UI, partículas, tempo morto.
</direction>

<structure>
120 BPM, 8 compassos (16 s), algo acontece em todo beat; estado grande a cada 2 s (downbeat).
logo → botão CTA → campo de e-mail (digitando) → loader → check de sucesso → painel (dashboard) → gráfico se desenha → tooltip no hover → paleta ⌘K → toast → logo.
</structure>

<build>
1. UM arquivo HTML, UM canvas, window.seek(t). Sem transições CSS, sem timers, sem estado entre frames.
2. Molas em forma fechada. Valor com vários alvos = soma de UMA mola por mudança (M.track).
3. Texto dentro do container que morfa entra DEPOIS que o morph começa e sai ANTES do próximo (alpha com janela curta).
4. Indicadores de aba: borda da frente e de trás em molas diferentes (M.indicator) para esticarem.
5. Grade de beats a partir da faixa (beats.py) ou do BPM sintetizado. Comece em um downbeat. Sons de UI nos hits.
6. Render headless a 60 fps com 4 subframes de motion blur (render.mjs --final).
</build>

<gotchas>
Nunca use will-change em nada que a câmera escala (texto borrado).
O último frame deve ser igual ao primeiro — posição E velocidade do cursor incluídas.
</gotchas>

<start>
Pergunte os inputs e mostre a lista de estados em cima da grade de beats ANTES de escrever código.
</start>
```

## Como mapear no motor
| conceito | chamada |
|---|---|
| mola com vários alvos | `M.track(t, [[0,560],[0.9,160],[1.7,860]], 300, 28)` |
| morph de tamanho/raio/cor | `w,h,r = M.track(...)`; desenhe `D.rr(g,-w/2,-h/2,w,h,r,fill)` |
| texto entra depois / sai antes | `alpha = clamp((t-tIn)/.15) * clamp((tOut-t)/.15)` |
| cursor com clique | `D.cursor(g,x,y,escala)` com `M.track` para x/y; reduza a escala 18 % no clique |
| loop perfeito | `t = M.loopT(t, dur)` e garanta `estado(dur) == estado(0)` |
| grade de 120 BPM | `Film.beat(i)` = `i·0.5 s`; estados em `Film.beat(4*k)` |

Exemplo funcionando: `examples/01-reel-9x16` (cena 3 = morph botão → loader → cartão).
