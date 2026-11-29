# Preset · Blueprint técnico ("como funciona")

## Paleta
azul-projeto `#0e3a6b` · linhas `#cfe6ff` · realce `#ffd166` · grade `rgba(207,230,255,.12)` · anotação `#9ad1ff`.

## Regras
- Fundo azul com **grade** (passo 40 px, linhas mestras a cada 5). Objetos em **traço** (sem preenchimento) que **se desenham** (`D.ink` com `progress` de 0→1), com cotas (setas `D.arrow` + medidas em mono) e rótulos com linha-guia.
- Peças móveis (engrenagens `D.gear`, êmbolos, fluxos com setas animadas por `M.hold`) para mostrar o mecanismo funcionando.
- Câmera: pan sobre o "desenho técnico", zoom em detalhe com círculo de destaque (`D.circle` só traço, `lineDash`).

## Movimento
Desenho progressivo (linhas crescendo), peças encaixando com `snappy`, passos numerados (1, 2, 3) com `pop`. Nada de fade.

## Som
`style:'doc'` ou `tension` leve; `tick`/`key` em cotas digitadas, `click` em encaixes, `ding` ao concluir o mecanismo.

## Banido
Preenchimento colorido chamativo · sombras · fontes decorativas.
