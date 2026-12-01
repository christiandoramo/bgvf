# Backlog Ativo — Tickets Pequenos (Fases 6 a 9)

Atualizado em 30/11/2026 após a reorganização estrutural sob `src/` (`D-027`). As decisões iniciais da Sprint 0 (`DEC-01` Blender → `D-019`; `DEC-03` limite de linhas → `D-026`) e toda a infraestrutura das Fases 0 a 4 já foram concluídas e registradas nos respectivos relatórios em `docs/reports/`.

## Decisões / Melhorias Opcionais Abertas

| ID | Ticket | Critério de aceite | Fase alvo |
|---|---|---|---|
| DEC-02 | Avaliar atualização de patch de segurança do Node (`26.13.0` → `26.13.1`). | Decisão registrada em `DECISIONS.md`; pins atualizados e `npm ci` + `npm run verify` aprovados. | Opcional (Fase 8) |
| ART-01 | Evoluir texturas UV e silhuetas procedurais em `src/cli/assets/` conforme `docs/specs/PS1_STYLE_SPEC.md` (atlas `256×256` pintado, membros articulados facetados e sujeira *Silent Hill*/*RE1*). | Novos `.glb`/`.png` 100% originais gerados por código, validados por `assets:validate` e determinismo 3D. | Fase 7 (antes do render final do `BG001`) |

## Próximas Fases do Roadmap (Não Iniciar Antes do Gate Anterior)

| ID | Fase | Resumo do escopo |
|---|---|---|
| F6-01 | Fase 6 — Template `BG-150` e QA | Extrair `SafeZones`, `MainVisualArea`, `MascotLayer`, `ProgressIndicator` e templates `BG-150-STORY` + `BG-150-PUZZLE`. |
| F6-02 | Fase 6 — Template `BG-150` e QA | Implementar geração de `animatic`, `frame strips` e `scorecard` de crítica (`>= 8/10`) na CLI (`src/cli/cli.mjs`). |
| F7-01 | Fase 7 — Vídeo 1 (`BG001`) | Produzir o episódio completo `BG001` (`90–150 s`), executar 3 ciclos formais de crítica e registrar horas/retrabalho. |
| F8-01 | Fase 8 — Estabilização | Limpar especificidades do `BG001`, testar projeto limpo do zero e congelar tag `factory-v1.0`. |
| F9-01 | Fase 9 — Vídeo 2 (`BG003`) | Produzir `BG003` com o template `BG-150-PUZZLE` sem refazer a engine e gerar relatório comparativo `BG001` vs `BG003`. |
