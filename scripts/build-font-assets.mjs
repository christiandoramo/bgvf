import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";

const root = process.cwd();
const fontsDir = resolve(root, "asset-vault/fonts");
const licensesDir = resolve(root, "asset-vault/licenses");
mkdirSync(fontsDir, { recursive: true });
mkdirSync(licensesDir, { recursive: true });

const directCopies = [
  ["/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf", "NotoSans-Regular.ttf"],
  ["/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf", "NotoSans-Bold.ttf"],
  ["/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf", "NotoSansArabic-Regular.ttf"],
  ["/usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf", "NotoSansArabic-Bold.ttf"],
  [
    "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf",
    "NotoSansDevanagari-Regular.ttf",
  ],
  [
    "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf",
    "NotoSansDevanagari-Bold.ttf",
  ],
  ["/usr/share/fonts/truetype/noto/NotoSansThai-Regular.ttf", "NotoSansThai-Regular.ttf"],
  ["/usr/share/fonts/truetype/noto/NotoSansThai-Bold.ttf", "NotoSansThai-Bold.ttf"],
  ["/usr/share/fonts/truetype/noto/NotoMono-Regular.ttf", "NotoMono-Regular.ttf"],
];

for (const [src, destName] of directCopies) {
  if (!existsSync(src)) {
    console.error(`[ERRO] Fonte local ausente no sistema: ${src}`);
    process.exit(1);
  }
  copyFileSync(src, join(fontsDir, destName));
  console.log(`[OK] Copiada: asset-vault/fonts/${destName}`);
}

const ttcPath = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc";
if (!existsSync(ttcPath)) {
  console.error(`[ERRO] Coleção Noto CJK ausente no sistema: ${ttcPath}`);
  process.exit(1);
}

const pyScript = `
import os
from fontTools.ttLib import TTFont

ttc = "${ttcPath}"
out_dir = "${fontsDir}"
targets = [
    (0, "NotoSansCJKjp-Regular.otf"),
    (1, "NotoSansCJKkr-Regular.otf"),
    (2, "NotoSansCJKsc-Regular.otf"),
]
for idx, filename in targets:
    out_path = os.path.join(out_dir, filename)
    font = TTFont(ttc, fontNumber=idx)
    font.save(out_path)
    print(f"[OK] Extraída face CJK #{idx}: asset-vault/fonts/{filename} ({os.path.getsize(out_path)} bytes)")
`;

const res = spawnSync("python3", ["-c", pyScript], { encoding: "utf8" });
if (res.error || res.status !== 0) {
  console.error("Falha ao extrair faces CJK:", res.error?.message ?? res.stderr);
  process.exit(1);
}
process.stdout.write(res.stdout);

copyFileSync(
  "/usr/share/doc/fonts-noto-core/copyright",
  join(licensesDir, "OFL-1.1-noto-core-copyright.txt"),
);
copyFileSync(
  "/usr/share/doc/fonts-noto-cjk/copyright",
  join(licensesDir, "OFL-1.1-noto-cjk-copyright.txt"),
);
console.log("[OK] Licenças SIL OFL 1.1 registradas em asset-vault/licenses/");

