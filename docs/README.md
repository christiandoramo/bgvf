# Índice da Documentação — Branch Garden Video Factory

Toda a documentação do repositório está atualizada e organizada por domínio nas subpastas abaixo.

## 1. Arquitetura e Governança (`docs/architecture/`)
- [DECISIONS.md](file:///home/christiandoramo/projects/bgvf/docs/architecture/DECISIONS.md) — Registro central de decisões (`D-001` a `D-027`) e resolução de conflitos.
- [ARCHITECTURE.md](file:///home/christiandoramo/projects/bgvf/docs/architecture/ARCHITECTURE.md) — Arquitetura unificada sob `src/` e contrato determinístico Remotion.
- [STACK.md](file:///home/christiandoramo/projects/bgvf/docs/architecture/STACK.md) — Pins exatos de Node, npm, Remotion, React, Three.js, Zod, TypeScript e Vitest.
- [ANTIGRAVITY.md](file:///home/christiandoramo/projects/bgvf/docs/architecture/ANTIGRAVITY.md) — Como `AGENTS.md`, `GEMINI.md`, `.agents/rules/` e `.agents/skills/` são carregados.

## 2. Especificações de Produto e Qualidade (`docs/specs/`)
- [VIDEO_SPEC.md](file:///home/christiandoramo/projects/bgvf/docs/specs/VIDEO_SPEC.md) — Parâmetros imutáveis do formato `BG-150` (`1080×1920`, `30 FPS`, `90–150 s`).
- [LANGUAGE_SPEC.md](file:///home/christiandoramo/projects/bgvf/docs/specs/LANGUAGE_SPEC.md) — Os 16 idiomas simultâneos (`8+8`), RTL, CJK, shaping e regra oficial `<= 3` linhas/célula (`D-026`).
- [EDITORIAL_PORTFOLIO.md](file:///home/christiandoramo/projects/bgvf/docs/specs/EDITORIAL_PORTFOLIO.md) — Pilares editoriais e escopo estrito de M0 (`BG001` e `BG003`).
- [ASSET_POLICY.md](file:///home/christiandoramo/projects/bgvf/docs/specs/ASSET_POLICY.md) — Regras de autoria, licenciamento e rastreabilidade por `SHA-256`.
- [PS1_STYLE_SPEC.md](file:///home/christiandoramo/projects/bgvf/docs/specs/PS1_STYLE_SPEC.md) — Direção de arte PS1/32-bit extraída das referências (*Resident Evil*, *Digimon World 2*, *Silent Hill*) para modelos procedurais originais.
- [QUALITY_GATES.md](file:///home/christiandoramo/projects/bgvf/docs/specs/QUALITY_GATES.md) — Gates técnico, vocal/linguístico, editorial e visual.

## 3. Guias Operacionais (`docs/guides/`)
- [PRODUCTION_PIPELINE.md](file:///home/christiandoramo/projects/bgvf/docs/guides/PRODUCTION_PIPELINE.md) — Fluxograma *Audio-First* sem ASR (Etapas 1 a 7), inputs humanos, prompts prontos e saídas.
- [INSTALLATION.md](file:///home/christiandoramo/projects/bgvf/docs/guides/INSTALLATION.md) — Preparação do ambiente local (`asdf` / Node `26.13.0` / npm `12.2.3` / FFmpeg).
- [COMMANDS.md](file:///home/christiandoramo/projects/bgvf/docs/guides/COMMANDS.md) — Referência rápida da CLI (`src/cli/cli.mjs`) e scripts `npm`.
- [VOICE_PIPELINE.md](file:///home/christiandoramo/projects/bgvf/docs/guides/VOICE_PIPELINE.md) — Adaptação para inglês oral simples e gate vocal.
- [VOICE_RECORDING_SOP.md](file:///home/christiandoramo/projects/bgvf/docs/guides/VOICE_RECORDING_SOP.md) — Procedimento de gravação no Galaxy A14, preset Audacity/FFmpeg e backup.

## 4. Roadmap, Sprints e Backlog (`docs/sprints/`)
- [ROADMAP.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/ROADMAP.md) — Mapa oficial completo das **Fases 0 a 9** (com status real de cada fase).
- [BACKLOG.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/BACKLOG.md) — Backlog ativo e tickets para as Fases 6 a 9.
- [SPRINT-0.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-0.md) — Fase 0: ambiente reproduzível e smoke test (`concluída`).
- [SPRINT-1.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-1.md) — Fase 1: editorial inicial e esteira vocal (`concluída`).
- [SPRINT-2.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-2.md) — Fase 2: `asset-vault/` (`51` assets + `12` fontes locais, `concluída`).
- [SPRINT-3.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-3.md) — Fase 3: motor `Tactical 2D`, `BeatManifest` e CLI (`concluída`).
- [SPRINT-4.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-4.md) — Fase 4: motor `PS1 3D` procedural (`@remotion/three`) (`concluída`).
- [SPRINT-4.5.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-4.5.md) — Dry-run vocal humano, direção PS1 e alinhamento do pipeline (`concluída`).
- [SPRINT-5.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-5.md) — Fase 5: Legendas 16 idiomas (`src/captions/`), Pipeline de Áudio (`src/audio/`) e reorganização `src/` (`concluída`).
- [SPRINT-6.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-6.md) — Fase 6: Template `BG-150` (`SafeZones`, `BG-150-STORY`, `BG-150-PUZZLE`), animatic, frame strips e QA Scorecard (`concluída`).
- [SPRINT-7.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-7.md) — **Fase 7:** Vídeo 1 (`BG001 — The Door That Shouldn't Exist`) completo + 3 ciclos de crítica (`em execução`).
- [SPRINT-7-MANUAL-GUIDE.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-7-MANUAL-GUIDE.md) — Guia manual passo a passo de gravação/revisão do `BG001` e plano de processamento da IA.
- [SPRINT-8.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-8.md) — Fase 8: Estabilização da fábrica, validação *clean-room* e congelamento `factory-v1.0` (`pendente`).
- [SPRINT-9.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-9.md) — Fase 9: Vídeo 2 (`BG003 — Find the Object That Doesn't Belong`) + relatório comparativo de M0 (`pendente`).

## 5. Relatórios de Execução (`docs/reports/`)
- [SPRINT-0-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-0-REPORT.md)
- [SPRINT-1-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-1-REPORT.md)
- [SPRINT-2-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-2-REPORT.md)
- [SPRINT-3-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-3-REPORT.md)
- [SPRINT-4-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-4-REPORT.md)
- [SPRINT-4.5-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-4.5-REPORT.md)
- [SPRINT-5-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-5-REPORT.md)
- [SPRINT-6-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-6-REPORT.md)
