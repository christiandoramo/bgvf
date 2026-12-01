# Especificação de Legendas Multilíngues (`LANGUAGE_SPEC`)

## 1. Lista e Distribuição Oficial (`8+8`)

| Faixa | ID | Idioma | Direção / Script |
|---|---|---|---|
| Superior | `en` | Inglês | `LTR` · Latin |
| Superior | `zh-CN` | Chinês simplificado | `LTR` · CJK SC (`NotoSansCJKsc`) |
| Superior | `hi` | Hindi | `LTR` · Devanagari (`GSUB`/`GPOS`) |
| Superior | `ar` | Árabe padrão moderno | **`RTL`** · Arabic (`GSUB`/`GPOS`) |
| Superior | `tr` | Turco | `LTR` · Latin |
| Superior | `id` | Indonésio | `LTR` · Latin |
| Superior | `vi` | Vietnamita | `LTR` · Latin (diacríticos combinados) |
| Superior | `ja` | Japonês | `LTR` · CJK JP (`NotoSansCJKjp`) |
| Inferior | `ko` | Coreano | `LTR` · CJK KR (`NotoSansCJKkr`) |
| Inferior | `th` | Tailandês | `LTR` · Thai (`GSUB`/`GPOS`) |
| Inferior | `pl` | Polonês | `LTR` · Latin |
| Inferior | `ru` | Russo | `LTR` · Cyrillic |
| Inferior | `de` | Alemão | `LTR` · Latin |
| Inferior | `fr` | Francês | `LTR` · Latin |
| Inferior | `es-419` | Espanhol latino-americano | `LTR` · Latin |
| Inferior | `pt-BR` | Português brasileiro | `LTR` · Latin |

## 2. Requisitos Obrigatórios

- Duas faixas (`TopCaptionGrid` e `BottomCaptionGrid` em `src/captions/CaptionBands.tsx`) com `8` células cada (`4` linhas × `2` colunas).
- Todas as legendas derivam dos timestamps reais extraídos da voz humana gravada (`npm run voice:sync` — `D-023`/`D-025`).
- Traduções devem preservar sentido, intenção, suspense, humor e informação, sem tradução literal artificial.
- Cada cue no `BeatManifest` suporta registro explícito de estado (`reviewStatus: "draft" | "reviewed" | "approved"`) e `reviewer`.
- Todas as fontes são locais (`asset-vault/fonts/`, licença `SIL OFL 1.1`), resolvidas por `src/captions/font-resolver.ts`, com zero dependência de CDN.
- Árabe exige `dir="rtl"`, `textAlign: "right"` e `unicodeBidi: "plaintext"`.
- `zh-CN`, `ja` e `th` aplicam quebra de linha sem depender de espaços (`wordBreak: "break-all"`), enquanto scripts com espaço preservam quebra por palavra.
- **Overflow bloqueia `npm run cli -- validate` e o render final.** Nunca encolher fonte indiscriminadamente para mascarar overflow.
- Revisar obrigatoriamente nas três escalas geradas por `npm run cli -- stills`: `1080×1920`, `540×960` e `360×640`.

## 3. Regra de Limite de Linhas por Célula (Resolvida — `D-026`)

Resolvendo a ambiguidade histórica do documento de origem:
- Dimensão externa de cada célula: `476 × 105 px` (`960 px` de faixa / 2 colunas com gap `8 px`; `444 px` de altura / 4 linhas com gap `8 px`).
- Área útil de texto (descontando padding `6×10 px` e badge do idioma): `~392 × 91 px`.
- Tipografia travada em `src/captions/font-resolver.ts`: `19 px` (Latin/Cyrillic) e `18.5 px` (Arabic, Devanagari, Thai, CJK), `line-height: 1.22` (`~23.2 px` por linha).
- **Limite oficial:** máximo de **`3` linhas visuais por célula** (`<= 70 px` de altura ocupada, preservando margem segura para diacríticos de vietnamita, hindi, tailandês e árabe). Validado deterministicamente em `src/captions/text-fitter.ts` e auditado visualmente nas 3 escalas.
