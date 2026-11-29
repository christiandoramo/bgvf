# 🎬 MOTION STUDIO — pack completo para o seu agente virar um criador de vídeo profissional

Vídeos **motion graphics, explainers, shorts, intros, canais dark e cinemáticos** feitos **só com código**: o agente (Claude, ChatGPT, Codex, Gemini, Cursor, opencode…) escreve um `index.html`, um navegador headless captura cada frame, o ffmpeg monta o MP4 e **o som é sintetizado junto** (música + efeitos nos beats, −14 LUFS). Nada de modelo de vídeo, nada de assinatura, **100 % offline e determinístico**.

> Baseado no estudo "How to build motion design studio with Opus 5.5" (@0xMovez) e na análise do curta de anime `0xCodez/leviathan`. **O prompt é 10 % do vídeo; os outros 90 % são o harness** — este pack é o harness.

## ⚡ Começo em 3 minutos
```bash
# 1) preparar (uma vez)             Windows: .\setup.ps1      Mac/Linux: ./setup.sh
# 2) abrir o seu agente DENTRO desta pasta  (claude / codex / gemini / opencode / Cursor…)
# 3) colar o MASTER_PROMPT.md e pedir o vídeo em linguagem simples:
#    "Faz um short 9:16 de 45 s sobre por que o Mar Morto faz a gente boiar. Estilo explainer vetor plano, voz grátis em português."
```
Claude Code: use `/video <pedido>`. Sem terminal/pasta (ChatGPT comum)? → **modo Lite**: `prompts/12-lite-chat.md`.

**Teste rápido do ambiente** (sem agente): `cd engine && node tools/doctor.mjs && node tools/render.mjs ../examples/01-reel-9x16 --draft` → `examples/01-reel-9x16/out/draft.mp4`.

## O que tem aqui
```
AGENTS.md            ← a LEI do agente (contrato de render, fluxo com portões, loop de crítica) [CLAUDE.md / GEMINI.md / .cursor / copilot apontam para ele]
MASTER_PROMPT.md     ← o que você cola no agente (PT)  ·  MASTER_PROMPT.en.md (EN)
engine/              ← o motor
  runtime/           motion.js (molas, ruído, IK) · draw.js (texto digitado, personagem, FX, câmera) · synth.js (música+SFX) · stage.js (cenas, seek, player)
  tools/             render · snap · check · audio · new · bundle · doctor · fetch-fonts · voice.py · align.py · beats.py
  lite/              lite-template.html (mini-motor de arquivo único p/ chat sem pasta)
  templates/         projeto + style_guide + shotlist + review_log
prompts/             13 prompts prontos: 1 linha · marca · spec XML · briefing de diretor · explainer vetor plano · anime kaiju · canal dark · intro · short · crítica · referência · Lite · variações
presets/             10 estilos prontos (paleta, tipografia, movimento, som, banidos, receita)
docs/                conceito · workflow · movimento · som · voz/roteiro · crítica · formatos · pegadinhas · estudo · modo sem shell · anime
agents/              como usar em Claude Code, ChatGPT (GPT personalizado pronto), Codex, Gemini, Cursor/Windsurf/Copilot, opencode/Ollama
examples/            01 reel 9:16 · 02 explainer vetor plano (com personagens) · 03 sting de anime · 04 modo Lite
.claude/             comandos /video /critique /render + skill motion-reel
projects/            seus vídeos
```

## Os três modos
| modo | o agente… | resultado |
|---|---|---|
| **A · Estúdio** | roda comandos | MP4 final com som, folha de contato, crítica automática |
| **B · Entrega** | escreve arquivos, sem navegador | você roda 2 comandos para renderizar |
| **C · Lite** | só conversa | 1 `.html` → abre no navegador, ouve, **grava WebM** |

## O que o motor faz (testado)
- ✅ `seek(t)` determinístico (o `check` reabre o mesmo frame e compara o hash) · molas de forma fechada · tempo "em dois" · câmera que deriva.
- ✅ Texto **digitado** (1.45× → assenta 0.18 s), X vermelho em 2 traços, cartão de data, manchete, wipe splat, personagem plano com **braços IK**, **andar sem escorregar**, ícones desenhados, halftone, tinta de pressão variável.
- ✅ FX de anime: céu/cumulus em cel, mar, linhas de velocidade, onda de choque, relâmpago, faíscas, letterbox.
- ✅ Som: 25 efeitos + 6 estilos de música sintetizados, reverb, ducking sob a voz, **loudnorm de 2 passadas = −14,0 LUFS** (medido).
- ✅ Render: rascunho (≈ 15 s de vídeo em ~9 s), final **60 fps com motion blur** (`tmix`), formatos 9:16/1:1/16:9 da mesma linha do tempo.
- ✅ Qualidade automática (`check`): erros de JS, APIs proibidas, determinismo, quadros vazios, bordas pretas, **saltos não planejados**, **quadro parado > 1 s**, cues, LUFS.

## Limites honestos
- **Canvas 2D ≠ anime de longa-metragem.** O `examples/03` é o teto do 2D puro; o curta de 83 s do prompt exige a rota three.js (`docs/10-anime-kaiju.md`).
- `D.character` faz personagem de lado/de frente (de pé, andando, sentado); costas/3-4 precisam ser desenhados à parte.
- **Voz:** `voice.py`/`align.py` exigem pacotes Python (edge-tts/kokoro/faster-whisper) e **não foram executados contra os serviços** nesta construção (só a lógica de cortar pausas foi testada). ElevenLabs precisa de chave em `.env`.
- O **preview no navegador** não mistura a voz (só o render).
- O segundo link do X do estudo (`…2117987052419428576`) não pôde ser lido (erro 402).
- Rota de modelos de imagem/vídeo/voz (ComfyUI etc.) fica para depois, por decisão sua.

## Requisitos
Node ≥ 18 · ffmpeg · Chrome/Chromium (o `setup` baixa se faltar) · Python 3 opcional (voz/beats). Windows, macOS ou Linux.

## Licenças
Código do pack: use e modifique livremente. Fontes: Google Fonts (licenças abertas, baixadas por `fetch-fonts`). Música/efeitos: **sintetizados**, sem direitos de terceiros. Créditos do estudo e dos autores citados em `docs/08-estudo-e-referencias.md`.
