# Preset · Mascote em meio-tom (P&B) para anúncios com personalidade

**Sensação:** mascote P&B pontilhado (halftone) sobre fundo branco, falando com bolhas de fala curtas ("psst"); estilo do reel Pocketsflow (@achxvi). Funciona para produtos, apps, ofertas.

## Paleta
branco `#ffffff` · tinta `#111111` · 1 acento opcional (`#ff4d2e`) só em CTA. Tudo o mais em tons de cinza via **densidade de pontos**.

## Regras
- O mascote é desenhado em código (cabeça grande, olhos de ponto, cabelo) e **renderizado como halftone**: desenhe a forma em tons de cinza num canvas offscreen e converta em pontos com `D.halftone` (`fn(nx,ny)` lê a luminância do offscreen).
- Bolha de fala: retângulo arredondado + rabinho, texto mono (Space Mono) digitado (`D.typed`). Cabeçalhos pequenos `// 01 — hook` e timecode no canto **só se o brief pedir** (por padrão, cantos livres).
- Câmera: push-in lento; mascote "respira" (escala ±1 %) e pisca.

## Movimento
Entradas `playful` (overshoot visível), fala sincronizada (`talk:true` / abertura de boca por energia do áudio). Troque de plano a cada 2–3 s.

## Som
Voz do mascote (`voice.py`) + `style:'playful'` baixa + `pop` nas bolhas, `ding` na oferta final.

## Estrutura de 30–45 s
hook ("psst") → problema → produto → 3 features (1 por plano) → oferta final + CTA. Qualquer idioma; até 3 rodadas de edição (modelo de serviço do estudo).

## Banido
Cores extras · sombra suave · fundo com textura que atrapalhe os pontos · logos não fornecidos.
