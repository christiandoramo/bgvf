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

#### Tasks

- [ ] **Task 1: Integração `@remotion/three` e carregamento de assets GLB**
	- [ ] Integrar Three.js, React Three Fiber e `@remotion/three` via `ThreeCanvas` com `width` e `height` explícitos.
	- [ ] Implementar loader determinístico de modelos `GLB` locais (sem CDN) com validação de materiais e texturas low-poly.
	- [ ] Garantir controle de tempo absoluto para animações exportadas do Blender (ex.: `AnimationMixer.setTime()` baseado em `useCurrentFrame()`), proibindo o uso de `useFrame()` para ditar a imagem final.
- [ ] **Task 2: Módulos de PS1 Puppetry Procedural (`packages/components-3d/` e `packages/animations/`)**
	- [ ] Implementar `FirstPersonRig` (mãos/braços presos à câmera) com as 4 poses reutilizáveis: `empty`, `hold_phone`, `hold_flashlight` e `push_door`.
	- [ ] Implementar `FaceSwapPlane` (plano facial pixelado por índice) com os estados: `neutral`, `wide_eyes`, `fear`, `uncanny_smile` e `wide_mouth`.
	- [ ] Implementar ações procedurais matemáticas: `idleBreath`, `headTrack(target)`, `walkBob` (quantizado em stepped frames, 12–15 FPS visuais dentro do master de 30 FPS) e `uncannyStretch`.
- [ ] **Task 3: Presets de Câmera e Iluminação (`packages/scene-presets/`)**
	- [ ] Implementar presets de câmera controlados por frame: `static_tension`, `slow_dolly_in`, `whip_pan`, `handheld_run` e `peek_slat`.
	- [ ] Implementar presets de luz e ambiente: `hallway_night`, `door_underlight`, `flashlight_cone`, `emergency_red` e `cctv_feed` (tratamento 4:3 em 320×240, nearest-neighbor e scanlines composto na área central).
- [ ] **Task 4: Integração híbrida (2D + 3D na mesma Composition)**
	- [ ] Conectar o `story-engine` para alternar e sobrepor beats `ps1_3d` e `tactical_2d` (como `OnomatopoeiaBadge`, `DiegeticPhone` e `TapeHeaderHUD`) na mesma timeline do Remotion.
- [ ] **Task 5: Gate de validação da Fase 4 (Determinismo 3D)**
	- [ ] Montar uma cena de teste de 10 segundos combinando POV (`FirstPersonRig`), personagem com `FaceSwapPlane`, interação e transição 2D/3D.
	- [ ] Renderizar frames fora de ordem e em execuções repetidas para comprovar ausência de divergência visual e zero dependência de simulação em tempo real.