/* stage.js — o "palco" (window.Film). Registra cenas, cues de som e expõe window.seek(t).
 *
 *   Film.config({w:1080,h:1920,fps:60,dur:15,bpm:120,bg:'#f0eee6',title:'Meu vídeo'})
 *   Film.scene(0, 3, (g, t, c) => {...}, 'nome')   // t = segundos DESDE o início da cena; c = {w,h,T,dur,p,u,L}
 *   Film.overlay(0, 15, (g, T, c) => {...})        // desenha por cima de tudo (grão, vinheta, wipes)
 *   Film.cue(1.5, 'pop', {gain:1, pan:0})          // efeito sonoro no tempo global 1.5s
 *   Film.music({bpm:120, bars:8, style:'hype', root:'A', scale:'minor'})
 *   Film.voice('voice.wav')                         // locução (entra só no render; caminho relativo ao projeto)
 *   Film.start()                                    // OBRIGATÓRIO no fim do script
 *
 * Contrato de render: window.seek(t) pinta o frame t (função pura). window.READY=true quando pronto.
 * Fora do render (abrindo o .html no navegador) aparece um player com play, timeline, som e gravação WebM.
 */
(function (root) {
  'use strict';
  const M = root.M, Film = {};
  const cfg = { w: 1920, h: 1080, fps: 60, dur: 10, bpm: 120, bg: '#000000', title: 'Film' };
  const scenes = [], overlays = [], cues = [], cuts = [], waits = [];
  let musicSpec = null, voiceSpec = null, canvas, g, curScale = 1, fontList = null;

  Film.config = (o) => { Object.assign(cfg, o); return Film; };
  Film.get = () => cfg;
  Film.scene = (from, to, fn, name) => { scenes.push({ from, to, fn, name: name || 'cena' + scenes.length }); cuts.push(from); return Film; };
  Film.overlay = (from, to, fn) => { if (typeof from === 'function') { fn = from; from = 0; to = 1e9; } overlays.push({ from, to, fn }); return Film; };
  Film.cut = (t) => { cuts.push(t); return Film; };                               // marca um corte planejado (a checagem de "saltos" usa isso)
  Film.cue = (t, type, o) => { cues.push(Object.assign({ t: +t, type }, o || {})); return Film; };
  Film.cueList = (arr) => { arr.forEach((a) => Film.cue(a[0], a[1], a[2])); return Film; };
  Film.typeCues = (str, t0, cps, type, o) => { str.split('').forEach((ch, i) => { if (ch !== ' ') Film.cue(t0 + i / (cps || 28), type || 'tick', o); }); return Film; };
  Film.beatCues = (every, type, o, from, to) => { const b = 60 / cfg.bpm; for (let t = from || 0; t < (to == null ? cfg.dur : to); t += b * (every || 1)) Film.cue(t, type, o); return Film; };
  Film.music = (o) => { musicSpec = o; return Film; };
  Film.voice = (file, o) => { voiceSpec = Object.assign({ file }, o || {}); return Film; };
  Film.beat = (i) => (60 / cfg.bpm) * i;
  Film.wait = (p) => { waits.push(p); return Film; };
  Film.fonts = (list) => { fontList = list; return Film; };                         // ex: ['800 40px Montserrat','900 40px "Archivo Black"']
  Film.image = (src) => { const im = new Image(); const p = new Promise((res) => { im.onload = res; im.onerror = res; }); im.src = src; waits.push(p); return im; };
  Film.layout = () => ({ w: cfg.w, h: cfg.h, cx: cfg.w / 2, cy: cfg.h / 2, u: Math.min(cfg.w, cfg.h) / 100, portrait: cfg.h > cfg.w, safeX: cfg.w * 0.06, safeY: cfg.h * 0.06 });

  function ensureCanvas(scale) {
    if (!canvas) { canvas = document.getElementById('c') || document.body.appendChild(Object.assign(document.createElement('canvas'), { id: 'c' })); g = canvas.getContext('2d'); }
    scale = scale || 1;
    if (canvas.width !== Math.round(cfg.w * scale) || canvas.height !== Math.round(cfg.h * scale)) { canvas.width = Math.round(cfg.w * scale); canvas.height = Math.round(cfg.h * scale); }
    curScale = scale;
  }
  function paint(t, scale) {
    ensureCanvas(scale);
    g.setTransform(curScale, 0, 0, curScale, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = cfg.bg; g.fillRect(0, 0, cfg.w, cfg.h);
    const L = Film.layout();
    for (const s of scenes) if (t >= s.from && t < s.to) {
      g.save(); g.beginPath(); g.rect(0, 0, cfg.w, cfg.h); g.clip();
      s.fn(g, t - s.from, Object.assign({ T: t, from: s.from, to: s.to, dur: s.to - s.from, p: (t - s.from) / (s.to - s.from), L, u: L.u, w: cfg.w, h: cfg.h }, {}));
      g.restore();
    }
    for (const o of overlays) if (t >= o.from && t < o.to) { g.save(); o.fn(g, t, { T: t, L, u: L.u, w: cfg.w, h: cfg.h, dur: cfg.dur }); g.restore(); }
    return true;
  }

  Film.start = function () {
    ensureCanvas(1);
    root.seek = (t, scale) => paint(t, scale);
    root.FILM = { get w() { return cfg.w; }, get h() { return cfg.h; }, get fps() { return cfg.fps; }, get dur() { return cfg.dur; }, bpm: cfg.bpm, title: cfg.title, cues, cuts: cuts.slice().sort((a, b) => a - b), scenes: scenes.map((s) => ({ name: s.name, from: s.from, to: s.to })), music: musicSpec, voice: voiceSpec };
    root.END = cfg.dur;
    const fl = fontList || ['800 40px "Montserrat"', '900 40px "Archivo Black"', '400 40px "Inter"', '700 40px "Space Mono"', '400 40px "Playfair Display"'];
    const fontP = Promise.all(fl.map((f) => (document.fonts && document.fonts.load ? document.fonts.load(f).catch(() => 0) : 0)));
    // carrega TODAS as faces declaradas em fonts.css (senão uma face usada só depois carrega "preguiçosa" e o frame muda -> não determinístico)
    const faceP = []; if (document.fonts && document.fonts.forEach) document.fonts.forEach((face) => faceP.push(face.load().catch(() => 0)));
    waits.push(Promise.all(faceP));
    Promise.all([fontP, document.fonts ? document.fonts.ready : 0].concat(waits)).then(() => { root.READY = true; });
    const q = new URLSearchParams(location.search), renderMode = navigator.webdriver || q.has('render');
    if (q.has('t')) { paint(parseFloat(q.get('t')), 1); return; }                  // ?t=3.2 -> frame estático
    if (!renderMode) buildPlayer();
  };

  // ---------- player de preview (fora do render) ----------
  function buildPlayer() {
    const css = document.createElement('style');
    css.textContent = 'html,body{margin:0;height:100%;background:#16161a;color:#ddd;font:14px system-ui,Segoe UI,Arial}#wrap{display:flex;flex-direction:column;height:100%}#stagebox{flex:1;display:flex;align-items:center;justify-content:center;min-height:0}#c{max-width:100%;max-height:100%;box-shadow:0 8px 40px #0008;background:#000}#bar{display:flex;gap:10px;align-items:center;padding:10px 14px;background:#101014}#bar button{background:#2b2b33;color:#eee;border:0;border-radius:8px;padding:8px 12px;cursor:pointer;font:inherit}#bar button:hover{background:#3a3a46}#bar input[type=range]{flex:1}#tm{min-width:110px;text-align:right;font-variant-numeric:tabular-nums}#msg{padding:0 14px 8px;color:#9a9aa6;font-size:12px;min-height:16px}';
    document.head.appendChild(css);
    const wrap = document.createElement('div'); wrap.id = 'wrap'; const box = document.createElement('div'); box.id = 'stagebox';
    document.body.appendChild(wrap); wrap.appendChild(box); box.appendChild(canvas);
    const bar = document.createElement('div'); bar.id = 'bar';
    bar.innerHTML = '<button id="bp">▶ Play</button><input id="bs" type="range" min="0" max="1000" value="0"><span id="tm">0.00 / 0.00</span><button id="bm">🔇 Sem som</button><button id="br">⏺ Gravar WebM</button><button id="bi">🖼 PNG do frame</button>';
    wrap.appendChild(bar); const msg = document.createElement('div'); msg.id = 'msg'; wrap.appendChild(msg);
    const $ = (id) => document.getElementById(id);
    let playing = false, tPlay = 0, base = 0, sound = false, actx = null, bufs = null, srcs = [], rec = null, recChunks = [], recording = false, dest = null;
    const now = () => (actx && sound ? actx.currentTime : performance.now() / 1000);
    function stopSrcs() { srcs.forEach((s) => { try { s.stop(); } catch (e) {} }); srcs = []; }
    async function ensureAudio() {
      if (bufs) return; msg.textContent = 'Sintetizando áudio…'; await new Promise((r) => setTimeout(r, 30));
      actx = new (root.AudioContext || root.webkitAudioContext)(); const r = root.Synth.render({ dur: cfg.dur, cues, music: musicSpec }, actx.sampleRate);
      const mg = musicSpec && musicSpec.gain != null ? musicSpec.gain : 0.55; for (let i = 0; i < r.music.L.length; i++) { r.music.L[i] *= mg; r.music.R[i] *= mg; }
      bufs = { music: root.Synth.toAudioBuffer(actx, r.music.L, r.music.R, r.sr), sfx: root.Synth.toAudioBuffer(actx, r.sfx.L, r.sfx.R, r.sr) }; dest = actx.createMediaStreamDestination(); msg.textContent = voiceSpec ? 'Voz (' + voiceSpec.file + ') só entra no render final.' : '';
    }
    function startSrcs(at) { stopSrcs(); if (!sound || !bufs) return; for (const k of ['music', 'sfx']) { const s = actx.createBufferSource(); s.buffer = bufs[k]; s.connect(actx.destination); if (dest) s.connect(dest); s.start(0, at); srcs.push(s); } }
    function T() { return playing ? ((now() - tPlay) + base) : base; }
    function setT(t) { base = Math.max(0, Math.min(cfg.dur - 1e-3, t)); if (playing) { tPlay = now(); startSrcs(base); } paint(base, 1); ui(); }
    function ui() { const t = T(); $('bs').value = Math.round((t / cfg.dur) * 1000); $('tm').textContent = t.toFixed(2) + ' / ' + cfg.dur.toFixed(2); }
    function play() { if (base >= cfg.dur - 0.01) base = 0; playing = true; tPlay = now(); startSrcs(base); $('bp').textContent = '⏸ Pausa'; }
    function pause() { base = T(); playing = false; stopSrcs(); $('bp').textContent = '▶ Play'; }
    $('bp').onclick = () => (playing ? pause() : play());
    $('bs').oninput = (e) => setT((e.target.value / 1000) * cfg.dur);
    $('bm').onclick = async () => { const was = playing; if (was) base = T(); playing = false;   // congela o relógio antes de trocar de relógio (performance -> audio)
      sound = !sound; $('bm').textContent = sound ? '🔊 Com som' : '🔇 Sem som'; if (sound) { await ensureAudio(); if (actx.state === 'suspended') await actx.resume(); } playing = was; tPlay = now(); if (was) startSrcs(base); else stopSrcs(); };
    $('bi').onclick = () => { const a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = (cfg.title || 'frame') + '_' + T().toFixed(2) + 's.png'; a.click(); };
    $('br').onclick = async () => {
      if (recording) return; sound = true; $('bm').textContent = '🔊 Com som'; await ensureAudio(); if (actx.state === 'suspended') await actx.resume();
      const stream = canvas.captureStream(cfg.fps > 30 ? 30 : cfg.fps); dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
      const mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find((m) => root.MediaRecorder && MediaRecorder.isTypeSupported(m));
      rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 12e6 }); recChunks = []; rec.ondataavailable = (e) => e.data.size && recChunks.push(e.data);
      rec.onstop = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(recChunks, { type: 'video/webm' })); a.download = (cfg.title || 'video') + '.webm'; a.click(); recording = false; $('br').textContent = '⏺ Gravar WebM'; msg.textContent = 'WebM salvo. Para MP4: ffmpeg -i video.webm -c:v libx264 -crf 16 -c:a aac video.mp4'; };
      recording = true; $('br').textContent = '⏺ Gravando…'; msg.textContent = 'Gravando em tempo real — não troque de aba.'; pause(); base = 0; rec.start(); play();
    };
    (function loop() { if (playing) { const t = T(); if (t >= cfg.dur) { if (recording) { rec.stop(); } pause(); base = recording ? 0 : cfg.dur - 1e-3; paint(base, 1); } else paint(t, 1); ui(); } requestAnimationFrame(loop); })();
    paint(0, 1); ui();
    document.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); $('bp').click(); } if (e.code === 'ArrowRight') setT(T() + 1 / cfg.fps * 6); if (e.code === 'ArrowLeft') setT(T() - 1 / cfg.fps * 6); });
  }

  root.Film = Film;
})(typeof globalThis !== 'undefined' ? globalThis : this);
