# Índice da Documentação — Branch Garden Video Factory

Toda a documentação do repositório está organizada por domínio nas subpastas abaixo.

## 1. Arquitetura e Governança (`docs/architecture/`)
- [DECISIONS.md](file:///home/christiandoramo/projects/bgvf/docs/architecture/DECISIONS.md) — Registro central de decisões (`D-001` a `D-024`) e resolução de conflitos.
- [ARCHITECTURE.md](file:///home/christiandoramo/projects/bgvf/docs/architecture/ARCHITECTURE.md) — Visão em camadas do motor único Remotion (`2D` + `3D`).
- [STACK.md](file:///home/christiandoramo/projects/bgvf/docs/architecture/STACK.md) — Pins exatos de Node, npm, Remotion, React, Three.js, Zod, TypeScript e Vitest.
- [ANTIGRAVITY.md](file:///home/christiandoramo/projects/bgvf/docs/architecture/ANTIGRAVITY.md) — Como `AGENTS.md`, `GEMINI.md`, `.agents/rules/` e `.agents/skills/` são carregados.

## 2. Especificações de Produto e Qualidade (`docs/specs/`)
- [VIDEO_SPEC.md](file:///home/christiandoramo/projects/bgvf/docs/specs/VIDEO_SPEC.md) — Parâmetros imutáveis do formato `BG-150` (`1080×1920`, `30 FPS`, `90–150 s`).
- [LANGUAGE_SPEC.md](file:///home/christiandoramo/projects/bgvf/docs/specs/LANGUAGE_SPEC.md) — Os 16 idiomas simultâneos (`8+8`), RTL, CJK e shaping.
- [EDITORIAL_PORTFOLIO.md](file:///home/christiandoramo/projects/bgvf/docs/specs/EDITORIAL_PORTFOLIO.md) — Pilares editoriais e escopo estrito de M0 (`BG001` e `BG003`).
- [ASSET_POLICY.md](file:///home/christiandoramo/projects/bgvf/docs/specs/ASSET_POLICY.md) — Regras de autoria, licenciamento e rastreabilidade por `SHA-256`.
- [PS1_STYLE_SPEC.md](file:///home/christiandoramo/projects/bgvf/docs/specs/PS1_STYLE_SPEC.md) — Direção de arte PS1/32-bit extraída das referências (*Resident Evil*, *Digimon World 2*, *Silent Hill*) para nossos modelos procedurais originais.
- [QUALITY_GATES.md](file:///home/christiandoramo/projects/bgvf/docs/specs/QUALITY_GATES.md) — Gates técnico, vocal/linguístico, editorial e visual.

## 3. Guias Operacionais (`docs/guides/`)
- [PRODUCTION_PIPELINE.md](file:///home/christiandoramo/projects/bgvf/docs/guides/PRODUCTION_PIPELINE.md) — Fluxograma completo *Audio-First / Voice Lock* (Etapas 1 a 7), inputs humanos, prompts prontos e saídas.
- [INSTALLATION.md](file:///home/christiandoramo/projects/bgvf/docs/guides/INSTALLATION.md) — Preparação do ambiente local (`asdf` / Node `26.13.0` / npm `12.2.3` / FFmpeg).
- [COMMANDS.md](file:///home/christiandoramo/projects/bgvf/docs/guides/COMMANDS.md) — Referência rápida da CLI e scripts `npm`.
- [VOICE_PIPELINE.md](file:///home/christiandoramo/projects/bgvf/docs/guides/VOICE_PIPELINE.md) — Adaptação para inglês oral simples e gate de inteligibilidade.
- [VOICE_RECORDING_SOP.md](file:///home/christiandoramo/projects/bgvf/docs/guides/VOICE_RECORDING_SOP.md) — Procedimento de gravação no Galaxy A14, preset Audacity/FFmpeg e backup.

## 4. Planejamento e Checkpoints Humanos (`docs/sprints/`)
- [SPRINT-0.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-0.md) — Base reproduzível e primeiro render técnico (`concluída`).
- [SPRINT-1.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-1.md) — Estrutura editorial e esteira vocal do `BG001` (`infra concluída; captação humana na Sprint 4.5`).
- [SPRINT-2.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-2.md) — `asset-vault/` procedural, fontes dos 16 idiomas e `Asset Registry` (`concluída`).
- [SPRINT-3.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-3.md) — Motor `Tactical 2D`, `BeatManifest` e CLI operacional (`concluída`).
- [SPRINT-4.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-4.md) — Motor `PS1 3D` procedural (`@remotion/three`) e integração híbrida `2D+3D` (`concluída`).
- [SPRINT-4.5.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-4.5.md) — **Próxima etapa:** roteiro consolidado de intervenções humanas e prompts prontos.
- [BACKLOG.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/BACKLOG.md) — Tickets granulares complementares.

## 5. Relatórios de Execução (`docs/reports/`)
- [SPRINT-0-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-0-REPORT.md)
- [SPRINT-1-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-1-REPORT.md)
- [SPRINT-2-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-2-REPORT.md)
- [SPRINT-3-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-3-REPORT.md)
- [SPRINT-4-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-4-REPORT.md)
- [SPRINT-4.5-REPORT.md](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-4.5-REPORT.md)

