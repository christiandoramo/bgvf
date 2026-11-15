# 05 · Crítica: o checklist do diretor duro

Complementa `prompts/10-passada-de-critica.md` (o prompt) com a **lista de caça** e **como medir**.

## Os 7 eixos (nota 1–10; pare só quando todas ≥ 8)
| eixo | pergunta | como ver |
|---|---|---|
| **Gancho (2 s)** | o 1º frame já prende? tem a imagem mais forte? | `snap --times 0,0.5,1,1.5` |
| **Legibilidade (celular)** | lê a 360 px de largura? zona segura? | `snap --phone` |
| **Movimento** | molas, massa, nada deslizando, sem frame morto | `snap --strip T --n 12` + `check` |
| **Variedade** | algo novo a cada 2–4 s? técnica diferente por plano? | `contact.png` |
| **Composição** | hierarquia clara? foco? respiro? | `contact.png` |
| **Estilo/marca** | bate com `style_guide.md` (hex, tipografia, textura)? | comparar com referência |
| **Som** | cada cue ancorado? mix −14 LUFS? silêncio antes do impacto? | `check` + ouvir |

## Lista de caça (procure ATIVAMENTE)
**Texto:** transborda/corta · borrado por escala · fonte errada (carregou?) · pouco contraste · menor que 40 px em 1080 de largura.
**Imagem:** quadro vazio · rosto/objeto-chave coberto · borda preta · algo cortado pela borda · elemento flutuando sem sombra de contato · sobreposição acidental.
**Movimento:** deslize linear · entrada por fade · tudo parado > 1 s · cortes gaguejando (1 frame fora) · overshoot demais em tipografia · peças girando sem pivô.
**Marca de "vídeo de IA":** rótulos/molduras de canto · glow em UI · centralizado-sobre-gradiente · partículas genéricas · logo no fim sem história.
**Estilo:** paleta lamacenta · acento demais · gradiente roxo genérico · sombra suave onde devia ser plana.
**Som:** efeito "mais ou menos" no tempo · música cobrindo voz · pico de volume · sem silêncio antes do impacto.
**Fatos:** número/data sem fonte.

## Ferramentas de medição
| ferramenta | pega |
|---|---|
| `check.mjs` | erros de JS · APIs banidas · **não-determinismo** (e fontes que carregam tarde) · quadros vazios · bordas pretas · **saltos não planejados** · **quadro parado > 1 s** · cues fora da duração · LUFS |
| `snap --strip` | pops, overshoot, 1 frame fora |
| `snap --phone` | legibilidade |
| `ffmpeg -stream_loop 1 -i out/final.mp4 -c copy out/loop_check.mp4` | emenda do loop |
| render duas vezes o mesmo trecho → `md5` igual | determinismo ponta a ponta |

## Como corrigir sem reescrever tudo
1. Anote os 3 piores com timestamp. 2. Edite **só** a(s) cena(s). 3. `render.mjs --from a --to b --draft`. 4. Nova folha. 5. Repita. 6. Registre em `docs/review_log.md`.

## Postura
Seja **um diretor de motion duro, não um autor orgulhoso**. Se um frame não passaria como still de um estúdio, ele não passa. Declare o que **não** conseguiu verificar.
