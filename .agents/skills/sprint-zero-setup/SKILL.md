---
name: sprint-zero-setup
description: Configura o ambiente local Branch Garden Video Factory, fixa dependências, prepara Antigravity e valida o primeiro render técnico Remotion da Sprint 0.
---

# Skill: Sprint Zero Setup

## Objetivo

Concluir a Sprint 0 conforme `docs/sprints/SPRINT-0.md`, sem iniciar a produção editorial do BG001 e sem adiantar funcionalidades fora do escopo.

## Procedimento

1. Ler `AGENTS.md`, `GEMINI.md`, `docs/architecture/DECISIONS.md`, `docs/sprints/SPRINT-0.md` e `docs/architecture/STACK.md`.
2. Inspecionar a raiz, o Git, o sistema operacional, `node --version`, `npm --version`, `ffmpeg -version` e `ffprobe -version`.
3. Se já houver código, comparar antes de editar. Preservar o conteúdo do usuário. Não sobrescrever configuração existente sem diff e justificativa.
4. Conferir Node.js 26.13.x LTS. Se ausente, preferir um gerenciador de versões já instalado. Não substituir Node globalmente sem autorização; documentar o procedimento se exigir ação do usuário.
5. Instalar dependências usando apenas versões exatas de `package.json`. Não usar `npx create-video@latest`.
6. Gerar `package-lock.json`; depois provar instalação limpa com `npm ci`.
7. Baixar o browser compatível do Remotion com `npx remotion browser ensure`.
8. Executar `npm run doctor`, `npm run typecheck`, `npm test`, `npm run render:smoke` e `npm run verify:smoke`.
9. Abrir Remotion Studio com `npm run dev` e verificar que `FactorySmokeTest` aparece; encerrar o processo de forma limpa.
10. Atualizar `docs/sprints/SPRINT-0.md` somente com checkboxes realmente comprovados e salvar relatório em `docs/reports/SPRINT-0-REPORT.md`.

## Não fazer

- Não produzir BG001 ou BG003 nesta skill.
- Não implementar toda a Story Animation Engine nesta sprint.
- Não criar o sistema completo de localização, traduções, modelos 3D, voice pipeline automatizada ou CLI final nesta Sprint 0.
- Não instalar ferramentas globais, pacotes extras ou APIs pagas sem autorização.
- Não tratar o smoke test de 5 segundos como vídeo editorial.

## Critérios de saída

- ambiente e versões efetivas registrados;
- dependências fixas e lockfile gerado;
- instalação limpa com `npm ci` comprovada;
- browser Remotion disponível;
- teste TypeScript e Vitest aprovados;
- MP4 1080×1920 a 30 FPS, 5 segundos, H.264 com áudio AAC estéreo a 48 kHz;
- preview listado no Studio;
- pendências e limitações documentadas sem ocultar falhas.
