---
trigger: model_decision
description: Apply to English scripts, pronunciation guides, narrator recordings, subtitle translations, caption layout, RTL, CJK, or voice processing.
---

# Narração e localização

- Consulte `docs/guides/VOICE_PIPELINE.md` e `docs/guides/VOICE_RECORDING_SOP.md` antes de produzir texto destinado à narração ou editar takes.
- O criador não é fluente em inglês e não tem oratória treinada. Nunca presuma que um roteiro inglês natural para nativo será fácil de pronunciar.
- Escreva para a boca: palavras comuns, sintaxe direta, uma ideia por frase, em geral 5–12 palavras. Evite idioms, trava-línguas, aliterações e nomes difíceis sem necessidade.
- Sempre apresentar intenção/sentido original em português, versão oral em inglês, tradução reversa em português e folha de pronúncia por frase.
- A folha de pronúncia inclui grupos de sentido, sílaba tônica, aproximação fonética para brasileiro e IPA apenas onde necessário. A escrita fonética é material privado de treino, não texto da legenda.
- Referência auditiva é apenas ferramenta privada de estudo, nunca a voz final. Não fazer TTS, clonagem ou dublagem.
- Ensaiar e gravar em blocos pequenos. Se uma frase falhar repetidamente, reescrever em vez de forçar o narrador.
- O gate vocal exige nota mínima 4/5 em todos os critérios definidos em `docs/guides/VOICE_PIPELINE.md`. A animação final não avança antes da aprovação vocal.
- Manter exatamente os 16 códigos de idioma de `docs/specs/LANGUAGE_SPEC.md`. Não inventar tradução nem marcar texto como revisado sem revisão.
- Árabe precisa de RTL correto; CJK, hindi e tailandês precisam de shaping e quebra apropriada; fontes devem ser locais e licenciadas.
- Overflow bloqueia render final. Nunca reduzir fonte automaticamente até ficar ilegível para esconder overflow.
