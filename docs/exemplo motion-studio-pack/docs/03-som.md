# 03 · Som: é aqui que "vídeo de IA" vira filme

O Rob Hallam achou que o áudio do reel foi adicionado em pós — **não foi**: foi sintetizado no mesmo programa. A trilha do Steve Jobs (Remotion + SVG, 23 transições) foi **sintetizada em Node com cada corte travado em 120 BPM**. O som da "Letra miúda" (Vox) foi sintetizado em Python e **polido segundo a segundo contra a imagem**.

## Uma linha do tempo, três pistas
```
Música   |   |   |   |   |   |   |   |      (grade de beats; downbeat = barra vermelha)
SFX      • thump • click • whoosh • pop     (nos picos exatos)
Imagem   [título slam][UI monta][feature 1][feature 2]
```
**Downbeats carregam as trocas de cena; beats carregam os SFX.** A 120 BPM, 1 beat = 0,5 s, 1 compasso = 2 s.

## Dois caminhos
1. **Trilha sua** → meça primeiro: `python engine/tools/beats.py musica.mp3 --out projects/NOME/` → `beats.js` (`BEATS.beats`, `downbeats`, `hits`) e ancore os cortes nela.
2. **Sem trilha** → o motor **sintetiza** (livre de direitos) na mesma linha do tempo: `Film.music({bpm, bars, style, root, scale})`. A grade é exata: `Film.beat(i)`.

## Estilos de música sintetizada
`hype` (kick 4×4, baixo, arpejo; produto/tech) · `doc` (pluck leve, shaker; explainer curioso) · `lofi` (teclas, swing) · `playful` (marimba) · `tension` (pulso grave + drone; suspense) · `cinematic` (drone, metais, coro, tímpano; épico/anime). Escalas: `minor` `major` `dorian` `pent` `phrygian`.

## Efeitos (cada um tem um uso)
| efeito | quando | cue |
|---|---|---|
| tique de máquina de escrever | cada letra digitada | `Film.typeCues(texto,t0,cps,'key')` |
| `whoosh` | wipes, quedas, whip-pans | `Film.cue(t,'whoosh')` |
| `pop` | placa/ícone aparece | `'pop'` |
| `thump` / `stamp` / `hit` | slam de título, X vermelho, impacto | `'thump'` `'hit'` |
| `ding` / `chime` | check, sucesso | `'ding'` |
| `riser` | antes de contador/virada | `'riser',{dur}` |
| `boom` + `thunder` + silêncio antes | clímax cinemático | `'boom'` |
| `creak` `charge` `whale` `splash` | cinemático/anime | ver `presets/anime-kaiju.md` |

**Ancore em palavras/beats reais.** Com voz: `align.py` dá o tempo de cada palavra (`at('palavra', n)`).

## Mix
- Música **10–11 dB abaixo da voz** em toda frase (o mix aplica *sidechain* automático: `sidechaincompress`).
- Loudness integrado **−14 LUFS** (2 passadas `loudnorm`, TP −1.5). Já é automático em `render.mjs`/`audio.mjs`.
- `node engine/tools/check.mjs` mede o LUFS do `final.mp4`.
- **Silêncio é instrumento:** 0,3–0,5 s de quase-silêncio antes de um impacto grande.
- Efeitos de UI: `gain` 0.4–0.6; impactos: 0.9–1.0; nunca tudo no máximo.

## Pré-escuta e gravação sem render
Abrindo o `index.html` no navegador: **🔊 Com som** sintetiza e toca junto com a imagem; **⏺ Gravar WebM** grava com som em tempo real.

## Música de terceiros (opcional)
Pixabay/Mixkit (licença livre): coloque o arquivo na pasta do projeto, passe pelo `beats.py`. SFX: Mixkit por picos — mas o sintetizador já cobre tudo e **é determinístico**.
