import type { AnimationMixer } from "three";

const TAU = Math.PI * 2;

export interface IdleBreathResult {
  scaleY: number;
  scaleXZ: number;
  offsetY: number;
}

/**
 * Oscilação senoidal discreta derivada exclusivamente de localFrame e fps.
 */
export function idleBreath(
  localFrame: number,
  fps: number,
  amplitude = 0.022,
  cyclesPerSecond = 0.42,
): IdleBreathResult {
  const t = Math.max(0, localFrame) / Math.max(1, fps);
  const wave = Math.sin(TAU * cyclesPerSecond * t);
  return {
    scaleY: 1 + wave * amplitude,
    scaleXZ: 1 - wave * (amplitude * 0.4),
    offsetY: wave * (amplitude * 0.35),
  };
}

export interface HeadTrackResult {
  yawRad: number;
  pitchRad: number;
}

/**
 * Rotação determinística de cabeça/olhar em direção a um alvo 3D declarado.
 */
export function headTrack(
  sourcePos: readonly [number, number, number],
  targetPos: readonly [number, number, number],
  maxYawRad = 1.05,
  maxPitchRad = 0.55,
): HeadTrackResult {
  const dx = targetPos[0] - sourcePos[0];
  const dy = targetPos[1] - sourcePos[1];
  const dz = targetPos[2] - sourcePos[2];
  const horizDist = Math.max(0.0001, Math.hypot(dx, dz));

  const rawYaw = Math.atan2(dx, dz);
  const rawPitch = -Math.atan2(dy, horizDist);

  return {
    yawRad: Math.max(-maxYawRad, Math.min(maxYawRad, rawYaw)),
    pitchRad: Math.max(-maxPitchRad, Math.min(maxPitchRad, rawPitch)),
  };
}

export interface WalkBobResult {
  steppedFrame: number;
  quantizedTimeSeconds: number;
  bobY: number;
  swayX: number;
  armSwingRad: number;
  progress01: number;
}

/**
 * Caminhada quantizada em stepped frames (padrão 12 FPS visuais dentro do master de 30 FPS),
 * preservando estética PS1/32-bit de forma 100% determinística em qualquer ordem de frames.
 */
export function walkBob(
  localFrame: number,
  beatDuration: number,
  fps: number,
  visualFps = 12,
  stepFrequencyHz = 2.2,
): WalkBobResult {
  const safeFps = Math.max(1, fps);
  const safeVisualFps = Math.max(1, Math.min(safeFps, visualFps));
  const timeSeconds = Math.max(0, localFrame) / safeFps;

  const steppedFrame = Math.floor(timeSeconds * safeVisualFps);
  const quantizedTimeSeconds = steppedFrame / safeVisualFps;
  const phase = TAU * stepFrequencyHz * quantizedTimeSeconds;

  const maxStepIndex = Math.max(
    1,
    Math.floor((Math.max(1, beatDuration - 1) / safeFps) * safeVisualFps),
  );
  const progress01 = Math.min(1, Math.max(0, steppedFrame / maxStepIndex));

  return {
    steppedFrame,
    quantizedTimeSeconds,
    bobY: Math.abs(Math.sin(phase)) * 0.048,
    swayX: Math.cos(phase * 0.5) * 0.024,
    armSwingRad: Math.sin(phase) * 0.34,
    progress01,
  };
}

export interface UncannyStretchResult {
  scaleY: number;
  scaleXZ: number;
  headOffsetY: number;
}

/**
 * Deformação controlada em eixo vertical (pescoço/silhueta/mandíbula) com limites suaves.
 */
export function uncannyStretch(
  localFrame: number,
  startOffsetFrame: number,
  endOffsetFrame: number,
  maxScaleY = 1.38,
): UncannyStretchResult {
  const span = Math.max(1, endOffsetFrame - startOffsetFrame);
  const raw = (localFrame - startOffsetFrame) / span;
  const clamped = Math.max(0, Math.min(1, raw));
  // Smoothstep easing for eerie organic elongation
  const smooth = clamped * clamped * (3 - 2 * clamped);
  const scaleY = 1 + (maxScaleY - 1) * smooth;
  const scaleXZ = 1 / Math.sqrt(scaleY);

  return {
    scaleY,
    scaleXZ,
    headOffsetY: (scaleY - 1) * 0.24,
  };
}

/**
 * Posiciona qualquer AnimationMixer do Three.js em tempo absoluto derivado de useCurrentFrame(),
 * nunca acumulando deltaTime entre renders.
 */
export function setDeterministicMixerTime(
  mixer: Pick<AnimationMixer, "setTime">,
  localFrame: number,
  fps: number,
): number {
  const absoluteSeconds = Math.max(0, localFrame) / Math.max(1, fps);
  mixer.setTime(absoluteSeconds);
  return absoluteSeconds;
}

