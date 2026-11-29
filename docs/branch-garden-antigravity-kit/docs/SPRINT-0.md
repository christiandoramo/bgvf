---
id: SPRINT-0
priority: 1
tags:
  - fase-0
  - setup
  - arquitetura
  - documentacao
---

# Sprint 0 — Base reproduzível e primeiro render técnico

## Objetivo

Estabelecer as especificações base BG-150, ambiente local reproduzível, governança do Antigravity e pipeline mínimo com um MP4 vertical de teste no Remotion.

Esta sprint não produz BG001 nem BG003 e não implementa toda a engine. O smoke test de cinco segundos é somente validação técnica.

## Tasks

### Task 1 — Fechar especificações base

- [ ] Consolidar `BG-150`: 1080×1920, 30 FPS, 90–150 s, MP4/H.264/AAC.
- [ ] Confirmar a identidade PS1/32-bit + Tactical 2D.
- [ ] Confirmar grade de 16 idiomas 8+8.
- [ ] Definir referências iniciais de mix: ~−14 LUFS integrado, true peak ≤−1.5 dBTP.
- [ ] Registrar ambiguidades em `docs/DECISIONS.md`; não inventar limite de linhas por célula.

### Task 2 — Configurar ambiente e repositório

- [ ] Conferir Node.js 26.13.x LTS e npm 12.2.3 esperado.
- [ ] Inicializar Git se ainda não houver repositório, sem apagar arquivos preexistentes.
- [ ] Instalar dependências diretas em versões fixas e gerar `package-lock.json`.
- [ ] Provar instalação reproduzível com `npm ci`.
- [ ] Instalar o browser com `npx remotion browser ensure`.
- [ ] Verificar FFmpeg/FFprobe. Registrar Audacity e Blender como ferramentas externas (não bloqueiam o smoke test 2D).

### Task 3 — Governança Antigravity e custo

- [ ] Criar/validar `AGENTS.md` e `GEMINI.md`.
- [ ] Criar `.agents/rules/*.md` com frontmatter válido e `trigger` suportado.
- [ ] Criar `.agents/skills/*/SKILL.md` com `name` e `description`.
- [ ] Formalizar custo zero para novos serviços/APIs; não instalar ferramentas globais silenciosamente.

### Task 4 — Harness documental e backlog

- [ ] Organizar `docs/` com specs de vídeo, idiomas, arquitetura, stack, voz, editorial e quality gates.
- [ ] Preservar fontes originais em `docs/source/`.
- [ ] Documentar decisões e contradições, incluindo BG-150 vs BG-180.
- [ ] Criar tickets pequenos com critérios de aceitação claros.

### Task 5 — Gate de validação

- [ ] Criar uma composição Remotion mínima 9:16.
- [ ] Renderizar MP4 de teste de 5s com vídeo H.264 e som de teste AAC estéreo 48 kHz.
- [ ] Verificar resolução, FPS, codecs, duração, sample rate e canais via FFprobe.
- [ ] Rodar typecheck e Vitest.
- [ ] Abrir a Composition no Remotion Studio.
- [ ] Gerar relatório real da Sprint 0.

## Critérios de aceite

- `npm ci` conclui com lockfile e sem `--legacy-peer-deps`.
- `npm run doctor` não apresenta erro de Node/FFmpeg/FFprobe.
- `npm run typecheck` passa.
- `npm test` passa.
- `npm run render:smoke` gera `out/smoke-test.mp4`.
- `npm run verify:smoke` confirma 1080×1920, 30 FPS, duração ~5 s, H.264, AAC, 48 kHz, 2 canais.
- `npm run dev` apresenta `FactorySmokeTest` no Studio.
- Nenhuma dependência paga ou serviço de nuvem foi introduzido.
- Nenhum conteúdo editorial de BG001/BG003 foi produzido nesta sprint.

## Fora da Sprint 0

- Animação completa PS1 3D, FirstPersonRig, FaceSwapPlane e presets.
- Sistema final de legendas/traduções dos 16 idiomas.
- Produção/locução final do BG001.
- Biblioteca extensa de assets.
- CLI de produção completa (`new`, `validate`, `stills`, `render-final`, `package`).
