export interface NarrationWindow {
  readonly startFrame: number;
  readonly durationInFrames: number;
}

export interface MusicDuckConfig {
  readonly duckRatio?: number;
  readonly rampFrames?: number;
}

export const AUDIO_MIX_DEFAULTS = {
  targetIntegratedLufs: -14,
  maxTruePeakDbtp: -1.5,
  musicDuckRatio: 0.36,
  musicDuckRampFrames: 12,
} as const;

/**
 * Calcula determinísticamente o volume da trilha musical no frame `frame`,
 * aplicando ducking suave (rampa linear) sempre que algum clipe de narração está ativo.
 */
export function computeMusicVolumeAtFrame(
  frame: number,
  baseVolume: number,
  narrationClips: readonly NarrationWindow[],
  config?: MusicDuckConfig,
): number {
  const clampedBase = Math.max(0, Math.min(1, baseVolume));
  if (narrationClips.length === 0 || clampedBase === 0) {
    return clampedBase;
  }

  const duckRatio = Math.max(0.05, Math.min(1, config?.duckRatio ?? AUDIO_MIX_DEFAULTS.musicDuckRatio));
  const ramp = Math.max(1, Math.round(config?.rampFrames ?? AUDIO_MIX_DEFAULTS.musicDuckRampFrames));

  let factor = 1;
  for (const clip of narrationClips) {
    const start = clip.startFrame;
    const end = clip.startFrame + clip.durationInFrames;

    if (frame >= start && frame <= end) {
      factor = Math.min(factor, duckRatio);
      break;
    }
    if (frame >= start - ramp && frame < start) {
      const progress = (frame - (start - ramp)) / ramp;
      factor = Math.min(factor, 1 - progress * (1 - duckRatio));
    } else if (frame > end && frame <= end + ramp) {
      const progress = (frame - end) / ramp;
      factor = Math.min(factor, duckRatio + progress * (1 - duckRatio));
    }
  }

  return Number((clampedBase * factor).toFixed(4));
}

export function resolveStaticNarrationPath(localWavPath: string): string {
  const publicPrefix = "public/";
  return localWavPath.startsWith(publicPrefix)
    ? localWavPath.slice(publicPrefix.length)
    : localWavPath;
}

