# Especificação de legendas multilíngues

## Lista e distribuição

| Faixa | ID | Idioma |
|---|---|---|
| Superior | `en` | Inglês |
| Superior | `zh-CN` | Chinês simplificado |
| Superior | `hi` | Hindi |
| Superior | `ar` | Árabe padrão moderno |
| Superior | `tr` | Turco |
| Superior | `id` | Indonésio |
| Superior | `vi` | Vietnamita |
| Superior | `ja` | Japonês |
| Inferior | `ko` | Coreano |
| Inferior | `th` | Tailandês |
| Inferior | `pl` | Polonês |
| Inferior | `ru` | Russo |
| Inferior | `de` | Alemão |
| Inferior | `fr` | Francês |
| Inferior | `es-419` | Espanhol latino-americano |
| Inferior | `pt-BR` | Português brasileiro |

## Requisitos

- Duas faixas com 8 células cada; cada faixa é 4 linhas × 2 colunas.
- Todas as legendas derivam dos timestamps da voz final aprovada.
- Traduções devem preservar sentido, intenção, suspense, humor e informação; não traduzir literalmente quando isso prejudicar a naturalidade.
- O fluxo de tradução deve registrar estado (draft/reviewed/approved) e revisor.
- Fontes devem ser locais e licenciadas. Não depender de Google Fonts/CDN ou requisições durante o render.
- Árabe exige direção RTL e alinhamento corretos.
- CJK exige shaping e regras de quebra apropriadas.
- Hindi e tailandês exigem tratamento correto de sinais combinantes e shaping.
- Verificar cortes, pontuação, caracteres de fallback e colisões em movimento.
- Overflow bloqueia o render final. Não resolver overflow com redução indiscriminada da fonte.
- Fazer revisão em resolução nativa e previews 540×960 e 360×640.

## Limite de linhas

O documento de origem contém um texto inconsistente sobre “1 linhas por célula”. Não impor um limite numérico neste scaffold. Na sprint de layout, definir a regra com amostras reais dos 16 idiomas e validar por teste automatizado + inspeção humana.
