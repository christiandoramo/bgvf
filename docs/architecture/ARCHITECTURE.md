# Arquitetura da Branch Garden Video Factory

Atualizada em 30/11/2026 (`D-027`). Todo o código-fonte executável da fábrica vive centralizado sob `src/`, organizado por domínio claro de responsabilidade.

## Regra Fundamental

**Um único motor de composição e renderização: Remotion.**
Cenas `tactical_2d` (React/SVG), cenas `ps1_3d` (Three.js + React Three Fiber via `@remotion/three`), as 16 legendas simultâneas (`8+8`) e a mixagem de áudio (`Narration` + `Music` com *ducking* + `SFX`) rodam dentro da mesma `Composition` (`Bg150Video`, `1080×1920 @ 30 FPS`).

## Árvore de Código (`src/`)

| Pasta | Responsabilidade | Módulos principais |
| :--- | :--- | :--- |
| `src/renderer/` | Entrypoint Remotion, `Root`, `Bg150Composition`, `FactorySmokeTest`, preloader local zero-CDN e `webpack-override.mjs` (`.glb`) | `index.ts`, `Root.tsx`, `Bg150Composition.tsx`, `local-assets.ts` |
| `src/schemas/` | Contratos Zod imutáveis (`BG-150`, `AssetRegistry`, `VoiceManifest`, `BeatManifest`) | `video-spec.ts`, `asset-registry.ts`, `voice-manifest.ts`, `beat-manifest.ts` |
| `src/engine/` | Resolvedor determinístico de beats por frame, timecode SMPTE e seeds pseudoaleatórias fixas | `deterministic.ts` |
| `src/captions/` | Motor multilíngue (`16` idiomas `8+8`): `FontResolver`, `CaptionTimeline`, `TextFitter` (overflow gate `<= 3` linhas) e `CaptionBands` | `font-resolver.ts`, `caption-timeline.ts`, `text-fitter.ts`, `CaptionBands.tsx` |
| `src/audio/` | Pipeline de áudio: `AudioTimeline`, curva determinística de *ducking*, `voice-sync` (blocos) e `acoustic-aligner` (take contínuo sem ASR) | `audio-mix.ts`, `AudioTimeline.tsx`, `voice-sync.ts`, `acoustic-aligner.ts` |
| `src/templates/` | Camadas explícitas `BG-150` (`SafeZones`, `MainVisualArea`, `MascotLayer`, `ProgressIndicator`) e contratos/scaffolds dos templates `BG-150-STORY` e `BG-150-PUZZLE` | `SafeZones.tsx`, `MainVisualArea.tsx`, `MascotLayer.tsx`, `ProgressIndicator.tsx`, `safe-zones.ts`, `template-presets.ts` |
| `src/components-2d/` | Biblioteca `Tactical Motion Graphics 2D / SVG` e overlays diegéticos | `CutawayFloorplan`, `RuleCard`, `KineticCounter`, `ClueDiagram`, `TapeHeaderHUD`, `DiegeticOverlays` (`OnomatopoeiaBadge`, `DiegeticPhone`, `AnomalyReticle`) |
| `src/components-3d/` | Motor `PS1 3D` procedural em `@remotion/three` (`swangle`), loader `.glb` local, `FirstPersonRig`, `FaceSwapPlane` e props declarativos | `glb-loader.ts`, `FirstPersonRig.tsx`, `FaceSwapPlane.tsx`, `Ps1Stage3D.tsx` |
| `src/animations/` | Ações matemáticas puras por frame (`idleBreath`, `headTrack`, `walkBob` 12 FPS *stepped*, `uncannyStretch`) | `procedural-actions.ts` |
| `src/presets/` | 5 presets determinísticos de câmera e 5 presets de iluminação/ambiente (incluindo `cctv_feed` `320×240` `4:3`) | `camera-presets.ts`, `lighting-presets.ts` |
| `src/qa/` | Checklist de Quality Gates (automático vs. humano) e `CritiqueScorecard` (`>= 8/10` nos 7 eixos) | `scorecard.ts`, `checklist.ts` |
| `src/cli/` | CLI unificada (`cli.mjs`: `animatic`, `frame-strips`, `qa`, `--beat`) e scripts por domínio: `env/`, `assets/`, `voice/` e `qa/` | `cli.mjs`, `env/doctor.mjs`, `assets/validate.mjs`, `voice/sync-timeline.mjs`, `qa/verify-determinism-*.mjs` |

## Pastas da Raiz do Repositório

```text
bgvf/
├── AGENTS.md, GEMINI.md, .agents/   # Governança e skills nativas do Antigravity
├── src/                             # Todo o código-fonte da fábrica (única raiz de código)
├── tests/                           # Suítes automatizadas em Vitest
├── public/                          # Mídias estáticas locais servidas via staticFile (zero CDN)
├── asset-vault/                     # Biblioteca audiovisual auditada por SHA-256 e licença
├── projects/                        # Projetos de vídeo (BG001/ e BG003/)
├── voice-recordings/                # Takes humanos locais (raw/, selected/, processed/ — fora do Git)
├── docs/                            # Documentação categorizada (architecture/, specs/, guides/, sprints/, reports/, brand/)
└── out/                             # Renders, stills e pacotes gerados (fora do Git)
```

## Contrato de Determinismo

Todo frame depende exclusivamente de `useCurrentFrame()`, `useVideoConfig()`, do manifesto validado por Zod e de seeds fixas derivadas do ID do beat/asset. É proibido usar `Math.random()`, `Date.now()`, timers, `useFrame()` para estado visual ou requisições remotas/CDN durante o render.
