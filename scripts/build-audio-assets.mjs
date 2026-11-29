import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import process from "node:process";

const SAMPLE_RATE = 48_000;
const CHANNELS = 2;

// Seeded deterministic PRNG (Mulberry32) — zero Math.random()
function createPrng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function writeStereoWav16(relPath, durationSeconds, renderSampleFn) {
  const numFrames = Math.round(durationSeconds * SAMPLE_RATE);
  const dataBytes = numFrames * CHANNELS * 2;
  const buf = Buffer.alloc(44 + dataBytes);

  buf.write("RIFF", 0, "ascii");
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8, "ascii");
  buf.write("fmt ", 12, "ascii");
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(CHANNELS, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * CHANNELS * 2, 28);
  buf.writeUInt16LE(CHANNELS * 2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36, "ascii");
  buf.writeUInt32LE(dataBytes, 40);

  let offset = 44;
  for (let i = 0; i < numFrames; i += 1) {
    const t = i / SAMPLE_RATE;
    const [left, right] = renderSampleFn(t, i, numFrames, durationSeconds);
    const clampedL = Math.max(-0.82, Math.min(0.82, left));
    const clampedR = Math.max(-0.82, Math.min(0.82, right));
    buf.writeInt16LE(Math.round(clampedL * 32767), offset);
    buf.writeInt16LE(Math.round(clampedR * 32767), offset + 2);
    offset += 4;
  }

  const absPath = resolve(process.cwd(), relPath);
  mkdirSync(dirname(absPath), { recursive: true });
  writeFileSync(absPath, buf);
  console.log(`[OK] ${relPath} (${durationSeconds.toFixed(2)}s, ${buf.length} bytes)`);
}

const TAU = Math.PI * 2;

// 1. Mystery Music Loop (16.0s seamless PS1 dark ambient + sparse music-box notes)
writeStereoWav16(
  "asset-vault/audio/music/mus_mystery_ps1_drone_loop_v1.wav",
  16.0,
  (t, _i, _n, dur) => {
    // Integer-cycle frequencies over 16s for seamless looping:
    // D2 ~ 73.4375 Hz (1175 cycles / 16s), A2 = 110.0 Hz (1760 cycles / 16s), F3 ~ 174.625 Hz (2794 cycles / 16s)
    const f1 = 1175 / dur;
    const f2 = 1760 / dur;
    const f3 = 2794 / dur;
    const lfo = Math.sin((TAU * t) / dur);

    const droneL =
      0.16 * Math.sin(TAU * f1 * t + 0.3 * Math.sin(TAU * (f1 * 2) * t)) +
      0.09 * Math.sin(TAU * f2 * t + 0.15 * lfo) +
      0.045 * Math.sin(TAU * f3 * t);
    const droneR =
      0.16 * Math.sin(TAU * f1 * t + 0.3 * Math.sin(TAU * (f1 * 2) * t + 0.2)) +
      0.09 * Math.sin(TAU * f2 * t - 0.15 * lfo) +
      0.045 * Math.sin(TAU * f3 * t + 0.4);

    // Sparse eerie high music-box notes (above 580 Hz, decayed cleanly inside loop)
    const notes = [
      [1.0, 587.33, -0.3], // D5
      [3.5, 880.0, 0.3], // A5
      [6.0, 932.33, -0.2], // Bb5
      [9.5, 698.46, 0.25], // F5
      [12.5, 659.25, -0.15], // E5
    ];
    let bellL = 0;
    let bellR = 0;
    for (const [nt, nf, pan] of notes) {
      const dt = t - nt;
      if (dt >= 0 && dt < 2.8) {
        const env = Math.exp(-dt * 2.1) * (1 - Math.exp(-dt * 120));
        const sig =
          0.085 *
          env *
          (Math.sin(TAU * nf * dt) + 0.28 * Math.sin(TAU * nf * 2.01 * dt) * Math.exp(-dt * 4));
        bellL += sig * (0.5 - pan * 0.5);
        bellR += sig * (0.5 + pan * 0.5);
      }
    }

    return [droneL + bellL, droneR + bellR];
  },
);

// 2. Neutral Tactical Diagram Loop (12.0s seamless pulse @ 100 BPM = 20 beats)
writeStereoWav16(
  "asset-vault/audio/music/mus_neutral_tactical_pulse_loop_v1.wav",
  12.0,
  (t, _i, _n, dur) => {
    const beatDur = 0.6; // 100 BPM -> 20 exact beats in 12.0s
    const beatIndex = Math.floor(t / beatDur);
    const bt = t - beatIndex * beatDur;

    const rootNotes = [110, 110, 110, 110, 98, 98, 98, 98, 87.31, 87.31, 98, 98];
    const bassFreq = rootNotes[beatIndex % rootNotes.length];
    const pulseEnv = Math.exp(-bt * 6.5) * (1 - Math.exp(-bt * 180));
    const bass = 0.14 * pulseEnv * Math.sin(TAU * bassFreq * bt + 0.4 * Math.sin(TAU * bassFreq * bt));

    // Warm subtle pad (exact cycles over 12s: 220 Hz = 2640/12, 330 Hz = 3960/12)
    const padL = 0.055 * Math.sin(TAU * (2640 / dur) * t) + 0.035 * Math.sin(TAU * (3960 / dur) * t);
    const padR =
      0.055 * Math.sin(TAU * (2640 / dur) * t + 0.25) +
      0.035 * Math.sin(TAU * (3960 / dur) * t - 0.25);

    // Subtle soft tick on eighth notes
    const eighthBt = t % 0.3;
    const tick = 0.025 * Math.exp(-eighthBt * 90) * Math.sin(TAU * 1600 * eighthBt);

    return [bass + padL + tick, bass + padR + tick * 0.8];
  },
);

// 3. SFX: Wooden hallway footstep
{
  const rand = createPrng(0xb600101);
  writeStereoWav16("asset-vault/audio/sfx/sfx_footstep_wood_01.wav", 0.65, (t) => {
    const noise = rand() * 2 - 1;
    const heelEnv = t >= 0.02 ? Math.exp(-(t - 0.02) * 28) : 0;
    const soleEnv = t >= 0.09 ? Math.exp(-(t - 0.09) * 36) : 0;
    const thud =
      0.48 * heelEnv * Math.sin(TAU * (96 * Math.exp(-t * 4)) * t) +
      0.24 * heelEnv * Math.sin(TAU * 184 * t) +
      0.16 * soleEnv * Math.sin(TAU * 260 * t) +
      0.12 * soleEnv * noise * Math.exp(-(t - 0.09) * 55);
    return [thud, thud * 0.96];
  });
}

// 4. SFX: Bowed wood floorboard creak
writeStereoWav16("asset-vault/audio/sfx/sfx_floor_creak_01.wav", 1.4, (t) => {
  const env = Math.sin(Math.PI * Math.min(1, t / 1.35)) ** 1.4;
  // Stick-slip impulse modulation around 24..38 Hz exciting wood modes at 340 Hz & 690 Hz
  const slipPhase = TAU * (26 * t + 4.5 * Math.sin(TAU * 0.7 * t));
  const stickSlip = Math.tanh(3.2 * Math.sin(slipPhase));
  const woodRes =
    0.26 * Math.sin(TAU * (335 + 22 * stickSlip) * t) +
    0.16 * Math.sin(TAU * (685 + 35 * stickSlip) * t);
  const sample = env * woodRes;
  return [sample * 0.95, sample * 1.0];
});

// 5. SFX: Anomaly door slow eerie creak
writeStereoWav16("asset-vault/audio/sfx/sfx_door_creak_01.wav", 2.2, (t) => {
  const env = Math.min(1, t / 0.18) * Math.exp(-Math.max(0, t - 1.5) * 3.8);
  const glide = 410 - 115 * (t / 2.2) + 18 * Math.sin(TAU * 1.6 * t);
  const hinge =
    0.24 * Math.sin(TAU * glide * t + 1.4 * Math.sin(TAU * (glide * 0.5) * t)) +
    0.13 * Math.sin(TAU * (glide * 1.98) * t) +
    0.09 * Math.sin(TAU * 145 * t) * Math.exp(-t * 2.2);
  const sig = env * hinge;
  return [sig, sig * 0.92];
});

// 6. SFX: Three deliberate hollow wooden knocks
{
  const rand = createPrng(0xb600106);
  writeStereoWav16("asset-vault/audio/sfx/sfx_door_knock_three_01.wav", 2.4, (t) => {
    const knockTimes = [0.16, 0.92, 1.68];
    let acc = 0;
    const noise = rand() * 2 - 1;
    for (const kt of knockTimes) {
      const dt = t - kt;
      if (dt >= 0 && dt < 0.55) {
        const bodyEnv = Math.exp(-dt * 22);
        const clickEnv = Math.exp(-dt * 140);
        acc +=
          0.42 * bodyEnv * Math.sin(TAU * 138 * dt) +
          0.28 * bodyEnv * Math.sin(TAU * 312 * dt) +
          0.18 * clickEnv * Math.sin(TAU * 780 * dt) +
          0.12 * clickEnv * noise;
      }
    }
    return [acc * 0.98, acc * 0.94];
  });
}

// 7. SFX: Short radio / phone interference static burst
{
  const rand = createPrng(0xb600107);
  let bpState1 = 0;
  let bpState2 = 0;
  writeStereoWav16("asset-vault/audio/sfx/sfx_radio_static_short_01.wav", 1.2, (t) => {
    const env =
      Math.min(1, t / 0.04) *
      Math.min(1, (1.2 - t) / 0.08) *
      (0.7 + 0.3 * Math.sin(TAU * 11 * t));
    const white = rand() * 2 - 1;
    // Simple 1-pole band-limiting for midband static
    bpState1 += 0.28 * (white - bpState1);
    bpState2 += 0.04 * (bpState1 - bpState2);
    const bandNoise = bpState1 - bpState2;
    const hum = 0.06 * Math.sin(TAU * 120 * t);
    const sig = env * (0.28 * bandNoise + hum);
    return [sig, sig * 0.95];
  });
}

// 8. SFX: Crisp tactical UI / flashlight switch click
{
  const rand = createPrng(0xb600108);
  writeStereoWav16("asset-vault/audio/sfx/sfx_tactical_click_01.wav", 0.25, (t) => {
    const n = rand() * 2 - 1;
    const stage1 = t >= 0.01 ? Math.exp(-(t - 0.01) * 190) : 0;
    const stage2 = t >= 0.045 ? Math.exp(-(t - 0.045) * 160) : 0;
    const sig =
      0.42 * stage1 * (Math.sin(TAU * 1850 * t) + 0.4 * n) +
      0.34 * stage2 * (Math.sin(TAU * 940 * t) + 0.3 * n);
    return [sig, sig];
  });
}

