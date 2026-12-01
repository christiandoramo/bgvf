# Relatório — Sprint 2 (Biblioteca Mínima de Produção e Asset Registry)

> Preenchido exclusivamente com resultados observados e validados localmente em 29/11/2026.

## 1. Escopo e Decisão Arquitetural (`D-019`)

Seguindo a diretriz do `README.md` (fábrica operada por código via IA, sem uso de Blender) e mantendo compatibilidade total com o loader `GLB` previsto na Sprint 4:
- Todos os modelos 3D (`.glb`), texturas low-poly (`.png`), ícones táticos (`.svg`), paleta (`.json`) e áudios base (`.wav`) foram construídos proceduralmente por scripts determinísticos locais em Node.js (`LicenseRef-BGVF-Internal-Original`, autoria própria, custo zero).
- As 12 fontes tipográficas em `asset-vault/fonts/` pertencem à família **Google Noto** (`SIL Open Font License 1.1`), copiadas/extraídas dos pacotes oficiais do sistema (`fonts-noto-core`, `fonts-noto-cjk`, `fonts-noto-mono`) com os respectivos textos integrais de licença salvos em `asset-vault/licenses/`.
- Eventual curadoria/substituição opcional de músicas ou SFX pelo criador foi documentada na Task 3 de [SPRINT-4.5.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-4.5.md).

## 2. Inventário Auditado no `asset-vault/` (51 itens, 0 órfãos)

| Categoria | Qtd. | Arquivos em `asset-vault/` | Licença |
|---|---:|---|---|
| `brand` | 1 | `brand/palette.json` | `LicenseRef-BGVF-Internal-Original` |
| `character_3d` | 2 | `characters/char_mascot_bg_v1.glb` (com nó `face_swap_plane`), `characters/char_pov_hands_rig_v1.glb` | `LicenseRef-BGVF-Internal-Original` |
| `environment_3d` | 2 | `environments/env_interior_modular_kit_v1.glb` (`parede`, `corredor`, `porta`, `armário`, `escada`, `janela`), `environments/env_exterior_yard_night_v1.glb` | `LicenseRef-BGVF-Internal-Original` |
| `prop_3d` | 6 | `props/prop_door_anomaly_v1.glb`, `prop_doorknob_brass_v1.glb`, `prop_phone_diegetic_v1.glb`, `prop_flashlight_v1.glb`, `prop_clue_key_v1.glb`, `prop_clue_floorplan_board_v1.glb` | `LicenseRef-BGVF-Internal-Original` |
| `material_texture` | 10 | `5` texturas PS1 (`tex_wall_plaster_ps1.png`, `tex_door_anomaly_wood_ps1.png`, `tex_floor_carpet_runner_ps1.png`, `tex_closet_slats_ps1.png`, `tex_exterior_brick_ps1.png`) + `5` estados do `FaceSwapPlane` (`face_00_neutral.png` a `face_04_wide_mouth.png`) | `LicenseRef-BGVF-Internal-Original` |
| `vector_2d` | 10 | `svg_mascot_silhouette.svg`, `svg_protagonist_marker.svg`, `svg_threat_entity_marker.svg`, `svg_door_anomaly_icon.svg`, `svg_clue_key_icon.svg`, `svg_prop_flashlight_icon.svg`, `svg_prop_phone_icon.svg`, `svg_exit_stairs_icon.svg`, `svg_void_hatch_tile.svg`, `svg_hud_eye_observation.svg` | `LicenseRef-BGVF-Internal-Original` |
| `music` | 2 | `audio/music/mus_mystery_ps1_drone_loop_v1.wav` (`16.0 s`), `mus_neutral_tactical_pulse_loop_v1.wav` (`12.0 s`) | `LicenseRef-BGVF-Internal-Original` |
| `sfx` | 6 | `audio/sfx/sfx_footstep_wood_01.wav`, `sfx_floor_creak_01.wav`, `sfx_door_creak_01.wav`, `sfx_door_knock_three_01.wav`, `sfx_radio_static_short_01.wav`, `sfx_tactical_click_01.wav` | `LicenseRef-BGVF-Internal-Original` |
| `font` | 12 | `NotoSans-{Regular,Bold}.ttf`, `NotoSansArabic-{Regular,Bold}.ttf`, `NotoSansDevanagari-{Regular,Bold}.ttf`, `NotoSansThai-{Regular,Bold}.ttf`, `NotoSansCJK{sc,jp,kr}-Regular.otf`, `NotoMono-Regular.ttf` | `OFL-1.1` |

## 3. Cobertura Tipográfica dos 16 Idiomas (`BG-150`)

- Faces CJK extraídas individualmente de `NotoSansCJK-Regular.ttc` (`NotoSansCJKsc-Regular.otf`, `NotoSansCJKjp-Regular.otf`, `NotoSansCJKkr-Regular.otf`) para garantir carregamento exato por idioma em `@font-face` (evitando a limitação de coleções `.ttc` que expõem apenas a face `#0` em navegadores).
- Validação automática via `fontTools` em `scripts/validate-assets.mjs` confirmou **100% dos codepoints (`cmap`) sem fallback `.notdef`** para amostras reais dos 16 idiomas, presença obrigatória das tabelas OpenType `GSUB` e `GPOS` para scripts complexos (`arab`, `deva`, `thai`) e direção `rtl` travada por schema para `ar`.

## 4. Comandos de Validação Executados e Resultados

| Comando | Resultado | Evidência observada |
|---|---|---|
| `node scripts/build-textures-and-svg.mjs` | **PASSOU** (exit `0`) | 1 paleta JSON, 10 PNGs RGBA e 10 SVGs táticos gerados. |
| `node scripts/build-3d-assets.mjs` + dupla checagem `sha256sum -c` | **PASSOU** (exit `0`) | 10 `.glb` validados por roundtrip no `GLTFLoader` e determinismo bit-a-bit confirmado. |
| `node scripts/build-audio-assets.mjs` + `ffprobe` + `sha256sum -c` | **PASSOU** (exit `0`) | 8 WAVs `pcm_s16le`, `48000 Hz`, `2 canais` com determinismo bit-a-bit confirmado. |
| `node scripts/build-font-assets.mjs` | **PASSOU** (exit `0`) | 9 TTFs copiados + 3 OTFs CJK extraídos + licenças `OFL-1.1` copiadas. |
| `npm run assets:validate` | **PASSOU** (exit `0`) | `51 itens registrados`, `16/16 idiomas validados`, `0 órfãos`, `Asset Vault aprovado`. |
| `npm run typecheck` | **PASSOU** (exit `0`) | `tsc --noEmit` limpo em todo o repositório. |
| `npm test` | **PASSOU** (exit `0`) | `Vitest v5.1.2`: `3 passed` (`video-spec`, `voice-manifest`, `asset-vault` — **15 testes aprovados**). |

## 5. Status Final da Sprint 2

**APROVADA** — Todos os recursos necessários ao `BG001` estão gerados, licenciados, catalogados por hash `SHA-256` em `asset-vault/registry/asset-registry.json` e validados por testes automatizados, sem extrapolação de escopo e sem dependência de CDN.

