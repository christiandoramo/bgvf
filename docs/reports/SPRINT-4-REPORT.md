# Relatório — Sprint 4 (Motor PS1 3D Procedural, Integração Híbrida e Reorganização)

> Preenchido exclusivamente com resultados observados e validados localmente em 29/11/2026.

## 1. Resumo das Entregas da Sprint 4

| Módulo | Arquivos criados / atualizados |
|---|---|
| **Ações Matemáticas Procedurais** | `packages/animations/src/{procedural-actions.ts, index.ts}`, `tests/procedural-3d.test.ts` (`idleBreath`, `headTrack`, `walkBob` quantizado em 12 FPS, `uncannyStretch`, `setDeterministicMixerTime`) |
| **Presets de Câmera e Iluminação PS1** | `packages/scene-presets/src/{camera-presets.ts, lighting-presets.ts, index.ts}` (`static_tension`, `slow_dolly_in`, `whip_pan`, `handheld_run`, `peek_slat`; `hallway_night`, `door_underlight`, `flashlight_cone`, `emergency_red`, `cctv_feed` `320×240` `4:3`) |
| **Componentes 3D & Loader GLB Zero-CDN** | `packages/components-3d/src/{glb-loader.ts, FaceSwapPlane.tsx, FirstPersonRig.tsx, Ps1Stage3D.tsx, index.ts}`, `remotion.config.ts`, `apps/renderer/webpack-override.mjs` |
| **Overlays Diegéticos Híbridos 2D/3D** | `packages/components-2d/src/DiegeticOverlays.tsx` (`OnomatopoeiaBadge`, `DiegeticPhone`) + integração em `apps/renderer/src/Bg150Composition.tsx` |
| **Cena Híbrida de 10s & Gate 3D** | `projects/BG001/manifests/validation-3d-hybrid.manifest.json` (`300 frames`), `scripts/qa/verify-determinism-3d.mjs` |

## 2. Problemas Reais Diagnosticados e Corrigidos Durante a Sprint 4

1. **Alinhamento vertical das venezianas em `peek_slat`:** na primeira extração do `frame 270`, a lente da câmera (`y = 1.37`) coincidia com o centro da ripa `#3` do armário (`y = 1.37`). Corrigido alinhando a câmera à fresta exata entre as ripas `#3` e `#4` (`y = 1.445, z = 0.46`), revelando o corredor iluminado em vermelho e o personagem com `wide_mouth` emoldurados pelas venezianas.
2. **Quadro inicial de remontagem `2D → 3D` (`frame 122`):** na primeira auditoria `PSNR` dos 300 frames, 299 quadros tinham `PSNR > 52 dB`, mas o `frame 122` apresentava `PSNR = 27.74 dB` porque o callback `onCreated` do `<ThreeCanvas>` disparava `advance()` antes do `useLayoutEffect` aplicar a câmera do beat quando uma aba paralela remontava o canvas após um beat 2D. **Correção:** aplicação síncrona de `applyCameraTransform` diretamente no corpo de renderização de `DeterministicCameraRig` (`Ps1Stage3D.tsx`), elevando o `PSNR` mínimo de **todos os 300 frames** de `27.74 dB` para **`60.29 dB`** (`SSIM = 0.999941`).

## 3. Reorganização Estrutural do Repositório (`D-022`)

- **Diretórios e duplicatas pré-Sprint 0 removidos:** `docs/exemplo motion-studio-pack/`, `docs/branch-garden-antigravity-kit/`, `docs/ideia de ROADMAP.md`, `docs/source/`, `docs/reports/SPRINT-0-REPORT-TEMPLATE.md`.
- **Estrutura limpa aplicada:**
  - `docs/` organizado em `architecture/`, `specs/`, `guides/`, `sprints/`, `reports/` e `brand/` + `docs/README.md`.
  - `scripts/` organizado em `cli.mjs` + `env/`, `assets/`, `voice/` e `qa/`.
  - `projects/BG001/` organizado em `editorial/`, `manifests/` e `study-only/`.

## 4. Comandos Executados e Resultados Reais

| Comando | Resultado | Evidência observada |
|---|---|---|
| `npm run verify:3d` | **PASSOU** (exit `0`) | **Seek fora de ordem** (`[270, 30, 210, 90, 150, 0]` vs `[0, 30, 90, 150, 210, 270]`): `Frames 0, 30, 90, 270` 100% bit-idênticos; `Frames 150, 210` `MAE = 0.0000047` (`<= 2/255` em 25 subpixels de borda AA). **Duplo render MP4 completo (300 frames):** `SSIM All = 0.999941`, `PSNR avg = 66.41 dB`, `PSNR min = 60.29 dB`. |
| `npm run cli -- render-final BG001` (híbrido 10s) | **PASSOU** (exit `0`) | `out/BG001/BG001-hybrid3d-10s.mp4` (`1080×1920 @ 30/1`, `10.005 s`, `H.264` + `AAC 48000 Hz 2ch`). |
| `npm run verify` (pós-reorganização) | **PASSOU** (exit `0`) | `doctor`, `assets:validate` (`51 assets`, `16/16 idiomas`), `typecheck`, `test` (`29 passed`) e `smoke-test.mp4` aprovados. |

## 5. Status Final da Sprint 4

**APROVADA** — Toda a infraestrutura de engenharia da fábrica (`2D` + `PS1 3D` + `16 idiomas` + `asset-vault` + `esteira vocal` + `CLI`) está concluída, determinística e organizada. O próximo passo do projeto são os checkpoints humanos consolidados em [SPRINT-4.5.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-4.5.md).

