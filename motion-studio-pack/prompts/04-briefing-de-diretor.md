# 04 · Briefing de diretor (nível L4 — rodada longa, autônoma)

O clipe "Claude Pop" do Donald (2,1 M de views) saiu de **~9.500 caracteres ditados em 5 minutos**; o filme "Pip" do @pradeepXkapoor usou **19.000**. O briefing não descreve um vídeo: **contrata uma equipe**. O Claude trabalhou ~12 h sozinho.

Estrutura de qualquer briefing L4:
1. **O filme em uma linha** (logline + a piada, para checar toda decisão).
2. **Referências** (vídeo-fonte, música, biblioteca de imagens, repo de trabalhos anteriores): o que manter, o que empurrar.
3. **Ferramentas e chaves** (skills, APIs, orçamento: "gaste com economia").
4. **Bíblia de personagem** (proporções, paleta amostrada de uma folha, expressões, *identity lock*).
5. **Beat sheet** (atos com timestamp; payoff visual a cada 3–5 s; gancho nos 2 primeiros).
6. **Texto na tela** (quando letra/legenda vira gigante, quando fica como legenda; a composição deixa espaço).
7. **Portões de workflow**: plano → rig → stills → animatic → passada completa → polimento → áudio → render. Não pule.
8. **Loop de crítica** (stills, nota, 3 piores problemas, repetir até ≥ 8).
9. **Entregáveis** (MP4 final, loop check, poster, contact sheet, fonte limpa com README).

## Template (cole e preencha os [colchetes])
```text
Você é o diretor, animador, designer de som e engenheiro de render de um [DURAÇÃO] feito em código com o Motion Studio (leia AGENTS.md e docs/api.md). Trate isto como uma produção em várias sessões. Não corra para um render final.

## O filme em uma linha
[LOGLINE. O que o espectador deve sentir no fim.]

## Referências e entradas
- ./refs/ : [vídeo / frames / biblioteca de imagens]. Pegue a gramática, nunca o conteúdo, logos ou personagens.
- ./audio/faixa.wav : use sem alterar. Meça os beats com `python engine/tools/beats.py` primeiro.

## Ferramentas
- Skills disponíveis: [/remotion-best-practices | /hyperframes | /claude-animation]. (O motor do pack já cobre a rota A.)
- APIs em .env: [ELEVENLABS_API_KEY]. Orçamento: [$X]. Seja econômico.

## Look
[3–5 linhas: paleta, tipo, textura, linguagem de câmera. Looks banidos.]

## Beat sheet
0:00–0:02  gancho: [a imagem mais marcante]
0:02–0:10  [ato 1]
...        um novo payoff visual a cada 3–5 s
[FIM]      o último frame prepara o primeiro (loop)

## Workflow, com portões
1. Escreva docs/style_guide.md e docs/shotlist.md (todo plano: frames, câmera, som). Mostre a lista de planos. Depois continue sem esperar se eu não responder em [10 min].
2. Gere stills de cada plano. Folha de contato. Crítica.
3. Animatic em 540p com áudio provisório. Corrija o ritmo antes do polimento.
4. Animação completa, polimento, passada de som, render final.
5. Divida o trabalho por capítulo (subagentes, se houver). Escreva docs/ANIMATION_GUIDE.md ANTES, para todo subagente codar no mesmo estilo. Cada capítulo em src/ch/chNN.js, uma linha do tempo costura tudo.

## Loop de crítica (cada plano, ≥ 3 rodadas)
Renderize 3–5 stills, dê nota 1–10 em: gancho, legibilidade a 360 px, movimento, composição, profundidade, sincronia de som, acabamento. Registre notas + os 3 maiores problemas em docs/review_log.md até tudo ≥ 8.

## Entregáveis
out/final.mp4 · out/loop_check.mp4 · out/poster.png · out/contact.png · README
```

## Padrão de subagentes (repo PDoom do John Heibel, 1,1 mil estrelas)
O Opus escreveu **ANIMATION_GUIDE.md** para instruir os subagentes que rodou em paralelo e **STORYBOARD.md** depois da 1ª geração, com 9 capítulos em `src/ch/`. **Peça os dois arquivos pelo nome.**

## Gerar-e-depois-traçar (Donald)
Modelos de vídeo dão física e timing difíceis de codar à mão; a camada em JS dá um visual consistente e *seu*. O Seedance renderizou os planos-base; o Opus redesenhou o vídeo inteiro em JavaScript por cima, e o espectador só vê a camada de código. *(Rota C do estudo — fora do escopo do pack "só código"; ver `docs/08-estudo-e-referencias.md`.)*
