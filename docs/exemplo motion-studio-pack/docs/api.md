# API do motor (referência completa)

Carregue no HTML do projeto, **nesta ordem** (scripts clássicos, caminhos relativos a `projects/<nome>/`):

```html
<link rel="stylesheet" href="../../engine/fonts/fonts.css">
<script src="../../engine/runtime/motion.js"></script>   <!-- M  : matemática de movimento -->
<script src="../../engine/runtime/draw.js"></script>     <!-- D  : desenho, FX, personagem -->
<script src="../../engine/runtime/synth.js"></script>    <!-- Synth: som sintetizado -->
<script src="../../engine/runtime/stage.js"></script>    <!-- Film: cenas, cues, seek, player -->
```
Todas as coordenadas são **lógicas** (`Film.config({w,h})`); o render escala sozinho. Origem no canto superior esquerdo, y para baixo. `g` = `CanvasRenderingContext2D`. Tempos em segundos.

---
## Film — o palco

| chamada | efeito |
|---|---|
| `Film.config({w,h,fps,dur,bpm,bg,title})` | formato e duração. 1080×1920 (9:16), 1920×1080 (16:9), 1080×1080 (1:1). `fps` padrão do render normal (30). |
| `Film.scene(from, to, fn, nome)` | `fn(g, t, c)`: `t` = s desde o início da cena; `c = {T, from, to, dur, p, u, L, w, h}` (`T` global, `p` progresso 0..1, `u`=min(w,h)/100). A cena é recortada ao canvas. |
| `Film.overlay(from, to, fn)` / `Film.overlay(fn)` | desenha **por cima** de tudo; `fn(g, T, c)`. Para wipes, grão, vinheta. |
| `Film.cut(t)` | registra um corte/wipe **planejado** (o `check` aceita salto de frame aí). `Film.scene` já registra o início. |
| `Film.cue(t, tipo, {gain,pan,f,dur,f0,f1,seed})` | efeito sonoro no tempo global `t`. |
| `Film.cueList([[t,tipo,opts],…])` | vários de uma vez. |
| `Film.typeCues(texto, t0, cps, tipo='tick', opts)` | um tique por letra (espaços não). Casa com `D.typed` (mesmo `t0`/`cps`). |
| `Film.beatCues(cadaN, tipo, opts, de, ate)` | cue em todo N-ésimo beat. |
| `Film.music({bpm,bars,style,root,scale,seed,gain,shift,fadeIn,fadeOut,start,db})` | trilha sintetizada. `style`: `hype`\|`doc`\|`lofi`\|`playful`\|`tension`\|`cinematic`. `scale`: `minor`\|`major`\|`dorian`\|`pent`\|`phrygian`. `gain` = nível (padrão 0.6; 0.28 com voz). Loopa até `dur`. |
| `Film.voice('voice.wav', {start})` | locução (mix no render; ducking automático da música). Caminho relativo à pasta do projeto. |
| `Film.beat(i)` | tempo (s) do beat i. `60/bpm*i`. |
| `Film.image(src)` | carrega imagem (o `READY` espera). Desenhe com `g.drawImage`. |
| `Film.wait(promise)` / `Film.fonts([...])` | espera extra / lista de fontes a pré-carregar. |
| `Film.layout()` | `{w,h,cx,cy,u,portrait,safeX,safeY}` para layout por função. |
| `Film.start()` | **obrigatório no fim.** Define `window.seek`, `window.FILM`, `READY`, e o player (se aberto no navegador). |

**Player de preview** (abrindo o `.html` no navegador, fora do render): ▶/⏸ (espaço), timeline, ←/→ (6 frames), 🔇/🔊 (sintetiza o áudio), ⏺ **Gravar WebM** (tempo real, com som), 🖼 PNG do frame. `?t=3.2` mostra um frame estático. A voz (`Film.voice`) só entra no render.

---
## M — movimento (`motion.js`)

**Básico:** `M.clamp(x,a=0,b=1)` · `M.lerp(a,b,k)` · `M.inv(a,b,x)` (progresso 0..1) · `M.remap(x,a,b,c,d)` · `M.smooth(x)` · `M.loopT(t,dur)` · `M.TAU`

**Molas (0→1, forma fechada):** `M.spring(t,k=170,d=26)` · `M.sp(t,'snappy'|'default'|'heavy'|'playful'|'soft'|'slam')`
- `snappy` k320/d30 (botões, toggles) · `default` k170/d26 (cartões, câmera) · `heavy` k90/d20 (títulos grandes, logo) · `playful` k220/d14 (mascote, stickers; overshoot visível) · `slam` k400/d22 (batida de título).
- Use `t - t0`: `M.sp(t - 0.3)` começa em 0.3 s. Antes de `t0` devolve 0.

**Vários alvos:** `M.track(t, [[t0,v0],[t1,v1],…], k, d)` — soma uma mola por mudança, contínuo, determinístico. `M.indicator(t, stops, w)` → `{left,right}` (borda da frente rígida, de trás mole).

**Easings** (quando mola não serve): `M.ease.linear|inCubic|outCubic|inOutCubic|outExpo|inOutQuart|outBack|outElastic(x)` com `x` em 0..1.

**Aleatório determinístico:** `M.rng(seed)` → `()=>[0,1)` · `M.hash(i,seed)` · `M.noise(x,seed)` (suave, −1..1) · `M.shake(t,amp,freq,seed)` → `{x,y}`.

**Tempo desenhado à mão:** `M.hold(t,fps=12)` quantiza o tempo ("em dois"). `M.stagger(t,i,gap,start)`.

**Beat:** `M.beat(bpm,i)` · `M.beatPhase(t,bpm)` · `M.onBeat(t,bpm,decay)` (pulso 1→0 por beat) · `M.bar(t,bpm,beats)`.

**Texto/números:** `M.typeCount(t,t0,cps,len)` · `M.counter(t,t0,t1,a,b,ease)`.

**Cor:** `M.hex(h)`→[r,g,b] · `M.mix(a,b,k)` · `M.rgba(h,alpha)` · `M.shade(h,k)` (k>0 clareia, k<0 escurece).

**Geometria:** `M.bez(p0,p1,p2,p3,t)` · `M.dist(a,b)` · `M.ik2(sx,sy,tx,ty,l1,l2,bend)` → `{ex,ey,hx,hy}` (cotovelo/mão, IK de 2 ossos).

---
## D — desenho (`draw.js`)

**Fontes:** `D.FONT.display|head|ui|serif|mono|hand` (com fallback de sistema). Use `weight` 800/900 em títulos.

**Formas:** `D.rr(g,x,y,w,h,r,fill,stroke,lw)` · `D.circle(g,x,y,r,fill,stroke,lw)` · `D.poly(g,pts,fill,stroke,lw,close)` · `D.line(g,x1,y1,x2,y2,cor,lw)` · `D.star(g,x,y,r,n,fill,rot,inner)` · `D.gear(g,x,y,r,dentes,rot,fill,corDoFuro)` · `D.arrow(g,x1,y1,x2,y2,cor,lw,head)` · `D.cursor(g,x,y,escala,fill,stroke)` · `D.shadowEllipse(g,x,y,rx,ry,alpha)` · `D.rrPath(...)`

**Ícones desenhados (sem emoji):** `D.icon(g, nome, x, y, tamanho, cor, fundo?)` — `star heart bolt check x plus question exclaim bulb clock calendar coin search play globe`.

**Texto:**
- `D.text(g,s,x,y,{size,weight,family,fill,align,base,ls,stroke,strokeW,shadow})` (y = linha de base; `ls` = tracking em px)
- `D.measure(g,s,o)` · `D.wrap(g,s,maxW,o)`→linhas · `D.fit(g,s,maxW,{size,weight,family,min})`→tamanho que cabe (**use sempre em títulos longos**)
- `D.typed(g,s,x,y,t,t0,{cps=28,size,weight,family,fill,align,pop})` — digitado; cada letra chega 1.45× maior e 0.7em à direita e assenta em 0.18 s. Retorna `{shown,done,endX}`. Casa com `Film.typeCues(s,t0,cps)`.
- `D.words(g,[palavras],x,y,t,t0,gap,{size,weight,family,fill,colors,align,spring,rise})` — palavra a palavra com mola.
- `D.headline(g,s,cx,cy,t,t0,{color,gears,full,size,w,h,tx,ty,gearColor})` — manchete em caixa alta branca sobre cor chapada; `full:true` cobre a tela toda; `gears:true` engrenagens girando devagar; senão "puffs" derivando.
- `D.dateCard(g,rótulo,t,t0,x=40,y=40,ícone='calendar')` — cartão branco 330×120 com ícone laranja (rótulo **curto**, ≤ ~9 caracteres).
- `D.xmark(g,cx,cy,tamanho,t,t0,lw=30,cor='#d62828')` — X vermelho em 2 traços de 0.11 s. Cues: `t0` e `t0+0.11`.
- `D.puff(g,x,y,t,t0,{dur,n,r,color,seed})` — nuvenzinha de chegada · `D.splat(g,w,h,p,cor,seed)` — wipe splat (p 0→1 entra, 1→0 sai; 0.2 s cada).

**Textura/acabamento:** `D.paper(g,w,h,{base,seed,amt})` · `D.grain(g,w,h,t,amt,fps)` · `D.vignette(g,w,h,amt,rgb)` · `D.glow(g,x,y,r,cor,alpha)` · `D.halftone(g,x,y,w,h,{cell,angle,fn(nx,ny),color})` · `D.ink(g,pts,cor,lw,{seed,wobble,progress})` (traço de pressão variável).

**Câmera:** `D.cam(g,w,h,{x,y,zoom,rot})` · `D.drift(t,dur,{amt,px,py,ease,out})` · `D.driftCam(g,w,h,t,dur,opts)` — deriva lenta 2–4 %. Sempre dentro de `g.save()/g.restore()`.

**FX de anime (traço duro, cel):** `D.sky(g,w,h,stops,y0,y1)` · `D.cumulus(g,x,y,s,{seed,n,shade,light,hi})` (y = linha de base) · `D.sea(g,w,h,y0,t,{top,bottom,line,fps,n,seed})` · `D.speedLines(g,w,h,t,{cx,cy,n,inner,color,fps,seed})` · `D.shock(g,x,y,p,{r,color,w,squash})` · `D.lightning(g,x1,y1,x2,y2,seed,{segs,jag,w,glow,mid,core,branches})` · `D.sparks(g,x,y,p,{n,r,len,w,color,seed})` · `D.flash(g,w,h,a,cor)` · `D.letterbox(g,w,h,barra)`

**Personagem de vetor plano:** `D.character(g, o)` — sem contorno, cabeça grande, olhos de ponto, braços por IK de 2 ossos, pisca a cada ~3,4 s, acena a cabeça, boca fala.
```
o = { x, y,            // posição dos PÉS (chão)
      s: 1.2, dir: 1|-1, t,                         // escala, direção, tempo (piscar/respirar/falar)
      skin: D.SKIN[0..4], hair, hairStyle: 'short'|'long'|'bun'|'cap'|'bald', capColor,
      top, bottom, shoe, glasses: true, brows: -1|0|1, look: [x,y],
      pose: 'stand'|'walk'|'sit',  walk: fase 0..1 (ciclo de passada),
      arms: { l:{tx,ty,hand:'open'|'point'|'fist', wave:true}, r:{…} },   // alvo da mão em coords locais (pés=0,0; y negativo = acima)
      mouth: 'o'|'flat'|undefined(sorriso), talk: true, tilt, headTilt, nod: 0..1, noShadow }
```
**Andar sem escorregar:** `fase = t * ciclosPorSegundo`; `x = x0 + s * D.walkX(fase)`; passe `walk: fase % 1`. (Coxas ±0.42 rad, joelho dobra `0.75·cos²` no balanço, quadril desce para o pé plantado tocar o chão.) Pose `sit` é lateral. Para costas/outras poses: desenhe outra versão com `D.poly`/`D.rr`.

---
## Synth — som (`synth.js`)

**Efeitos (`Film.cue(t, tipo, opts)`):**
`click` `tick` `key` (máquina de escrever) · `pop` (placa/ícone aparece) · `thump` `stamp` `hit` (impacto, X vermelho) · `boom` `thunder` · `whoosh` (wipe/queda; `{dur,f0,f1}`) `swish` · `ding` `bell` `chime` (check/sucesso; `{f}`) · `sparkle` · `riser` (`{dur}`) `drop` · `zap` `glitch` `splash` · `creak` `whale` `charge` `sub` `paper`.
`opts`: `gain` (multiplica o nível padrão do tipo), `pan` −1..1, `f` (Hz), `dur`, `f0/f1`, `seed`.

**Estilos de música:** `hype` (produto/tech, kick 4×4) · `doc` (explainer curioso) · `lofi` · `playful` (mascote) · `tension` (suspense/canal dark) · `cinematic` (drone, metais, coro, tímpano). `bars × 4 × 60/bpm` s por loop.

**Regra de ouro:** cue em **palavra falada** ou **beat/downbeat**. `Film.beatCues(1,'tick')` para pulsar; estados grandes em downbeats (`bpm=120` → mudança a cada 2 s).

Uso direto (avançado): `Synth.voices[tipo](sr,opts)`, `Synth.music(o)`, `Synth.render({dur,cues,music},sr)`, `Synth.wav(L,R,sr)`.

---
## Ferramentas (CLI, a partir de `engine/`)

| comando | para quê |
|---|---|
| `node tools/doctor.mjs` | checa node/ffmpeg/playwright/navegador/fontes/python |
| `node tools/new.mjs <nome> --preset … --format … --dur … --bpm …` | cria `projects/<nome>/` com `index.html` + `docs/` |
| `node tools/snap.mjs <proj> --every 0.5` | folha de contato `out/review/contact.png` (`--cols`, `--cellw`) |
| `… --times 0,1.5,3 [--sheet]` | frames escolhidos (1 só = PNG cheio) |
| `… --strip 4.1 --n 12` | 12 frames consecutivos |
| `… --phone` | células de 360 px (legibilidade no celular) |
| `node tools/check.mjs <proj> [--quick] [--json]` | portão automático (erros, APIs banidas, determinismo, vazios, bordas, saltos, parado, cues, LUFS) |
| `node tools/render.mjs <proj> [--draft\|--final] [--from a --to b] [--fps --sub --shutter --scale --crf --preset --out --no-audio] [--q format=16:9 --tag 16x9]` | MP4. `--draft` 0.5×/24 fps; `--final` 60 fps + 4 subframes. Saída: `out/silent.mp4` + `out/final.mp4` (ou `draft.mp4`). |
| `node tools/audio.mjs <proj>` | refaz só o áudio (stems em `out/audio/`) e remuxa |
| `node tools/bundle.mjs <proj>` | gera 1 `.html` autocontido em `out/` |
| `node tools/fetch-fonts.mjs ["Fonte:wght@…"]` | baixa fontes p/ `engine/fonts/` |
| `python tools/voice.py` · `align.py` · `beats.py` | locução TTS, timestamps de palavras, beats de música sua |

Velocidade de referência (CPU comum, 1080×1920): rascunho ≈ 60 fps de saída (15 s em ~9 s); final 60 fps com 4 subframes ≈ 3–4 fps de saída (15 s ≈ 4–5 min). Use `--from/--to` para refazer só um trecho.
