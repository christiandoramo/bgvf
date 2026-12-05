---
id: SPRINT-8
priority: 1
tags:
  - fase-8
  - estabilizacao
  - desacoplamento
  - clean-room
  - factory-v1
---
#### Detalhes

**Objetivo**: Estabilizar a **Branch Garden Video Factory** após a conclusão real do `BG001` (Fase 7), corrigindo definitivamente qualquer defeito ou atrito descoberto no Vídeo 1, removendo gambiarras ou acoplamentos exclusivos do `BG001` de dentro do núcleo (`src/`), validando um projeto novo criado do zero sem copiar o `BG001` e congelando formalmente a versão **`factory-v1.0`** antes do início da segunda prova (`BG003` na Fase 9).

#### Tasks

- [ ] **Task 1: Correção de Defeitos e Atritos Levantados na Produção do `BG001`**
	- [ ] Auditar a lista de bugs, gargalos e retrabalhos documentada em `docs/reports/SPRINT-7-REPORT.md` e corrigir cada causa-raiz em `src/` com cobertura de testes em Vitest.
	- [ ] Avaliar o ticket opcional `DEC-02` (`BACKLOG.md`: patch de segurança do Node `26.13.x`), registrando decisão em `docs/architecture/DECISIONS.md` caso adotado.
	- [ ] Revalidar `projects/BG001/manifests/episode.manifest.json` para garantir regressão zero no Vídeo 1 após as correções.
- [ ] **Task 2: Remoção de Especificidades do `BG001` no Núcleo (`src/`)**
	- [ ] Auditar todos os módulos em `src/{renderer,schemas,engine,captions,audio,templates,components-2d,components-3d,animations,presets,qa,cli}` garantindo que nenhum componente nuclear dependa de caminhos, textos, durações ou regras exclusivas do `BG001`.
	- [ ] Converter apenas procedimentos manuais comprovadamente repetidos na Fase 7 em flags/validadores enxutos na CLI, sem introduzir abstrações especulativas.
- [ ] **Task 3: Validação *Clean-Room* (Projeto Limpo do Zero sem Copiar `BG001`)**
	- [ ] Criar um projeto temporário isolado de verificação usando exclusivamente `npm run cli -- new BG999 --template BG-150-PUZZLE` (sem copiar arquivos de `projects/BG001/`).
	- [ ] Executar sobre esse projeto limpo o fluxo completo de engenharia: `doctor` → `validate` → `stills` → `frame-strips` → `animatic` → `render-draft` → `qa`, comprovando funcionamento imediato sem intervenção manual no código da engine, e remover o diretório temporário `projects/BG999/` + `out/BG999/` ao concluir o teste.
- [ ] **Task 4: Revisão Documental Ponta a Ponta e Congelamento `factory-v1.0`**
	- [ ] Revisar todos os guias em `docs/guides/` (`PRODUCTION_PIPELINE.md`, `COMMANDS.md`, `VOICE_PIPELINE.md`, `VOICE_RECORDING_SOP.md`, `INSTALLATION.md`) e `docs/architecture/` para garantir paridade 100% com a CLI estabilizada.
	- [ ] Executar a bateria completa de verificação (`npm ci`, `npm run verify`, `npm run verify:2d`, `npm run verify:3d`, `npm run cli -- validate BG001`).
	- [ ] Atualizar `package.json` (`"version": "1.0.0"`), registrar release `1.0.0 (factory-v1.0)` em `CHANGELOG.md`, criar a tag Git anotada `factory-v1.0` e documentar o gate em [SPRINT-8-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-8-REPORT.md).

