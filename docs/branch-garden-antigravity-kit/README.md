# Branch Garden Video Factory — kit de partida para Antigravity

Este pacote instala a governança do agente e um scaffold mínimo executável para a Sprint 0.

## Fonte de verdade do projeto

Leia nesta ordem:
1. `docs/DECISIONS.md` — resolve inconsistências encontradas entre os documentos de origem.
2. `docs/SPRINT-0.md` — escopo e critérios de aceite da primeira sprint.
3. `docs/VIDEO_SPEC.md`, `docs/LANGUAGE_SPEC.md`, `docs/VOICE_PIPELINE.md` e `docs/EDITORIAL_PORTFOLIO.md`.
4. `docs/STACK.md` — versões exatas e política de atualização.
5. `docs/source/` — cópias dos documentos fornecidos, preservadas como referência original.

O projeto é deliberadamente limitado a **duas provas de produção**: `BG001 — The Door That Shouldn't Exist` e `BG003 — Find the Object That Doesn't Belong`. A primeira produção ajuda a construir e corrigir a fábrica; a segunda comprova que a arquitetura aprovada funciona sem ser reconstruída.

## Requisitos do vídeo

- `BG-150`: vertical 9:16, 1080×1920, 30 FPS, duração final de 90–150 segundos.
- MP4 / H.264 / AAC estéreo / 48 kHz.
- Narração humana real do criador em inglês; nenhum TTS ou clonagem de voz.
- 16 idiomas simultâneos em layout 8+8.
- Remotion como único renderer, para 2D/SVG e 3D procedural.
- Identidade visual PS1/32-bit/low-poly com motion graphics 2D táticos.
- Pipeline local e determinístico. Sem APIs pagas ou serviços pagos de geração.

O render de fumaça (`FactorySmokeTest`) é somente um teste técnico de cinco segundos. Não é um terceiro vídeo, não é um conteúdo editorial e não substitui os dois entregáveis.

## Primeira instalação

Siga `docs/INSTALLATION.md` para preparar Node.js `26.13.0` e FFmpeg/FFprobe no sistema. Depois, na raiz do projeto:

```bash
npm run setup
npm run typecheck
npm test
npm run render:smoke
npm run verify:smoke
```

Após a primeira instalação, mantenha `package-lock.json` no Git. Nas instalações seguintes use:

```bash
npm ci
```

Para abrir o Remotion Studio:

```bash
npm run dev
```

Para rodar todos os checks em sequência:

```bash
npm run verify
```

No Windows PowerShell, os mesmos comandos `npm` e `npx` funcionam no terminal integrado, desde que Node.js e FFmpeg estejam instalados e no `PATH`.

## Versões e atualização

As versões diretas estão fixadas sem `^` ou `~` em `package.json`; Node está indicado em `.nvmrc` e `.node-version`. Gere e versione o `package-lock.json` na primeira instalação real. Não atualize dependências automaticamente. Toda mudança de stack exige justificativa, atualização de `docs/STACK.md`, instalação limpa (`npm ci`), typecheck, testes e novo render de fumaça.

## Estrutura

- `.agents/rules/` — restrições e invariantes que orientam o agente.
- `.agents/skills/` — procedimentos sob demanda do Antigravity.
- `apps/renderer/` — entrypoint e composição Remotion.
- `packages/schemas/` — especificações e contratos Zod iniciais.
- `projects/BG001/` e `projects/BG003/` — projetos editoriais.
- `asset-vault/` — recursos locais da produção audiovisual, com licenças registradas.
- `voice-recordings/` — gravações próprias, takes selecionados e áudio processado.
- `docs/INSTALLATION.md` — instalação guiada de Node, npm e FFmpeg por sistema operacional.
- `docs/source/` — cópias das fontes fornecidas, sem alterações.

## Observação importante sobre o ambiente

Este pacote não contém um `package-lock.json` fabricado: ele deve ser gerado pelo `npm install` real com Node e npm alvo. Não é correto declarar uma instalação reproduzível antes de gerar o lockfile e testar `npm ci` no ambiente de destino.
