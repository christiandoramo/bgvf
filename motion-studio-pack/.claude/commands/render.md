---
description: Renderiza um projeto (draft ou final) e roda o check de qualidade
argument-hint: <projeto> [draft|final]
---
Argumentos: $ARGUMENTS

1. `cd engine`. Interprete o 1º argumento como projeto e o 2º como modo (`draft` → `--draft`; `final` → `--final`; vazio → normal).
2. Rode `node tools/check.mjs <projeto>` **antes**; se falhar, mostre a saída e corrija.
3. Rode `node tools/render.mjs <projeto> [--draft|--final]` (em segundo plano se for o final de mais de 30 s).
4. Rode `node tools/check.mjs <projeto>` de novo (agora com LUFS) e informe: caminho do MP4, duração, resolução, fps, LUFS e qualquer aviso.
