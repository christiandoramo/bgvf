# Preset · Motion graphic / showreel / marca

**Sensação:** estúdio de motion editorial — papel quente, tipografia gigante, UI que morfa, tudo no beat. (Look do estudo: creme `#F0EEE6`, terracota `#D97757`, tinta `#141413`.)

## Paleta
| papel | hex |
|---|---|
| fundo | `#F0EEE6` (creme quente) |
| fundo alt | `#E4DFD2` |
| tinta | `#141413` (**nunca #000 puro**) |
| acento (UM) | `#D97757` terracota — ou troque pelo da marca |
| apoio | `#FFFFFF`, `#C9C2B0` |

## Tipografia
Display: **Archivo Black** (ou Montserrat 900) em caixa alta, tracking 0 a +2. Serifa itálica (Playfair) para frases-ponte. Mono (Space Mono) para números/código. **Uma** família de display + **uma** de UI.

## Movimento
`slam` para título · `heavy` para logo · `playful` para formas/stickers · `snappy` para UI. Cada plano 2–4 s. Entrada por mola/esmagamento; saída antes do próximo beat. Câmera `D.driftCam` 2–4 %.
**Um morph que nunca corta** em pelo menos um plano (botão → loader → cartão). Último frame = primeiro (loop).

## Textura
`D.paper` + `D.grain(g,W,H,T,0.04,12)` + (opcional) `D.vignette(…,0.1)`. Sombras suaves e curtas em UI (`rgba(20,20,19,.12)` deslocada 6/14 px). **Sem glow.**

## Som
`Film.music({style:'hype', bpm:120, root:'A', scale:'minor'})`. Cues: `thump` nos slams, `whoosh` nos wipes, `pop`/`click` em UI, `ding` em sucesso, `riser` antes de contador, `stamp` no logo.

## Banido
Título centralizado em gradiente · tudo com fade · rótulos/molduras de canto · glow em UI · partículas genéricas · gradiente roxo · mais de um acento.

## Receita (do `examples/01-reel-9x16`)
gancho (3 palavras em slam, 1 por beat) → grade que ondula + código digitado → UI morph (botão→loader→check→cartão) → contador com barra → logo lockup. Wipes de barra terracota nos cortes; `Film.cut(t)` em cada um.
