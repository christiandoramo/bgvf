# 02 · Movimento que parece caro

> Movimento barato: vai de A a B numa curva fixa. **Movimento caro tem massa: acelera, passa um fio do alvo, assenta.**

## Molas (o coração)
`M.spring(t, k, d)` é uma mola amortecida **em forma fechada** (função pura do tempo → `seek(t)` continua determinístico). `k` = rigidez, `d` = amortecimento. `z = d / (2·√k)`: `z<1` passa do alvo e volta (overshoot), `z≥1` não passa.

| preset `M.sp(t,…)` | k / d | use para | overshoot |
|---|---|---|---|
| `snappy` | 320 / 30 | botões, toggles, borda "da frente" | mínimo |
| `default` | 170 / 26 | cartões, containers, câmera | pequeno |
| `heavy` | 90 / 20 | tipografia grande, 3D, logo | nenhum/leve |
| `playful` | 220 / 14 | mascote, stickers | **visível** |
| `slam` | 400 / 22 | batida de título (entra pesado e firma) | médio |

**Regra:** tipografia quase sem overshoot; UI com *um pouquinho*; mascote com bastante.

## O erro que quase todos cometem
Quando um valor muda de alvo várias vezes (um cursor, a largura de um container) **não reinicie a mola**. Some **uma mola por mudança**, cada uma começando no seu tempo — o movimento fica contínuo e dá para renderizar o frame 812 sem simular 0–811:
```js
// largura: 560 → 160 em t=.9 → 860 em t=1.7
const w = M.track(t, [[0,560],[.9,160],[1.7,860]], 300, 28);
```
**Indicador de aba esticando:** borda da frente rígida (k320/d30), de trás mole (k140/d22) → `M.indicator`.

## Tempo de animação desenhada à mão (anime/papel)
- Personagens **em dois** (12 fps), água/FX **em três** (8 fps): `const tt = M.hold(t, 12)` e use `tt` nas poses.
- **Poses-chave fortes + holds naturais + movimento sobreposto** (follow-through: cabelo/roupa atrasam 3–6 frames).
- **Coisa enorme = lenta e pesada.** Nada clipa, desliza ou flutua.

## Entradas e saídas (nunca fade seco)
| entrada | como |
|---|---|
| esmagamento | `scale = lerp(1.5, 1, M.sp(t-t0,'slam'))` + alpha rápido (`clamp(p*3)`) |
| puff | `D.puff(...)` + objeto aparece no meio do puff |
| mola de posição | `y = lerp(+120, 0, M.sp(...))` |
| palavra a palavra | `D.words(...)` |
| digitado | `D.typed(...)` (1.45× / 0.7em → 0.18 s) |
| desenhado | `D.ink(..., {progress})` |
| wipe | barra de cor / splat (`D.splat`) trocando a cena no meio |

## Câmera
**Sempre se mexe 2–4 %** (`D.driftCam`). Push-in no gancho, pull-out no fecho, pan entre lugares, whip-pan (deslize rápido) para trocar de lugar. Limite a câmera às bordas do cenário. **Nunca** `will-change` em algo que a câmera escala (texto borra).

## Vida em cada plano
Nenhum quadro parado > 1 s: respiração (±1 % escala, seno lento), piscadas (0.14 s a cada 2.7–4.2 s), aceno de cabeça (±0.035 rad), rabisco de mão (±8 px), nuvens/água derivando, grão em 8–12 fps, vinheta pulsando. O `check.mjs` acusa quadro parado.

## Ritmo
- **Algo novo a cada 2–4 s.** Um corte seco por frase que muda a ideia.
- Showreel: **uma técnica nova por plano**, melhor trabalho primeiro. Explainer: **uma ação nova por plano**.
- Gancho nos **2 primeiros segundos** (imagem mais marcante, 1º frame já interessante).
- **Loop**: o último frame prepara o primeiro (posição *e* velocidade incluídas).

## Motion blur
Render final com `--sub 4` (a 60 fps) ou `--sub 6`, obturador de meio quadro (`--shutter .5`): o ffmpeg faz a média dos subframes (`tmix`). Dá peso a molas rápidas. Em pixel art/anime "em dois", use `--sub 1`.
