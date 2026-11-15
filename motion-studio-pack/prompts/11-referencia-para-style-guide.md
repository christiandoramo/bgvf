# 11 · Referência → style guide → shotlist (nomeie um look, alimente um frame)

Sem referência, o modelo cai no padrão: **texto centralizado, fundo em gradiente, tudo com fade, logo no fim**. Rexan Wong passou por dezenas de clipes virais e achou o mesmo: **nomear um estilo vence descrevê-lo**, e um frame/vídeo de referência dá ao modelo **ritmo, tipografia e transições para copiar**.

| você dá | você diz |
|---|---|
| **Um frame** | screenshot de um frame que ama; diga o que pegar (paleta, tipo, grão) e o que NÃO pegar (assunto) |
| **Um vídeo** | arquivo/link; peça para extrair frames com ffmpeg e descrever o ritmo plano a plano ANTES de codar |
| **Uma biblioteca** | pasta de imagens/trabalhos seus; peça um `style_guide.md` primeiro. **Sua biblioteca é referência que ninguém copia.** |
| **Fontes** | whatships.com (vídeos de lançamento), Dribbble motion, filmes de lançamento dos concorrentes |

```
ref.mp4 ou pasta → frames/ (ffmpeg fps=2) → style_guide.md (paleta, tipo, ritmo) → shotlist.md (por beat) → SEU OK → código
                       REJEITOU = reescreva a LISTA DE PLANOS, não o código
```

## Prompt
```text
Referência: ./refs/lancamento.mp4 (e ./refs/frames/*.png)

1. Extraia um frame a cada 0,5 s com ffmpeg:  ffmpeg -i refs/lancamento.mp4 -vf fps=2 refs/frames/f_%03d.png   Estude-os.
2. Escreva ./projects/NOME/docs/style_guide.md: paleta (hex), tipografia (família, peso, tracking), duração dos planos, tipos de transição, movimentos de câmera, textura/grão, como o texto entra.
3. Escreva ./projects/NOME/docs/shotlist.md para um vídeo de [DURAÇÃO] s sobre [ASSUNTO] NESSE estilo. Tome a GRAMÁTICA da referência (ritmo, tipo, transições), nunca o conteúdo, logos ou personagens.
4. Mostre os dois arquivos. ESPERE meu OK antes de qualquer código.
```

## Notas
- O Pleometric sugeriu p5.js e o Opus preferiu escrever o **próprio renderizador de papel**. Quando há referência, **deixe o modelo escolher a técnica**; especifique o look e as restrições, não a biblioteca (a menos que precise de um framework para reutilizar).
- **Mostra:** por que a maioria dos vídeos "de um prompt" se parece — e como referência + spec + componentes resolvem.
- Extrair frames no Windows: `ffmpeg -i refs\lancamento.mp4 -vf fps=2 refs\frames\f_%03d.png` (crie a pasta antes).
