---
description: Cria um vídeo do zero com o Motion Studio (inputs → plano → stills → rascunho → crítica → som → final)
argument-hint: <pedido: tema, duração, formato, estilo, voz>
---
Use o **Motion Studio**. Leia `AGENTS.md` e `docs/api.md` (se ainda não leu nesta sessão), rode `node engine/tools/doctor.mjs` e siga o fluxo com portões do `AGENTS.md` §2.

Pedido do usuário: $ARGUMENTS

Regras para esta rodada:
1. Se faltar algo essencial (tema, duração, formato, estilo, voz, música, idioma, referência), pergunte **de uma vez, curto**. Se só houver tema, sugira 3 ângulos chocantes e VERDADEIROS (verifique os fatos).
2. Escolha o preset em `presets/` e o exemplo mais próximo em `examples/`; crie o projeto com `node engine/tools/new.mjs <nome> --preset … --format … --dur … --bpm …`.
3. Escreva roteiro (se narrado), `docs/style_guide.md` e `docs/shotlist.md`; **mostre e espere o OK** (siga em 10 min sem resposta).
4. Stills → `snap --every 0.5` → **leia o PNG** → corrija. Rascunho `--draft`. Crítica ≥ 3 rodadas (nota ≥ 8 em tudo). `check.mjs` verde. `--final`.
5. Entregue `out/final.mp4`, `out/poster.png`, `out/review/contact.png`, README do projeto e o que melhoraria. Seja honesto sobre o que testou.
