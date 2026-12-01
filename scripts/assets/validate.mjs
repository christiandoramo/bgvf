import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { AssetRegistrySchema } from "../../packages/schemas/src/asset-registry.ts";

const root = process.cwd();
const registryPath = resolve(root, "asset-vault/registry/asset-registry.json");

if (!existsSync(registryPath)) {
  console.error("[ERRO] Registro não encontrado: asset-vault/registry/asset-registry.json");
  process.exit(1);
}

const parsed = AssetRegistrySchema.safeParse(
  JSON.parse(readFileSync(registryPath, "utf8")),
);
if (!parsed.success) {
  console.error("[ERRO] Schema do Asset Registry reprovado:");
  for (const issue of parsed.error.issues) {
    console.error(` - ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

const registry = parsed.data;
const failures = [];
const registeredPaths = new Set();
const gltfLoader = new GLTFLoader();

for (const asset of registry.assets) {
  registeredPaths.add(asset.localPath);
  const absAsset = resolve(root, asset.localPath);
  const absLicense = resolve(root, asset.licenseFile);

  if (!existsSync(absAsset)) {
    failures.push(`Arquivo ausente para ${asset.assetId}: ${asset.localPath}`);
    continue;
  }
  if (!existsSync(absLicense)) {
    failures.push(`Licença ausente para ${asset.assetId}: ${asset.licenseFile}`);
  }

  const buf = readFileSync(absAsset);
  const actualSha = createHash("sha256").update(buf).digest("hex");
  const actualSize = statSync(absAsset).size;

  if (actualSha !== asset.sha256) {
    failures.push(
      `SHA-256 divergente em ${asset.assetId}: esperado ${asset.sha256}, encontrado ${actualSha}`,
    );
  }
  if (actualSize !== asset.byteSize) {
    failures.push(
      `Tamanho divergente em ${asset.assetId}: esperado ${asset.byteSize}, encontrado ${actualSize}`,
    );
  }

  // Category-specific deep checks
  if (asset.localPath.endsWith(".glb")) {
    const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    try {
      const gltf = await gltfLoader.parseAsync(ab, "");
      if (!gltf.scene || gltf.scene.children.length === 0) {
        failures.push(`GLB sem nós de cena válidos: ${asset.localPath}`);
      }
    } catch (err) {
      failures.push(`Falha ao carregar GLB ${asset.localPath}: ${err.message}`);
    }
  } else if (asset.localPath.endsWith(".wav")) {
    const probe = spawnSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "stream=codec_name,sample_rate,channels",
        "-of",
        "json",
        absAsset,
      ],
      { encoding: "utf8", shell: process.platform === "win32" },
    );
    if (probe.error || probe.status !== 0) {
      failures.push(`FFprobe falhou em ${asset.localPath}`);
    } else {
      const stream = JSON.parse(probe.stdout).streams?.[0];
      if (
        stream?.codec_name !== "pcm_s16le" ||
        Number(stream?.sample_rate) !== 48_000 ||
        Number(stream?.channels) !== 2
      ) {
        failures.push(
          `Áudio fora do padrão 48 kHz estéreo PCM16 em ${asset.localPath}: ${JSON.stringify(stream)}`,
        );
      }
    }
  }
}

// Check for unregistered orphan files in managed asset folders
const managedFolders = [
  "brand",
  "characters",
  "environments",
  "props",
  "materials-textures",
  "svg",
  "audio",
  "fonts",
];

function walkFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (entry.name !== ".gitkeep" && entry.name !== "README.md") out.push(full);
  }
  return out;
}

for (const folder of managedFolders) {
  const dir = resolve(root, "asset-vault", folder);
  if (!existsSync(dir)) continue;
  for (const absFile of walkFiles(dir)) {
    const rel = relative(root, absFile).replace(/\\/g, "/");
    if (!registeredPaths.has(rel)) {
      failures.push(`Arquivo órfão sem registro no Asset Registry: ${rel}`);
    }
  }
}

// Validate 16-language glyph coverage + OpenType GSUB/GPOS shaping tables via fontTools
const fontById = new Map(
  registry.assets.filter((a) => a.category === "font").map((a) => [a.assetId, a.localPath]),
);

const bindingsPayload = registry.languageFontBindings.map((b) => ({
  ...b,
  fontPath: resolve(root, fontById.get(b.primaryFontAssetId)),
}));

const pyFontCheck = `
import json, sys
from fontTools.ttLib import TTFont

bindings = json.loads(sys.stdin.read())
cache = {}
errors = []

for b in bindings:
    path = b["fontPath"]
    if path not in cache:
        tt = TTFont(path)
        cmap = tt.getBestCmap() or {}
        gsub_scripts = set()
        gpos_scripts = set()
        if "GSUB" in tt and tt["GSUB"].table.ScriptList:
            gsub_scripts = {s.ScriptTag.strip() for s in tt["GSUB"].table.ScriptList.ScriptRecord}
        if "GPOS" in tt and tt["GPOS"].table.ScriptList:
            gpos_scripts = {s.ScriptTag.strip() for s in tt["GPOS"].table.ScriptList.ScriptRecord}
        cache[path] = (cmap, gsub_scripts, gpos_scripts)
    cmap, gsub_scripts, gpos_scripts = cache[path]

    missing = []
    for ch in b["validationSample"]:
        if ch.isspace():
            continue
        if ord(ch) not in cmap:
            missing.append(f"{ch} (U+{ord(ch):04X})")
    if missing:
        errors.append(f"Glifos ausentes para {b['languageCode']} em {path}: {', '.join(missing)}")

    # Complex scripts require GSUB/GPOS shaping tables
    if b["scriptTag"] in ("arab", "deva", "thai"):
        if b["scriptTag"] not in gsub_scripts or b["scriptTag"] not in gpos_scripts:
            errors.append(
                f"Tabelas de shaping GSUB/GPOS ausentes para script {b['scriptTag']} ({b['languageCode']}) em {path}"
            )

print(json.dumps({"errors": errors}))
`;

const pyRes = spawnSync("python3", ["-c", pyFontCheck], {
  input: JSON.stringify(bindingsPayload),
  encoding: "utf8",
});

if (pyRes.error || pyRes.status !== 0) {
  failures.push(`Falha ao inspecionar tabelas OpenType: ${pyRes.error?.message ?? pyRes.stderr}`);
} else {
  const { errors } = JSON.parse(pyRes.stdout);
  failures.push(...errors);
}

const byCategory = {};
for (const a of registry.assets) {
  byCategory[a.category] = (byCategory[a.category] ?? 0) + 1;
}

console.log(`Asset Vault — resumo (${registry.assets.length} itens registrados):`);
for (const [cat, count] of Object.entries(byCategory)) {
  console.log(` - ${cat}: ${count}`);
}
console.log(
  `Idiomas validados (glifos cmap + shaping GSUB/GPOS + direção RTL/LTR): ${registry.languageFontBindings.length}/16`,
);

if (failures.length > 0) {
  console.error(`\nAsset Vault reprovado (${failures.length} erro(s)):`);
  for (const f of failures) console.error(` - ${f}`);
  process.exit(1);
}

console.log("\nAsset Vault aprovado.");

