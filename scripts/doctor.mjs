import { spawnSync } from "node:child_process";
import process from "node:process";

const failures = [];
const warnings = [];

function commandVersion(command, args = ["--version"]) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    shell: process.platform === "win32",
    timeout: 15_000,
  });
  if (result.error || result.status !== 0) return null;
  const firstLine = `${result.stdout || ""}${result.stderr || ""}`.trim().split(/\r?\n/, 1)[0];
  // Alguns CLIs (ex.: Audacity no Linux) saem com código 0 sem imprimir versão.
  return firstLine || "encontrado (o CLI não informou a versão)";
}

function check(label, command, args, required = true) {
  const version = commandVersion(command, args);
  if (!version) {
    const message = `${label}: não encontrado ou não executável (${command})`;
    (required ? failures : warnings).push(message);
    console.log(`${required ? "[ERRO]" : "[AVISO]"} ${message}`);
    return;
  }
  console.log(`[OK] ${label}: ${version}`);
}

console.log(`Branch Garden Video Factory — doctor`);
console.log(`OS: ${process.platform} ${process.arch}`);
console.log(`Node: ${process.versions.node}`);

const [major, minor] = process.versions.node.split(".").map(Number);
if (major !== 26 || minor < 13) {
  failures.push(`Node alvo mínimo é 26.13.x LTS; encontrado ${process.versions.node}`);
  console.log(`[ERRO] Node alvo mínimo é 26.13.x LTS; encontrado ${process.versions.node}`);
} else {
  console.log("[OK] Node 26 LTS compatível (26.13.0 é a versão de referência inicial)");
  if (minor > 13) warnings.push(`Node ${process.versions.node} é posterior ao pin inicial 26.13.0; revalidar lockfile/testes antes de atualizar baseline.`);
}

const npmVersion = commandVersion("npm", ["--version"]);
if (!npmVersion) {
  failures.push("npm não encontrado");
  console.log("[ERRO] npm não encontrado");
} else {
  console.log(`[OK] npm: ${npmVersion}`);
  if (npmVersion !== "12.2.3") {
    failures.push(`npm esperado exatamente 12.2.3; encontrado ${npmVersion}`);
    console.log(`[ERRO] npm esperado exatamente 12.2.3; encontrado ${npmVersion}`);
  }
}

check("Git", "git", ["--version"], false);
check("FFmpeg", "ffmpeg", ["-version"]);
check("FFprobe", "ffprobe", ["-version"]);
// Audacity: edição vocal em fase posterior; não bloqueia a Sprint 0.
check("Audacity", "audacity", ["--version"], false);
// Blender: não é requisito da Sprint 0 (ver ambiguidade 4 em docs/DECISIONS.md); apenas informativo.
check("Blender (informativo)", "blender", ["--version"], false);

if (failures.length) {
  console.error(`\nDoctor reprovado: ${failures.length} erro(s).`);
  for (const failure of failures) console.error(` - ${failure}`);
  if (warnings.length) {
    console.warn("Avisos:");
    for (const warning of warnings) console.warn(` - ${warning}`);
  }
  process.exit(1);
}

console.log("\nDoctor aprovado.");
if (warnings.length) {
  console.warn("Avisos não bloqueantes:");
  for (const warning of warnings) console.warn(` - ${warning}`);
}
