# Backlog inicial — tickets pequenos

Criado na Sprint 0 (29/11/2026). Cada ticket deve caber em uma sessão curta de trabalho e só é concluído com a evidência descrita no critério de aceite. Nada aqui foi executado na Sprint 0; é planejamento.

> [!IMPORTANT]
> Estes tickets **não** autorizam iniciar produção. A ordem continua: Sprint 0 aprovada → Sprint 1 (voz/editorial do BG001) → demais sprints. BG003 só começa depois de BG001.

## Decisões pendentes (bloqueiam sprints específicas)

| ID | Ticket | Critério de aceite | Bloqueia |
|---|---|---|---|
| DEC-01 | Decidir o papel do Blender (ambiguidade 4 de `DECISIONS.md`). | Decisão registrada em `DECISIONS.md`; `STACK.md`, `README.md`, `SPRINT-2.md` e `SPRINT-4.5.md` coerentes com ela. | Sprint 2 |
| DEC-02 | Decidir adoção do Node `26.13.1` (patch de segurança). | Decisão registrada; se adotado: pins atualizados, `npm ci` + `npm run verify` aprovados e relatado. | — |
| DEC-03 | Definir o limite de linhas por célula com amostras reais dos 16 idiomas. | Regra escrita em `LANGUAGE_SPEC.md`, coberta por teste automatizado + inspeção humana; overflow continua bloqueante. | Sprint de legendas |

## Sprint 1 — voz e editorial do BG001 (referência: `docs/sprints/SPRINT-1.md`)

| ID | Ticket | Critério de aceite |
|---|---|---|
| S1-01 | Escrever a intenção narrativa do BG001 em português simples (beats principais). | Documento em `projects/BG001/` aprovado pelo criador; sem texto em inglês ainda. |
| S1-02 | Adaptar um trecho de 20–30 s para inglês oral (frases de 5–12 palavras). | Cada frase tem ID, EN, tradução reversa PT-BR; divergências de sentido corrigidas. |
| S1-03 | Gerar folha de pronúncia do trecho (formato da skill `english-voice-preproduction`). | Tabela completa por frase (grupos, tônica, aproximação, IPA quando necessário, dificuldade). |
| S1-04 | Teste de captação no Galaxy A14 (distância, cômodo, room tone). | Arquivos brutos em `voice-recordings/raw/` com nomenclatura definida; nota sobre ambiente e distância escolhida. |
| S1-05 | Definir convenção de nomes, backup e formato inicial do Voice Manifest. | Convenção documentada; schema Zod do manifesto com teste Vitest de caso válido e inválido. |
| S1-06 | Preset conservador de edição (Audacity/FFmpeg) e medição de loudness. | Preset documentado; medição reproduzível (ex.: filtro `loudnorm`/`ebur128` do FFmpeg) registrada no relatório. |
| S1-07 | Gate de inteligibilidade da amostra de 20–30 s. | Notas 1–5 nos cinco critérios, todas ≥4, sem clipping; audição cega registrada. |

## Infraestrutura (fazer apenas quando uma sprint precisar)

| ID | Ticket | Critério de aceite |
|---|---|---|
| INF-01 | Teste de determinismo do smoke test (render repetido e comparação de frames amostrados). | Dois renders com frames idênticos (hash) em frames escolhidos fora de ordem. |
| INF-02 | Versionar a primeira baseline no Git (lockfile, scaffold, docs). | Commit feito pelo criador ou com autorização explícita; `npm ci` reproduz a árvore. |

