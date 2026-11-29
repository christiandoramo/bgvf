# Decisões de projeto e resolução de inconsistências

Atualizado em 29/11/2026. Este arquivo consolida o escopo inicial dos três documentos de origem preservados em `docs/source/`.

## Decisões vigentes

| ID | Decisão | Motivo / autoridade |
|---|---|---|
| D-001 | O nome oficial da especificação é `BG-150`. | O README define `BG-150` e 90–150s. O roadmap também contém nomes `BG-180`; são inconsistências de nomenclatura e não serão usados no código. |
| D-002 | O layout multilíngue tem **16 idiomas**, 8 na faixa superior e 8 na inferior. | A lista explícita do README é a fonte principal. Não substituir por 20 nem reorganizar sem nova decisão do usuário. |
| D-003 | Cada faixa tem quatro linhas por duas colunas, conforme README e roadmap. | A especificação visual atual fornecida. |
| D-004 | Idiomas e códigos são exatamente os definidos em `LANGUAGE_SPEC.md`. | Evitar deriva entre documentos, traduções e código. |
| D-005 | A meta de M0 são somente BG001 e BG003. | README e roadmap. Nenhum terceiro vídeo entra antes da avaliação comparativa. |
| D-006 | BG001 constrói e depura a fábrica; BG003 prova produção mais rápida usando a base estabilizada. | Critério de sucesso do roadmap. |
| D-007 | Vídeos finais têm 90–150 segundos; a duração depende da narração aprovada. | README e roadmap; não acelerar artificialmente para caber. |
| D-008 | Remotion é o único motor de composição/render. | A arquitetura declarada no README/roadmap. Three.js/R3F opera dentro do Remotion. |
| D-009 | A narração final é voz humana real do criador em inglês. | README e roadmap; sem TTS, voice cloning ou dublagem. |
| D-010 | Preparação vocal é gate obrigatório anterior ao animatic final. | O narrador não tem fluência em inglês nem oratória treinada; seguir `VOICE_PIPELINE.md`. |
| D-011 | `asset-vault/` é apenas a biblioteca de produção audiovisual da fábrica. | Limite operacional desta versão; não criar integração com jogos. |
| D-012 | Sem nomes específicos de plataformas-alvo e sem automação de publicação em M0. | Escopo restrito da fábrica audiovisual local. |
| D-013 | Não criar formatos horizontais/longos no M0. | O formato de trabalho é somente BG-150. |
| D-014 | Smoke test técnico pode ser curto (5 segundos), mas não conta como vídeo editorial. | Ele testa o ambiente; não altera a duração mínima dos entregáveis. |
| D-015 | Dependências e runtime são fixados por versão exata e lockfile. | Reprodutibilidade e prevenção de upgrades implícitos. |

## Ambiguidades não resolvidas automaticamente

1. **Máximo de linhas por célula de legenda:** o roadmap contém a expressão truncada “limite inicial de 1 linhas por célula”. Não é possível saber se pretendia 1 ou 2 linhas. Portanto, o scaffold não fixa esse limite arbitrariamente. A implementação deverá definir uma regra com testes visuais reais, mantendo overflow como erro bloqueante.
2. **Versões de Remotion e dependências:** os documentos de origem não traziam números. `docs/STACK.md` é uma atualização técnica pesquisada em 29/11/2026. Qualquer versão futura deverá passar por ADR/compatibilidade.
3. **Estrutura de packages:** a árvore proposta é orientação. Não criar um pacote vazio para cada conceito durante Sprint 0; criar módulos quando houver código real e fronteiras justificadas.

## Processo para alterar uma decisão

1. Identificar decisão e razão concreta.
2. Verificar impacto em formato, versões, custo, determinismo e entregáveis.
3. Propor mudança com alternativas e riscos.
4. Obter aprovação do usuário para mudanças de escopo, custo, stack ou formato.
5. Atualizar este documento, specs, testes e prompt/sprint afetados.
