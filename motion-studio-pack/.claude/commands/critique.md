---
description: Passada de crítica de um projeto (folha de contato + strip + phone + check) com nota 1–10 em 7 eixos
argument-hint: <nome do projeto em projects/ ou examples/>
---
Projeto: $ARGUMENTS

1. `cd engine` e rode: `node tools/snap.mjs $ARGUMENTS --every 0.5`, `node tools/snap.mjs $ARGUMENTS --phone` e `node tools/check.mjs $ARGUMENTS`.
2. **Leia** (ferramenta Read) `out/review/contact.png` e `out/review/phone.png` do projeto, e se houver ação rápida, gere `snap --strip <t> --n 12` e leia também.
3. Seja um diretor de motion **duro**: nota 1–10 em gancho (2 s), legibilidade a 360 px, movimento, variedade, composição, fidelidade ao estilo (`docs/style_guide.md`), sincronia do som.
4. Liste os **3 maiores problemas com timestamp** (caçando: texto estourando/cortado, quadros vazios, rostos cobertos, bordas pretas, deslize em vez de mola, rótulos de canto, centralizado-sobre-gradiente, beat morto, gagueira no corte, paleta lamacenta).
5. Conserte, re-renderize **só o trecho** (`render.mjs --from a --to b --draft`), mostre a nova folha e registre em `docs/review_log.md`. Repita até todas as notas ≥ 8.
