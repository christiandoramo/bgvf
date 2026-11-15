# 10 · Anime / kaiju: o que dá para fazer, e como (análise do repositório `leviathan`)

> **Resumo honesto.** O curta `0xCodez/leviathan` (83 s, 39 planos, 1920×1040, 24 fps) **não é Canvas 2D**: é **three.js r170 (WebGL2) com passes customizados** que fazem o 3D parecer cel/guache, feito por **uma sessão diretora + equipes de agentes paralelos** com uma **bíblia de produção** (`CONTRACT.md`). Este pack entrega a base (cenas, som, render, checagem) e o teto do Canvas 2D (`examples/03-anime-sting`); o "nível longa" exige a rota three.js descrita abaixo.

## Como o leviathan faz o visual "2D desenhado" (pipeline)
Ordem dos passes: **shadow → reflection → main (MRT) → paint → ink → water → atmosphere → overlay → bloom → grade**.
1. **Sombra/reflexo:** shadow map só para personagens, luz feita à mão (não física); câmera espelhada para reflexo da água.
2. **Main:** escreve cor + buffer de dados (normal em view-space, profundidade, **ID de material**).
3. **Paint:** filtro **Kuwahara** sensível à profundidade, **só nos pixels de fundo** → textura de guache.
4. **Ink:** linha só nos pixels de personagem, com arestas por **ID + profundidade + normal** e ruído de pressão (traço inked à mão).
5. **Água:** mar em espaço de tela de escala de km (swell, cristas, reflexo, brilho, espuma).
6. **Atmosfera:** névoa, spray, raios de luz. 7. **Overlay:** energia/relâmpago/água. 8. **Bloom + grade** high-key + grão.
- **Geometria 3D por baixo do desenho:** o arqueiro = placas convexas de armadura com linhas de painel projetadas; o leviatã = superfície **skinned** dobrável com pele procedural.
- **Tempo de anime:** personagens a **12 desenhos/s**, água/FX a **8** ("on twos and threes").
- **Frames como função pura do tempo** → render em qualquer ordem e **retomável** (segmentos).
- **Áudio:** `OfflineAudioContext` (metais, cordas, drones, canto de baleia, arco, estrondo, trovão, mar), cues em `src/shots.js`.

## IDs de material (regra do CONTRACT)
`0` = pintado (fundo) · `1–99` = cel **com** tinta · `100+` = cel **sem** tinta. Peças vizinhas **precisam de IDs diferentes** para a tinta cair nas bordas das placas. FX com tinta usam 60–99; sem tinta 100+.

## O `CONTRACT.md` como template de produção (reutilize!)
Seções: **Direção de arte** · **História** (beats) · **Designs** (arqueiro, leviatã, navios) · **Planos** (tabela de 39: id, tempo, set, dono, ação de referência) · **Sets e escala** · **Departamentos e donos de arquivo** · **Câmeras e looks** (função por plano) · **APIs** · **Como rodar/checar**.
Regras que valem ouro:
- **Set ativo único:** cada departamento põe `visible=false` nos seus grupos quando o set não está ativo.
- **Distância ≤ 8000 m** da câmera (use névoa para "colar" distâncias).
- **Determinismo:** tudo função de `state.t`/CUES; RNG com semente; nunca `Math.random`.
- **Dono de arquivo:** cada departamento edita só os seus; **nunca "conserte" arquivo que não é seu — peça no relatório**.
- **Escala (m):** arqueiro ~110 · leviatã ~900 · navios ~300 · água em y=0.
- **Gate de qualidade:** comparar cada still com o quadro de referência (composição, lente, câmera), render de stills com `tools/snap.mjs`, `tools/check.mjs 40`, salvar o melhor still em `out/<dept>/latest/`.
- **Orçamento de frame:** ~0,4 s por frame a `--scale 2`.
Departamentos: archer · world · monster (leviatã) · ships · under (submarino) · energia (FX) · água (FX) · som.

## Três níveis de entrega para o seu prompt de 83 s
| nível | o que é | esforço | quando |
|---|---|---|---|
| **A · Sting 2D** | 10–15 s no motor Canvas 2D (`examples/03`) | 1 sessão (~30–60 min) | teaser/trailer/intro de canal |
| **B · Curta 2D em camadas** | 83 s com paralaxe em camadas, silhuetas de mecha/leviatã desenhados em código (poligonal com sombra lavanda), fundos em guache procedural (manchas + grão), FX desenhados | várias sessões, subagentes por capítulo | quando "bom, estilizado" basta |
| **C · three.js + cel/tinta/pintura** | o que o repo faz: modelos 3D proceduralmente construídos + passes de ink/paint/água | equipe de agentes + dias de iteração | nível longa-metragem |

**Para C**, comece **clonando `0xCodez/leviathan`** (MIT) como base de estudo/motor 3D, adapte o `shots.js`/`CONTRACT.md` ao seu roteiro, e use as regras de `AGENTS.md` do pack (loop de crítica, determinismo, stills) sobre ele.

## Receita do nível A/B no motor do pack
- **Céu:** `D.sky` (gradiente em 3 paradas) + `D.cumulus` (cel de 2 tons; **proporção**: `s` 90–200 para planos gerais) · **Mar:** `D.sea` (faixas + linhas de onda em 8 fps) · **Navios:** função própria (casco, contêineres corrugados multicor, torre branca; ver `ship()` em `examples/03`).
- **FX:** `D.speedLines`, `D.shock`, `D.lightning` (núcleo branco), `D.sparks`, `D.flash`, `D.letterbox`. Tudo **em dois/três** (`M.hold`).
- **Câmera:** `D.driftCam` e `D.cam` (zoom, pan, shake `M.shake` curto no impacto).
- **Escala:** coisas enormes passam devagar, com sombra projetada no mar e navios minúsculos ao lado (o "colossal shadow").
- **Submarino:** gradiente ciano-luminoso, raios de luz (triângulos translúcidos animados), rocha em polígonos dentados, peixes/silt como partículas **desenhadas** (traços), superfície ondulante vista de baixo (`D.sea` invertido). **Brilhante, nunca preto.**
- **Som:** `cinematic` + `whale` como motivo recorrente + `creak`/`charge`/`boom`/`thunder`; **silêncio antes do impacto**; submarino abafado (`Synth.filter(buf,'lp',500)` num stem dedicado).
- **Honestidade:** não prometa "100 % indistinguível de anime de cinema" no nível A/B. Diga o que está estilizado.

## Loop de crítica específico de anime
Renderize **stills de planos aleatórios** e compare com a lista *IT MUST NOT LOOK LIKE* (3D plástico · blocos Minecraft · cara de SVG · animação web · sprites colados · arte de IA · estilo ocidental/realista · amador). **"Não pare até que todo frame passe por um still de longa."** → nota ≥ 8 em todos, ou registre honestamente o que ficou aquém.
