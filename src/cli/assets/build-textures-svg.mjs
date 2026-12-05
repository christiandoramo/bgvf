import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import process from "node:process";

const root = process.cwd();
const brandDir = resolve(root, "asset-vault/brand");
const texDir = resolve(root, "asset-vault/materials-textures");
const svgDir = resolve(root, "asset-vault/svg");

mkdirSync(brandDir, { recursive: true });
mkdirSync(texDir, { recursive: true });
mkdirSync(svgDir, { recursive: true });

// --- CRC32 + deterministic PNG RGBA encoder ---
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, crcInput, crcBuf]);
}

function encodePngRgba(width, height, pixelFn) {
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter type 0 (None)
    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a = 255] = pixelFn(x, y, width, height);
      const idx = rowStart + 1 + x * 4;
      // Quantize RGB to 5-bit PS1 RGB555 steps (expanded back to 8-bit) for authentic 32-bit look
      raw[idx] = Math.min(255, Math.max(0, Math.round(r / 8) * 8));
      raw[idx + 1] = Math.min(255, Math.max(0, Math.round(g / 8) * 8));
      raw[idx + 2] = Math.min(255, Math.max(0, Math.round(b / 8) * 8));
      raw[idx + 3] = Math.min(255, Math.max(0, Math.round(a)));
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = deflateSync(raw, { level: 9 });
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// 4x4 Bayer ordered dithering matrix (-7.5 .. +7.5)
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
function dither(x, y, scale = 1.4) {
  return (BAYER_4X4[y & 3][x & 3] - 7.5) * scale;
}

// Deterministic integer hash noise (-1.0 .. +1.0) for PS1 grime/wear (PS1_STYLE_SPEC.md)
function grimeHash(x, y, seed = 17) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) & 0xffff) / 32767.5 - 1.0;
}

function smoothGrime(x, y, scale = 8, seed = 17) {
  const gx = Math.floor(x / scale);
  const gy = Math.floor(y / scale);
  const fx = (x % scale) / scale;
  const fy = (y % scale) / scale;
  const n00 = grimeHash(gx, gy, seed);
  const n10 = grimeHash(gx + 1, gy, seed);
  const n01 = grimeHash(gx, gy + 1, seed);
  const n11 = grimeHash(gx + 1, gy + 1, seed);
  const nx0 = n00 + (n10 - n00) * fx;
  const nx1 = n01 + (n11 - n01) * fx;
  return nx0 + (nx1 - nx0) * fy;
}

// 1. Official Brand Palette
const palette = {
  paletteId: "branch_garden_ps1_tactical_v1",
  version: "1.0.0",
  colors: {
    voidNight: "#101018",
    stageShadow: "#191927",
    slateGrid: "#2C2C3E",
    amberSignal: "#F0C75E",
    bonePaper: "#ECECF4",
    mutedAsh: "#9A9AB2",
    alertCrimson: "#D94854",
    gardenMoss: "#5EA880",
    ps1WoodDark: "#2A1F24",
    ps1Plaster: "#4A495C",
    ps1BrickNight: "#3B282E",
    ps1Brass: "#C89B42",
  },
  contrastNotes:
    "bonePaper (#ECECF4) e amberSignal (#F0C75E) sobre voidNight (#101018) superam 11:1 de contraste para leitura em 360x640.",
};
writeFileSync(
  join(brandDir, "palette.json"),
  `${JSON.stringify(palette, null, 2)}\n`,
  "utf8",
);

// 2. PS1 Surface Textures (ART-01: 128x128 / 128x256 with baked AO, grime & Bayer dithering)
writeFileSync(
  join(texDir, "tex_wall_plaster_ps1.png"),
  encodePngRgba(128, 128, (x, y) => {
    const d = dither(x, y, 1.25);
    const grime = smoothGrime(x, y, 12, 41) * 9 + grimeHash(x, y, 43) * 3;
    // Baked vertical AO near ceiling (y < 14) and baseboard (y > 102)
    const topAo = y < 14 ? -(14 - y) * 1.4 : 0;
    const bottomDamp = y > 92 && y < 110 ? -(y - 92) * 0.9 : 0;

    if (y >= 112) {
      // Molded dark baseboard with trim highlight
      const trim = y === 112 || y === 113 ? 14 : y >= 124 ? -10 : 0;
      return [42 + trim + d, 31 + trim + d, 37 + trim + d, 255];
    }
    if (y === 111) return [20, 16, 24, 255];
    const wallpaperSeam = x % 32 === 0 ? -7 : 0;
    const v = topAo + bottomDamp + grime + wallpaperSeam + d;
    return [74 + v, 72 + v, 91 + v, 255];
  }),
);

writeFileSync(
  join(texDir, "tex_door_anomaly_wood_ps1.png"),
  encodePngRgba(128, 256, (x, y) => {
    const d = dither(x, y, 1.15);
    const woodGrain =
      Math.sin(x * 0.55 + Math.sin(y * 0.06) * 2.2) * 6 + grimeHash(x, y >> 2, 71) * 3;
    const edgeAo =
      Math.min(x, 127 - x) < 10 ? -(10 - Math.min(x, 127 - x)) * 1.8 : 0;
    // Grime smudge around doorknob region (right middle) and bottom kickplate
    const knobWear = Math.hypot(x - 104, y - 132) < 18 ? -11 : 0;
    const bottomWear = y > 234 ? -(y - 234) * 0.8 : 0;

    const inUpperPanel = x >= 24 && x <= 103 && y >= 26 && y <= 108;
    const inLowerPanel = x >= 24 && x <= 103 && y >= 138 && y <= 224;
    const onBevelOuter =
      (inUpperPanel && (x <= 26 || x >= 101 || y <= 28 || y >= 106)) ||
      (inLowerPanel && (x <= 26 || x >= 101 || y <= 140 || y >= 222));

    if (onBevelOuter) {
      const topLight = y === 27 || y === 139 ? 10 : -16;
      return [34 + topLight, 24 + topLight, 29 + topLight, 255];
    }
    const recess = inUpperPanel || inLowerPanel ? -9 : 0;
    const v = recess + woodGrain + edgeAo + knobWear + bottomWear + d;
    return [48 + v, 33 + v, 39 + v, 255];
  }),
);

writeFileSync(
  join(texDir, "tex_floor_carpet_runner_ps1.png"),
  encodePngRgba(128, 128, (x, y) => {
    const d = dither(x, y, 1.3);
    const wear = smoothGrime(x, y, 10, 97) * 7;
    if (x >= 32 && x <= 95) {
      // Hallway woven runner with brass trim border & worn center path
      const border = x <= 35 || x >= 92;
      if (border) return [188 + wear + d, 144 + wear + d, 64 + d, 255];
      const innerLine = x === 38 || x === 89;
      if (innerLine) return [42, 20, 28, 255];
      const diamond = ((x + y) & 7) < 2 || ((x - y) & 7) === 0 ? 11 : 0;
      const centerTread = -Math.max(0, 10 - Math.abs(x - 63.5) * 0.4);
      return [94 + diamond + centerTread + wear + d, 34 + wear * 0.5 + d, 45 + wear * 0.5 + d, 255];
    }
    // Weathered dark floorboards with nail & seam AO
    const plankEdge = x % 16 === 0 || (y + Math.floor(x / 16) * 24) % 64 === 0 ? -15 : 0;
    return [54 + plankEdge + wear + d, 41 + plankEdge + wear + d, 36 + plankEdge + wear + d, 255];
  }),
);

writeFileSync(
  join(texDir, "tex_closet_slats_ps1.png"),
  encodePngRgba(128, 128, (x, y) => {
    const d = dither(x, y, 1.0);
    const grime = smoothGrime(x, y, 9, 131) * 5;
    if (x < 12 || x > 115) return [48 + grime + d, 35 + grime + d, 33 + grime + d, 255];
    const row = y % 16;
    if (row >= 12) {
      return [10, 10, 16, 255];
    }
    const shade = row * 2.1;
    return [68 - shade + grime + d, 51 - shade + grime + d, 45 - shade + grime + d, 255];
  }),
);

writeFileSync(
  join(texDir, "tex_exterior_brick_ps1.png"),
  encodePngRgba(128, 128, (x, y) => {
    const d = dither(x, y, 1.25);
    const soot = smoothGrime(x, y, 14, 181) * 10;
    const brickRow = Math.floor(y / 12);
    const offset = (brickRow % 2) * 14;
    const mortar = y % 12 <= 1 || (x + offset) % 28 <= 1;
    if (mortar) return [30 + soot * 0.5 + d, 31 + soot * 0.5 + d, 40 + soot * 0.5 + d, 255];
    const brickTint = grimeHash(Math.floor((x + offset) / 28), brickRow, 199) * 8;
    return [66 + brickTint + soot + d, 42 + brickTint * 0.6 + soot + d, 48 + brickTint * 0.6 + soot + d, 255];
  }),
);

// 3. FaceSwapPlane 5 Pixelated States (128x128 with hooded AO & crisp pixel expression)
function buildFaceTexture(mode) {
  return encodePngRgba(128, 128, (x, y) => {
    const d = dither(x, y, 0.85);
    const dx = (x - 63.5) / 52;
    const dy = (y - 63.5) / 56;
    const radial = dx * dx + dy * dy;
    if (radial > 1.0) return [0, 0, 0, 0];

    // Deep hood shadow rim (baked AO)
    const hoodRim = radial > 0.68 ? -16 : 0;
    const r = 30 + hoodRim + d;
    const g = 30 + hoodRim + d;
    const b = 44 + hoodRim + d;

    const leftEyeDist = Math.hypot(x - 42, y - 50);
    const rightEyeDist = Math.hypot(x - 86, y - 50);

    if (mode === "neutral") {
      if (leftEyeDist <= 3.5 || rightEyeDist <= 3.5) return [16, 16, 24, 255];
      if (leftEyeDist <= 8 || rightEyeDist <= 8) return [236, 236, 244, 255];
      if (y >= 84 && y <= 88 && x >= 52 && x <= 76) return [154, 154, 178, 255];
    } else if (mode === "wide_eyes") {
      if (leftEyeDist <= 3.5 || rightEyeDist <= 3.5) return [16, 16, 24, 255];
      if (leftEyeDist <= 14 || rightEyeDist <= 14) return [242, 242, 250, 255];
      if (y >= 86 && y <= 90 && x >= 56 && x <= 72) return [16, 16, 24, 255];
    } else if (mode === "fear") {
      if (Math.abs(y - Math.round(32 + (44 - x) * 0.35)) <= 1 && x >= 28 && x <= 52) {
        return [236, 236, 244, 255];
      }
      if (Math.abs(y - Math.round(32 + (x - 84) * 0.35)) <= 1 && x >= 76 && x <= 100) {
        return [236, 236, 244, 255];
      }
      if (leftEyeDist <= 4 || rightEyeDist <= 4) return [16, 16, 24, 255];
      if (leftEyeDist <= 12.4 || rightEyeDist <= 12.4) return [236, 236, 244, 255];
      if (Math.hypot((x - 64) / 12, (y - 90) / 10) <= 1.0) return [12, 12, 18, 255];
    } else if (mode === "uncanny_smile") {
      if (leftEyeDist <= 3.2 || rightEyeDist <= 3.2) return [240, 199, 94, 255];
      if (leftEyeDist <= 11 || rightEyeDist <= 11) return [12, 12, 18, 255];
      const curveY = 78 + Math.round(12 * (1 - Math.pow((x - 64) / 32, 2)));
      if (x >= 32 && x <= 96 && Math.abs(y - curveY) <= 4) {
        return x % 8 <= 1 ? [110, 108, 132, 255] : [236, 236, 244, 255];
      }
    } else if (mode === "wide_mouth") {
      if (leftEyeDist <= 3.6 || rightEyeDist <= 3.6) return [236, 236, 244, 255];
      if (leftEyeDist <= 11 || rightEyeDist <= 11) return [10, 10, 14, 255];
      if (Math.hypot((x - 64) / 16, (y - 90) / 25) <= 1.0) return [8, 8, 12, 255];
    }

    return [r, g, b, 255];
  });
}

const faceStates = [
  ["face_00_neutral.png", "neutral"],
  ["face_01_wide_eyes.png", "wide_eyes"],
  ["face_02_fear.png", "fear"],
  ["face_03_uncanny_smile.png", "uncanny_smile"],
  ["face_04_wide_mouth.png", "wide_mouth"],
];
for (const [filename, state] of faceStates) {
  writeFileSync(join(texDir, filename), buildFaceTexture(state));
}

// 4. Tactical 2D SVG Pack (10 SVGs)
const svgs = {
  "svg_mascot_silhouette.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <path d="M32 8C20 8 14 18 14 30V54H50V30C50 18 44 8 32 8Z" fill="#191927" stroke="#5EA880" stroke-width="3"/>
  <path d="M32 8C32 4 37 2 41 5C38 9 35 10 32 8Z" fill="#5EA880"/>
  <circle cx="25" cy="28" r="3" fill="#F0C75E"/>
  <circle cx="39" cy="28" r="3" fill="#F0C75E"/>
  <rect x="27" y="40" width="10" height="10" rx="2" stroke="#F0C75E" stroke-width="2"/>
</svg>\n`,

  "svg_protagonist_marker.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <path d="M32 6L50 34H14L32 6Z" fill="#F0C75E" fill-opacity="0.22" stroke="#F0C75E" stroke-width="2"/>
  <circle cx="32" cy="40" r="10" fill="#5EA880" stroke="#ECECF4" stroke-width="3"/>
</svg>\n`,

  "svg_threat_entity_marker.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <polygon points="32,6 58,32 32,58 6,32" fill="#D94854" fill-opacity="0.2" stroke="#D94854" stroke-width="3"/>
  <circle cx="32" cy="32" r="6" fill="#D94854"/>
  <line x1="32" y1="14" x2="32" y2="22" stroke="#ECECF4" stroke-width="2"/>
  <line x1="32" y1="42" x2="32" y2="50" stroke="#ECECF4" stroke-width="2"/>
</svg>\n`,

  "svg_door_anomaly_icon.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect x="18" y="8" width="28" height="48" stroke="#D94854" stroke-width="3" fill="#2A1F24"/>
  <rect x="23" y="14" width="18" height="16" stroke="#F0C75E" stroke-width="2"/>
  <rect x="23" y="34" width="18" height="16" stroke="#F0C75E" stroke-width="2"/>
  <circle cx="40" cy="32" r="2.5" fill="#F0C75E"/>
</svg>\n`,

  "svg_clue_key_icon.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <circle cx="20" cy="32" r="10" stroke="#F0C75E" stroke-width="3.5"/>
  <circle cx="20" cy="32" r="3.5" fill="#F0C75E"/>
  <path d="M30 32H54V42M46 32V40" stroke="#F0C75E" stroke-width="3.5" stroke-linecap="round"/>
</svg>\n`,

  "svg_prop_flashlight_icon.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect x="8" y="26" width="24" height="12" rx="2" fill="#2C2C3E" stroke="#ECECF4" stroke-width="2.5"/>
  <polygon points="32,24 40,20 40,44 32,40" fill="#2C2C3E" stroke="#ECECF4" stroke-width="2.5"/>
  <polygon points="40,20 58,10 58,54 40,44" fill="#F0C75E" fill-opacity="0.32"/>
</svg>\n`,

  "svg_prop_phone_icon.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect x="18" y="8" width="28" height="48" rx="4" fill="#191927" stroke="#ECECF4" stroke-width="3"/>
  <rect x="22" y="14" width="20" height="32" fill="#2C2C3E"/>
  <line x1="26" y1="24" x2="38" y2="36" stroke="#D94854" stroke-width="3"/>
  <line x1="38" y1="24" x2="26" y2="36" stroke="#D94854" stroke-width="3"/>
  <circle cx="32" cy="51" r="2" fill="#9A9AB2"/>
</svg>\n`,

  "svg_exit_stairs_icon.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <path d="M10 52H22V40H34V28H46V16H56" stroke="#ECECF4" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M16 24L28 12M28 12H18M28 12V22" stroke="#5EA880" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>\n`,

  "svg_void_hatch_tile.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" fill="#101018"/>
  <path d="M0 16L16 0M0 32L32 0M0 48L48 0M0 64L64 0M16 64L64 16M32 64L64 32M48 64L64 48" stroke="#D94854" stroke-width="2" stroke-opacity="0.45"/>
</svg>\n`,

  "svg_hud_eye_observation.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <path d="M6 32C14 18 23 14 32 14C41 14 50 18 58 32C50 46 41 50 32 50C23 50 14 46 6 32Z" stroke="#F0C75E" stroke-width="3"/>
  <circle cx="32" cy="32" r="9" stroke="#ECECF4" stroke-width="3"/>
  <circle cx="32" cy="32" r="3.5" fill="#F0C75E"/>
</svg>\n`,
};

for (const [name, content] of Object.entries(svgs)) {
  writeFileSync(join(svgDir, name), content, "utf8");
}

console.log(
  `[OK] Paleta (1), texturas PS1 (10) e SVGs táticos (${Object.keys(svgs).length}) gerados com determinismo.`,
);

