# Preset · Explainer em vetor plano (estilo canal de animação infográfica)

**Sensação:** lugares ilustrados completos, personagens de cabeça grande encenando a fala, texto só em placas/quadros, ritmo de corte a cada 2–4 s.

## Paleta (apagada)
| papel | hex |
|---|---|
| céu / azul-cinza empoeirado | `#a9bccb` · claro `#c6d3dd` |
| verde-azulado ardósia (água, quadro) | `#3d6b75` · sombra `#33585f` |
| bege quente (areia, chão) | `#e8d5b7` · sombra `#d9c3a0` |
| azul-marinho (fundos de aposta) | `#243b55` |
| roxo suave | `#8b7bb8` · manchete `#5b3fa6` · engrenagens `#6a4cb6` |
| pele salmão-rosa | `D.SKIN[0..4]` (`#f4a98f` … `#8d5a43`) |
| tinta (texto em quadro branco) | `#2b2d42` |
| X vermelho | `#d62828` · cartão de data (ícone) `#f4a261` · manchete laranja `#e2552f` |

## Regras visuais
- **Sem contornos.** Formas chapadas + **uma** sombra plana levemente mais escura por forma.
- Cabeças grandes, olhos de ponto, bochecha rosada. Rostos piscam 0.14 s a cada ~3.4 s; cabeça acena ±0.035 rad.
- Cenas = **lugares completos** (praia, laboratório, rua, sala de aula, palco), com placas/telas **em branco** onde o texto vai.
- Câmera sempre deriva 2–4 % ou faz pan; limite a câmera às bordas da cena.

## Texto
Montserrat 800, **digitado** a 26–34 letras/s (`D.typed`; cada letra 1.45× e 0.7em à direita → assenta em 0.18 s). Tinta `#2b2d42` em branco. **Só em coisas do mundo.** Manchete: caixa-alta branca 92–96 px (`D.headline`). Data: cartão 330×120 topo-esquerdo (`D.dateCard`). Ideia errada: X vermelho (`D.xmark`).

## Movimento
Coisas chegam com mola/esmagamento/puff — **nunca fade**. Wipe de splat branco 0.2 s entra / 0.2 s sai entre seções (`D.splat`). Corte seco quando a frase muda a ideia. Andar: `D.character({walk})` + `D.walkX`.

## Som
`Film.music({style:'doc', bpm:100, root:'D', scale:'major', gain:.5})`; com voz: música 10–11 dB abaixo (automático). `key` nas placas, `whoosh` nos wipes/quedas, `pop` em ícones/placas, `stamp`+`hit` no X vermelho, `ding` em checks.

## Banido
Contornos · UI de motion-design flutuando sobre a arte (editores de código, cartões de vidro, checklists) · emoji · legendas queimadas · logo de canal · quadro parado > 1 s · personagem que não se mexe.

## Estrutura de 60 s
Ver `prompts/05-explainer-vetor-plano.md` (gancho → apostas → sujeito → origem → tipos → "então como funciona?" → mecanismo → consequências → virada → pergunta).
