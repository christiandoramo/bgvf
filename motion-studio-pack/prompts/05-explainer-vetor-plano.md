# 05 · Explainer em vetor plano (55–65 s) — estilo "canal de animação infográfica"

Spec no formato XML do estudo. É a **sua versão** do prompt, adaptada para o motor do pack (arte e personagens desenhados **em código**, sem modelo de imagem). Todos os números (cores, tempos, tipografia, X vermelho, cartão de data, wipe, caminhada) foram mantidos.

> Exemplo funcionando do estilo: `examples/02-explainer-flat` (Mar Morto). Copie-o como ponto de partida.

```xml
<inputs>
Pergunte-me sobre meu tema (um "e se", um "por que X acontece", uma história verdadeira, ou como algo funciona), ou sugira 3 com um ângulo chocante verdadeiro cada (e VERIFIQUE os fatos antes de usar qualquer número). Pergunte qual voz eu quero (edge-tts grátis, ElevenLabs, Kokoro grátis local). Depois escreva um roteiro de 55–65 s e um plano de takes, e me mostre ambos antes de gastar qualquer coisa.
</inputs>

<direction>
Um explainer em vetor plano 1920x1080 no estilo dos grandes canais de animação infográfica. Cada cena é um lugar ilustrado completo (um laboratório, uma rua, uma sala de aula, um palco) com personagens encenando a fala.
Formas de cor plana, SEM contornos, uma sombra plana levemente mais escura por forma, paleta apagada (azul-cinza empoeirado, verde-azulado ardósia, bege quente, azul-marinho, roxo suave), pele salmão-rosa, cabeças grandes, olhos de ponto.
Uma nova cena a cada 2–4 s e um corte seco em cada frase que muda a ideia. Um wipe de splat branco (0.2 s entra, 0.2 s sai) entre seções grandes. A câmera sempre deriva 2–4 % ou faz pan.
Texto vive só em coisas do mundo: placas em postes, painéis pendurados, quadros-negros, painéis de edifícios e telas.
- É digitado em Montserrat 800 a 26–34 letras por segundo. Cada letra chega 1.45× grande e 0.7 em à direita, depois assenta em 0.18 s.   → D.typed
- Tinta é #2b2d42 em quadros brancos.
- Um X vermelho (#d62828, traços redondos de 30 px, dois traços de 0.11 s cada) passa sobre cada ideia errada.   → D.xmark
- Toda data ganha um cartão branco 330×120 no topo esquerdo com um calendário laranja #f4a261.   → D.dateCard
- Manchetes são caixa-alta branca de 92–96 px em cor plana (#e2552f com puffs mais claros derivando, ou #5b3fa6 com engrenagens #6a4cb6 girando devagar).   → D.headline
Proibido: contornos, UI de motion-design flutuando sobre a arte (editores de código, cartões de vidro, checklists), emoji, legendas queimadas, logo de qualquer canal, um quadro parado mais longo que 1 s, e um personagem que não se mexe.
</direction>

<structure>
Duração: a voz decide, 55–65 s a cerca de 190 palavras por minuto.
0 s     um gancho em segunda pessoa que vira o que o espectador assume, encenado literalmente, depois um X vermelho na linha de negação
3–8 s   as apostas em uma linha chocante verdadeira, com ícones surgindo um por palavra
8–11 s  o sujeito revelado sob um holofote, seu nome digitado em uma placa
11–18 s a origem: o lugar real com seu nome digitado em sua própria placa, um cartão de data, pessoas entrando ou saindo dele
18–24 s os tipos ou partes, caindo uma a uma em seus nomes, cada uma rotulada
24–25.5 s "então como funciona?" como manchete com pontos de interrogação surgindo
25.5–36 s o mecanismo encenado em 2–3 lugares (um quadro-negro, uma máquina, um mapa), com um contador rolando até o grande número
36–46 s o que leva a isso, com personagens que reagem (pulam, viram, um "!" surge)
46–55 s a reviravolta que amarra de volta ao gancho
55 s    a última linha é uma pergunta ao espectador, o personagem espectador do gancho reage, e a placa segura até o fim
</structure>

<build>
1. Ferramentas: Node + Playwright + ffmpeg (já no pack: node engine/tools/doctor.mjs). Python opcional (edge-tts/kokoro, faster-whisper, librosa). Instale o que faltar e me diga o que instalou.
2. Arte EM CÓDIGO (sem modelo de imagem): uma função de cenário por lugar (D.rr / D.poly / D.circle), com placas, quadros e telas EM BRANCO de retângulo medido, para escrever por cima com D.typed. Chão aberto na frente. Cenários completos, não fundos vazios. Cada forma tem UMA sombra plana mais escura (clip + deslocamento).
3. Personagens: D.character (sem contorno, cabeça grande, olhos de ponto). Quem gesticula muito usa braços por IK (o motor já desenha os braços em 2 ossos: superior 62, inferior 58, 30 de grosso, mãos de mitena que abrem/apontam/fecham). Poses: de pé, andando (de lado), sentado (de lado). Precisa de costas/outra pose? Desenhe outra versão com D.poly/D.rr no mesmo estilo e registre-a no style_guide.
4. Voz: python tools/voice.py roteiro.txt --provider edge|elevenlabs|kokoro → corte pausas > 0.24 s para 0.16 s → ajuste o tempo ao alvo. Depois tools/align.py para pegar o timestamp de CADA palavra. Todo corte, placa e gesto começa em uma palavra real. Palavras repetidas ("e", "isso"): use a n-ésima ocorrência (senão o corte cai na linha errada).
5. Filme: window.seek(t) puro. Uma função por take.
   - Rostos piscam por 0.14 s a cada 2.7–4.2 s. Cabeças acenam ±0.035 rad. Mãos desenhando rabiscam ±8 px.
   - Andadas: coxas balançam ±0.42 rad, joelho dobra 0.75·cos² no balanço, quadris descem para o pé plantado ficar no chão, o corpo se move ~1.5 comprimentos de perna por ciclo (pés nunca deslizam).   → D.character({walk}) + D.walkX
   - Desenhe cada placa dentro da MESMA transformação de câmera que tudo nela, e limite a câmera às bordas da placa (sem bordas vazias).
   - Coisas chegam com mola, esmagamento ou puff branco, NUNCA fade.
6. Render: node tools/render.mjs --final --sub 6 (60 fps, 6 subframes de motion blur sobre meio quadro, libx264 CRF 16). ANTES: me mostre duas folhas de contato de 16 frames (snap.mjs --every … --per 16) e corrija quadros vazios, texto transbordando, rostos cobertos e bordas pretas.
7. Som:
   - Música: cama leve de documentário SINTETIZADA (Film.music style:'doc'), 10–11 dB abaixo da voz em toda frase (o mix faz o ducking). Se eu fornecer faixa livre de direitos, use-a.
   - SFX: tique de máquina de escrever em placas digitadas (typeCues 'key'), whoosh em wipes e quedas, pop em placas e ícones, hit no X vermelho, ding em checks. Colocados por seus picos/palavras.
   - Mix em −14 LUFS (automático).
</build>

<gotchas>
Em arte sem contornos, qualquer recorte por flood fill vaza para roupas escuras — por isso desenhamos tudo em código (sem recorte).
Palavras repetidas: use a n-ésima ocorrência (o terceiro "e", o quarto "isso").
Escaneie o render por saltos de frame único e cheque que cada um é um corte planejado (node tools/check.mjs faz isso: "saltos não planejados").
Quando uma cena tem uma tela ou placa, escreva na própria placa em branco (meça seu retângulo), NUNCA em um cartão flutuando sobre a arte.
(Se um dia usar um modelo de imagem para arte: alguns ignoram "sem braços"; o GPT Image 2 segue. Chave croma verde #00B140 com recorte conectado à borda. Ver docs/08.)
</gotchas>

<start>
Pergunte-me sobre meu tema, ou sugira 3. Depois mostre o roteiro e o plano de takes e ESPERE meu OK.
</start>
```

## Planilha rápida de roteiro (55–65 s)
| faixa | função | palavras (≈190/min) | técnica de câmera | efeitos |
|---|---|---|---|---|
| 0–3 | gancho 2ª pessoa + X vermelho | ~10 | push-in 3 % | stamp + hit no X |
| 3–8 | aposta chocante, ícones por palavra | ~16 | deriva | pop por ícone |
| 8–11 | sujeito sob holofote | ~10 | pan lento | swish + digitado |
| 11–18 | origem + cartão de data | ~22 | pan | key + ding |
| 18–24 | tipos/partes caindo | ~19 | zoom out | whoosh por queda |
| 24–25.5 | "então como funciona?" | ~5 | slam | thump |
| 25.5–36 | mecanismo + contador | ~33 | pan entre lugares | contador + chime |
| 36–46 | consequências, reações "!" | ~32 | deriva | pop |
| 46–55 | reviravolta que fecha o gancho | ~28 | push-in | riser → hit |
| 55–60 | pergunta ao espectador | ~10 | segura | sparkle |
