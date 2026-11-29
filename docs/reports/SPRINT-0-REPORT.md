# Relatório — Sprint 0

> Preenchido exclusivamente com resultados reais observados no ambiente local em 29/11/2026.

## 1. Ambiente

| Item | Resultado observado |
|---|---|
| Data/hora | `2026-11-29T18:01–18:20-03:00` |
| Sistema operacional / versão | `Ubuntu 26.04.1 LTS (Resolute Raccoon)` — kernel `Linux 7.0.0-44-generic` |
| Arquitetura | `x86_64` (`linux x64`) |
| Git | `git version 2.53.0` (repositório já existente em `main`, preservado integralmente) |
| Node.js | Inicial global: `v22.22.1` (`/usr/bin/node`). Instalado e selecionado localmente via `asdf` (`v0.14.0-ccdd47d` + `.tool-versions`): **`v26.13.0`** |
| npm | Inicial no Node 26.13.0: `11.20.0`. Alinhado no runtime local do `asdf`: **`12.2.3`** |
| FFmpeg | `ffmpeg version 8.0.1-3ubuntu2` (`/usr/bin/ffmpeg`) |
| FFprobe | `ffprobe version 8.0.1-3ubuntu2` (`/usr/bin/ffprobe`) |
| Audacity | Instalado (`dpkg`: `3.7.7+dfsg-1 amd64` em `/usr/bin/audacity`; CLI sai com código `0` sem imprimir string de versão) |
| Blender | `Blender 5.3.0` (`/snap/bin/blender`, informativo — ver ambiguidade 4 em `docs/DECISIONS.md`) |
| Browser Remotion | `chrome-headless-shell 158.0.8127.2-remotion-v3` em `node_modules/.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/linux64/chrome-headless-shell-linux64/chrome-headless-shell` |

## 2. Dependências npm

| Pacote | Versão declarada | Versão instalada |
|---|---:|---:|
| React / React DOM | `19.3.1` | `19.3.1` / `19.3.1` |
| Remotion / pacotes `@remotion/*` | `4.0.547` | `4.0.547` (todos os 31 pacotes `remotion`/`@remotion/*` na árvore em `4.0.547`) |
| Three.js | `0.187.0` | `0.187.0` |
| `@react-three/fiber` | `9.8.2` | `9.8.2` |
| TypeScript | `7.0.2` | `7.0.2` |
| Zod | `4.6.7` | `4.6.7` |
| Vite | `8.4.0` | `8.4.0` |
| Vitest | `5.1.2` | `5.1.2` |
| `@types/node` | `26.6.11` | `26.6.11` |
| `@types/react` / `@types/react-dom` | `19.3.3` / `19.3.0` | `19.3.3` / `19.3.0` |
| `@types/three` | `0.187.0` | `0.187.0` |

- `package-lock.json` gerado: **SIM** (`lockfileVersion: 3`, SHA-256 `7b0fd0a5f32a813b0bfbad9f3417156e62822e7afce7209cd93a6a864496c7a6`)
- `npm ci`: **PASSOU** (`added 293 packages, and audited 294 packages in 4s`, `0 vulnerabilities`, hash do `package-lock.json` inalterado)
- Peer conflicts: **nenhum** (nenhum `--legacy-peer-deps` ou `--force` utilizado)

## 3. Comandos e testes

| Comando | Resultado | Evidência/log |
|---|---|---|
| `npm run setup` | **PASSOU** (exit `0`) | Executou `doctor`, `npm install` (293 pacotes) e `npx remotion browser ensure` |
| `npm ci` + `npx remotion browser ensure` | **PASSOU** (exit `0`) | Instalação limpa reproduzível em 4s + garantia do Chrome Headless Shell em `node_modules/.remotion` |
| `npm run doctor` | **PASSOU** (exit `0`) | `Node 26.13.0`, `npm 12.2.3`, `Git 2.53.0`, `FFmpeg 8.0.1`, `FFprobe 8.0.1`, Audacity e Blender informativos |
| `npm run typecheck` | **PASSOU** (exit `0`) | `tsc --noEmit` (`Version 7.0.2`) validou `apps/`, `packages/`, `tests/` e `vitest.config.ts` sem erros |
| `npm test` | **PASSOU** (exit `0`) | `Vitest v5.1.2`: `tests/video-spec.test.ts` (`6 passed`, 246 ms) |
| `npm run render:smoke` | **PASSOU** (exit `0`) | `Bundling 100%` → `Rendered 149/150` → `Encoded 150/150` → `out/smoke-test.mp4` (`408.9 kB`) |
| `npm run verify:smoke` | **PASSOU** (exit `0`) | Confirmou `h264 1080x1920 30/1 fps`, `5.013 s`, `aac 48000 Hz, 2 canais` |
| `npx remotion compositions apps/renderer/src/index.ts` | **PASSOU** (exit `0`) | Listou `FactorySmokeTest    30      1080x1920      150 (5.00 sec)` |
| `npm run dev` / Studio | **PARCIAL** (servidor OK; UI Chrome não inspecionada) | Servidor subiu em `http://localhost:3000` (`Built in 3516ms`) e foi encerrado sem processos órfãos; inspeção visual na aba do Chrome não ocorreu por ausência de `/home/christiandoramo/.config/google-chrome/DevToolsActivePort` antes do avanço solicitado para a Sprint 1 |

## 4. Metadados observados do MP4

| Campo | Resultado FFprobe |
|---|---|
| Arquivo | `out/smoke-test.mp4` (`408871` bytes, `bit_rate=652497`) |
| Formato | `mov,mp4,m4a,3gp,3g2,mj2` |
| Duração | `5.013000 s` (stream de vídeo: `5.000000 s`, `nb_frames=150`) |
| Resolução | `1080×1920` (`pix_fmt=yuv420p`) |
| FPS | `r_frame_rate=30/1`, `avg_frame_rate=30/1` |
| Codec de vídeo | `h264` (`profile=High`) |
| Codec de áudio | `aac` (`profile=LC`, `nb_frames=237`) |
| Sample rate | `48000 Hz` |
| Canais | `2` (`channel_layout=stereo`) |

Inspeção visual de frame extraído (`t = 2.0 s` / frame 60) confirmou o layout vetorial 2D vertical com borda de safe area, emblema central dourado, 8 indicadores circulares e barra de progresso em ~40%.

## 5. Arquivos e decisões

- **Arquivos criados/alterados na raiz e subpastas:**
  - Governança e config: `AGENTS.md`, `GEMINI.md`, `CHANGELOG.md`, `package.json`, `package-lock.json`, `.npmrc`, `.nvmrc`, `.node-version`, `.tool-versions`, `.gitignore`, `.editorconfig`, `tsconfig.json`, `vitest.config.ts`
  - Antigravity: `.agents/rules/00-project-scope.md` a `50-quality-and-reporting.md`; `.agents/skills/{english-voice-preproduction,sprint-zero-setup,video-quality-gate}/SKILL.md`
  - Código/testes/scripts: `apps/renderer/src/{index.ts,Root.tsx,FactorySmokeTest.tsx}`, `packages/schemas/src/video-spec.ts`, `tests/video-spec.test.ts`, `scripts/{doctor.mjs,verify-video.mjs}`, `public/audio/{smoke-tone.wav,README.md}`
  - Estrutura de diretórios: `asset-vault/README.md`, `projects/{BG001,BG003}/README.md`, `voice-recordings/{README.md,raw/.gitkeep,selected/.gitkeep,processed/.gitkeep}`
  - Documentação: `docs/{ANTIGRAVITY,ARCHITECTURE,ASSET_POLICY,BACKLOG,COMMANDS,DECISIONS,EDITORIAL_PORTFOLIO,INSTALLATION,LANGUAGE_SPEC,QUALITY_GATES,SPRINT-0,STACK,VIDEO_SPEC,VOICE_PIPELINE}.md`, `docs/source/{README-source,ROADMAP-source,SPRINT-0-source}.md`, `docs/reports/{SPRINT-0-REPORT-TEMPLATE,SPRINT-0-REPORT}.md`
  - Arquivos preexistentes preservados intactos: `README.md` (com edição local do usuário mantida), `.ctxignore`, `docs/ideia de ROADMAP.md`, `docs/SPRINT-{1,2,4,5}.md`, `docs/layout 3.png`, `docs/meu logo.png`, `docs/branch-garden-antigravity-kit/`, `docs/exemplo motion-studio-pack/`.
- **Decisões registradas em `docs/DECISIONS.md`:** `D-016` (projeto na raiz; kits em `docs/` apenas como referência), `D-017` (seleção local de Node `26.13.0` via `asdf` `.tool-versions` e alinhamento de npm `12.2.3` apenas nesse runtime), `D-018` (tom senoidal local bit-exato gerado via FFmpeg para o smoke test).
- **Problemas encontrados e correções:**
  1. Node ativo inicial era `v22.22.1` e o Node `26.13.0` oficial traz `npm 11.20.0` → resolvido instalando `nodejs 26.13.0` no `asdf`, fixando `.tool-versions` apenas neste diretório e alinhando `npm@12.2.3` somente dentro desse runtime (`D-017`).
  2. `audacity --version` no Ubuntu retorna código `0` sem saída textual, o que fazia `scripts/doctor.mjs` acusar ausência → ajustado `commandVersion` para tratar saída vazia com exit `0` como binário encontrado.
  3. `npm ci` limpa `node_modules/.remotion` → documentado e validado que `npx remotion browser ensure` deve suceder `npm ci` antes de renderizar.
- **Pendências não resolvidas (registradas em `docs/DECISIONS.md` e `docs/BACKLOG.md`):**
  - Limite numérico de linhas por célula de legenda (ambiguidade 1 — será definido com amostras reais dos 16 idiomas).
  - Uso ou exclusão definitiva do Blender no fluxo 3D (ambiguidade 4 — antes da Sprint 2).
  - Avaliação futura do patch de segurança Node `26.13.1` (ambiguidade 5).
  - Inspeção visual interativa da aba do Remotion Studio no Chrome com Remote Debugging ativo (servidor `npm run dev` e `remotion compositions` já validados por CLI).

## 6. Resultado

- [ ] Todos os critérios de aceite da Sprint 0 foram comprovados (exceto a visualização interativa na janela do Chrome, pois `DevToolsActivePort` estava ausente quando o usuário solicitou avanço à Sprint 1).
- [x] O smoke test foi validado por FFprobe.
- [ ] O Remotion Studio mostrou `FactorySmokeTest` na UI do navegador (confirmado via build de `npm run dev` em `http://localhost:3000` e via `npx remotion compositions`, sem abertura de aba Chrome).

**Status final:** APROVADA PARCIALMENTE (base técnica 100% operacional e validada; apenas a conferência visual interativa da UI do Studio no navegador ficou pendente de Chrome Remote Debugging).

