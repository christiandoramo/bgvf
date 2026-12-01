# Relatório — Sprint 4.5 (Dry-Run Vocal Real, Pipeline Audio-First e Direção de Arte PS1)

> Preenchido exclusivamente com resultados observados e validados localmente em 30/11/2026.

## 1. Resumo das Entregas Executadas

| Frente | O que foi entregue | Arquivos principais |
|---|---|---|
| **Fechamento da Sprint 4 (pós-reorganização)** | Bateria completa de regressão reexecutada após reorganização de pastas (`D-022`), 100% aprovada sem links quebrados. | `README.md`, `docs/README.md`, `docs/reports/SPRINT-4-REPORT.md` |
| **Motor de Sincronização *Audio-First* (`D-023`)** | Extração determinística de `startFrame`/`endFrame` em `30 FPS` diretamente dos blocos vocais gravados + concatenador master `48 kHz` estéreo sem alterar a velocidade da fala. | `packages/story-engine/src/voice-sync.ts`, `scripts/voice/sync-timeline.mjs`, `tests/voice-sync.test.ts` |
| **Pipeline Completo & Fluxograma no `README.md`** | Fluxograma Mermaid completo (Etapas 1 a 7) + tabela inequívoca de Input Humano, Prompt pronto para a IA, Processamento Técnico e Saídas, resolvendo variações naturais de pronúncia e tempo via *Voice Lock*. | `README.md`, `docs/guides/PRODUCTION_PIPELINE.md`, `docs/guides/VOICE_PIPELINE.md`, `docs/guides/COMMANDS.md` |
| **Auditoria do Dry-Run Vocal do Criador** | Inspeção técnica (`FFprobe`/`ebur128`), audição crítica real e processamento conservador de teste em `out/practice/` dos áudios `Recording_5-fatiado.m4a` (`26.732 s`) e `Recording_5.m4a` (`84.557 s`). | `out/practice/recording5-fatiado-processed.wav`, `out/practice/recording5-fatiado-timing.json` |
| **Direção de Arte PS1 & Isolamento Legal (`D-024`)** | Análise técnica dos 3 modelos clássicos (*Resident Evil*, *Digimon World 2*, *Silent Hill*), especificação de construção para nossos assets procedurais originais e proteção legal da pasta de inspirações. | `docs/specs/PS1_STYLE_SPEC.md`, `asset-vault/inspiration and examples/README.md` |

---

## 2. Diagnóstico Real dos Áudios de Prática do Criador (*Dry-Run*)

### 2.1 Medições Técnicas (`npm run voice:inspect` + `npm run voice:process`)

| Arquivo | Formato / Taxa | Duração | Loudness | True Peak | Clipping |
|---|---|---|---|---|---|
| `asset-vault/inspiration and examples/voices/Recording_5-fatiado.m4a` *(bruto)* | `aac`, `44100 Hz`, `2 ch` | `26.732 s` | `-14.20 LUFS` | `+0.40 dBTP` | **SIM [REPROVA]** |
| `asset-vault/inspiration and examples/voices/Recording_5.m4a` *(bruto)* | `aac`, `44100 Hz`, `2 ch` | `84.557 s` | `-14.30 LUFS` | `+0.40 dBTP` | **SIM [REPROVA]** |
| `out/practice/recording5-fatiado-processed.wav` *(após `voice:process`)* | `pcm_s16le`, `48000 Hz`, `2 ch` | `26.749 s` | **`-14.00 LUFS`** | **`-1.50 dBTP`** | **NÃO [OK]** |

### 2.2 Análise Auditiva Honesta e Ações Práticas para o `BG001` Real

1. **Ponto muito forte (timbre e ritmo natural):** a sua voz tem registro grave, calmo e estável que combina **muito bem** com histórias de mistério/terror estilo PS1. Frases curtas e diretas (*"First, seal your bedroom door. Do it silently."*, *"Use your phone. Text her."*, *"Hide. Crawl under your bed. Cover your mouth."*, *"Then the protocol is over."*) já soaram claramente inteligíveis e envolventes.
2. **Três achados técnicos que impedem aprovar o bruto atual (e como resolver em 5 minutos na gravação real do `BG001`):**
   - **Ruído contínuo de ambiente acima de `-15 dB`:** no teste `silencedetect` em `-20 dB` e até `-15 dB`, não houve sequer `0.4 s` de silêncio abaixo do limiar por causa do chiado/vento/ventilador constante no fundo (além de um pico de passagem externa perto de *"footsteps stopping right..."*). **Solução:** gravar em cômodo fechado com ventilador/ar desligado e capturar `20–30 s` de `roomtone`.
   - **Clipping digital (`+0.40 dBTP`) e taxa `44.1 kHz`:** o arquivo bruto já chegou estourando `0 dBTP` antes do processamento. **Solução:** manter celular apoiado a `20 cm`, `30°–45°` fora do eixo da boca e modo `Alta / 48 kHz` no gravador do Galaxy A14.
   - **Palavras longas de texto não adaptado:** os únicos tropeços sutis ocorreram em palavras complexas de um roteiro não adaptado para boca brasileira (*"confirmation"*, *"perimeter"*, *"disrespectful"*, *"acknowledge"*, *"recognition"*, *"of... or"*). Isso confirma na prática o acerto da nossa regra de frases curtas (`5–12 palavras`) + gravação em **blocos curtos separados** (`b01`..`bNN`) + conciliação *Audio-First* (`D-023`).

---

## 3. Métricas Extraídas das Referências PS1 (`asset-vault/inspiration and examples/`)

- **Resident Evil (PS1) — personagem:** `377 verts / 685 faces`, atlas único `256×256` RGBA (`CHAR11.png`), membros articulados facetados com rosto, roupas e dobras pintados diretamente no pixel art.
- **Digimon World 2 (PS1) — criatura:** `395 verts / 651 faces`, atlas `128×256` RGBA (`MetalGreymonPS1_W2_Tex.png`), painéis/rebites desenhados e planos `alphaTest` para silhuetas recortadas.
- **Silent Hill (PS1) — prop:** `89 verts / 44 faces`, sheet `256×256` RGB (`TIM00.png`), aparência realista/suja obtida quase inteiramente pela textura granulada e manchada com `NearestFilter`.
- **Isolamento legal:** nenhum desses arquivos foi registrado no `Asset Registry` (`npm run assets:validate` segue aprovando exclusivamente os `51` assets originais/licenciados).

---

## 4. O Que Falta para Fechar 100% da Sprint 4.5 e Abrir a Produção do `BG001` Completo

1. **Gravação original da Cena 1 do `BG001`** (`voice-recordings/raw/BG001_s01_roomtone_s01.m4a` + blocos `b01` a `b04`) em ambiente silencioso sem clipping, usando o texto original em `projects/BG001/editorial/pronunciation-guide-s01.md` (pois os áudios de prática têm copyright de terceiros).
2. **Revisão visual dos previews existentes** (`out/BG001/BG001-final.mp4` e `out/BG001/BG001-hybrid3d-10s.mp4`) e decisão do criador sobre aplicar ou não um upgrade de fidelidade PS1 (seguindo `PS1_STYLE_SPEC.md`) nos nossos modelos procedurais antes de renderizar o episódio completo do `BG001`.

