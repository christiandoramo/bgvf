# 10 · Passada de crítica — faça o agente assistir aos próprios frames

O hábito que separa os clipes virais dos "ficou meio mediano": o Opus 5.5 lê imagens, então **olha o que renderizou**. O curta aquarela da @mablesjoseph usou **163 chamadas e ~6 h 45** (não foi um tiro só). **Iteração é o método, não uma falha.**

```
render stills (1 por beat) → folha de contato → nota 1–10 (7 eixos) → corrige os 3 piores → repete até tudo ≥ 8
```

## Comandos do pack
```bash
node engine/tools/snap.mjs projects/NOME --every 0.5          # folha de contato (out/review/contact.png)
node engine/tools/snap.mjs projects/NOME --strip 4.1 --n 12   # 12 frames seguidos em torno de uma ação rápida
node engine/tools/snap.mjs projects/NOME --phone              # legibilidade a 360 px
node engine/tools/check.mjs projects/NOME                     # determinismo, saltos, vazios, parado, loudness
node engine/tools/render.mjs projects/NOME --from 3 --to 6    # re-render só do trecho consertado
```
(Loop perfeito: `ffmpeg -stream_loop 1 -i out/final.mp4 -c copy out/loop_check.mp4` e assista a emenda. Determinismo: render do mesmo trecho duas vezes → mesmo `md5`.)

## O prompt de crítica (cole no agente)
```text
Abra out/review/contact.png, out/review/strip.png e out/review/phone.png e OLHE-OS de verdade, um por um. Seja um diretor de motion DURO, não um autor orgulhoso.

Dê nota de 1 a 10 em: gancho nos 2 primeiros segundos · legibilidade em tamanho de celular · qualidade do movimento (molas, nenhum frame morto) · variedade (algo novo a cada 2–4 s) · composição · fidelidade ao estilo/marca · sincronia do som.

Liste os 3 MAIORES problemas com timestamps. Procure especificamente por:
- texto transbordando ou cortado, texto borrado por escala
- quadros vazios, rostos/objetos importantes cobertos, bordas pretas
- qualquer coisa DESLIZANDO em vez de assentar com mola
- rótulos de canto e molduras (marca de "vídeo de IA"), centralizado-sobre-gradiente, tudo com fade
- planos repetidos / mesma técnica 3 vezes seguidas
- um beat morto sem nada acontecendo, uma gagueira no corte
- paleta lamacenta, hierarquia confusa, contraste fraco no celular

Conserte, re-renderize SÓ os segundos afetados, mostre a nova folha e repita. Registre cada rodada em docs/review_log.md. Só pare quando TODAS as notas forem ≥ 8.
```

## Prompts-irmãos
- **Anime / cinemático (do prompt original):** "Antes de terminar, inspecione frames aleatórios como imagens estáticas. Se algum não parecer 100 % anime 2D, continue melhorando. Não pare até que todo frame possa passar por um still de filme de cinema."
- **Estilo de marca:** "Compare cada still com style_guide.md: paleta (hex), tipografia, textura. Liste desvios."
- **Som:** `node engine/tools/check.mjs` (LUFS) + "liste cada cue e a palavra/beat que o justifica; marque os que estão 'mais ou menos'."
