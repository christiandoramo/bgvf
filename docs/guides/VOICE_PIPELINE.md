# Esteira vocal — gate crítico

## Contexto do narrador

O criador não tem fluência em inglês nem oratória treinada. A produção deve adaptar o texto à sua pronúncia e capacidade de leitura. A meta é uma narração clara, inteligível e expressiva o suficiente, não um sotaque nativo.

Não existe técnica infalível que transforme automaticamente um falante não fluente em locutor nativo. A solução de produção é evitar dificuldade linguística, ensaiar por blocos, validar a inteligibilidade e bloquear o avanço quando a voz não estiver pronta.

## Etapas

### 1. Intenção em português

Definir o que cada frase precisa comunicar, qual informação é essencial e qual emoção deve passar. Escrever isso em PT-BR simples antes de adaptar para inglês.

### 2. Adaptação para inglês oral simples

- frases curtas, preferencialmente 5–12 palavras;
- uma ideia por frase;
- vocabulário frequente e sintaxe direta;
- evitar idioms, contrações ambíguas, aliterações, trava-línguas e nomes difíceis;
- marcar pausas e ênfases no documento, sem pronunciar as marcações.

Produzir tradução reversa para português e revisão de naturalidade. A versão inglesa não deve acrescentar nem remover fatos.

### 3. Guia fonético por frase

Para cada linha incluir: inglês final, significado PT-BR, grupos de sentido/respiração, sílaba tônica, aproximação fonética escrita para um brasileiro, IPA quando necessário e palavras difíceis. A grafia fonética serve apenas para treino.

### 4. Referência auditiva privada

Quando disponível sem custo adicional, ouvir uma pronúncia de referência. Usar somente para estudo, nunca como faixa final. Não clonar nem sintetizar a voz do criador. Se não houver referência sonora gratuita, usar dicionário de pronúncia e explicação articulatória.

### 5. Ensaio

- separar o roteiro em blocos de uma ou duas frases;
- ouvir a referência uma vez;
- repetir lentamente três vezes;
- acompanhar a leitura e marcar a respiração;
- gravar ensaio e ouvir imediatamente;
- dividir a frase ou simplificar se houver tropeço;
- não insistir em decorar um período que ainda não está confortável.

### 6. Captação

Dispositivo inicial: Samsung Galaxy A14.
- escolher o ambiente menos reverberante/ruidoso disponível;
- reduzir ventiladores, notificações e ruído intermitente;
- apoiar o telefone e manter microfone desobstruído;
- começar testando 15–20 cm e ajustar por audição;
- gravar 20–30 s de room tone por sessão;
- fazer 2–4 takes úteis de cada bloco;
- manter takes originais sem processamento;
- nomear por vídeo/cena/bloco/take.

### 7. Seleção e edição

Escolher o take mais claro e confortável. Edição conservadora em Audacity/FFmpeg: cortes limpos, redução leve de ruído quando necessário, EQ corretiva, compressão moderada e medição. Evitar denoising agressivo, pitch shift para mascarar sotaque e reverb que reduza compreensão.

### 8. Teste de inteligibilidade e aprovação

Ouvir sem olhar o texto, marcar palavras perdidas e comparar uma transcrição independente quando disponível. ASR não é autoridade absoluta; é ferramenta de diagnóstico. Regravar trechos críticos.

## Gate 1–5

Cada bloco deve receber nota em cinco eixos:
1. Inteligibilidade.
2. Pronúncia das palavras-chave.
3. Ritmo e pausas.
4. Estabilidade de volume.
5. Naturalidade e conforto.

Aprovação: nota mínima 4 em cada eixo, nenhuma palavra-chave incompreensível, sem clipping e sem ruído competindo com a voz. Se falhar, voltar a texto, treino, gravação ou edição conforme a causa.

A animação final e as legendas com timestamps finais só avançam depois da voz aprovada (**Voice Lock — `D-023`**).

### 9. Reconciliação *As-Spoken* e Extração Automática de Tempos (`voice:sync`)

Antes de gerar traduções nos 16 idiomas ou o `BeatManifest`, a IA reconcilia o roteiro rascunho contra os blocos gravados aprovados:
- Se uma variação natural da fala manteve clareza e sentido, atualiza-se o texto canônico (`oralEn`) para coincidir exatamente com o áudio gravado (evitando regravações desnecessárias).
- Se houve tropeço, palavra-chave perdida ou ruído excessivo, regrava-se **apenas aquele bloco curto** (ou simplifica-se a frase).
- Aprovados os blocos, executa-se `npm run voice:sync -- --manifest <voice-manifest.json> --concat-out <narration_master.wav> --out <timing-map.json>`, gerando os `startFrame`/`endFrame` exatos em `30 FPS` diretamente das durações reais do áudio. Somente depois desse travamento (`Voice Lock`) são geradas as 16 traduções e a timeline 2D/3D (detalhes completos em `docs/guides/PRODUCTION_PIPELINE.md`).
