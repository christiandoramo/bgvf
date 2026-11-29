# Comandos de desenvolvimento

Execute na raiz do repositório.

| Comando | Função |
|---|---|
| `npm install` | Instala pins iniciais e gera lockfile (primeira instalação). |
| `npm ci` | Instala exatamente o lockfile (instalações posteriores/CI). |
| `npx remotion browser ensure` | Instala o browser suportado pelo Remotion. |
| `npm run doctor` | Verifica runtime e ferramentas locais. |
| `npm run dev` | Abre Remotion Studio. |
| `npm run typecheck` | Checa tipos TypeScript. |
| `npm test` | Executa Vitest uma vez. |
| `npm run test:watch` | Executa Vitest em modo watch. |
| `npm run render:smoke` | Renderiza o vídeo técnico de cinco segundos. |
| `npm run verify:smoke` | Verifica metadados do MP4 com FFprobe. |
| `npm run verify` | Executa doctor, typecheck, testes, render e validação. |
| `npm run voice:study` | Gera WAVs offline privados de estudo em `projects/<ID>/study-only/audio/` (nunca entram em render). |
| `npm run voice:process -- <rawFile> <blockId>` | Copia o take selecionado e aplica o preset vocal conservador (`-14 LUFS`, `-1.5 dBTP`). |
| `npm run voice:inspect -- --manifest <json> [<wav>]` | Valida o `Voice Manifest` via Zod e mede duração, LUFS, True Peak e clipping de áudios. |
| `npm run assets:build` | Gera/sincroniza todos os assets procedurais, fontes locais e o `asset-registry.json`. |
| `npm run assets:validate` | Valida schema Zod, hashes SHA-256, licenças, GLBs, WAVs e glifos/shaping dos 16 idiomas. |
| `npm run cli -- <subcommand> [project]` | CLI central da fábrica (`doctor`, `new`, `validate`, `preview`, `stills`, `render-draft`, `render-final`, `package`). |
| `npm run verify:2d` | Executa seek aleatório fora de ordem + render repetido do manifesto 2D para provar determinismo absoluto. |

## Primeiro uso

A instalação do sistema operacional (Node.js e FFmpeg) está em `docs/INSTALLATION.md`. Depois de selecionar Node `26.13.0` e npm `12.2.3`, execute na raiz:

```bash
node --version
npm --version
npm run setup
npm run typecheck
npm test
npm run render:smoke
npm run verify:smoke
```

O primeiro `npm install` cria `package-lock.json`. Versione esse arquivo. Em seguida, prove a instalação limpa:

```bash
npm ci
npm run verify
```

## Depois de gerar o package-lock

```bash
npm ci
npm run verify
```

## Diagnóstico rápido

```bash
node --version
npm --version
ffmpeg -version
ffprobe -version
blender --version
```

O doctor trata Blender/Audacity como opcionais para o smoke test, mas registra sua ausência. FFmpeg e FFprobe são necessários para a validação externa do MP4. O doctor exige Node 26.13.x (ou patch posterior 26.13.x) e npm exatamente 12.2.3.
