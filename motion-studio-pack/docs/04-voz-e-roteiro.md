# 04 · Roteiro e voz (vídeos narrados)

**A voz decide a duração.** 55–65 s ≈ **190 palavras/min** (≈ 180–210 palavras). Escreva o roteiro **antes** do visual; todo corte, placa e gesto começa numa **palavra real**.

## Estrutura de roteiro (explainer 60 s)
1. **Gancho em 2ª pessoa que vira o que o espectador assume** ("Você acha que… ✗"), encenado literalmente.
2. **Aposta em uma linha chocante e verdadeira** (número/comparação).
3. **Sujeito revelado** (nome) → 4. **origem** (lugar, data) → 5. **tipos/partes** → 6. **"Então como funciona?"** → 7. **mecanismo** (2–3 lugares + contador) → 8. **consequências** (reações) → 9. **reviravolta que fecha o gancho** → 10. **pergunta ao espectador**.
Cada frase muda a ideia → **corte seco**. Frases curtas (6–12 palavras). Palavras concretas > abstratas. Sem "olá pessoal".

## Fatos
Todo número/data/nome precisa de **fonte verificável**. Se o agente tem busca na web, use-a e anote a fonte no `shotlist.md`; senão, **só use o que tiver certeza** e escreva "aprox." quando for o caso. Fatos errados destroem um canal de explicativos.

## Gerar a voz
```bash
python engine/tools/voice.py roteiro.txt --provider edge --voice pt-BR-AntonioNeural --out projects/NOME/voice.wav --target 60
```
| provedor | custo | qualidade | requisito |
|---|---|---|---|
| **edge** (edge-tts) | grátis, sem chave | boa | `pip install edge-tts` (precisa de internet) |
| **kokoro** | grátis, 100 % local | boa | `pip install kokoro soundfile` (lang `p` = pt-BR: `pf_dora`, `pm_alex`, `pm_santa`) |
| **elevenlabs** | pago | máxima | `ELEVENLABS_API_KEY` em `.env` (**nunca no prompt**) |

O script: gera uma tomada → **corta pausas > 0.24 s para 0.16 s** → (opcional) ajusta o tempo ao alvo com `atempo` (fique em 0.9–1.15; se fugir, reescreva o roteiro). Escolher a voz: compare pitch mediano (`pyin`) e timbre (MFCC) contra um clipe do narrador que você quer imitar *no estilo* (não clone voz de pessoa real sem autorização).

## Timestamps de palavra
```bash
python engine/tools/align.py projects/NOME/voice.wav --lang pt --out projects/NOME/
```
Gera `words.js` → no HTML: `<script src="words.js"></script>` e
```js
const at = (w, n = 1) => WORDS.filter(x => x.w === w)[n - 1].start;   // n-ésima ocorrência!
Film.scene(at('afunda'), at('mortal'), …);  Film.cue(at('afunda'), 'pop');
```
**Pegadinha:** palavras repetidas ("e", "isso", "você") — use a n-ésima ocorrência, senão o corte cai na linha errada. `w` vem normalizado (minúsculo, sem acento: `voce`, `agua`). Confira no `check.mjs` (saltos não planejados) e olhando a folha de contato.

## Locução no filme
`Film.voice('voice.wav', {start: 0})` — entra no render e o mix faz *ducking* da música. A música sintetizada fica em ganho 0.28 com voz (≈ −11 dB sob ela). Defina `Film.config({dur})` = duração da voz + 1.5 s de respiro final.

## Legendas
Não queime legenda genérica. Se precisar, exporte SRT à parte a partir de `words.json` (agrupe 3–6 palavras) ou deixe a legenda automática da plataforma.

## Checklist de roteiro
- [ ] gancho vira a suposição · [ ] número chocante verdadeiro · [ ] cada frase muda a ideia · [ ] mecanismo claro com contador · [ ] reviravolta amarra ao gancho · [ ] última linha é pergunta · [ ] fatos verificados · [ ] 180–210 palavras (60 s)
