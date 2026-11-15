# 09 · Short vertical 9:16 — tipografia cinética / curiosidade em 30–45 s

O formato que mais rende em Shorts/Reels/TikTok: **uma frase por batida**, texto gigante, cortes no beat, loop perfeito.

```xml
<inputs>
Pergunte-me: tema/ideia (ou sugira 3 ganchos), duração (20/30/45 s), tom (sério / engraçado / épico), voz (nenhuma = só texto cinético / edge-tts / ElevenLabs), referência de estilo (frame), idioma.
</inputs>

<direction>
Tipografia é a estrela. Uma fonte de display pesada, uma de apoio, UM acento, tinta quente (nunca #000 puro sobre claro). Papel + grão sutil (D.paper, D.grain).
Cada frase ocupa a tela em 1–3 linhas, tamanho que lê em 360 px de largura. Palavras-chave em cor de acento e maiores. Entradas por mola (slam/playful), nunca fade.
Elementos gráficos de apoio (formas, ícones desenhados, setas, barras, contadores) aparecem por palavra e SAEM antes do próximo beat. Algo novo a cada 2 s.
Zona segura: 6 % nas laterais, 14 % embaixo (interface do app), 8 % em cima.
Banido: rótulos de canto, moldura, centralizado-em-gradiente, emoji, legenda queimada extra, plano parado > 1 s.
</direction>

<structure>
0–2 s    GANCHO: a frase que vira o que o espectador assume (ou um número chocante) — impacto no 1º frame
2–8 s    a aposta / o "por quê isso importa"
8–(D-8)  3 a 5 "batidas" de conteúdo, cada uma com um visual diferente (contador, comparação, mapa/linha, mini-cena)
final    reviravolta + pergunta ao espectador OU frame final = frame inicial (loop)
BPM 100–128: troque de plano em downbeats; efeitos em beats.
</structure>

<build>
1. node engine/tools/new.mjs <nome> --preset reel --format 9:16 --dur 30 --bpm 120
2. Escreva o texto linha a linha no shotlist com o beat de cada uma. Se houver voz: voice.py + align.py e ancore cada linha na palavra.
3. Reuse as funções do examples/01-reel-9x16 (hook cinético, grade, morph, contador, logo).
4. Som: style 'hype' (ou 'playful'), thump na 1ª palavra de cada linha, pop em ícones, whoosh em trocas, riser antes da virada.
5. Checks + folha de contato + phone (snap --phone). Final 60 fps.
</build>

<start>Pergunte os inputs. Mostre as linhas de texto + beat sheet e espere meu OK.</start>
```
