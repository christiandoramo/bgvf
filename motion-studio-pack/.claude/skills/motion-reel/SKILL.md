---
name: motion-reel
description: Cria vídeos profissionais ESCREVENDO CÓDIGO (HTML/Canvas seek(t) + Playwright + ffmpeg + som sintetizado): motion graphics, showreels, vídeos de produto/marca, explainers em vetor plano, shorts 9:16 cinéticos, intros de canal, canais dark, stings estilo anime. Use quando o usuário pedir um vídeo, animação, showreel, explainer, short, reel, intro/vinheta de canal ou "vídeo estilo motion design". Roda o pipeline do Motion Studio (inputs, shotlist, stills, rascunho, loop de crítica, som -14 LUFS, render final).
---

# Motion Reel (Motion Studio)

Este skill aplica o pack **Motion Studio**. O pack fica na pasta atual (se existir `AGENTS.md` + `engine/`) ou em `$MOTION_STUDIO_HOME`.

## Antes de tudo
1. Localize o pack: `AGENTS.md` na pasta atual ou em `$MOTION_STUDIO_HOME`. Se não achar, peça o caminho ao usuário.
2. **Leia `AGENTS.md`** (a lei) e **`docs/api.md`** (a API). Leia o preset mais próximo em `presets/` e o exemplo mais próximo em `examples/`.
3. Rode `node engine/tools/doctor.mjs`. Instale só o que faltar (`setup.ps1`/`setup.sh`) e diga o que instalou.

## Entradas a coletar (de uma vez, curto)
tema (ou 3 ângulos chocantes e VERDADEIROS) · duração · formato 9:16/16:9/1:1 · estilo (preset) · voz (nenhuma/edge-tts/ElevenLabs/Kokoro) · música (sintetizada/arquivo) · idioma · referência (frame/vídeo/link).

## Fluxo com portões (não pule)
`INPUTS → PLANO (style_guide + shotlist, mostre e espere o OK) → STILLS → RASCUNHO → POLIMENTO+CRÍTICA (≥3 rodadas, notas ≥8) → SOM → FINAL → ENTREGA`

- `cd engine && node tools/new.mjs <nome> --preset … --format … --dur … --bpm …`
- `node tools/snap.mjs projects/<nome> --every 0.5` → **leia o PNG** (`out/review/contact.png`)
- `node tools/render.mjs projects/<nome> --draft` → ritmo
- `node tools/check.mjs projects/<nome>` → determinismo, saltos, vazios, parado, loudness
- `node tools/render.mjs projects/<nome> --final` → 60 fps, 4 subframes, CRF 16, −14 LUFS
- Entregue `out/final.mp4`, `out/poster.png`, `out/review/contact.png`, README e próximos passos.

## Regras duras
- Todo frame é função **pura** de `t`. Proibido `Math.random`, `Date`, `setTimeout`, `requestAnimationFrame`, CSS transition/animation. Scripts clássicos, sem CDN.
- **Molas** (`M.sp`, `M.track`), nunca fade como entrada. Algo novo a cada 2–4 s; nenhum quadro parado > 1 s; câmera deriva 2–4 %.
- Texto com `D.fit`; só em objetos do mundo no estilo ilustrado; legível a 360 px.
- Som obrigatório, cues em palavras/beats, −14 LUFS.
- Verifique fatos; chaves só em `.env`; seja honesto sobre o que testou.

## Sem shell?
Modo B (entregar `projects/<nome>/`) ou C (HTML único com `engine/lite/lite-template.html`): ver `docs/09-modo-sem-shell.md` e `prompts/12-lite-chat.md`.
