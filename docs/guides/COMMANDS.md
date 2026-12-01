# Comandos de desenvolvimento e produção

Execute todos os comandos na raiz do repositório (com Node `26.13.0` e npm `12.2.3` ativos via `.tool-versions`).

## 1. Ambiente, Build e Testes

| Comando | Função |
|---|---|
| `npm run setup` | Executa `doctor`, `npm install` e instala o Chrome Headless Shell do Remotion. |
| `npm ci` | Instala exatamente a árvore fixada em `package-lock.json`. |
| `npm run doctor` | Verifica Node `26.13.x`, npm `12.2.3`, Git, FFmpeg e FFprobe (`src/cli/env/doctor.mjs`). |
| `npm run typecheck` | Checagem estática TypeScript (`tsc --noEmit`). |
| `npm test` | Executa todas as suítes unitárias e de integração em Vitest. |
| `npm run dev` | Abre o Remotion Studio (`Bg150Video` + `FactorySmokeTest`). |
| `npm run verify` | Executa `doctor`, `assets:validate`, `typecheck`, `test`, `render:smoke` e `verify:smoke`. |

## 2. CLI Central da Fábrica (`src/cli/cli.mjs`)

| Comando | Função |
|---|---|
| `npm run cli -- doctor` | Verifica ambiente e integridade completa do `asset-vault/`. |
| `npm run cli -- new <ID> [--template BG-150-STORY\|BG-150-PUZZLE]` | Inicializa `projects/<ID>/manifests/episode.manifest.json`. |
| `npm run cli -- validate <ID\|manifest.json>` | Valida schema Zod, referências de assets, bloqueio de CDN e gate de overflow nos 16 idiomas. |
| `npm run cli -- preview [ID\|manifest.json]` | Abre o Remotion Studio carregado com o manifesto indicado. |
| `npm run cli -- stills <ID\|manifest.json>` | Extrai stills por beat em `1080×1920`, previews `540×960` e `360×640`, e `contact-sheet.png`. |
| `npm run cli -- render-draft <ID\|manifest.json>` | Renderiza MP4 vertical de revisão rápida (`540×960`) e valida via FFprobe. |
| `npm run cli -- render-final <ID\|manifest.json>` | Renderiza MP4 master `1080×1920 @ 30 FPS`, aplica masterização EBU R128 (`-14 LUFS`, `-c:v copy`) e valida via FFprobe. |
| `npm run cli -- master-audio <ID\|manifest.json>` | Reaplica masterização EBU R128 (`-14 LUFS`, `-c:v copy`) sobre um MP4 já renderizado. |
| `npm run cli -- package <ID\|manifest.json>` | Empacota MP4, manifesto congelado, stem WAV `48 kHz`, contact sheet e `qa-summary.json`. |

## 3. Subsistema de Assets, Voz e Gates de Determinismo

| Comando | Função |
|---|---|
| `npm run assets:build` | Reconstrói todos os assets procedurais (`.glb`, `.png`, `.svg`, `.wav`), fontes e `asset-registry.json`. |
| `npm run assets:validate` | Audita hashes `SHA-256`, licenças, GLBs, WAVs, ausência de órfãos e os 16 idiomas (`cmap` + `GSUB`/`GPOS`). |
| `npm run voice:study` | Gera WAVs offline privados de estudo de pronúncia em `projects/<ID>/study-only/audio/`. |
| `npm run voice:process -- <rawFile> <blockId>` | Copia o take selecionado e aplica o preset vocal conservador (`-14 LUFS`, `-1.5 dBTP`). |
| `npm run voice:inspect -- --manifest <json> [<wav>]` | Valida o `Voice Manifest` e inspeciona duração, `LUFS`, `True Peak` e clipping. |
| `npm run voice:sync -- --manifest <json> [--concat-out <wav>] [--out <json>]` | Extrai `timing-map.json` em `30 FPS` e concatena blocos vocais aprovados sem alterar a velocidade da fala (`D-023`). |
| `npm run verify:2d` | Prova determinismo `Tactical 2D` (seek fora de ordem + duplo render MP4). |
| `npm run verify:3d` | Prova determinismo híbrido `PS1 3D + 2D` em 300 frames (seek fora de ordem + `SSIM`/`PSNR`). |
