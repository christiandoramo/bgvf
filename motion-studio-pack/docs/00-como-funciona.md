# 00 · Como funciona (o modelo mental)

## O vídeo é um programa
O Opus 5.5 (e qualquer LLM) **recebe texto e imagens e devolve texto**. Ele não emite MP4. Todo vídeo desta tendência é **um programa que o modelo escreveu**, e *outra coisa* transformou o programa em frames.

**O truque é o determinismo.** O modelo escreve uma função `seek(t)` que pinta o frame exato de qualquer instante. Um navegador headless chama essa função (900 vezes para 15 s a 60 fps), tira screenshot de cada frame e o ffmpeg costura. Nada depende de timer → o render é **idêntico toda vez** e uma mudança é **uma linha + re-render**.

```
seu pedido → agente escreve index.html (Film.scene…) → Playwright: seek(t) → PNG → ffmpeg → silent.mp4
                                         └→ Synth (música + SFX nos beats) → mix −14 LUFS → final.mp4
                          ↑___ o agente OLHA os próprios frames (snap/check) e corrige ___↓
```

## As 4 rotas do estudo
| rota | para quê | força | fraqueza | neste pack |
|---|---|---|---|---|
| **A · Desenhado em código** (Canvas/SVG + Chrome headless) | showreels, UI, loops, pixel art, explainers | zero dependência, totalmente editável; o que o Opus usa por padrão | personagens/fotorrealismo pedem muita spec | ✅ **é o motor** |
| **B · Framework** (Remotion/React, HyperFrames/HTML+GSAP) | séries, templates, vídeos guiados por dados | preview em estúdio, componentes reutilizáveis | Remotion exige licença acima de 3 pessoas | ➖ compatível (o agente pode usar) |
| **C · Misto** (modelos de imagem/vídeo + Opus compõe por cima) | clipes musicais, personagens, física/rostos | física e rostos de modelo de vídeo | custo de API, sincronização, menos determinismo | ➖ **fora do escopo agora** (ver docs/08) |
| **D · Edição de footage** | talking heads, reels, edições de lançamento | seu rosto e voz ficam | precisa de footage e áudio limpo | ➖ |

O estudo (Tommy Rossi) mostrou: sem instrução, o Opus **prefere a rota A com zero dependências** — um `index.html`, `seek` via `eval`, Playwright capturando frame a frame, ffmpeg codificando. Se quiser um framework, **diga explicitamente**.

## Os 4 níveis de prompt (e o que cada um prova)
| nível | tamanho | tempo | exemplo | prova |
|---|---|---|---|---|
| **L1** uma linha | ~150 car. | 15–50 min | showreel "vá com tudo" | que o **motor** funciona |
| **L2** reel de marca | ~350 car. | 30–45 min | TypingMind (URL + assets reais + música) | que **referência real** vence descrição |
| **L3** spec de estados | 1,5–3 mil | ~1–2 h c/ correções | UI morph XML | que **lista de estados** vence "vibe" |
| **L4** briefing de diretor | 9,5–19 mil | 6–12 h autônomo | Claude Pop, Pip | que **contratar uma equipe** vence "descrever um vídeo" |

> "A manchete diz one-shot; o prompt tem 10 mil caracteres com skills, exemplos, chaves." — Thariq (time do Claude Code).

## Por que a maioria dos "um prompt" fica mediana
Sem referência, sem motor, sem pedir que olhe os próprios frames → **texto centralizado em gradiente, tudo com fade, logo no fim**. O pack existe para **tirar essas três lacunas**: dá referência (presets + style guide), dá motor (`engine/`) e **obriga o loop de crítica** (`check`, `snap`, `review_log`).

## Esforço (effort) do modelo
O Opus 5.5 usa *medium* por padrão e sempre pensa antes de responder. Os one-shots virais rodaram em **xhigh ou max**.
- *medium*: pequenos ajustes e re-renders · *xhigh*: filmes novos · *max*: quando os 3 primeiros segundos precisam carregar um lançamento.
- "go all out" empilha como multiplicador de esforço.
