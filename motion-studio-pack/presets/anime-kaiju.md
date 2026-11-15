# Preset · Anime teatral / kaiju / mecha

**Sensação:** longa-metragem de anime — enorme, assustador e bonito, **em cores brilhantes** ("blockbuster em cores de anime"). Drama vem de **escala e contraste, nunca de lama**.

## Paleta (alta, saturada, clara)
céu `#2a67e0 → #6db3ff → #d4efff` · mar `#18c0d8 → #0b4fc2` · sombra lavanda dura `#b7b4f0` · luz `#ffffff` · energia ciano `#4fd4ff` · tinta `#14213d` · submarino: ciano luminoso com raios de luz (**nunca preto**). Nada de cinza/lama, nem no momento mais escuro.

## Regras de cel
- **Duas tonalidades por superfície:** cor + sombra dura fria (lavanda-azulada); realce nítido. Sem gradiente suave em personagem.
- Linha de tinta com **pressão variável** (`D.ink`), delicada; fundos em **guache** (sem linha).
- Luz de verão com sombras coloridas + luz-chave separada no personagem.
- Tempo: personagens **em dois** (12 fps, `M.hold(t,12)`), água/FX **em três** (8 fps). Coisas enormes se movem devagar e pesadas. Nada clipa, desliza ou flutua.
- FX desenhados: relâmpago de núcleo branco (`D.lightning`), faíscas (`D.sparks`), ondas de choque (`D.shock`), linhas de velocidade (`D.speedLines`), flash (`D.flash`), letterbox (`D.letterbox`). **Nunca** partículas "algodão".

## Direção
Macro close-ups contra planos gerais gigantes. Ritmo: **tensão quieta → clímax devastador**. Silêncio quase total antes do impacto, depois um golpe colossal.

## Som (`Film.music({style:'cinematic', bpm:70, root:'D'})`)
Drones graves, metais, coro, tímpano; motivo recorrente de **canto de baleia** (`whale`); `creak` (arco), `charge` (carga), `boom` (estrondo sônico), `thunder`, `splash`/mar, e abafado sob a água (`Synth.filter(...,'lp',500)`). Tudo no tempo da imagem.

## O que o Canvas 2D entrega (honesto)
`examples/03-anime-sting`: céu/cumulus em cel, mar em faixas, navios, carga do arpão, onda de choque, subida pelas nuvens, relâmpago, título. É o **teto do 2D puro**. Para mecha com placas sobrepostas, leviatã com pele e fundos guache nível filme → **three.js + cel/tinta/pintura** e equipe de agentes (`docs/10-anime-kaiju.md`).

## Banido (do prompt original)
3D plástico/CGI · blocos "Minecraft" · cara de SVG/vetor (curvas perfeitas, contorno uniforme) · animação web (camadas deslizando, bobbing, easing suave) · sprites colados em cena 3D · "arte de IA" (formas derretidas, flicker, design que muda) · desenho ocidental/realista · amador (poses duras, fundo vazio, lama, clip art, placeholder).
