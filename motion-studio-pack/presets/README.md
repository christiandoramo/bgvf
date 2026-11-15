# Presets de estilo

Cada preset é um **style guide pronto**: paleta (hex), tipografia, movimento, textura, som, banidos e **como montar com o motor**. Escolha um, ou misture. Use `node engine/tools/new.mjs <nome> --preset <reel|explainer|anime|dark|intro>` para criar o projeto já com a paleta.

| arquivo | quando usar | formato | exemplo no pack |
|---|---|---|---|
| `motion-graphic-showreel.md` | showreel, produto, marca, short cinético | 9:16 / 16:9 | `examples/01-reel-9x16` |
| `explainer-vetor-plano.md` | explainers, "por que X acontece", canais de animação | 16:9 / 9:16 | `examples/02-explainer-flat` |
| `anime-kaiju.md` | cinemático/anime, trailers, stings | 16:9 | `examples/03-anime-sting` |
| `paper-cutout.md` | recorte de papel, calor humano, histórias | 9:16 / 16:9 | — |
| `halftone-mascot.md` | mascote P&B em meio-tom, anúncios com personalidade | 9:16 | — |
| `retro-pc98-terminal.md` | nostalgia, pixel, "boot sequence", tech retrô | 16:9 | — |
| `dark-channel.md` | canal dark, mistério, documentário | 9:16 / 16:9 | — |
| `neon-tech.md` | intros, IA/tech, lançamentos | 16:9 / 9:16 | — |
| `blueprint-technical.md` | "como funciona", engenharia, diagramas | 16:9 | — |
| `data-stats.md` | números, rankings, comparações | 9:16 / 16:9 | `examples/02` (cena 4) |

**Regra:** o preset dá o *look*; o roteiro/shotlist dá a *ideia*. Um preset sem ideia vira "mais um vídeo igual aos outros" — combine com uma restrição criativa (`prompts/13-variacoes-e-ideias.md`).
