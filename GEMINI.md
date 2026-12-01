# Contexto operacional do Gemini / Antigravity

Este workspace é a **Branch Garden Video Factory**. As instruções permanentes estão em `AGENTS.md`; as regras modulares estão em `.agents/rules/`; os procedimentos reutilizáveis ficam em `.agents/skills/`.

Comece lendo:
- `docs/README.md`
- `docs/architecture/DECISIONS.md`
- `docs/architecture/STACK.md`
- `docs/sprints/SPRINT-4.5.md` (checkpoints humanos pendentes de gravação/curadoria)

Meta: construir a fábrica durante `BG001` e comprovar sua repetibilidade em `BG003`. Não criar um escopo além desses dois vídeos. A especificação vigente é `BG-150`, 90–150 segundos, vertical 1080×1920, 30 FPS e 16 idiomas 8+8.

O criador não tem fluência em inglês nem oratória treinada. Trate a preparação da narração como subsistema crítico e gate obrigatório; não assuma que basta entregar um roteiro em inglês e pedir que ele leia. Consulte `docs/guides/VOICE_PIPELINE.md`, `docs/guides/VOICE_RECORDING_SOP.md` e a skill `english-voice-preproduction` quando a tarefa envolver roteiro, pronúncia ou gravação.

Siga o stack exato em `docs/architecture/STACK.md`, a política sem serviços pagos e o contrato determinístico. Não invente versões nem declare testes que não executou.
