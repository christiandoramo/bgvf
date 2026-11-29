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

// 2. PS1 Surface Textures
writeFileSync(
  join(texDir, "tex_wall_plaster_ps1.png"),
  encodePngRgba(64, 64, (x, y) => {
    const d = dither(x, y, 1.2);
    if (y >= 56) {
      // Dark wooden baseboard
      return [42 + d, 32 + d, 38 + d, 255];
    }
    if (y === 55) return [26, 22, 30, 255];
    const streak = ((x * 7 + y * 3) % 11) - 5;
    return [72 + d + streak, 71 + d + streak, 90 + d + streak, 255];
  }),
);

writeFileSync(
  join(texDir, "tex_door_anomaly_wood_ps1.png"),
  encodePngRgba(64, 128, (x, y) => {
    const d = dither(x, y, 1.1);
    const grain = Math.sin(x * 0.9 + y * 0.08) * 5;
    const inUpperPanel = x >= 12 && x <= 51 && y >= 14 && y <= 54;
    const inLowerPanel = x >= 12 && x <= 51 && y >= 68 && y <= 112;
    const onPanelBorder =
      (inUpperPanel && (x === 12 || x === 51 || y === 14 || y === 54)) ||
      (inLowerPanel && (x === 12 || x === 51 || y === 68 || y === 112));
    if (onPanelBorder) return [20, 14, 18, 255];
    const recess = inUpperPanel || inLowerPanel ? -8 : 0;
    return [44 + recess + grain + d, 31 + recess + grain + d, 37 + recess + grain + d, 255];
  }),
);

writeFileSync(
  join(texDir, "tex_floor_carpet_runner_ps1.png"),
  encodePngRgba(64, 64, (x, y) => {
    const d = dither(x, y, 1.3);
    if (x >= 16 && x <= 47) {
      // Hallway woven runner
      const border = x === 16 || x === 47 || x === 18 || x === 45;
      if (border) return [196 + d, 152 + d, 68 + d, 255];
      const pattern = ((x + y) & 3) === 0 ? 10 : 0;
      return [92 + pattern + d, 34 + d, 44 + d, 255];
    }
    // Dark wood floorboards
    const plankEdge = x % 8 === 0 || y % 32 === 0 ? -12 : 0;
    return [52 + plankEdge + d, 40 + plankEdge + d, 36 + plankEdge + d, 255];
  }),
);

writeFileSync(
  join(texDir, "tex_closet_slats_ps1.png"),
  encodePngRgba(64, 64, (x, y) => {
    const d = dither(x, y, 1.0);
    if (x < 6 || x > 57) return [48 + d, 36 + d, 34 + d, 255];
    const row = y % 8;
    if (row === 6 || row === 7) {
      // Dark peek gap between slats
      return [12, 12, 18, 255];
    }
    const shade = row * 3;
    return [66 - shade + d, 50 - shade + d, 44 - shade + d, 255];
  }),
);

writeFileSync(
  join(texDir, "tex_exterior_brick_ps1.png"),
  encodePngRgba(64, 64, (x, y) => {
    const d = dither(x, y, 1.2);
    const brickRow = Math.floor(y / 8);
    const offset = (brickRow % 2) * 8;
    const mortar = y % 8 === 0 || (x + offset) % 16 === 0;
    if (mortar) return [34 + d, 34 + d, 44 + d, 255];
    return [64 + d, 42 + d, 48 + d, 255];
  }),
);

// 3. FaceSwapPlane 5 Pixelated States (64x64)
function buildFaceTexture(mode) {
  return encodePngRgba(64, 64, (x, y) => {
    const d = dither(x, y, 0.9);
    // Base hooded dark shadow oval
    const dx = (x - 31.5) / 26;
    const dy = (y - 31.5) / 28;
    if (dx * dx + dy * dy > 1.0) return [0, 0, 0, 0];

    let r = 34 + d;
    let g = 34 + d;
    let b = 48 + d;

    const leftEyeDist = Math.hypot(x - 21, y - 25);
    const rightEyeDist = Math.hypot(x - 43, y - 25);

    if (mode === "neutral") {
      if (leftEyeDist <= 4 || rightEyeDist <= 4) return [236, 236, 244, 255];
      if (leftEyeDist <= 2 || rightEyeDist <= 2) return [16, 16, 24, 255];
      if (y >= 42 && y <= 44 && x >= 26 && x <= 38) return [154, 154, 178, 255];
    } else if (mode === "wide_eyes") {
      if (leftEyeDist <= 1.8 || rightEyeDist <= 1.8) return [16, 16, 24, 255];
      if (leftEyeDist <= 7.2 || rightEyeDist <= 7.2) return [240, 240, 248, 255];
      if (y >= 43 && y <= 45 && x >= 28 && x <= 36) return [16, 16, 24, 255];
    } else if (mode === "fear") {
      // Raised angled brows
      if (y === Math.round(16 + (22 - x) * 0.35) && x >= 14 && x <= 26) return [236, 236, 244, 255];
      if (y === Math.round(16 + (x - 42) * 0.35) && x >= 38 && x <= 50) return [236, 236, 244, 255];
      if (leftEyeDist <= 2.0 || rightEyeDist <= 2.0) return [16, 16, 24, 255];
      if (leftEyeDist <= 6.2 || rightEyeDist <= 6.2) return [236, 236, 244, 255];
      // Trembling open oval mouth
      if (Math.hypot((x - 32) / 6, (y - 45) / 5) <= 1.0) return [16, 16, 24, 255];
    } else if (mode === "uncanny_smile") {
      if (leftEyeDist <= 1.5 || rightEyeDist <= 1.5) return [240, 199, 94, 255];
      if (leftEyeDist <= 5.5 || rightEyeDist <= 5.5) return [12, 12, 18, 255];
      // Wide rigid smile curve
      const curveY = 39 + Math.round(6 * (1 - Math.pow((x - 32) / 16, 2)));
      if (x >= 16 && x <= 48 && Math.abs(y - curveY) <= 2) {
        return x % 4 === 0 ? [120, 120, 140, 255] : [236, 236, 244, 255];
      }
    } else if (mode === "wide_mouth") {
      if (leftEyeDist <= 5.5 || rightEyeDist <= 5.5) return [10, 10, 14, 255];
      if (leftEyeDist <= 1.8 || rightEyeDist <= 1.8) return [236, 236, 244, 255];
      // Stretched vertical jaw opening
      if (Math.hypot((x - 32) / 8, (y - 45) / 13) <= 1.0) return [8, 8, 12, 255];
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

