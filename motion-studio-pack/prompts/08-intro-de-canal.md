# 08 · Introdução de canal / vinheta (4–8 s)

Curta, repetível, com **assinatura sonora**. É o melhor primeiro projeto para um canal: o mesmo arquivo vira abertura de todo vídeo.

```xml
<inputs>
Pergunte-me: nome do canal (texto), tagline (≤ 4 palavras), cor da marca (hex) ou "sugira", duração (4–8 s), formato (16:9 padrão; também 9:16 para Shorts), mood (épico / tech / divertido / misterioso).
Não use logo que eu não forneci. Se eu não tiver logo, desenhe uma marca tipográfica ou um símbolo simples em código.
</inputs>

<direction>
Uma ideia visual por intro (ex.: letras se montando por peças que encaixam; um símbolo que "carrega" e estoura; linhas que desenham o nome; um objeto que cai e esmaga o título).
Tipografia: UMA família de display pesada (Archivo Black / Montserrat 900) + UMA de apoio. UM acento. Fundo sólido ou textura de papel/grão — nunca gradiente roxo genérico.
Movimento: molas 'slam'/'heavy' para o nome, 'playful' para símbolos; overshoot só no símbolo. Câmera sempre em movimento sutil. Terminar com 0,5 s de "segura" (a marca legível) para dar tempo de ler.
Banido: fade-in de texto centralizado, partículas genéricas, lens flare, glow, moldura de canto.
</direction>

<structure>
0.0–0.4  impacto (primeira imagem já interessante — sem tela vazia)
0.4–2.5  a ideia visual constrói a marca
2.5–4.5  o nome com mola pesada + tagline digitada
4.5–5.5  segura (assinatura sonora termina)
Loop opcional: o último frame prepara o primeiro.
</structure>

<build>
1. node engine/tools/new.mjs intro-canal --preset intro --format 16:9 --dur 6 --bpm 128
2. ASSINATURA SONORA (uma só, 1–2 s): whoosh de entrada → hit no impacto → sparkle/chime no nome. Film.cue em tempos exatos; trilha só 'hype' curta ou nenhuma (silêncio + efeitos funciona muito bem).
3. Entregue: out/final.mp4 (16:9) + out/final_9x16.mp4 (reenquadrado por layout, não cortado) + out/poster.png + um .html autocontido (bundle.mjs) para reuso offline.
</build>

<start>Pergunte os inputs e me mostre 3 conceitos de uma linha cada antes de codar.</start>
```
