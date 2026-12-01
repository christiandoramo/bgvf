# Asset Vault — Biblioteca Local de Produção Audiovisual

Biblioteca local versionada exclusivamente para as duas produções de prova de M0 (`BG001` e `BG003`), conforme `docs/specs/ASSET_POLICY.md` e `docs/architecture/DECISIONS.md` (`D-011`, `D-019`).

## Estrutura oficial

- `brand/` — Paleta oficial PS1/32-bit + Tactical 2D (`palette.json`).
- `characters/` — Mascote Branch Garden (`char_mascot_bg_v1.glb` com `face_swap_plane`) e mãos POV (`char_pov_hands_rig_v1.glb`).
- `environments/` — Kit modular de interior (`env_interior_modular_kit_v1.glb`) e fachada externa noturna (`env_exterior_yard_night_v1.glb`).
- `props/` — Props essenciais do `BG001` (`porta`, `maçaneta`, `telefone`, `lanterna`, `chave`, `prancheta de pista`).
- `materials-textures/` — Texturas PS1 32-bit com dithering Bayer 4×4 e os 5 estados faciais do `FaceSwapPlane`.
- `svg/` — Ícones e silhuetas vetoriais para `CutawayFloorplan`, `ClueDiagram`, `RuleCard` e HUD.
- `audio/music/` — Loops originais `48 kHz` estéreo (`mistério` e `neutra`).
- `audio/sfx/` — SFX essenciais `48 kHz` estéreo (`passos`, `rangido de piso`, `rangido de porta`, `3 batidas`, `estática`, `clique`).
- `fonts/` — Fontes locais licenciadas `SIL OFL 1.1` (família Google Noto) cobrindo os 16 idiomas (`en`, `zh-CN`, `hi`, `ar`, `tr`, `id`, `vi`, `ja`, `ko`, `th`, `pl`, `ru`, `de`, `fr`, `es-419`, `pt-BR`).
- `licenses/` — Textos integrais de licença (`LICENSE-BGVF-INTERNAL.md`, `OFL-1.1-noto-core-copyright.txt`, `OFL-1.1-noto-cjk-copyright.txt`).
- `registry/asset-registry.json` — Catálogo auditável validado por `packages/schemas/src/asset-registry.ts`.

## Comandos

```bash
# Reconstruir assets procedurais, fontes e o registro completo
npm run assets:build

# Validar hashes SHA-256, licenças, GLBs, WAVs e glifos/shaping dos 16 idiomas
npm run assets:validate
```
