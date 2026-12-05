# Especificação de Direção de Arte PS1/32-bit (`PS1_STYLE_SPEC`)

Este documento traduz as referências visuais clássicas colocadas pelo criador em `asset-vault/inspiration and examples/` (*Resident Evil PS1*, *Digimon World 2* e *Silent Hill PS1*) em **parâmetros técnicos mensuráveis** para os nossos modelos **100% originais e procedurais** da **Branch Garden Video Factory** (`Three.js` + `@remotion/three`, sem Blender e sem uso de assets de terceiros protegidos por direitos autorais — `D-019` e `D-024`).

---

## 1. Benchmark Técnico Extraído das Referências

| Referência (estudo apenas) | Geometria observada | Textura / Atlas UV | Lição visual-chave para a fábrica |
| :--- | :--- | :--- | :--- |
| **Resident Evil (PS1)** — personagem humanoide | `377 vértices` · `685 faces` · `717 UVs` | `256×256` RGBA (`CHAR11.png`, atlas único) | Membros articulados em prismas facetados/afilados (nunca cilindros lisos ou cubos genéricos); toda a expressão facial, dobras de roupa, bolsos, cinto e cadarços vêm **pintados em pixel-art nítido no atlas UV** com sombreamento embutido (*baked AO/shading*). |
| **Digimon World 2 (PS1)** — criatura estilizada | `395 vértices` · `651 faces` · `515 UVs` | `128×256` RGBA (`MetalGreymonPS1_W2_Tex.png`) | Silhueta angular forte com orçamento compacto (`~400–650 faces`), painéis/rebites desenhados na textura e **planos finos com recorte alfa (*alpha-cutout*)** para elementos irregulares (asas rasgadas, tufos de cabelo, espinhos). |
| **Silent Hill (PS1)** — prop de inventário | `89 vértices` · `44 faces` · `34 UVs` | `256×256` RGB (`TIM00.png`, sheet multi-item) | Até uma caixa de `44 faces` parece perturbadora e tangível quando usa **texturas sujas, granuladas, com manchas, rótulos desgastados e dithering** em paleta dessaturada de terror — em vez de cores chapadas. |

---

## 2. Regras Técnicas para Nossos Assets Originais (`BG001` e `BG003`)

Ao criar ou refinar modelos procedurais em `src/cli/assets/build-3d.mjs` e texturas em `src/cli/assets/build-textures-svg.mjs`:

1. **Orçamento Poligonal Autêntico (PS1):**
   - **Props simples** (caixas, chaves, lanternas, telefones, maçanetas): `32–140 faces`.
   - **Personagens / Mascote / Entidades:** `300–700 faces`, com membros segmentados e afilados (cabeça facetada, torso em trapézio, antebraços/pernas articulados com cotovelo/joelho visíveis), sem suavização de normais (*Gouraud/flat facetado*).
   - **Cenários modulares** (corredores, portas, armários, quintal): `150–500 faces` por módulo, com batentes, rodapés e venezianas reais na silhueta.
2. **Texturização "Pintada" com `NearestFilter` (`128×128` a `256×256`):**
   - Toda superfície visível em close deve mapear um **atlas UV `128×128` ou `256×256`** com `minFilter = NearestFilter`, `magFilter = NearestFilter` e `generateMipmaps = false`.
   - **Sombra e sujeira embutidas na textura (*baked grime & folds*):** escurecer cantos, costuras, bordas de porta, dobras de roupa e rodapés diretamente nos pixels da textura (com dithering Bayer 4×4 e ruído orgânico controlado por seed fixa).
   - **Sem brilho plástico PBR:** usar `MeshLambertMaterial` ou `MeshStandardMaterial` com `roughness: 1.0`, `metalness: 0.0` (exceto metais muito contidos com `roughness >= 0.72`) e `flatShading: true`.
3. **Planos `alphaTest` para Silhuetas Expressivas:**
   - Cabelo, gola, folhas, frestas, sombras de teia ou detalhes finos devem usar planos leves com `alphaTest: 0.5` e textura pixelada (técnica de *Digimon World 2* / *RE1*), evitando centenas de polígonos desnecessários.
4. **Paleta de Horror / Mistério Tático (`BG-150`):**
   - Base fria e sombria (ardósia, marinho profundo, ocre sujo, ferrugem, concreto manchado) contrastando com um único ponto focal quente ou ameaçador (`âmbar de fresta`, `vermelho de emergência`, `verde/ciano de CCTV`).
   - Neblina exponencial curta (`FogExp2`) nos corredores para fundir o fundo no escuro à moda *Silent Hill*.
5. **Restrição Legal Absoluta (`D-024`):**
   - Modelos e texturas de jogos comerciais em `asset-vault/inspiration and examples/` são **apenas estudo visual**. Todo `.glb` e `.png` usado nos vídeos finais deve ser 100% original (gerado por nossos scripts em `src/cli/assets/`) ou possuir licença comercial explícita (`CC0`/`CC-BY` auditada) registrada em `asset-vault/registry/asset-registry.json`.

