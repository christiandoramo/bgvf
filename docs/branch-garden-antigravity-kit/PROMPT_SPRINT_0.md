# Prompt para Antigravity — executar Sprint 0

Copie todo o texto abaixo para uma nova conversa do Antigravity com a raiz deste repositório aberta.

---

Você está trabalhando no repositório **Branch Garden Video Factory**. Execute a **Sprint 0 — Base reproduzível e primeiro render técnico** de ponta a ponta, com foco em reprodutibilidade, cuidado com os arquivos existentes e evidência real dos testes.

## 1. Leia e compreenda antes de alterar

Leia, nesta ordem:

1. `AGENTS.md` e `GEMINI.md`.
2. `docs/DECISIONS.md`.
3. `docs/SPRINT-0.md`.
4. `docs/STACK.md`.
5. `docs/VIDEO_SPEC.md`, `docs/LANGUAGE_SPEC.md`, `docs/VOICE_PIPELINE.md`, `docs/EDITORIAL_PORTFOLIO.md` e `docs/COMMANDS.md`.
6. As fontes em `docs/source/` quando precisar confirmar o texto original.

Confirme que o Antigravity carregou as rules e skills em `.agents/`. Não mova arquivos para níveis de profundidade que o Antigravity não descobre.

## 2. Preserve o escopo e as decisões

A meta final da fábrica é apenas produzir dois vídeos curtos:
- `BG001 — The Door That Shouldn't Exist`.
- `BG003 — Find the Object That Doesn't Belong`.

BG001 exige construir e corrigir a fábrica. BG003 prova que ela já funciona e que não é preciso refazer a arquitetura.

Para esta Sprint 0, **não produza nenhum dos dois vídeos**. Faça somente a configuração, documentação e um smoke test técnico de cinco segundos.

Especificação vigente: `BG-150`, vídeo final vertical 9:16, 1080×1920, 30 FPS, 90–150 segundos, MP4/H.264/AAC estéreo 48 kHz, narração humana em inglês e 16 idiomas em layout 8+8. Não introduza nomes específicos de plataformas-alvo, formatos longos ou horizontais, automação de publicação, nem integração com jogos.

Atenção às inconsistências nos arquivos de origem:
- `BG-150` é o nome oficial; ocorrências `BG-180` no roadmap original são inconsistência de nomenclatura.
- A lista atual contém 16 idiomas, não mude para outra quantidade.
- O limite de linhas por célula não está resolvido na fonte; não escolha um número sem teste, registre a pendência.

## 3. Primeiro: inspecione o ambiente

Execute e registre os resultados reais:

```bash
node --version
npm --version
ffmpeg -version
ffprobe -version
```

Também verifique o SO, arquitetura, Git, Blender e Audacity (estes dois últimos podem ser apenas advertências na Sprint 0).

Runtime alvo:
- Node `26.13.x` LTS (`.nvmrc`/`.node-version` indica `26.13.0`).
- npm esperado `12.2.3`.

Se Node 26 não estiver disponível, procure primeiro um gerenciador já instalado (`nvm`, `fnm` ou nvm-windows). Siga `docs/INSTALLATION.md` para instalar/selecionar `26.13.0` sem substituir silenciosamente a instalação global. Se precisar instalar um gerenciador ou fizer mudança administrativa/persistente de PATH, mostre o comando e peça autorização antes de executar.

FFmpeg e FFprobe precisam estar no `PATH` para validar o MP4. Se estiverem ausentes, siga o comando oficial correspondente ao SO descrito em `docs/INSTALLATION.md`, após verificar se o gerenciador de pacotes está disponível e se a instalação foi autorizada. Não baixe binários aleatórios.

## 4. Configure dependências com pins exatos

Use `package.json` e `docs/STACK.md` como fonte de versão. Nunca usar `latest`, `^`, `~`, `*`, `npm update`, versões alpha/canary, nem `--legacy-peer-deps`.

Pontos críticos:
- todos os pacotes `remotion` e `@remotion/*` na mesma versão exata `4.0.547`;
- React e React DOM na mesma versão exata `19.3.1`;
- Three.js `0.187.0`, R3F `9.8.2` e `@types/three` `0.187.0`;
- preservar `save-exact` e `engine-strict` de `.npmrc`.

Não execute `npx create-video@latest`; o scaffold já existe e a criação automática poderia substituir as versões intencionalmente fixadas.

Na primeira instalação, depois de confirmar os pré-requisitos em `docs/INSTALLATION.md`, execute:

```bash
npm run setup
```

Esse script roda `doctor`, instala dependências com os pins de `package.json` e instala o browser do Remotion. Se precisar instalar Node ou FFmpeg no sistema, detecte o SO e siga `docs/INSTALLATION.md`; solicite autorização antes de qualquer etapa administrativa ou mudança persistente de PATH.

Gere o `package-lock.json` com o runtime correto e verifique se todos os Remotion packages estão alinhados. Depois prove instalação limpa:

```bash
npm ci
```

Se houver incompatibilidade de peer dependency, não a oculte com flags. Diagnostique a árvore e ajuste apenas se houver evidência/documentação, atualizando `docs/STACK.md` e registrando a decisão.

## 5. Complete a Sprint 0, sem overengineering

- Verifique ou inicialize Git, preservando qualquer histórico/arquivos já existentes.
- Confira `AGENTS.md`, `GEMINI.md`, `.agents/rules/` e `.agents/skills/`.
- Organize documentos e mantenha as cópias originais em `docs/source/` sem alterá-las.
- Não implemente a engine 3D, a grade multilíngue real, a CLI de produção completa, o BG001 ou o BG003 nesta sprint.
- Não adicionar pacotes ou serviços que não sejam necessários ao teste de base.

## 6. Render smoke test

Use a composição `FactorySmokeTest` existente (ou crie-a caso esteja ausente):
- 1080×1920;
- 30 FPS;
- duração técnica de 5 segundos / 150 frames;
- layout vetorial 2D simples;
- som de teste local para assegurar trilha AAC;
- nenhum asset externo, CDN ou chamada de rede durante render.

Execute:

```bash
npm run doctor
npm run typecheck
npm test
npm run render:smoke
npm run verify:smoke
```

A validação deve confirmar no arquivo real:
- vídeo H.264;
- largura 1080 e altura 1920;
- taxa 30/1 FPS;
- duração próxima de cinco segundos;
- áudio AAC, 48.000 Hz, dois canais.

Abra também `npm run dev`, confirme que `FactorySmokeTest` aparece no Remotion Studio e encerre o processo sem deixar servidores pendurados.

## 7. Testes de qualidade e reporte

Não declare sucesso com base apenas na compilação. Execute os comandos de verdade. Se algum falhar:
1. preserve o log/saída relevante;
2. identifique a causa com evidência;
3. corrija sem ampliar o escopo;
4. repita o teste que falhou e os testes relacionados.

Crie `docs/reports/SPRINT-0-REPORT.md` com:
- SO/arquitetura;
- versões efetivamente encontradas de Node, npm, Remotion, React, Three, TypeScript, Zod, Vitest e Vite;
- status de FFmpeg/FFprobe/Audacity/Blender;
- resumo dos arquivos criados/alterados;
- se `package-lock.json` foi gerado e se `npm ci` passou;
- comandos executados e seus resultados;
- metadados do MP4 obtidos por FFprobe;
- se o Remotion Studio foi aberto e a composition identificada;
- falhas, decisões e pendências.

Atualize os checkboxes de `docs/SPRINT-0.md` apenas para itens comprovadamente concluídos. Não marque instalação nem render como concluídos se não foram executados.

## 8. Critério de conclusão

A Sprint 0 só estará concluída se:
- ambiente Node/FFmpeg validado;
- dependências instaladas com pins exatos;
- lockfile criado e `npm ci` testado;
- browser Remotion instalado;
- typecheck e Vitest passam;
- MP4 smoke test criado e verificado por FFprobe;
- composição aparece no Remotion Studio;
- relatório factual salvo.

Ao final, responda em português, de forma direta, com o resultado de cada critério, caminhos dos arquivos e pendências restantes. Não avance para BG001 nem proponha implementação maior sem antes encerrar esta Sprint 0.

---
