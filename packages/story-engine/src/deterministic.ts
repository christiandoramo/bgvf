import type { BeatEntry, BeatManifest, CaptionCue } from "../../schemas/src/beat-manifest.ts";

/**
 * Hash determinístico FNV-1a 32-bit derivado apenas de identificadores estáveis
 * (ex.: projectId, beatId, assetId). Nunca usa Math.random() nem relógio do sistema.
 */
export function deterministicSeed(identifier: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < identifier.length; i += 1) {
    hash ^= identifier.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Retorna um float determinístico em [0, 1) a partir de um ID estável e um índice inteiro.
 */
export function seededUnitFloat(identifier: string, stepIndex = 0): number {
  let state = (deterministicSeed(identifier) + Math.imul(stepIndex >>> 0, 0x9e3779b9)) >>> 0;
  state = (state + 0x6d2b79f5) >>> 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/**
 * Timecode SMPTE (HH:MM:SS:FF) derivado estritamente do frame atual e do FPS do projeto.
 */
export function formatFrameTimecode(
  frame: number,
  fps: number,
  baseHour24 = 2,
): string {
  const safeFrame = Math.max(0, Math.floor(frame));
  const safeFps = Math.max(1, Math.floor(fps));

  const ff = safeFrame % safeFps;
  const totalSeconds = Math.floor(safeFrame / safeFps);
  const ss = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const mm = totalMinutes % 60;
  const hh = (baseHour24 + Math.floor(totalMinutes / 60)) % 24;

  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(hh)}:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
}

export interface ResolvedBeatSlice {
  beat: BeatEntry;
  beatIndex: number;
  localFrame: number;
  beatDuration: number;
  progress01: number;
}

/**
 * Resolve de forma pura qual beat está ativo em determinado frame absoluto,
 * funcionando de modo idêntico em reprodução linear ou seek fora de ordem.
 */
export function resolveBeatAtFrame(
  manifest: BeatManifest,
  frame: number,
): ResolvedBeatSlice {
  const clampedFrame = Math.max(0, Math.min(manifest.durationInFrames - 1, Math.floor(frame)));

  for (let i = 0; i < manifest.beats.length; i += 1) {
    const beat = manifest.beats[i];
    if (clampedFrame >= beat.startFrame && clampedFrame < beat.endFrame) {
      const localFrame = clampedFrame - beat.startFrame;
      const beatDuration = Math.max(1, beat.endFrame - beat.startFrame);
      const progress01 =
        beatDuration <= 1 ? 1 : Math.min(1, Math.max(0, localFrame / (beatDuration - 1)));
      return { beat, beatIndex: i, localFrame, beatDuration, progress01 };
    }
  }

  const fallbackIndex = manifest.beats.length - 1;
  const fallback = manifest.beats[fallbackIndex];
  const beatDuration = Math.max(1, fallback.endFrame - fallback.startFrame);
  return {
    beat: fallback,
    beatIndex: fallbackIndex,
    localFrame: beatDuration - 1,
    beatDuration,
    progress01: 1,
  };
}

/**
 * Retorna a legenda ativa (16 idiomas) no frame informado, ou null em intervalos mudos.
 */
export function resolveCaptionAtFrame(
  manifest: BeatManifest,
  frame: number,
): CaptionCue | null {
  const clampedFrame = Math.max(0, Math.min(manifest.durationInFrames - 1, Math.floor(frame)));
  for (const cue of manifest.captions) {
    if (clampedFrame >= cue.startFrame && clampedFrame < cue.endFrame) {
      return cue;
    }
  }
  return null;
}

