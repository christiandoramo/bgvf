# 08 · O estudo e as referências

Base: o artigo **"How to build motion design studio with Opus 5.5 (Full-course)"** de **@0xMovez** (X, 27/set/2026, ~4 mi de visualizações, 29 mil salvamentos), que cataloga os **9 posts** que definiram a tendência após o lançamento do **Claude Opus 5.5 em 22/set/2026** ("desempenho no nível do Fable 5.1 na maioria das tarefas e 40 % mais barato que o Opus 5"). Mais o repositório `0xCodez/leviathan` (curta de anime 83 s). Tudo abaixo foi lido e aplicado neste pack. *(Um segundo link do X (`…2117987052419428576`) não pôde ser lido — erro 402.)*

> Citações do estudo, em português e resumidas; os autores citados mantêm os créditos.

## Os 12 passos do curso → onde estão no pack
| # | passo | no pack |
|---|---|---|
| 01 | Pixels — o modelo escreve um programa, não um vídeo | `docs/00` |
| 02 | Setup (Node 22+, ffmpeg, Python, Playwright, skills, CLAUDE.md de regras) | `AGENTS.md`, `engine/`, `setup.*`, `doctor` |
| 03 | One-liner (showreel) | `prompts/01` |
| 04 | Marca (URL, assets reais, música) | `prompts/02` |
| 05 | Referência (nomeie um look, alimente um frame) | `prompts/11`, `presets/` |
| 06 | Spec (lista de estados, não vibe; XML) | `prompts/03`, `prompts/05` |
| 07 | Engine `seek(t)` (route A) | `engine/runtime/*`, `tools/render.mjs` |
| 08 | Molas (movimento caro) | `docs/02`, `M.spring/track` |
| 09 | Som na grade de beats | `docs/03`, `Synth`, `beats.py` |
| 10 | Briefing de diretor (overnight) | `prompts/04` |
| 11 | Crítica (o agente vê os próprios frames) | `prompts/10`, `docs/05`, `check/snap` |
| 12 | Ship (formatos, skill, serviço) | `docs/06`, `.claude/skills/motion-reel`, `prompts/02` |

## Os 9 posts (resumo do que cada um provou)
| autor | peça | nível | lição |
|---|---|---|---|
| Stephan Livera · Himanshu · Rob Hallam | showreel 15 s "vá com tudo" | L1 | o motor funciona; **o som foi sintetizado junto** (não em pós) |
| Tony Dinh (TypingMind) | reel de produto em < 30 min (US$ 1.000+ numa agência) | L2 | URL + "assets reais" + "precisa ter música" |
| @achxvi (Pocketsflow) | mascote falante com ElevenLabs, 15–45 min; vende como serviço | L2 | chave em `.env`; voz + mascote = serviço |
| @twoclipping · @verbove (MakerMap) · NFT_Chen | UI morph (907 mil views, 19 mil salvamentos) e editor de cartoons | L3 | spec XML; "uma forma, nunca corta"; UI como cenário de filme |
| @oozn | vida do Steve Jobs (Remotion+SVG, 23 transições, 120 BPM) | L3 | trilha sintetizada em Node sustenta 2 min |
| Vox | "Letra miúda" (história + frames + música, tudo JS) | L3 | polimento segundo a segundo contra a música |
| Donald Jewkes | "Claude Pop" 142 s, 2,1 mi views; 9,5 mil car. ditados, ~12 h | **L4** | gerar-e-traçar; briefing = contratar equipe |
| @pradeepXkapoor ("Pip") | robô, briefing de 19 mil car. | L4 | personagem com *identity lock* |
| Pleometric | re-roda o briefing do Donald com galeria PC-98 | L4 | **sua biblioteca é uma referência que ninguém copia** |
| @mablesjoseph | curta aquarela 45 s: **163 chamadas, ~6¾ h** | — | **não foi one-shot**; iteração é o método |
| DrEW | peça de lançamento 1,7 mi views, com rodadas de limpeza visíveis | — | idem |

**Contágio de briefing** (dataset *athemeroy/awesome-opus-5-5-videos*): centenas de prompts idênticos → vídeos que riman. Antídoto: referência própria + spec + crítica.

## Repositórios citados (para clonar/estudar)
- Clipe musical: `github.com/JohnHeibel/PDoomVideo` · Starter: `…/ClaudeAnimationBase`
- Canvas em Node: `github.com/buildwithhanif/claude-animation-skill` (plugin: `claude plugin marketplace add buildwithhanif/claude-animation-skill`)
- Framework HTML: `github.com/heygen-com/hyperframes` · React: `remotion.dev/docs/ai/skills`
- Longa: `github.com/WinterArc21/Battle-of-Austerlitz-Film`
- Biblioteca de prompts: `github.com/guanmo-ai/awesome-ai-motion` · Dataset: `github.com/athemeroy/awesome-opus-5-5-videos`
- Code-to-Video Studio (Alex dc): `github.com/alexdcd/code-t…` (link truncado no artigo)
- **Anime:** `github.com/0xCodez/leviathan` (ver `docs/10`)
- Fontes de referência de lançamento: whatships.com · Dribbble motion
- Autor do estudo: movez.substack.com

## Rota C (modelos de imagem/vídeo/voz) — adiada
Você decidiu focar só em código por agora. Quando quiser: ComfyUI local (imagem, áudio, SFX, VFX) como **camada opcional** que gera assets uma vez em `./assets/` e o código os usa como arquivos estáticos (nada gerado durante o render → determinismo preservado). A pasta fica livre para isso: `engine/` aceita `Film.image('assets/x.png')`.

## Sobre "um prompt"
O Thariq (time do Claude Code): "o post diz *one-shot*; o prompt tem 10 mil caracteres com skills, exemplos e chaves." As duas manchetes são meio-verdade: *alguns* clipes saíram de um prompt de 30 palavras; *outros*, de um briefing de 9,5 mil caracteres, uma pasta de skills, duas chaves de API e uma rodada autônoma de 12 h. **Seja honesto com sua audiência sobre qual é qual.**
