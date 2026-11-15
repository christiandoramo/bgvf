/* synth.js — som 100% sintetizado em código, determinístico (RNG com semente).
 * Roda igual no Node (render) e no navegador (preview). Sem arquivos de áudio, sem direitos autorais.
 *
 *   Synth.voices[tipo](sr, opts) -> Float32Array mono         (efeitos)
 *   Synth.music({bpm,bars,root,scale,style,seed}) -> {L,R}    (trilha)
 *   Synth.render({dur,cues,music},sr) -> {music:{L,R}, sfx:{L,R}}
 *   Synth.wav(L,R,sr) -> Uint8Array (WAV 16-bit estéreo)
 *
 * Tipos de efeito: click pop tick key thump hit boom whoosh swish ding chime sparkle riser drop zap
 *   glitch splash thunder creak whale charge stamp paper bell sub
 */
(function (root) {
  'use strict';
  const S = { SR: 44100 };
  const TAU = Math.PI * 2;
  const rngF = (seed) => { let a = seed | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const buf = (sr, dur) => new Float32Array(Math.max(1, Math.floor(sr * dur)));
  const exp = (t, k) => Math.exp(-t * k);
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // ---------- filtros ----------
  function coef(type, f, q, sr) {
    f = Math.max(20, Math.min(sr * 0.45, f));
    const w = (TAU * f) / sr, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q);
    let b0, b1, b2;
    if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
    else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
    else { b0 = al; b1 = 0; b2 = -al; }                       // bp
    const a0 = 1 + al;
    return [b0 / a0, b1 / a0, b2 / a0, (-2 * c) / a0, (1 - al) / a0];
  }
  // filtro com frequência que varia no tempo: fn(i)->Hz
  function filt(x, type, fn, q, sr) {
    const y = new Float32Array(x.length);
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0, c = coef(type, typeof fn === 'function' ? fn(0) : fn, q, sr);
    for (let i = 0; i < x.length; i++) {
      if (typeof fn === 'function' && (i & 31) === 0) c = coef(type, fn(i), q, sr);
      const o = c[0] * x[i] + c[1] * x1 + c[2] * x2 - c[3] * y1 - c[4] * y2;
      x2 = x1; x1 = x[i]; y2 = y1; y1 = o; y[i] = o;
    }
    return y;
  }
  S.filter = (x, type, f, q = 0.707, sr = S.SR) => filt(x, type, f, q, sr);

  function noise(n, rnd) { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = rnd() * 2 - 1; return x; }
  function norm(x, peak = 0.9) { let m = 0; for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i])); if (m > 0) for (let i = 0; i < x.length; i++) x[i] *= peak / m; return x; }
  function mixInto(dst, src, at = 0, g = 1) { for (let i = 0; i < src.length && at + i < dst.length; i++) if (at + i >= 0) dst[at + i] += src[i] * g; return dst; }

  // ---------- reverb (Schroeder) ----------
  S.reverb = function (x, sr, mix = 0.25, size = 1) {
    const sc = (sr / 44100) * size, out = new Float32Array(x.length);
    const combs = [1557, 1617, 1491, 1422, 1277, 1356].map((d) => ({ d: Math.floor(d * sc), b: new Float32Array(Math.floor(d * sc)), i: 0, lp: 0 }));
    const aps = [225, 556].map((d) => ({ d: Math.floor(d * sc), b: new Float32Array(Math.floor(d * sc)), i: 0 }));
    for (let n = 0; n < x.length; n++) {
      let s = 0;
      for (const c of combs) { const y = c.b[c.i]; c.lp = y * 0.7 + c.lp * 0.3; c.b[c.i] = x[n] * 0.2 + c.lp * 0.82; c.i = (c.i + 1) % c.d; s += y; }
      s /= combs.length;
      for (const a of aps) { const y = a.b[a.i]; const o = -s + y; a.b[a.i] = s + y * 0.5; a.i = (a.i + 1) % a.d; s = o; }
      out[n] = x[n] * (1 - mix) + s * mix * 3;
    }
    return out;
  };

  // ---------- efeitos ----------
  const V = {};
  V.click = (sr, o) => { const x = buf(sr, 0.06), r = rngF(o.seed || 1); for (let i = 0; i < x.length; i++) { const t = i / sr; x[i] = Math.sin(TAU * 1800 * t) * exp(t, 110) * 0.7 + (r() * 2 - 1) * exp(t, 300) * 0.3; } return x; };
  V.tick = (sr, o) => { const x = buf(sr, 0.05), r = rngF(o.seed || 2); const n = filt(noise(x.length, r), 'bp', 3200, 1.2, sr); for (let i = 0; i < x.length; i++) { const t = i / sr; x[i] = n[i] * exp(t, 160) * 1.4 + Math.sin(TAU * 1250 * t) * exp(t, 220) * 0.35; } return x; };
  V.key = (sr, o) => V.tick(sr, { seed: (o.seed || 3) + 7 });
  V.pop = (sr) => { const x = buf(sr, 0.14); let ph = 0; for (let i = 0; i < x.length; i++) { const t = i / sr, f = 380 + 900 * exp(t, 38); ph += (TAU * f) / sr; x[i] = Math.sin(ph) * exp(t, 30) * 0.9; } return x; };
  V.thump = (sr) => { const x = buf(sr, 0.55); let ph = 0; for (let i = 0; i < x.length; i++) { const t = i / sr, f = 38 + 90 * exp(t, 28); ph += (TAU * f) / sr; x[i] = Math.sin(ph) * exp(t, 7) + (i < 400 ? 0.4 * (1 - i / 400) : 0); } return x; };
  V.stamp = (sr, o) => { const a = V.thump(sr), b = V.click(sr, o); return mixInto(a, b, 0, 0.8); };
  V.hit = (sr, o) => { const dur = 1.1, x = buf(sr, dur), r = rngF(o.seed || 5); const n = filt(noise(x.length, r), 'lp', 2200, 0.7, sr); let ph = 0; for (let i = 0; i < x.length; i++) { const t = i / sr, f = 45 + 160 * exp(t, 20); ph += (TAU * f) / sr; x[i] = Math.sin(ph) * exp(t, 4.5) * 1.1 + n[i] * exp(t, 9) * 0.8; } return S.reverb(x, sr, 0.18); };
  V.boom = (sr, o) => { const dur = 2.8, x = buf(sr, dur), r = rngF(o.seed || 6); const n = filt(noise(x.length, r), 'lp', 260, 0.8, sr); let ph = 0; for (let i = 0; i < x.length; i++) { const t = i / sr, f = 30 + 60 * exp(t, 9); ph += (TAU * f) / sr; x[i] = Math.sin(ph) * exp(t, 1.7) * 1.2 + n[i] * exp(t, 2.2) * 2.2 + (t < 0.02 ? (r() * 2 - 1) * 0.8 : 0); } return S.reverb(x, sr, 0.3, 1.4); };
  V.sub = (sr, o) => { const dur = o.dur || 1.5, x = buf(sr, dur); for (let i = 0; i < x.length; i++) { const t = i / sr; x[i] = Math.sin(TAU * (o.f || 45) * t) * Math.min(1, t * 12) * exp(t, 2.4); } return x; };
  V.whoosh = (sr, o) => { const dur = o.dur || 0.55, x = buf(sr, dur), r = rngF(o.seed || 8), f0 = o.f0 || 300, f1 = o.f1 || 4200; const n = noise(x.length, r); const y = filt(n, 'bp', (i) => f0 * Math.pow(f1 / f0, i / x.length), 1.1, sr); for (let i = 0; i < y.length; i++) { const p = i / y.length; y[i] *= Math.sin(Math.PI * Math.pow(p, 0.7)) * 2.4; } return y; };
  V.swish = (sr, o) => V.whoosh(sr, { dur: 0.22, f0: 900, f1: 6500, seed: (o.seed || 9) });
  V.ding = (sr, o) => { const f = o.f || 1320, dur = o.dur || 1.1, x = buf(sr, dur); const P = [[1, 1, 5], [2.76, 0.4, 8], [5.4, 0.2, 14]]; for (let i = 0; i < x.length; i++) { const t = i / sr; let s = 0; for (const [m, g, k] of P) s += Math.sin(TAU * f * m * t) * g * exp(t, k); x[i] = s * 0.5 * Math.min(1, t * 400); } return x; };
  V.bell = (sr, o) => V.ding(sr, { f: o.f || 660, dur: 2.2 });
  V.chime = (sr, o) => { const x = buf(sr, 1.6), f = o.f || 880; [0, 4, 7, 12].forEach((s, i) => mixInto(x, V.ding(sr, { f: f * Math.pow(2, s / 12), dur: 1 }), Math.floor(i * 0.07 * sr), 0.7)); return x; };
  V.sparkle = (sr, o) => { const x = buf(sr, 0.9), r = rngF(o.seed || 11); for (let k = 0; k < 14; k++) { const at = r() * 0.55, f = 2200 + r() * 4200, d = 0.06 + r() * 0.1; const ns = Math.floor(d * sr); for (let i = 0; i < ns; i++) { const idx = Math.floor(at * sr) + i; if (idx < x.length) x[idx] += Math.sin(TAU * f * (i / sr)) * exp(i / sr, 38) * 0.25; } } return x; };
  V.riser = (sr, o) => { const dur = o.dur || 2, x = buf(sr, dur), r = rngF(o.seed || 12); const n = filt(noise(x.length, r), 'bp', (i) => 250 * Math.pow(18, i / x.length), 1.4, sr); let ph = 0; for (let i = 0; i < x.length; i++) { const p = i / x.length; ph += (TAU * (110 * Math.pow(8, p))) / sr; x[i] = (n[i] * 2.2 + Math.sin(ph) * 0.25 + (((ph / TAU) % 1) * 2 - 1) * 0.12) * Math.pow(p, 2.2); } return x; };
  V.drop = (sr, o) => { const dur = o.dur || 0.9, x = buf(sr, dur); let ph = 0; for (let i = 0; i < x.length; i++) { const t = i / sr, f = 40 + 600 * exp(t, 5); ph += (TAU * f) / sr; x[i] = Math.sin(ph) * exp(t, 3); } return x; };
  V.zap = (sr, o) => { const x = buf(sr, 0.35); let ph = 0; for (let i = 0; i < x.length; i++) { const t = i / sr, f = 90 + 2400 * exp(t, 22); ph += (TAU * f) / sr; x[i] = ((ph / TAU) % 1 * 2 - 1) * exp(t, 11) * 0.6; } return filt(x, 'lp', 5000, 0.7, sr); };
  V.glitch = (sr, o) => { const x = buf(sr, 0.25), r = rngF(o.seed || 14); let hold = 0, v = 0; for (let i = 0; i < x.length; i++) { if (i % 40 === 0 && r() > 0.4) { hold = Math.floor(r() * 4) * 40; v = (r() * 2 - 1); } x[i] = Math.round(v * 6) / 6 * (i % 7 < 4 ? 1 : 0.4) * exp(i / sr, 5); } return x; };
  V.splash = (sr, o) => { const x = buf(sr, 1.0), r = rngF(o.seed || 15); const n = filt(noise(x.length, r), 'lp', (i) => 5000 * exp(i / sr, 3) + 500, 0.7, sr); for (let i = 0; i < x.length; i++) n[i] *= exp(i / sr, 4.5) * (1 - exp(i / sr, 260)); return n; };
  V.thunder = (sr, o) => { const dur = o.dur || 3.4, x = buf(sr, dur), r = rngF(o.seed || 16); const n = filt(noise(x.length, r), 'lp', 240, 0.8, sr); for (let i = 0; i < x.length; i++) { const t = i / sr, crack = t < 0.15 ? (r() * 2 - 1) * exp(t, 20) : 0, roll = 0.6 + 0.4 * Math.sin(t * 9 + Math.sin(t * 3) * 2); x[i] = crack * 0.9 + n[i] * 2.6 * exp(t, 1.1) * roll * Math.min(1, t * 20); } return S.reverb(x, sr, 0.25, 1.6); };
  V.creak = (sr, o) => { const dur = o.dur || 1.2, x = buf(sr, dur), r = rngF(o.seed || 17); let ph = 0; const jit = []; for (let i = 0; i < 40; i++) jit.push(r()); for (let i = 0; i < x.length; i++) { const t = i / sr, f = 140 + t * 90 + Math.sin(t * 31) * 8 + jit[Math.floor(t * 30) % 40] * 20; ph += (TAU * f) / sr; x[i] = (((ph / TAU) % 1) * 2 - 1) * Math.sin(Math.PI * t / dur) * 0.5; } return filt(x, 'bp', (i) => 650 + 500 * Math.sin(i / sr * 5), 3, sr); };
  V.whale = (sr, o) => { const dur = o.dur || 4.5, x = buf(sr, dur); let ph = 0; for (let i = 0; i < x.length; i++) { const t = i / sr, p = t / dur, f = 170 + 130 * Math.sin(Math.PI * Math.pow(p, 0.8)) + 25 * Math.sin(t * 6) * p; ph += (TAU * f) / sr; const env = Math.sin(Math.PI * p) ** 1.4; x[i] = (Math.sin(ph) + 0.5 * Math.sin(2 * ph + 0.4) + 0.22 * Math.sin(3 * ph)) * env * 0.5; } return S.reverb(x, sr, 0.45, 1.8); };
  V.charge = (sr, o) => { const dur = o.dur || 2.2, x = buf(sr, dur); let ph = 0; for (let i = 0; i < x.length; i++) { const p = i / x.length, f = 300 * Math.pow(12, p); ph += (TAU * f) / sr; x[i] = (Math.sin(ph) + 0.4 * Math.sin(ph * 2.01)) * Math.pow(p, 1.5) * 0.45; } return x; };
  V.paper = (sr, o) => { const x = buf(sr, 0.3), r = rngF(o.seed || 19); const n = filt(noise(x.length, r), 'bp', 4200, 0.7, sr); for (let i = 0; i < x.length; i++) n[i] *= (0.5 + 0.5 * Math.sin(i / sr * 90)) * exp(i / sr, 9); return n; };
  S.voices = V;
  // volume padrão de cada efeito (depois de normalizar o pico). Cue pode multiplicar com {gain}.
  S.gains = { click: 0.45, tick: 0.4, key: 0.35, pop: 0.55, thump: 0.85, stamp: 0.8, hit: 0.95, boom: 1.0, sub: 0.7, whoosh: 0.6, swish: 0.4, ding: 0.5, bell: 0.45, chime: 0.45, sparkle: 0.35, riser: 0.6, drop: 0.7, zap: 0.5, glitch: 0.35, splash: 0.6, thunder: 0.85, creak: 0.55, whale: 0.5, charge: 0.5, paper: 0.4 };

  // ---------- trilha ----------
  const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  const SCALES = { minor: [0, 2, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], pent: [0, 2, 4, 7, 9], phrygian: [0, 1, 3, 5, 7, 8, 10] };
  const PROG = { minor: [0, 5, 2, 6], major: [0, 4, 5, 3], dorian: [0, 3, 0, 6], pent: [0, 4, 5, 3], phrygian: [0, 1, 0, 6] };
  const deg = (sc, d) => { const n = sc.length, o = Math.floor(d / n); return sc[((d % n) + n) % n] + 12 * o; };

  const STYLES = {
    // kick, snare, hat: padrões em 16 passos (1 compasso). x = bate
    hype:      { kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: 'x.x.x.x.x.x.x.xx', arp: 1, pad: 1, pump: 0.45, swing: 0, padG: 0.5 },
    doc:       { kick: 'x.......x.......', snare: '........x.......', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.....x.x.....x.', arp: 0, pluck: 1, pad: 1, pump: 0, swing: 0.1, padG: 0.4 },
    lofi:      { kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: 'x.....x...x.....', arp: 0, keys: 1, pad: 0, pump: 0, swing: 0.28, padG: 0.3 },
    playful:   { kick: 'x.......x.......', snare: '....x.......x...', hat: '..x...x...x...x.', bass: 'x...x...x...x...', arp: 0, marimba: 1, pad: 0, pump: 0, swing: 0.12, padG: 0.25 },
    tension:   { kick: 'x...............', snare: '................', hat: '................', bass: 'x.x.x.x.x.x.x.x.', arp: 0, pad: 1, drone: 1, pump: 0, swing: 0, padG: 0.5, pulse: 1 },
    cinematic: { kick: '................', snare: '................', hat: '................', bass: '................', arp: 0, pad: 1, drone: 1, brass: 1, choir: 1, timp: 1, pump: 0, swing: 0, padG: 0.55 },
  };
  S.styles = Object.keys(STYLES);

  function adsr(t, dur, a, r) { return Math.min(1, t / a) * (t > dur - r ? Math.max(0, (dur - t) / r) : 1); }
  function addNote(L, at, f, dur, kind, g, sr, pan, rnd) {
    const n = Math.floor(dur * sr);
    for (let i = 0; i < n; i++) {
      const idx = at + i; if (idx >= L.length) break;
      const t = i / sr; let s = 0, env = 1;
      switch (kind) {
        case 'sine': env = adsr(t, dur, 0.01, 0.06); s = Math.sin(TAU * f * t); break;
        case 'pluck': env = exp(t, 7); s = Math.sin(TAU * f * t) + 0.4 * Math.sin(TAU * 2 * f * t) * exp(t, 12) + 0.2 * Math.sin(TAU * 3 * f * t) * exp(t, 20); break;
        case 'marimba': env = exp(t, 10); s = Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * 4 * f * t) * exp(t, 30); break;
        case 'keys': env = exp(t, 3.4) * Math.min(1, t * 120); s = Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * 2 * f * t + 0.3) * exp(t, 6) + 0.12 * Math.sin(TAU * 4 * f * t); break;
        case 'pad': { env = adsr(t, dur, Math.min(0.5, dur * 0.4), Math.min(0.6, dur * 0.4)); const d = 1.003; s = (((f * t) % 1) * 2 - 1) * 0.35 + (((f * d * t) % 1) * 2 - 1) * 0.35 + Math.sin(TAU * f * 0.5 * t) * 0.4; break; }
        case 'brass': { env = adsr(t, dur, Math.min(0.9, dur * 0.5), 0.5); const vib = 1 + Math.sin(t * 5.5) * 0.004 * Math.min(1, t); const ph = f * vib * t; s = (((ph % 1) * 2 - 1) + 0.5 * Math.sin(TAU * ph * 2)) * 0.5; break; }
        case 'choir': { env = adsr(t, dur, Math.min(1.2, dur * 0.5), 0.8); const vib = 1 + Math.sin(t * 5 + f) * 0.006; const ph = TAU * f * vib * t; s = Math.sin(ph) + 0.6 * Math.sin(2 * ph) * (0.6 + 0.4 * Math.sin(t * 0.7)) + 0.4 * Math.sin(3 * ph) + 0.15 * Math.sin(5 * ph); break; }
        case 'bass': env = adsr(t, dur, 0.008, 0.05); s = Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * 2 * f * t) * exp(t, 4); break;
        case 'drone': env = adsr(t, dur, 1.5, 1.5); s = Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * f * 1.005 * t) + 0.25 * Math.sin(TAU * 2 * f * t); break;
      }
      L[idx] += s * env * g;
    }
  }
  function drum(L, at, kind, sr, g, rnd) {
    let d;
    if (kind === 'kick') { d = buf(sr, 0.3); let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, f = 45 + 110 * exp(t, 30); ph += (TAU * f) / sr; d[i] = Math.sin(ph) * exp(t, 11); } }
    else if (kind === 'snare') { d = buf(sr, 0.22); const n = filt(noise(d.length, rnd), 'bp', 2400, 0.8, sr); for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] = n[i] * exp(t, 20) * 1.2 + Math.sin(TAU * 190 * t) * exp(t, 25) * 0.5; } }
    else if (kind === 'hat') { d = buf(sr, 0.06); const n = filt(noise(d.length, rnd), 'hp', 7000, 0.7, sr); for (let i = 0; i < d.length; i++) d[i] = n[i] * exp(i / sr, 70) * 0.7; }
    else if (kind === 'timp') { d = buf(sr, 2.2); let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, f = 62 + 40 * exp(t, 12); ph += (TAU * f) / sr; d[i] = (Math.sin(ph) + 0.4 * Math.sin(ph * 1.5)) * exp(t, 2.2); } }
    mixInto(L, d, at, g);
  }

  S.music = function (o = {}) {
    const sr = o.sr || S.SR, bpm = o.bpm || 120, bars = o.bars || 8, style = STYLES[o.style || 'hype'] || STYLES.hype;
    const rnd = rngF(o.seed || 1), rootN = (NOTE[o.root || 'A'] || 9) + 48;
    const scName = o.scale || (['hype', 'cinematic', 'tension'].includes(o.style) ? 'minor' : 'major');
    const sc = SCALES[scName] || SCALES.minor, prog = PROG[scName] || PROG.minor;
    const stepS = 60 / bpm / 4, stepN = Math.floor(stepS * sr), totalN = Math.floor(bars * 16 * stepS * sr);
    const mk = () => new Float32Array(totalN);
    const dr = mk(), bs = mk(), pd = mk(), ld = mk(), pdR = mk();
    const barN = stepN * 16;
    for (let b = 0; b < bars; b++) {
      const cd = prog[b % prog.length] + (o.shift || 0);
      const chord = [0, 2, 4].map((k) => rootN + deg(sc, cd + k));
      const bassM = rootN - 24 + deg(sc, cd);
      const t0 = b * barN;
      // pad / acordes
      if (style.pad) chord.forEach((m, k) => { addNote(pd, t0, mtof(m), barN / sr * 1.02, 'pad', 0.11 * style.padG, sr, 0, rnd); addNote(pdR, t0 + Math.floor(0.012 * sr), mtof(m + (k ? 0 : 0.06)), barN / sr * 1.02, 'pad', 0.11 * style.padG, sr, 0, rnd); });
      if (style.drone) addNote(bs, t0, mtof(bassM - 12), barN / sr * 1.02, 'drone', 0.32, sr, 0, rnd);
      if (style.brass && b % 2 === 0) chord.forEach((m) => addNote(ld, t0, mtof(m - 12), barN / sr * 2, 'brass', 0.07, sr, 0, rnd));
      if (style.choir) chord.forEach((m) => addNote(ld, t0, mtof(m), barN / sr * 1.02, 'choir', 0.05, sr, 0, rnd));
      if (style.timp && b % 2 === 0) { drum(dr, t0, 'timp', sr, 0.7, rnd); drum(dr, t0 + stepN * 8, 'timp', sr, 0.45, rnd); }
      for (let s = 0; s < 16; s++) {
        const sw = s % 2 ? Math.floor(style.swing * stepN) : 0, at = t0 + s * stepN + sw;
        if (style.kick[s] === 'x') drum(dr, at, 'kick', sr, 0.85, rnd);
        if (style.snare[s] === 'x') drum(dr, at, 'snare', sr, 0.55, rnd);
        if (style.hat[s] === 'x') drum(dr, at, 'hat', sr, 0.32 + (s % 4 === 2 ? 0.1 : 0), rnd);
        if (style.bass[s] === 'x' && !style.drone) addNote(bs, at, mtof(bassM + (style.pulse ? 0 : (s % 8 === 6 ? 12 : 0))), stepS * (style.pulse ? 0.8 : 1.8), 'bass', 0.4, sr, 0, rnd);
        if (style.pulse && s % 2 === 0) addNote(bs, at, mtof(bassM - 12), stepS * 1.6, 'bass', 0.35, sr, 0, rnd);
        if (style.arp) { const m = chord[s % 3] + (s % 6 < 3 ? 12 : 24); addNote(ld, at, mtof(m), stepS * 0.9, 'pluck', 0.12, sr, 0, rnd); }
        if (style.pluck && (s === 0 || s === 6 || s === 10 || s === 12)) addNote(ld, at, mtof(chord[[0, 2, 1, 2][[0, 6, 10, 12].indexOf(s)]] + 12 + (b % 2 ? 7 : 0)), stepS * 3, 'pluck', 0.2, sr, 0, rnd);
        if (style.marimba && s % 2 === 0) addNote(ld, at, mtof(chord[(s / 2 + b) % 3] + 12), stepS * 1.5, 'marimba', 0.2, sr, 0, rnd);
        if (style.keys && (s === 0 || s === 6 || s === 10)) chord.forEach((m) => addNote(ld, at, mtof(m), stepS * 6, 'keys', 0.07, sr, 0, rnd));
      }
    }
    // bombeado (sidechain) para estilos de dance
    if (style.pump) { const pump = new Float32Array(totalN).fill(1); for (let b = 0; b < bars * 4; b++) { const at = b * stepN * 4; for (let i = 0; i < stepN * 3 && at + i < totalN; i++) pump[at + i] = 1 - style.pump * exp(i / sr, 9); } for (let i = 0; i < totalN; i++) { pd[i] *= pump[i]; pdR[i] *= pump[i]; bs[i] *= pump[i]; } }
    const padF = filt(pd, 'lp', 2400, 0.7, sr), padFR = filt(pdR, 'lp', 2400, 0.7, sr);
    const ldRv = S.reverb(ld, sr, o.style === 'cinematic' ? 0.5 : 0.18, 1.2);
    const L = new Float32Array(totalN), R = new Float32Array(totalN);
    for (let i = 0; i < totalN; i++) {
      L[i] = dr[i] * 0.9 + bs[i] + padF[i] + ldRv[i] * 0.95;
      R[i] = dr[i] * 0.9 + bs[i] + padFR[i] + ldRv[i] * 1.05;
    }
    const g = o.gain == null ? 1 : o.gain;
    for (let i = 0; i < totalN; i++) { L[i] = Math.tanh(L[i] * 0.9) * g; R[i] = Math.tanh(R[i] * 0.9) * g; }
    return { L, R, sr, len: totalN / sr };
  };

  // ---------- render completo ----------
  S.render = function (spec, sr = S.SR) {
    const N = Math.ceil(spec.dur * sr) + sr;
    const sL = new Float32Array(N), sR = new Float32Array(N), mL = new Float32Array(N), mR = new Float32Array(N);
    if (spec.music) {
      const m = S.music(Object.assign({ sr }, spec.music));
      const fadeIn = spec.music.fadeIn || 0.0, fadeOut = spec.music.fadeOut == null ? 1.5 : spec.music.fadeOut, start = Math.floor((spec.music.start || 0) * sr);
      for (let i = 0; i + start < N; i++) {
        const t = (i + start) / sr; if (t > spec.dur) break;
        let f = 1; if (fadeIn && t < fadeIn) f = t / fadeIn; if (t > spec.dur - fadeOut) f *= Math.max(0, (spec.dur - t) / fadeOut);
        const j = i % m.L.length; mL[i + start] = m.L[j] * f; mR[i + start] = m.R[j] * f;
      }
    }
    const cache = {};
    for (const c of spec.cues || []) {
      const fn = V[c.type]; if (!fn) continue;
      const key = c.type + '|' + JSON.stringify([c.f, c.dur, c.f0, c.f1, c.seed]);
      const w = cache[key] || (cache[key] = norm(fn(sr, c), 0.85));
      const pan = c.pan || 0, gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4), g = (c.gain == null ? 1 : c.gain) * (S.gains[c.type] == null ? 0.7 : S.gains[c.type]);
      const at = Math.floor(c.t * sr);
      for (let i = 0; i < w.length && at + i < N; i++) { if (at + i < 0) continue; sL[at + i] += w[i] * g * gl * 1.4142; sR[at + i] += w[i] * g * gr * 1.4142; }
    }
    const cut = Math.ceil(spec.dur * sr);
    return { music: { L: mL.subarray(0, cut), R: mR.subarray(0, cut) }, sfx: { L: sL.subarray(0, cut), R: sR.subarray(0, cut) }, sr };
  };

  S.wav = function (L, R, sr) {
    const n = L.length, b = new Uint8Array(44 + n * 4), v = new DataView(b.buffer);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 4, true);
    const cl = (x) => Math.max(-1, Math.min(1, x));
    for (let i = 0; i < n; i++) { v.setInt16(44 + i * 4, Math.round(cl(L[i]) * 32767), true); v.setInt16(46 + i * 4, Math.round(cl(R[i]) * 32767), true); }
    return b;
  };
  S.toAudioBuffer = function (ctx, L, R, sr) { const ab = ctx.createBuffer(2, L.length, sr); ab.getChannelData(0).set(L); ab.getChannelData(1).set(R); return ab; };

  if (typeof module !== 'undefined' && module.exports) module.exports = S;
  root.Synth = S;
})(typeof globalThis !== 'undefined' ? globalThis : this);
