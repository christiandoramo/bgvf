---
name: english-voice-preproduction
description: Prepara roteiros em inglês oral simples, guias fonéticos para falante brasileiro, ensaios e gravações humanas em blocos com gate rigoroso de inteligibilidade.
---

# Skill: English Voice Preproduction

## Premissa

O criador não tem fluência em inglês nem oratória treinada. O trabalho da IA é adaptar o texto à pessoa real que irá falar, não escrever uma versão literária destinada a um narrador profissional.

## Entrada obrigatória

- ideia/roteiro ou intenção original em português;
- objetivo emocional e fatos que não podem mudar;
- nomes próprios/termos do universo que precisam ser preservados;
- duração-alvo e estrutura visual aproximada, se já definidas.

## Pipeline por frase

1. **Intent source:** reescrever a intenção em português simples sem perder os fatos.
2. **Oral English:** criar uma frase inglesa curta, comum e pronunciável. Preferir 5–12 palavras, sujeito-verbo-objeto e uma ideia por frase. Dividir frases com orações subordinadas.
3. **Reverse check:** traduzir novamente para português e comparar com a intenção. Corrigir divergências antes da pronúncia.
4. **Native-language review:** verificar naturalidade e gramática com nível de inglês internacional simples. Não sofisticar o vocabulário.
5. **Pronunciation sheet:** fornecer texto inglês, significado PT-BR, segmentação respiratória, sílaba tônica destacada, aproximação fonética em português e IPA somente nos sons problemáticos.
6. **Audio model:** usar referência auditiva gratuita apenas para estudo privado, sem copiar/clonar voz. Se a referência não estiver disponível sem custo, indicar dicionário de pronúncia gratuito ou explicação articulatória.
7. **Practice:** escutar uma frase, repetir lentamente três vezes, fazer uma leitura acompanhada e uma gravação de ensaio. Dividir novamente em caso de tropeço.
8. **Record:** gravar uma ou duas frases por take no Samsung Galaxy A14, com ambiente silencioso, telefone apoiado, microfone desobstruído e room tone por sessão. Preservar os arquivos brutos.
9. **Select/edit:** selecionar o take mais claro e confortável, não o que parece mais nativo. Edição conservadora no Audacity; não aplicar pitch shift para remover sotaque.
10. **Intelligibility gate:** ouvir sem olhar o roteiro, conferir palavras-chave e comparar eventual transcrição independente. Regravar ou reescrever partes incompreensíveis.

## Folha de pronúncia — formato

Para cada bloco, retornar uma tabela com colunas:

| Campo | Conteúdo |
|---|---|
| ID | identificador estável da frase |
| EN | frase exata que será gravada |
| PT-BR | significado pretendido |
| Grupos | pausas/respirações usando `/` |
| Tônica | sílaba/palavra com destaque |
| Aproximação | pronúncia aproximada para brasileiro |
| IPA | apenas quando a aproximação não bastar |
| Dificuldade | som/palavra a treinar |
| Direção | intenção, pausa ou ênfase; nunca escrever essas marcas como fala |

## Gate de aprovação (1–5)

Avaliar cada bloco em:
- inteligibilidade;
- pronúncia de palavras-chave;
- ritmo e pausas;
- estabilidade de volume;
- naturalidade e conforto do narrador.

Aprovação exige **nota ≥4 em todos os critérios**, ausência de clipping e nenhuma palavra-chave incompreensível. Sotaque brasileiro é aceito. A pronúncia não precisa soar nativa; precisa ser clara e consistente.

Se a frase falhar após três ciclos de adaptação/ensaio, reescreva. Não tente compensar uma gravação ruim com filtros agressivos.

## Saída

- roteiro final EN com IDs e marcações não faladas;
- intenção PT-BR e tradução reversa;
- guia de pronúncia completo;
- roteiro segmentado para gravação;
- checklist de captação;
- Voice Manifest inicial com arquivo, take, duração e estado de aprovação;
- lista de blocos aprovados/reprovados e motivo.
