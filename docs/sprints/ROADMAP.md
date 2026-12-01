# Roadmap Oficial — Branch Garden Video Factory (M0)

O avanço segue estritamente **dependência e gate** (um passo por vez, sem pular fases). A meta imutável de M0 são exatamente dois vídeos (`BG-150`, `90–150 s`, `1080×1920 @ 30 FPS`, `16` idiomas `8+8`, voz humana real em inglês): **`BG001`** e **`BG003`**.

| Fase / Sprint | Nome | Status | Evidência / Documento |
| :--- | :--- | :--- | :--- |
| **Fase 0 (Sprint 0)** | Definição, ambiente reproduzível e smoke test (`5 s`) | **Concluída** | [SPRINT-0.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-0.md) · [Relatório](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-0-REPORT.md) |
| **Fase 1 (Sprint 1)** | Editorial inicial e esteira vocal (`VOICE_RECORDING_SOP`, guia fonético, `VoiceManifest`) | **Concluída** *(prática vocal validada na 4.5)* | [SPRINT-1.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-1.md) · [Relatório](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-1-REPORT.md) |
| **Fase 2 (Sprint 2)** | Biblioteca mínima de produção (`asset-vault/` com `51` assets + `12` fontes `SIL OFL 1.1`) | **Concluída** | [SPRINT-2.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-2.md) · [Relatório](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-2-REPORT.md) |
| **Fase 3 (Sprint 3)** | Motor 2D tático, `BeatManifest` Zod, CLI e contrato determinístico | **Concluída** | [SPRINT-3.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-3.md) · [Relatório](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-3-REPORT.md) |
| **Fase 4 (Sprint 4)** | Motor `PS1 3D` procedural (`@remotion/three`, `FirstPersonRig`, `FaceSwapPlane`, 5 câmeras, 5 luzes/`cctv_feed`) | **Concluída** | [SPRINT-4.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-4.md) · [Relatório](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-4-REPORT.md) |
| **Sprint 4.5** | Dry-run vocal humano, direção de arte PS1 (`PS1_STYLE_SPEC.md`) e alinhamento do pipeline *Audio-First* | **Concluída** | [SPRINT-4.5.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-4.5.md) · [Relatório](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-4.5-REPORT.md) |
| **Fase 5 (Sprint 5)** | **Legendas 16 idiomas (`src/captions/`) e Pipeline de Áudio (`src/audio/`) + Reorganização `src/`** | **Concluída** | [SPRINT-5.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-5.md) · [Relatório](file:///home/christiandoramo/projects/bgvf/docs/reports/SPRINT-5-REPORT.md) |
| **Fase 6 (Sprint 6)** | Template `BG-150` (`SafeZones`, `BG-150-STORY`, `BG-150-PUZZLE`), animatic, frame strips e QA Scorecard | **Pendente** | *A criar após gate da Fase 5* |
| **Fase 7 (Sprint 7)** | **Vídeo 1 — `BG001` (*The Door That Shouldn't Exist*):** produção completa, 3 ciclos de crítica e registro de retrabalho | **Pendente** | *A criar após gate da Fase 6* |
| **Fase 8 (Sprint 8)** | Estabilização da fábrica, remoção de gambiarras do `BG001` e congelamento `factory-v1.0` | **Pendente** | *A criar após gate da Fase 7* |
| **Fase 9 (Sprint 9)** | **Vídeo 2 — `BG003` (*Find the Object That Doesn't Belong*):** prova de repetibilidade e relatório comparativo de esforço | **Pendente** | *A criar após gate da Fase 8* |

