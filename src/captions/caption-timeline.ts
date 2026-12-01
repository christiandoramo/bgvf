import type { BeatManifest, CaptionCue } from "../schemas/beat-manifest.ts";
import { ALL_LANGUAGE_CODES, type LanguageCode } from "../schemas/video-spec.ts";

export interface LanguageCaptionEvent {
  readonly cueId: string;
  readonly languageCode: LanguageCode;
  readonly text: string;
  readonly startFrame: number;
  readonly endFrame: number;
  readonly durationFrames: number;
  readonly reviewStatus: "draft" | "reviewed" | "approved";
  readonly reviewer?: string;
}

export interface ActiveCaptionState {
  readonly cue: CaptionCue;
  readonly localFrame: number;
  readonly durationFrames: number;
  readonly progress: number;
}

export function buildLanguageCaptionEvents(
  captions: readonly CaptionCue[],
  languageCode: LanguageCode,
): LanguageCaptionEvent[] {
  return captions.map((cue) => ({
    cueId: cue.cueId,
    languageCode,
    text: cue.translations[languageCode],
    startFrame: cue.startFrame,
    endFrame: cue.endFrame,
    durationFrames: cue.endFrame - cue.startFrame,
    reviewStatus: cue.reviewStatus ?? "draft",
    ...(cue.reviewer ? { reviewer: cue.reviewer } : {}),
  }));
}

export function buildCaptionTimelineByLanguage(
  captions: readonly CaptionCue[],
): Record<LanguageCode, LanguageCaptionEvent[]> {
  return Object.fromEntries(
    ALL_LANGUAGE_CODES.map((code) => [code, buildLanguageCaptionEvents(captions, code)]),
  ) as Record<LanguageCode, LanguageCaptionEvent[]>;
}

export function resolveActiveCaptionState(
  manifest: BeatManifest,
  frame: number,
): ActiveCaptionState | null {
  for (const cue of manifest.captions) {
    if (frame >= cue.startFrame && frame < cue.endFrame) {
      const durationFrames = Math.max(1, cue.endFrame - cue.startFrame);
      const localFrame = frame - cue.startFrame;
      return {
        cue,
        localFrame,
        durationFrames,
        progress: Math.min(1, Math.max(0, localFrame / durationFrames)),
      };
    }
  }
  return null;
}

