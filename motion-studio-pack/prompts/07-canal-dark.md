# 07 · Canal dark narrado (documentário / mistério / curiosidades)

"Canal dark" = vídeo narrado, rosto nunca aparece, ilustração + tipografia + som fazem todo o trabalho. A **voz decide a duração**; todo corte, placa e efeito começa numa **palavra real** (use `tools/align.py`).

```xml
<inputs>
Pergunte-me: tema (ou sugira 3 ângulos com um fato chocante VERDADEIRO cada, com fonte), duração (60 s short / 3–8 min longo), idioma, voz (edge-tts grátis / ElevenLabs / Kokoro), formato (9:16 short, 16:9 longo). Depois escreva o roteiro e o shotlist e me mostre ANTES de renderizar.
</inputs>

<direction>
Mood: tensão baixa e constante, estilo documentário investigativo. Paleta escura quente (#0d0f14 fundo, #f2f2f2 tinta, UM acento #ff5d3b), granulado de filme, vinheta, luz que "respira".
Ilustração simples e consistente (silhuetas, mapas, objetos, documentos, linhas do tempo, carimbos) — NUNCA fotos de pessoas reais. Textos só em objetos do mundo (documento, manchete de jornal, painel, carimbo "CONFIDENCIAL"), digitados com máquina de escrever.
Câmera: push-in lento em 90 % dos planos; whip-pan para trocar de lugar; cada plano dura 2–5 s.
Banido: legendas queimadas genéricas, stock footage, música com letra, logo de canal, emoji, imagem parada > 1 s.
</direction>

<structure>
0–3 s     gancho: a frase mais perturbadora do vídeo, em segunda pessoa ou como pergunta, com imagem forte
3–10 s    contexto mínimo + promessa ("ao final você vai entender por que…")
10–40 s   desenvolvimento em 3–5 "camadas" (cada camada revela algo e aumenta a aposta); documento/manchete/mapa a cada camada
40–55 s   a virada que reescreve o começo
55–60 s   fecho: loop para o gancho OU pergunta ao espectador
(long-form: repita o bloco "camada" com mini-ganchos a cada 45–60 s)
</structure>

<build>
1. node engine/tools/new.mjs <nome> --preset dark --format 9:16 --dur 60
2. Roteiro → voice.py → align.py (words.js). Âncoras: at('palavra', n) = n-ésima ocorrência.
3. Biblioteca de objetos em código (documento, jornal, mapa com pino, carimbo, polaroid de silhueta, linha do tempo). Reaproveite funções.
4. Som: Film.music style:'tension' (pulso grave + drone), whoosh em whip-pans, thump em revelações, key em máquina de escrever, riser antes da virada, SILÊNCIO de 0,4 s antes do impacto final.
5. Mix -14 LUFS, música 10–11 dB abaixo da voz (ducking automático).
</build>

<gotchas>
Fatos: cada número/data precisa de fonte; se não verificou, diga "aproximadamente" ou corte. Não acuse pessoas reais nem mostre rostos de pessoas reais.
Legendas: se quiser, gere SRT à parte (não queimar no vídeo) — o espectador do Shorts já tem legenda automática.
</gotchas>

<start>Pergunte os inputs. Depois mostre roteiro + shotlist e espere meu OK.</start>
```
