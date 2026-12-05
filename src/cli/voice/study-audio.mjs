import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { VoiceManifestSchema } from "../../schemas/voice-manifest.ts";

const defaultFullManifest = "projects/BG001/manifests/voice-manifest.json";
const manifestArg =
  process.argv[2] ??
  (existsSync(resolve(process.cwd(), defaultFullManifest))
    ? defaultFullManifest
    : "projects/BG001/manifests/voice-manifest.sample.json");
const manifestPath = resolve(process.cwd(), manifestArg);
const rawJson = JSON.parse(readFileSync(manifestPath, "utf8"));
const manifest = VoiceManifestSchema.parse(rawJson);

const projectDir = resolve(process.cwd(), "projects", manifest.projectId);
const outDir = resolve(projectDir, "study-only", "audio");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, ".gitkeep"), "", { flag: "a" });

console.log(
  `[ESTUDO PRIVADO] Gerando referências offline para ${manifest.projectId} em ${outDir}`,
);
console.log(
  "Aviso (D-009): estes arquivos servem apenas para treino privado de ritmo/pronúncia e nunca entram no vídeo.",
);

for (const block of manifest.blocks) {
  for (const line of block.lines) {
    const escapedText = line.oralEn
      .replace(/\\/g, "\\\\")
      .replace(/'/g, "")
      .replace(/:/g, " ")
      .replace(/,/g, " ");
    const outFile = join(outDir, `${line.lineId}.wav`);

    const res = spawnSync(
      "ffmpeg",
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "lavfi",
        "-i",
        `flite=text='${escapedText}':voice=slt`,
        "-af",
        "atempo=0.90,volume=0.85",
        "-ar",
        "48000",
        "-ac",
        "1",
        "-c:a",
        "pcm_s16le",
        outFile,
      ],
      { encoding: "utf8", shell: process.platform === "win32" },
    );

    if (res.error || res.status !== 0) {
      console.error(
        `[ERRO] Falha ao gerar estudo offline para ${line.lineId}:`,
        res.error?.message ?? res.stderr,
      );
      process.exit(1);
    }
    console.log(`[OK] ${line.lineId} -> projects/${manifest.projectId}/study-only/audio/${line.lineId}.wav`);
  }
}

