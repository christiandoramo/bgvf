---
id: SPRINT-0
priority: 1
tags:
  - fase-0
  - setup
  - arquitetura
  - documentacao
---
#### Detalhes

**Objetivo**: Estabelecer as especificações base (`BG-150`), o ambiente de desenvolvimento local reproduzível, as regras de governança para agentes de IA e validar o pipeline mínimo renderizando um vídeo vertical de teste no Remotion.

#### Tasks

- [ ] **Task 1: Fechar especificações base (BG-150)**
	- [ ] Consolidar especificação técnica do vídeo (1080×1920, 30 FPS, 90–150s, H.264/AAC).
	- [ ] Definir identidade visual (PS1/32-bit + Tactical 2D) e layout das 16 legendas (8+8).
	- [ ] Definir padrões de áudio/mixagem (-14 LUFS, -1.5 dBTP) e estrutura de pastas do repositório.
- [ ] **Task 2: Configurar ambiente local e repositório**
	- [ ] Inicializar repositório Git com `.gitignore` adequado para binários/mídia.
	- [ ] Configurar Node.js LTS, TypeScript, Remotion, Zod e Vitest com versões fixadas.
	- [ ] Validar instalação local do FFmpeg, Audacity e Blender.
- [ ] **Task 3: Governança de agentes e política de custo**
	- [ ] Criar `AGENTS.md` e `GEMINI.md` com regras de escopo e limites de atuação.
	- [ ] Configurar `.agents/rules/` e estrutura inicial de skills.
	- [ ] Formalizar política de custo zero (sem APIs pagas, serviços em nuvem ou créditos adicionais sem aprovação explícita).
- [ ] **Task 4: Criar harness documental e backlog inicial**
	- [ ] Estruturar pasta `docs/` com os documentos fonte da verdade (`VIDEO_SPEC.md`, `LANGUAGE_SPEC.md`, `ARCHITECTURE.md`, `QUALITY_GATES.md`, etc.).
	- [ ] Quebrar as próximas entregas em tickets pequenos com critérios de aceitação claros.
- [ ] **Task 5: Gate de validação da Fase 0**
	- [ ] Criar uma composição mínima vertical (9:16) no Remotion.
	- [ ] Renderizar um vídeo MP4 de teste localmente e confirmar reprodutibilidade do ambiente.