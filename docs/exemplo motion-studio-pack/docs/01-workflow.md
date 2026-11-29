# 01 · Workflow com portões

Os portões existem porque a **ordem barata → cara** economiza horas: erros de ideia custam segundos para consertar num shotlist e minutos num render final.

```
INPUTS → PLANO(roteiro+shotlist+style) → [OK do usuário] → STILLS → RASCUNHO → POLIMENTO+CRÍTICA → SOM → FINAL → ENTREGA
```

| portão | entrega | critério de passagem | custo |
|---|---|---|---|
| **1 Inputs** | respostas do usuário (ou 3 ângulos propostos) | tema, duração, formato, estilo, voz, música, idioma, referência definidos | segundos |
| **2 Plano** | `docs/style_guide.md`, `docs/shotlist.md` (+ roteiro) | usuário aprovou (ou 10 min sem resposta) | minutos |
| **3 Stills** | `out/review/contact.png` | sem texto estourando, vazios, rostos cobertos, bordas pretas | segundos |
| **4 Rascunho** | `out/draft.mp4` (0.5×, 24 fps, com áudio) | ritmo bom; cortes nos beats; sem frame morto | ~10 s por 15 s de vídeo |
| **5 Crítica** | `docs/review_log.md` | ≥ 3 rodadas; **todas as notas ≥ 8** | minutos |
| **6 Som** | cues + mix | `check.mjs` verde, ≈ −14 LUFS; cada cue ancorado | minutos |
| **7 Final** | `out/final.mp4` (60 fps, sub 4, CRF 16) | `check.mjs` verde | ~5 min por 15 s |
| **8 Entrega** | final + poster + contact + README | descreve o que melhorar | — |

## Comandos por portão
```bash
cd engine
node tools/new.mjs meu-video --preset explainer --format 16:9 --dur 60     # portão 2 (cria docs/ + index.html)
node tools/snap.mjs projects/meu-video --every 0.5                          # portão 3
node tools/render.mjs projects/meu-video --draft                            # portão 4
node tools/check.mjs projects/meu-video                                     # portões 5–7
node tools/render.mjs projects/meu-video --from 12 --to 16 --draft          # re-render só do trecho
node tools/render.mjs projects/meu-video --final                            # portão 7
node tools/snap.mjs projects/meu-video --times 4.2                          # portão 8 → out/review/still_4.20.png (copie para out/poster.png)
```

## Regras de ouro do fluxo
- **Mostre o shotlist antes de codar.** "REJEITOU = reescreva a lista de planos, **não** o código."
- **Rascunho em meia resolução** para acertar ritmo; polimento depois.
- **Uma sessão por marca/série**: o motor, o sintetizador e o export já existem na 2ª peça — sai bem mais rápido.
- **Formatos de uma linha do tempo só:** escreva com `Film.layout()`; exporte 9:16, 1:1 e 16:9 (reenquadre tipo/UI, nunca corte um 16:9 para vertical).
- **Vídeos longos (> 60 s):** divida por capítulos (`chNN`), escreva `docs/ANIMATION_GUIDE.md` antes, e se o agente tiver subagentes, um por capítulo; uma linha do tempo costura (ver `prompts/04`).
- **Duração pela voz:** 55–65 s ≈ 190 palavras/min. O áudio manda; o visual se ajusta.

## Estrutura de arquivos de um projeto
```
projects/meu-video/
  index.html          # o filme (Film.scene…)
  docs/ style_guide.md · shotlist.md · review_log.md
  voice.wav · words.js · beats.js      # se houver voz/beats
  assets/                              # imagens reais (se necessário)
  out/ silent.mp4 · final.mp4 · draft.mp4 · audio/ · review/ (contact.png, strip.png, phone.png)
  README.md
```
