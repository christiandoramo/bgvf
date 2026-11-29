/* motion.js — matemática de movimento. TUDO aqui é função PURA do tempo.
 * Regras: sem Math.random, sem Date, sem estado entre frames.
 * Uso no HTML:  <script src="../../engine/runtime/motion.js"></script>  -> window.M
 */
(function (root) {
  'use strict';
  const M = {};

  // ---------- básicos ----------
  M.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  M.lerp = (a, b, k) => a + (b - a) * k;
  M.inv = (a, b, x) => (b === a ? 0 : M.clamp((x - a) / (b - a)));          // progresso 0..1 de x entre a e b
  M.remap = (x, a, b, c, d) => M.lerp(c, d, M.inv(a, b, x));
  M.smooth = (x) => { x = M.clamp(x); return x * x * (3 - 2 * x); };
  M.loopT = (t, dur) => ((t % dur) + dur) % dur;                              // loop perfeito
  M.TAU = Math.PI * 2;

  // ---------- easings (use só quando mola não servir) ----------
  M.ease = {
    linear: (x) => x,
    inCubic: (x) => x * x * x,
    outCubic: (x) => 1 - Math.pow(1 - x, 3),
    inOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
    outExpo: (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
    inOutQuart: (x) => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2),
    outBack: (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2),
    outElastic: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (M.TAU / 3)) + 1),
  };

  // ---------- molas de forma fechada (0 -> 1) ----------
  // k = rigidez, d = amortecimento. z<1 sobe e passa um pouco (overshoot).
  M.spring = function (t, k = 170, d = 26) {
    if (t <= 0) return 0;
    const w0 = Math.sqrt(k), z = d / (2 * w0);
    if (z < 1) {
      const wd = w0 * Math.sqrt(1 - z * z);
      return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t));
    }
    if (z === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
    const s = Math.sqrt(z * z - 1), r1 = -w0 * (z - s), r2 = -w0 * (z + s);
    return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
  };
  // presets (do estudo): snappy=UI, default=cards/câmera, heavy=títulos grandes/logo, playful=mascote/sticker
  M.SPR = { snappy: [320, 30], default: [170, 26], heavy: [90, 20], playful: [220, 14], soft: [120, 24], slam: [400, 22] };
  M.sp = (t, name = 'default') => M.spring(t, ...M.SPR[name]);

  // Valor com VÁRIOS alvos no tempo: soma uma mola por mudança (nunca reinicia a mola).
  // keys = [[tempo, valor], ...] ordenado por tempo. O primeiro é o valor inicial.
  M.track = function (t, keys, k = 170, d = 26) {
    let v = keys[0][1];
    for (let i = 1; i < keys.length; i++) v += (keys[i][1] - keys[i - 1][1]) * M.spring(t - keys[i][0], k, d);
    return v;
  };
  // Aresta "esticada": borda da frente rígida, de trás mole (indicadores de aba, barras)
  M.indicator = (t, stops, w) => {
    const a = M.track(t, stops, 320, 30), b = M.track(t, stops, 140, 22);
    return { left: Math.min(a, b), right: Math.max(a, b) + w };
  };

  // ---------- ruído determinístico ----------
  M.rng = function (seed) {                       // mulberry32 -> () => [0,1)
    let a = seed | 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  M.hash = (i, seed = 0) => M.rng((i * 374761393 + seed * 668265263) | 0)();   // número "aleatório" fixo por índice
  M.noise = function (x, seed = 0) {              // ruído suave 1D em [-1,1]
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return (M.lerp(M.hash(i, seed), M.hash(i + 1, seed), u) - 0.5) * 2;
  };
  M.shake = (t, amp = 1, freq = 18, seed = 0) => ({ x: M.noise(t * freq, seed) * amp, y: M.noise(t * freq, seed + 77) * amp });

  // ---------- tempo "em dois/três" (animação desenhada à mão) ----------
  M.hold = (t, fps = 12) => Math.floor(t * fps + 1e-6) / fps;   // quantiza o tempo: 12fps = "on twos" em 24
  M.stagger = (t, i, gap = 0.06, start = 0) => t - start - i * gap;

  // ---------- batida / música ----------
  M.beat = (bpm, i = 1) => (60 / bpm) * i;                      // tempo (s) do beat i
  M.beatPhase = (t, bpm) => ((t * bpm) / 60) % 1;               // 0..1 dentro do beat
  M.onBeat = (t, bpm, decay = 8) => Math.exp(-M.beatPhase(t, bpm) * decay);  // pulso 1->0 a cada beat
  M.bar = (t, bpm, beats = 4) => Math.floor((t * bpm) / 60 / beats);

  // ---------- texto digitado / contadores ----------
  M.typeCount = (t, t0, cps = 28, len = 1e9) => Math.max(0, Math.min(len, Math.floor((t - t0) * cps)));
  M.counter = (t, t0, t1, a, b, ease = M.ease.outCubic) => M.lerp(a, b, ease(M.inv(t0, t1, t)));

  // ---------- cor ----------
  M.hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  M.mix = (a, b, k) => { const A = M.hex(a), B = M.hex(b); return 'rgb(' + A.map((v, i) => Math.round(M.lerp(v, B[i], k))).join(',') + ')'; };
  M.rgba = (h, a = 1) => { const c = M.hex(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
  M.shade = (h, k) => M.mix(h, k < 0 ? '#000000' : '#ffffff', Math.abs(k));   // clareia (k>0) ou escurece (k<0)

  // ---------- geometria ----------
  M.bez = (p0, p1, p2, p3, t) => { const u = 1 - t; return [u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0], u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]]; };
  M.dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  // IK de 2 ossos: devolve [cotovelo] para ombro->alvo com ossos l1,l2. bend=±1 escolhe o lado.
  M.ik2 = function (sx, sy, tx, ty, l1, l2, bend = 1) {
    let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy);
    const max = l1 + l2 - 0.001, min = Math.abs(l1 - l2) + 0.001;
    const dd = Math.min(max, Math.max(min, d));
    const a = Math.atan2(dy, dx);
    const cosA = (l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd);
    const ang = Math.acos(M.clamp(cosA, -1, 1)) * bend;
    const ex = sx + Math.cos(a + ang) * l1, ey = sy + Math.sin(a + ang) * l1;
    const k = dd / (d || 1);
    return { ex, ey, hx: sx + dx * k, hy: sy + dy * k };         // cotovelo e mão (limitada ao alcance)
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = M;
  root.M = M;
})(typeof globalThis !== 'undefined' ? globalThis : this);
