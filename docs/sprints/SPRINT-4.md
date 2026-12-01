---
id: SPRINT-4
priority: 1
tags:
  - fase-4
  - ps1-3d
  - threejs
  - remotion
  - determinismo
---
#### Detalhes

**Objetivo**: Construir o motor 3D procedural com estética PS1/32-bit integrado diretamente ao Remotion (`@remotion/three`), garantindo atuação legível via controladores matemáticos, presets de câmera/iluminação e renderização 100% determinística em conjunto com os beats 2D.

> [!NOTE]
> A revisão visual subjetiva do vídeo híbrido de 10 segundos e a gravação vocal das cenas restantes do `BG001` estão consolidadas na Task 5 de [SPRINT-4.5.md](file:///home/christiandoramo/projects/bgvf/docs/sprints/SPRINT-4.5.md).

#### Tasks

- [x] **Task 1: Integração `@remotion/three` e carregamento de assets GLB**
	- [x] Integrar Three.js, React Three Fiber e `@remotion/three` via `ThreeCanvas` com `width` e `height` explícitos e backend determinístico `swangle` (`remotion.config.ts` e `packages/components-3d/src/Ps1Stage3D.tsx`).
	- [x] Implementar loader determinístico de modelos `GLB` locais sem CDN (`packages/components-3d/src/glb-loader.ts`) com validação de materiais `flatShading` e texturas `NearestFilter`.
	- [x] Garantir controle de tempo absoluto para animações de clips (`setDeterministicMixerTime` / `AnimationMixer.setTime(localFrame / fps)` em `packages/animations/src/procedural-actions.ts`), sem nenhum uso de `useFrame()`.
- [x] **Task 2: Módulos de PS1 Puppetry Procedural (`packages/components-3d/` e `packages/animations/`)**
	- [x] Implementar `FirstPersonRig` (`FirstPersonRig.tsx` — mãos/braços presos à câmera) com as 4 poses reutilizáveis: `empty`, `hold_phone`, `hold_flashlight` e `push_door`.
	- [x] Implementar `FaceSwapPlane` (`FaceSwapPlane.tsx` — plano facial pixelado por índice) com os 5 estados: `neutral`, `wide_eyes`, `fear`, `uncanny_smile` e `wide_mouth`.
	- [x] Implementar ações procedurais matemáticas (`procedural-actions.ts` + testes em `tests/procedural-3d.test.ts`): `idleBreath`, `headTrack(target)`, `walkBob` (quantizado em *stepped frames*, `12 FPS` visuais dentro do master de `30 FPS`) e `uncannyStretch`.
- [x] **Task 3: Presets de Câmera e Iluminação (`packages/scene-presets/`)**
	- [x] Implementar presets de câmera controlados por frame (`camera-presets.ts`): `static_tension`, `slow_dolly_in`, `whip_pan`, `handheld_run` e `peek_slat`.
	- [x] Implementar presets de luz e ambiente (`lighting-presets.ts`): `hallway_night`, `door_underlight`, `flashlight_cone`, `emergency_red` e `cctv_feed` (renderizado nativamente em `320×240` `4:3`, escalado *nearest-neighbor* e composto com scanlines na área central `9:16`).
- [x] **Task 4: Integração híbrida (2D + 3D na mesma Composition)**
	- [x] Conectar o resolvedor de timeline em `Bg150Composition.tsx` para alternar e sobrepor beats `ps1_3d` e `tactical_2d` junto a `OnomatopoeiaBadge`, `DiegeticPhone` (`packages/components-2d/src/DiegeticOverlays.tsx`) e `TapeHeaderHUD`.
- [x] **Task 5: Gate de validação da Fase 4 (Determinismo 3D)**
	- [x] Montar a cena híbrida de teste de 10 segundos (`300 frames`, `projects/BG001/manifests/validation-3d-hybrid.manifest.json`) combinando POV (`FirstPersonRig`), personagem com `FaceSwapPlane`, `walkBob`, `uncannyStretch`, `cctv_feed`, `peek_slat` e transição `2D/3D` (`out/BG001/BG001-hybrid3d-10s.mp4`).
	- [x] Renderizar frames fora de ordem (`[270, 30, 210, 90, 150, 0]` vs `[0, 30, 90, 150, 210, 270]`) e em execuções MP4 repetidas (`npm run verify:3d`), comprovando determinismo nos 300 quadros (`SSIM All = 0.999941`, `PSNR avg = 66.41 dB`, `PSNR min = 60.29 dB`).
