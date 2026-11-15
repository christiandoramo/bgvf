/* draw.js — biblioteca de desenho para Canvas 2D (window.D). Depende de motion.js (window.M).
 * Toda função é PURA: recebe o contexto g, o tempo t e desenha. Nada guarda estado entre frames
 * (os únicos caches são texturas geradas com semente fixa, idênticas a cada execução).
 */
(function (root) {
  'use strict';
  const M = root.M || require('./motion.js');
  const D = {};
  const TAU = Math.PI * 2;

  D.FONT = {
    display: '"Archivo Black","Montserrat","Arial Black",Impact,sans-serif',
    head: '"Montserrat","Segoe UI","Arial Black",Arial,sans-serif',
    ui: '"Inter","Segoe UI",Roboto,Arial,sans-serif',
    serif: '"Playfair Display","Source Serif 4",Georgia,serif',
    mono: '"Space Mono","JetBrains Mono",Consolas,monospace',
    hand: '"Caveat","Segoe Print","Comic Sans MS",cursive',
  };
  const cache = {};
  D._canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  // ---------- caminhos e formas ----------
  D.rrPath = (g, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  D.rr = (g, x, y, w, h, r, fill, stroke, lw) => { D.rrPath(g, x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } };
  D.circle = (g, x, y, r, fill, stroke, lw) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } };
  D.poly = (g, pts, fill, stroke, lw, close = true) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close) g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); } };
  D.line = (g, x1, y1, x2, y2, color, lw, cap = 'round') => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = cap; g.stroke(); };
  D.star = (g, x, y, r, n, fill, rot = 0, inner = 0.45) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n - Math.PI / 2, rr = i % 2 ? r * inner : r; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } D.poly(g, p, fill); };
  D.gear = (g, x, y, r, teeth, rot, fill, hole) => { const p = []; for (let i = 0; i < teeth * 4; i++) { const a = rot + (i * TAU) / (teeth * 4), rr = i % 4 < 2 ? r : r * 0.78; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } D.poly(g, p, fill); if (hole) D.circle(g, x, y, r * 0.3, hole); };
  D.arrow = (g, x1, y1, x2, y2, color, lw = 10, head = 28) => { const a = Math.atan2(y2 - y1, x2 - x1); D.line(g, x1, y1, x2 - Math.cos(a) * head * 0.6, y2 - Math.sin(a) * head * 0.6, color, lw); D.poly(g, [[x2, y2], [x2 - Math.cos(a - 0.5) * head, y2 - Math.sin(a - 0.5) * head], [x2 - Math.cos(a + 0.5) * head, y2 - Math.sin(a + 0.5) * head]], color); };
  D.cursor = (g, x, y, s = 1, fill = '#111', stroke = '#fff') => { g.save(); g.translate(x, y); g.scale(s, s); D.poly(g, [[0, 0], [0, 30], [8, 23], [14, 36], [20, 33], [14, 21], [25, 21]], fill, stroke, 2.5); g.restore(); };
  D.shadowEllipse = (g, x, y, rx, ry, a = 0.18) => { g.save(); g.globalAlpha = a; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); g.restore(); };

  // ---------- ícones desenhados (sem emoji) ----------
  D.icon = function (g, name, x, y, s, color = '#2b2d42', bg) {
    g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.lineCap = 'round'; g.lineJoin = 'round';
    if (bg) D.circle(g, 0, 0, 56, bg);
    g.fillStyle = color; g.strokeStyle = color; g.lineWidth = 10;
    switch (name) {
      case 'star': D.star(g, 0, 2, 44, 5, color); break;
      case 'heart': g.beginPath(); g.moveTo(0, 38); g.bezierCurveTo(-60, -5, -36, -50, 0, -18); g.bezierCurveTo(36, -50, 60, -5, 0, 38); g.fill(); break;
      case 'bolt': D.poly(g, [[8, -48], [-26, 6], [-2, 6], [-10, 48], [28, -8], [4, -8]], color); break;
      case 'check': g.lineWidth = 16; g.beginPath(); g.moveTo(-34, 2); g.lineTo(-10, 28); g.lineTo(36, -26); g.stroke(); break;
      case 'x': g.lineWidth = 16; g.beginPath(); g.moveTo(-30, -30); g.lineTo(30, 30); g.moveTo(30, -30); g.lineTo(-30, 30); g.stroke(); break;
      case 'plus': g.lineWidth = 16; g.beginPath(); g.moveTo(-32, 0); g.lineTo(32, 0); g.moveTo(0, -32); g.lineTo(0, 32); g.stroke(); break;
      case 'question': g.font = '900 96px ' + D.FONT.head; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 4); break;
      case 'exclaim': g.font = '900 96px ' + D.FONT.head; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 0, 4); break;
      case 'bulb': D.circle(g, 0, -10, 30, color); D.rr(g, -14, 18, 28, 20, 6, color); break;
      case 'clock': g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(0, -22); g.lineTo(0, 0); g.lineTo(20, 12); g.stroke(); break;
      case 'calendar': D.rr(g, -42, -36, 84, 80, 12, color); g.fillStyle = bg || '#fff'; g.fillRect(-42, -16, 84, 4); g.fillStyle = '#fff'; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) g.fillRect(-30 + c * 24, -4 + r * 22, 16, 14); g.fillStyle = color; g.fillRect(-24, -48, 10, 22); g.fillRect(14, -48, 10, 22); break;
      case 'coin': D.circle(g, 0, 0, 42, color); g.fillStyle = '#fff'; g.font = '900 52px ' + D.FONT.head; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, 3); break;
      case 'search': g.lineWidth = 12; g.beginPath(); g.arc(-8, -8, 28, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(14, 14); g.lineTo(42, 42); g.stroke(); break;
      case 'play': D.poly(g, [[-22, -34], [-22, 34], [36, 0]], color); break;
      case 'globe': g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 42, 0, TAU); g.moveTo(-42, 0); g.lineTo(42, 0); g.moveTo(0, -42); g.bezierCurveTo(-30, -20, -30, 20, 0, 42); g.moveTo(0, -42); g.bezierCurveTo(30, -20, 30, 20, 0, 42); g.stroke(); break;
    }
    g.restore();
  };

  // ---------- texto ----------
  D.setFont = (g, o) => { g.font = (o.weight || 800) + ' ' + (o.size || 48) + 'px ' + (o.family || D.FONT.head); g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic'; if ('letterSpacing' in g) g.letterSpacing = (o.ls || 0) + 'px'; };
  D.text = function (g, s, x, y, o = {}) {
    g.save(); D.setFont(g, o);
    if (o.shadow) { g.fillStyle = o.shadow.color || 'rgba(0,0,0,.25)'; g.fillText(s, x + (o.shadow.x || 0), y + (o.shadow.y || 0)); }
    if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.strokeW || 4; g.lineJoin = 'round'; g.strokeText(s, x, y); }
    g.fillStyle = o.fill || '#111'; g.fillText(s, x, y); g.restore();
  };
  D.measure = (g, s, o) => { g.save(); D.setFont(g, Object.assign({}, o, { align: 'left' })); const w = g.measureText(s).width; g.restore(); return w; };
  D.wrap = (g, s, maxW, o) => { g.save(); D.setFont(g, Object.assign({}, o, { align: 'left' })); const words = s.split(' '), lines = []; let cur = ''; for (const w of words) { const test = cur ? cur + ' ' + w : w; if (g.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; } if (cur) lines.push(cur); g.restore(); return lines; };
  // texto que cabe numa largura (reduz o tamanho)
  D.fit = (g, s, maxW, o) => { let size = o.size || 48; const min = o.min || 8; while (size > min && D.measure(g, s, Object.assign({}, o, { size })) > maxW) size -= 2; return size; };
  // Digitado: cada letra chega 1.45x maior e 0.7em à direita, assenta em 0.18s (do estudo do explainer).
  D.typed = function (g, s, x, y, t, t0, o = {}) {
    const cps = o.cps || 28, size = o.size || 48, align = o.align || 'left';
    g.save(); D.setFont(g, Object.assign({}, o, { align: 'left' }));
    const total = g.measureText(s).width; let x0 = x; if (align === 'center') x0 = x - total / 2; else if (align === 'right') x0 = x - total;
    g.fillStyle = o.fill || '#2b2d42'; let shown = 0;
    for (let i = 0; i < s.length; i++) {
      const age = t - t0 - i / cps; if (age < 0) break; shown++;
      const k = M.ease.outCubic(M.clamp(age / 0.18)), sc = o.pop === false ? 1 : 1.45 - 0.45 * k, dx = o.pop === false ? 0 : 0.7 * size * (1 - k);
      const px = x0 + g.measureText(s.slice(0, i)).width, cw = g.measureText(s[i]).width;
      g.save(); g.translate(px + cw / 2 + dx, y - size * 0.3); g.scale(sc, sc); g.globalAlpha = M.clamp(age / 0.04); g.fillText(s[i], -cw / 2, size * 0.3); g.restore();
    }
    g.restore(); return { shown, done: shown >= s.length, endX: x0 + total };
  };
  D.typedTimes = (s, t0, cps = 28) => { const a = []; for (let i = 0; i < s.length; i++) if (s[i] !== ' ') a.push(+(t0 + i / cps).toFixed(3)); return a; };
  // Revela palavra por palavra, cada uma entra com mola (cinético)
  D.words = function (g, words, x, y, t, t0, gap, o = {}) {
    g.save(); D.setFont(g, Object.assign({}, o, { align: 'left' })); const sp = g.measureText(' ').width * (o.spaceK || 1); let cx = x;
    const widths = words.map((w) => g.measureText(w).width); const total = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1); if (o.align === 'center') cx = x - total / 2;
    words.forEach((w, i) => { const p = M.sp(t - t0 - i * gap, o.spring || 'playful'); if (p > 0.001) { g.save(); g.translate(cx + widths[i] / 2, y); g.scale(M.lerp(0.6, 1, p), M.lerp(0.6, 1, p)); g.translate(0, (1 - p) * (o.rise == null ? 30 : o.rise)); g.globalAlpha = M.clamp(p * 1.4); g.fillStyle = (o.colors && o.colors[i % o.colors.length]) || o.fill || '#111'; g.fillText(w, -widths[i] / 2, 0); g.restore(); } cx += widths[i] + sp; });
    g.restore();
  };
  // Manchete: caixa alta branca sobre cor chapada com puffs/engrenagens flutuando
  D.headline = function (g, s, cx, cy, t, t0, o = {}) {
    // o.full=true preenche a tela inteira com a cor chapada (manchete de seção); senão é uma faixa.
    const p = M.sp(t - t0, 'slam'); if (p <= 0.001) return;
    const size = o.size || 94, W = g.canvas.width / (g.getTransform().a || 1), H = g.canvas.height / (g.getTransform().d || 1), w = o.full ? W + 40 : (o.w || 1500), h = o.full ? H + 40 : (o.h || size * 1.9), col = o.color || '#e2552f', ax = o.full ? W / 2 : cx, ay = o.full ? H / 2 : cy;
    g.save(); if (!o.full) { g.translate(cx, cy); g.scale(M.lerp(1.25, 1, p), M.lerp(1.25, 1, p)); } g.globalAlpha = M.clamp(p * 2);
    if (o.full) D.rr(g, -20, -20, W + 40, H + 40, 0, col); else { D.rr(g, -w / 2, -h / 2, w, h, 26, col); D.rrPath(g, -w / 2, -h / 2, w, h, 26); g.clip(); }   // puffs/engrenagens ficam DENTRO da faixa
    const r = M.rng(11), n = o.full ? 16 : 9; for (let i = 0; i < n; i++) { const px = (o.full ? r() * W : (r() - 0.5) * w), py = (o.full ? r() * H : (r() - 0.5) * h * 0.9), rad = (o.full ? 50 : 30) + r() * (o.full ? 90 : 50), drift = Math.sin((t - t0) * 0.6 + i) * 14; if (o.gears) D.gear(g, px, py + drift, rad * 0.8, 8, (t - t0) * (i % 2 ? 0.3 : -0.3), o.gearColor || '#6a4cb6', col); else D.circle(g, px + drift, py, rad, M.shade(col, 0.18)); }
    g.restore();
    g.save(); if (!o.full) { g.translate(cx, cy); g.scale(M.lerp(1.25, 1, p), M.lerp(1.25, 1, p)); } g.globalAlpha = M.clamp(p * 2);
    const fsz = D.fit(g, s.toUpperCase(), (o.full ? W : w) * 0.9, { size, weight: 900, family: D.FONT.head, min: 24 });   // sempre cabe na faixa/tela
    D.text(g, s.toUpperCase(), o.full ? (o.tx == null ? W / 2 : o.tx) : 0, o.full ? (o.ty == null ? H * 0.28 : o.ty) + fsz * 0.34 : fsz * 0.34, { size: fsz, weight: 900, fill: '#fff', align: 'center', family: D.FONT.head }); g.restore();
  };
  D.dateCard = function (g, label, t, t0, x = 40, y = 40, icon = 'calendar') {
    const p = M.sp(t - t0, 'snappy'); if (p <= 0.001) return;
    g.save(); g.translate(x, y); g.translate(0, (1 - p) * -160); D.rr(g, 0, 0, 330, 120, 22, '#fff'); D.icon(g, icon, 62, 60, 62, '#f4a261');
    const fs = D.fit(g, label, 190, { size: 44, weight: 800, family: D.FONT.head, min: 30 }); D.text(g, label, 116, 60 + fs * 0.34, { size: fs, weight: 800, fill: '#2b2d42', family: D.FONT.head }); g.restore();
  };
  // X vermelho em 2 traços (0.11s cada), traço redondo de 30px
  D.xmark = function (g, cx, cy, size, t, t0, lw = 30, color = '#d62828') {
    const a = M.inv(t0, t0 + 0.11, t), b = M.inv(t0 + 0.11, t0 + 0.22, t); const h = size / 2; g.save(); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round';
    if (a > 0) { g.beginPath(); g.moveTo(cx - h, cy - h); g.lineTo(cx - h + size * a, cy - h + size * a); g.stroke(); }
    if (b > 0) { g.beginPath(); g.moveTo(cx + h, cy - h); g.lineTo(cx + h - size * b, cy - h + size * b); g.stroke(); }
    g.restore();
  };
  // nuvenzinha branca de chegada (em vez de fade)
  D.puff = function (g, x, y, t, t0, o = {}) {
    const p = M.inv(t0, t0 + (o.dur || 0.45), t); if (p <= 0 || p >= 1) return; const r = M.rng(o.seed || 5), n = o.n || 8, R = o.r || 60;
    g.save(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r(), d = R * (0.4 + 0.9 * M.ease.outCubic(p)), rad = R * (0.35 + r() * 0.25) * (1 - p * 0.8); D.circle(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, rad, M.rgba(o.color || '#ffffff', 1 - p)); } g.restore();
  };
  // wipe "splat" branco: p de 0 (nada) a 1 (tudo coberto). Entra 0.2s e sai 0.2s -> chame com p subindo e depois descendo
  D.splat = function (g, w, h, p, color = '#ffffff', seed = 3) {
    if (p <= 0) return; const e = M.ease.outCubic(M.clamp(p)), r = M.rng(seed), R = Math.max(w, h);
    g.save(); g.fillStyle = color; g.beginPath(); g.arc(w / 2, h / 2, Math.hypot(w, h) * 0.56 * e * e, 0, TAU); g.fill();
    for (let i = 0; i < 16; i++) { const x = r() * w, y = r() * h, rad = R * (0.2 + r() * 0.3) * e; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill(); }
    g.restore();
  };

  // ---------- texturas ----------
  D.paper = function (g, w, h, o = {}) {
    const key = 'paper|' + w + '|' + h + '|' + (o.base || '') + '|' + (o.seed || 1) + '|' + (o.amt || 1); let c = cache[key];
    if (!c) {
      c = D._canvas(w, h); const q = c.getContext('2d'); q.fillStyle = o.base || '#f0eee6'; q.fillRect(0, 0, w, h); const r = M.rng(o.seed || 1);
      const n = Math.floor((w * h) / 380 * (o.amt || 1)); for (let i = 0; i < n; i++) { const a = r(); q.fillStyle = a > 0.5 ? 'rgba(255,255,255,' + (0.05 + r() * 0.1) + ')' : 'rgba(80,60,30,' + (0.02 + r() * 0.05) + ')'; q.fillRect(r() * w, r() * h, 1 + r() * 2.2, 1 + r() * 2.2); }
      for (let i = 0; i < n / 30; i++) { q.strokeStyle = 'rgba(90,70,40,' + (0.03 + r() * 0.04) + ')'; q.lineWidth = 0.6; q.beginPath(); const x = r() * w, y = r() * h; q.moveTo(x, y); q.quadraticCurveTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30, x + (r() - 0.5) * 50, y + (r() - 0.5) * 50); q.stroke(); }
      cache[key] = c;
    }
    g.drawImage(c, 0, 0, w, h);
  };
  D.grain = function (g, w, h, t, amt = 0.06, fps = 12) {
    let tiles = cache.grain;
    if (!tiles) { tiles = cache.grain = []; for (let k = 0; k < 6; k++) { const c = D._canvas(192, 192), q = c.getContext('2d'), im = q.createImageData(192, 192), r = M.rng(100 + k); for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } q.putImageData(im, 0, 0); tiles.push(c); } }
    const f = Math.floor(t * fps), tile = tiles[f % 6], ox = Math.floor(M.hash(f, 1) * 192), oy = Math.floor(M.hash(f, 2) * 192);
    g.save(); g.globalAlpha = amt; g.globalCompositeOperation = 'overlay'; const pat = g.createPattern(tile, 'repeat'); g.translate(-ox, -oy); g.fillStyle = pat; g.fillRect(0, 0, w + 192, h + 192); g.restore();
  };
  D.vignette = function (g, w, h, amt = 0.35, color = '0,0,0') {
    const gr = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.hypot(w, h) * 0.55); gr.addColorStop(0, 'rgba(' + color + ',0)'); gr.addColorStop(1, 'rgba(' + color + ',' + amt + ')'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  };
  D.glow = (g, x, y, r, color = '#ffffff', a = 0.8) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, M.rgba(color, a)); gr.addColorStop(1, M.rgba(color, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  // pontos de meio-tom; fn(nx,ny)->0..1 controla o tamanho do ponto
  D.halftone = function (g, x, y, w, h, o = {}) {
    const cell = o.cell || 14, ang = o.angle == null ? 0.52 : o.angle, fn = o.fn || ((nx, ny) => ny), col = o.color || '#111';
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + w / 2, y + h / 2); g.rotate(ang); g.fillStyle = col; const R = Math.hypot(w, h) / 2;
    for (let j = -R; j < R; j += cell) for (let i = -R; i < R; i += cell) { const c = Math.cos(-ang), s = Math.sin(-ang), ux = i * c - j * s + w / 2, uy = i * s + j * c + h / 2; const v = M.clamp(fn(ux / w, uy / h)); if (v < 0.04) continue; g.beginPath(); g.arc(i, j, (cell * 0.62 * Math.sqrt(v)), 0, TAU); g.fill(); }
    g.restore();
  };
  // traço "entintado" com pressão variável (largura muda ao longo da linha) e tremor de mão
  D.ink = function (g, pts, color, lw = 6, o = {}) {
    const seed = o.seed || 1, wob = o.wobble == null ? 1.2 : o.wobble, prog = o.progress == null ? 1 : o.progress; if (pts.length < 2) return;
    const total = pts.length - 1, upto = prog * total; g.save(); g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round';
    let prev = null;
    for (let i = 0; i <= Math.min(total, Math.ceil(upto)); i++) { const frac = i <= upto ? 1 : upto - Math.floor(upto); const p = pts[i], q = prev ? [prev[0] + (p[0] - prev[0]) * (i > upto ? frac : 1), prev[1] + (p[1] - prev[1]) * (i > upto ? frac : 1)] : p;
      const nx = q[0] + M.noise(i * 0.7, seed) * wob, ny = q[1] + M.noise(i * 0.7, seed + 9) * wob;
      if (prev) { g.lineWidth = lw * (0.65 + 0.35 * Math.abs(M.noise(i * 0.35, seed + 3)) + (i / total) * -0.2 + 0.2); g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(nx, ny); g.stroke(); }
      prev = [nx, ny]; }
    g.restore();
  };

  // ---------- câmera ----------
  // aplica transform; (x,y) = ponto do mundo no centro da tela. Chame g.save() antes e g.restore() depois.
  D.cam = (g, w, h, c) => { g.translate(w / 2, h / 2); if (c.rot) g.rotate(c.rot); g.scale(c.zoom || 1, c.zoom || 1); g.translate(-(c.x == null ? w / 2 : c.x), -(c.y == null ? h / 2 : c.y)); };
  // deriva lenta: sempre mexe 2–4% (do estudo). t local, dur da cena.
  D.drift = (t, dur, o = {}) => { const p = M.inv(0, dur, t), e = o.ease === 'linear' ? p : M.ease.outCubic(p); return { zoom: 1 + (o.amt == null ? 0.03 : o.amt) * (o.out ? 1 - e : e), x: (o.px || 0) * (e - 0.5), y: (o.py || 0) * (e - 0.5) }; };
  D.driftCam = (g, w, h, t, dur, o = {}) => { const d = D.drift(t, dur, o); D.cam(g, w, h, { zoom: d.zoom, x: w / 2 + d.x, y: h / 2 + d.y }); };

  // ---------- FX de anime (traço duro, cel) ----------
  D.sky = function (g, w, h, stops, y0 = 0, y1) {
    const gr = g.createLinearGradient(0, y0, 0, y1 == null ? h : y1); (stops || [[0, '#2f6fe0'], [0.6, '#79b6ff'], [1, '#d9f0ff']]).forEach((s) => gr.addColorStop(s[0], s[1])); g.fillStyle = gr; g.fillRect(0, y0, w, (y1 == null ? h : y1) - y0);
  };
  // cumulus em cel: sombra lavanda dura + luz + realce
  D.cumulus = function (g, x, y, s, o = {}) {
    const r = M.rng(o.seed || 1), n = o.n || 9, lobes = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), cx = (u - 0.5) * 2.2 * s, cy = -Math.sin(u * Math.PI) * 0.55 * s - r() * 0.15 * s, rad = s * (0.34 + Math.sin(u * Math.PI) * 0.34 + r() * 0.1); lobes.push([cx, cy, rad]); }
    g.save(); g.translate(x, y);
    const pass = (dx, dy, col, shrink) => { g.fillStyle = col; lobes.forEach(([cx, cy, rad]) => { g.beginPath(); g.arc(cx + dx, cy + dy, rad * shrink, 0, TAU); g.fill(); }); g.fillRect(-1.1 * s + dx, -0.1 * s + dy, 2.2 * s, 0.34 * s * shrink); };
    pass(s * 0.05, s * 0.1, o.shade || '#b9b8f0', 1); pass(-s * 0.04, -s * 0.03, o.light || '#ffffff', 0.93); pass(-s * 0.12, -s * 0.12, o.hi || '#ffffff', 0.55);
    g.save(); g.globalCompositeOperation = 'source-atop'; g.restore(); g.restore();
  };
  // mar em faixas com linhas de onda animadas "em três"
  D.sea = function (g, w, h, y0, t, o = {}) {
    const c1 = o.top || '#1fb5d4', c2 = o.bottom || '#0b4fc2', gr = g.createLinearGradient(0, y0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, y0, w, h - y0);
    const tt = M.hold(t, o.fps || 8), r = M.rng(o.seed || 4); g.strokeStyle = o.line || 'rgba(255,255,255,.65)'; g.lineCap = 'round';
    for (let i = 0; i < (o.n || 70); i++) { const k = r(), yy = y0 + Math.pow(k, 1.7) * (h - y0), len = 20 + k * 150, xx = ((r() * (w + 300) + tt * (20 + k * 60)) % (w + 300)) - 150; g.lineWidth = 1.5 + k * 5; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + len / 2, yy - 6 - k * 12 + Math.sin(tt * 3 + i) * 3, xx + len, yy); g.stroke(); }
  };
  D.speedLines = function (g, w, h, t, o = {}) {
    const f = Math.floor(t * (o.fps || 12)), r = M.rng(f * 31 + (o.seed || 1)), cx = o.cx == null ? w / 2 : o.cx, cy = o.cy == null ? h / 2 : o.cy, n = o.n || 70, R = Math.hypot(w, h); g.save(); g.fillStyle = o.color || 'rgba(255,255,255,.9)';
    for (let i = 0; i < n; i++) { const a = r() * TAU, i0 = R * (o.inner || 0.28) * (0.8 + r() * 0.5), i1 = R * (0.6 + r() * 0.2), wd = 0.004 + r() * 0.012; g.beginPath(); g.moveTo(cx + Math.cos(a - wd) * i1, cy + Math.sin(a - wd) * i1); g.lineTo(cx + Math.cos(a) * i0, cy + Math.sin(a) * i0); g.lineTo(cx + Math.cos(a + wd) * i1, cy + Math.sin(a + wd) * i1); g.fill(); }
    g.restore();
  };
  D.shock = function (g, x, y, p, o = {}) { if (p <= 0 || p >= 1) return; const e = M.ease.outExpo(p), R = (o.r || 600) * e; g.save(); g.strokeStyle = o.color || '#ffffff'; g.globalAlpha = 1 - p; g.lineWidth = (o.w || 26) * (1 - p) + 2; g.beginPath(); g.ellipse(x, y, R, R * (o.squash || 1), 0, 0, TAU); g.stroke(); g.lineWidth = (o.w || 26) * 0.4 * (1 - p); g.beginPath(); g.ellipse(x, y, R * 0.8, R * 0.8 * (o.squash || 1), 0, 0, TAU); g.stroke(); g.restore(); };
  D.lightning = function (g, x1, y1, x2, y2, seed, o = {}) {
    const r = M.rng(seed), segs = o.segs || 14, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, pts = [[x1, y1]];
    for (let i = 1; i < segs; i++) { const u = i / segs, j = (r() - 0.5) * len * (o.jag || 0.09); pts.push([x1 + dx * u + nx * j, y1 + dy * u + ny * j]); } pts.push([x2, y2]);
    const draw = (col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
    g.save(); draw(o.glow || '#3ea0ff', (o.w || 10) * 2.6); draw(o.mid || '#bfe4ff', (o.w || 10) * 1.3); draw(o.core || '#ffffff', (o.w || 10) * 0.5);
    for (let b = 0; b < (o.branches == null ? 3 : o.branches); b++) { const i = 2 + Math.floor(r() * (segs - 4)), p = pts[i], a = Math.atan2(dy, dx) + (r() - 0.5) * 1.8, l = len * (0.1 + r() * 0.12); g.strokeStyle = o.mid || '#bfe4ff'; g.lineWidth = (o.w || 10) * 0.7; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + Math.cos(a) * l * 0.5 + (r() - 0.5) * 20, p[1] + Math.sin(a) * l * 0.5); g.lineTo(p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l); g.stroke(); }
    g.restore();
  };
  D.sparks = function (g, x, y, p, o = {}) { if (p <= 0 || p >= 1) return; const r = M.rng(o.seed || 2), n = o.n || 24; g.save(); g.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = r() * TAU, d0 = (o.r || 200) * M.ease.outCubic(p) * (0.5 + r() * 0.8), l = (o.len || 50) * (1 - p) * (0.5 + r()); g.strokeStyle = o.color || '#fff'; g.lineWidth = (o.w || 5) * (1 - p) + 1; g.beginPath(); g.moveTo(x + Math.cos(a) * d0, y + Math.sin(a) * d0); g.lineTo(x + Math.cos(a) * (d0 + l), y + Math.sin(a) * (d0 + l)); g.stroke(); } g.restore(); };
  D.flash = (g, w, h, a, color = '#fff') => { if (a <= 0) return; g.save(); g.globalAlpha = M.clamp(a); g.fillStyle = color; g.fillRect(0, 0, w, h); g.restore(); };
  // barras de cinema / letterbox
  D.letterbox = (g, w, h, bar) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, bar); g.fillRect(0, h - bar, w, bar); };

  // ---------- personagem de vetor plano (sem contorno, cabeça grande, olhos de ponto, braços por IK) ----------
  const SKIN = ['#f4a98f', '#e8997d', '#d98a6c', '#b9795a', '#8d5a43'];
  D.SKIN = SKIN;
  D.character = function (g, o) {
    const s = o.s || 1, dir = o.dir || 1, t = o.t || 0, skin = o.skin || SKIN[0], hair = o.hair || '#2b2d42', top = o.top || '#5b7fa8', bottom = o.bottom || '#2b2d42', shoe = o.shoe || '#1f2233';
    const darker = (c) => M.shade(c, -0.14);
    const HEAD = 62, TW = 100, TH = 150, THIGH = 58, SHIN = 56, UARM = 62, FARM = 58, SY = 22;
    const pose = o.pose || (o.walk != null ? 'walk' : 'stand');
    g.save(); g.translate(o.x, o.y); g.scale(s * dir, s); if (o.tilt) g.rotate(o.tilt);
    if (!o.noShadow) D.shadowEllipse(g, 0, 2, 78, 12, 0.14);
    // pernas
    let hipY = -(THIGH + SHIN), legs = [];
    if (pose === 'walk') {
      const ph = o.walk || 0; const mk = (off) => { const th = TAU * (ph + off), a = 0.42 * Math.sin(th), b = 0.75 * Math.pow(Math.max(0, Math.cos(th)), 2); return { a, b, ext: THIGH * Math.cos(a) + SHIN * Math.cos(a - b) }; };
      legs = [mk(0), mk(0.5)]; hipY = -Math.max(legs[0].ext, legs[1].ext);
    }
    const hx = [-22, 22];
    const drawLeg = (i, col) => {
      let kx, ky, fx, fy; const x0 = hx[i];
      if (pose === 'walk') { const L = legs[i]; kx = x0 + Math.sin(L.a) * THIGH; ky = hipY + Math.cos(L.a) * THIGH; fx = kx + Math.sin(L.a - L.b) * SHIN; fy = ky + Math.cos(L.a - L.b) * SHIN; }
      else if (pose === 'sit') { hipY = -76; kx = x0 + 54; ky = hipY + 6; fx = kx + 4; fy = ky + SHIN + 4; }
      else { hipY = -(THIGH + SHIN); kx = x0; ky = hipY + THIGH; fx = x0; fy = 0; }
      D.line(g, x0, hipY, kx, ky, col, 34); D.line(g, kx, ky, fx, fy, col, 30);
      g.fillStyle = shoe; g.beginPath(); g.ellipse(fx + 10, fy - 5, 26, 12, 0, 0, TAU); g.fill();
    };
    drawLeg(1, darker(bottom)); drawLeg(0, bottom);
    // tronco
    const bob = pose === 'walk' ? Math.abs(Math.sin(TAU * (o.walk || 0))) * -4 : Math.sin(t * 1.6) * -1.5;
    const ty = hipY - TH + 10 + bob;
    g.save(); g.translate(0, 0);
    // braço de trás
    const sh = [[-TW / 2 + 12, ty + SY], [TW / 2 - 12, ty + SY]];
    const arm = (side, color, front) => {
      const spec = (o.arms && o.arms[side]) || {}; const S0 = side === 'l' ? sh[0] : sh[1];
      let tx, ty2; const sway = pose === 'walk' ? Math.sin(TAU * ((o.walk || 0) + (side === 'l' ? 0.5 : 0))) * 38 : Math.sin(t * 1.3 + (side === 'l' ? 0 : 1)) * 3;
      if (spec.tx != null) { tx = spec.tx; ty2 = spec.ty + bob; } else { tx = S0[0] + (side === 'l' ? -6 : 6) + sway * 0.5; ty2 = S0[1] + 112 + Math.abs(sway) * -0.2; }
      if (spec.wave) { tx = S0[0] + 40 + Math.sin(t * 9) * 26; ty2 = S0[1] - 105; }
      const ik = M.ik2(S0[0], S0[1], tx, ty2, UARM, FARM, side === 'l' ? -1 : 1);
      D.line(g, S0[0], S0[1], ik.ex, ik.ey, color, 30); D.line(g, ik.ex, ik.ey, ik.hx, ik.hy, color, 27);
      const hand = spec.hand || 'open'; g.fillStyle = skin; g.beginPath(); g.arc(ik.hx, ik.hy, hand === 'fist' ? 17 : 19, 0, TAU); g.fill();
      if (hand === 'point') { D.line(g, ik.hx, ik.hy, ik.hx + 30, ik.hy - 6, skin, 12); }
      if (hand === 'open') { g.beginPath(); g.arc(ik.hx + 11, ik.hy - 13, 9, 0, TAU); g.fill(); }
      return ik;
    };
    arm('l', darker(top));
    D.rr(g, -TW / 2, ty, TW, TH, 38, top); g.save(); D.rrPath(g, -TW / 2, ty, TW, TH, 38); g.clip(); D.rr(g, TW * 0.1, ty - 10, TW, TH + 20, 40, darker(top)); g.restore();
    D.rr(g, -TW / 2, ty + TH - 34, TW, 34, 14, bottom);
    // cabeça
    const hy = ty - HEAD + 8, nod = (o.nod == null ? 1 : o.nod) * Math.sin(t * 1.7) * 0.035;
    g.save(); g.translate(0, hy + HEAD * 0.9); g.rotate(nod + (o.headTilt || 0)); g.translate(0, -HEAD * 0.9);
    D.rr(g, -16, HEAD * 0.7, 32, 34, 10, darker(skin));
    const hs = o.hairStyle || 'short';
    if (hs === 'long') D.rr(g, -HEAD - 6, -HEAD * 0.2, HEAD * 2 + 12, HEAD * 1.9, 50, hair);
    D.circle(g, 0, 0, HEAD, skin); g.save(); g.beginPath(); g.arc(0, 0, HEAD, 0, TAU); g.clip(); D.circle(g, HEAD * 0.28, HEAD * 0.2, HEAD * 1.05, darker(skin)); g.restore(); D.circle(g, 0, 0, HEAD, null);
    D.circle(g, -HEAD * 0.04, -HEAD * 0.02, HEAD * 0.97, skin);
    if (hs === 'short') { g.fillStyle = hair; g.beginPath(); g.arc(0, -4, HEAD + 3, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(HEAD * 0.2, -HEAD * 0.45, -HEAD * 0.6, -HEAD * 0.35); g.closePath(); g.fill(); }
    if (hs === 'long') { g.fillStyle = hair; g.beginPath(); g.arc(0, -4, HEAD + 3, Math.PI, TAU); g.lineTo(HEAD * 0.85, -HEAD * 0.1); g.quadraticCurveTo(0, -HEAD * 0.55, -HEAD * 0.85, -HEAD * 0.1); g.closePath(); g.fill(); }
    if (hs === 'bun') { D.circle(g, -HEAD * 0.1, -HEAD - 12, 26, hair); g.fillStyle = hair; g.beginPath(); g.arc(0, -4, HEAD + 3, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fill(); }
    if (hs === 'cap') { g.fillStyle = o.capColor || '#d62828'; g.beginPath(); g.arc(0, -6, HEAD + 4, Math.PI, TAU); g.closePath(); g.fill(); D.rr(g, HEAD * 0.1, -14, HEAD * 1.1, 14, 7, o.capColor || '#d62828'); }
    // rosto
    const blinkP = 3.4, bt = ((t + (o.seed || 0) * 1.7) % blinkP), blink = bt > blinkP - 0.14, lx = (o.look && o.look[0] || 0) * 7, ly = (o.look && o.look[1] || 0) * 5;
    const ex = HEAD * 0.34, eyY = -2 + ly; g.fillStyle = '#2b2d42';
    [-ex, ex].forEach((e) => { g.beginPath(); g.ellipse(e + lx, eyY, 7.5, blink ? 1.6 : 8.5, 0, 0, TAU); g.fill(); });
    if (o.brows) { g.strokeStyle = hair; g.lineWidth = 5; g.lineCap = 'round'; [-ex, ex].forEach((e, i) => { g.beginPath(); g.moveTo(e - 12 + lx, eyY - 24 - (o.brows < 0 ? (i ? -5 : 5) : 0)); g.lineTo(e + 12 + lx, eyY - 24 + (o.brows < 0 ? (i ? -5 : 5) : 0) - (o.brows > 0 ? 6 : 0)); g.stroke(); }); }
    g.fillStyle = 'rgba(230,110,110,.35)'; [-ex - 8, ex + 8].forEach((e) => { g.beginPath(); g.ellipse(e, eyY + 24, 12, 7, 0, 0, TAU); g.fill(); });
    const talk = o.talk && Math.sin(t * 13) > -0.2; g.fillStyle = '#7a2e3a'; g.strokeStyle = '#7a2e3a'; g.lineWidth = 5; g.lineCap = 'round';
    if (o.mouth === 'o') { g.beginPath(); g.ellipse(lx, 34, 9, 11, 0, 0, TAU); g.fill(); }
    else if (talk) { g.beginPath(); g.ellipse(lx, 34, 14, 5 + 8 * Math.abs(Math.sin(t * 13)), 0, 0, TAU); g.fill(); }
    else if (o.mouth === 'flat') { g.beginPath(); g.moveTo(-12 + lx, 36); g.lineTo(12 + lx, 36); g.stroke(); }
    else { g.beginPath(); g.arc(lx, 28, 14, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
    if (o.glasses) { g.strokeStyle = '#2b2d42'; g.lineWidth = 5; [-ex, ex].forEach((e) => { g.beginPath(); g.arc(e + lx, eyY, 18, 0, TAU); g.stroke(); }); g.beginPath(); g.moveTo(-ex + 18 + lx, eyY); g.lineTo(ex - 18 + lx, eyY); g.stroke(); }
    g.restore(); // cabeça
    arm('r', top);
    g.restore();
    g.restore();
  };
  D.walkX = (phase, legLen = 114) => phase * 1.5 * legLen;   // corpo anda ~1.5 comprimentos de perna por ciclo de passada: pé plantado não desliza. Use x = x0 + s * D.walkX(fase)

  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  root.D = D;
})(typeof globalThis !== 'undefined' ? globalThis : this);
