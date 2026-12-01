import { BG_150_SPEC } from "../../schemas/src/video-spec.ts";

export interface SilenceInterval {
  readonly startSeconds: number;
  readonly endSeconds: number;
  readonly durationSeconds: number;
}

export interface SpeechSegmentTiming {
  readonly segmentId: string;
  readonly startSeconds: number;
  readonly endSeconds: number;
  readonly durationSeconds: number;
  readonly startFrame: number;
  readonly endFrame: number;
  readonly durationFrames: number;
}

export interface BlockTimingInput {
  readonly blockId: string;
  readonly durationSeconds: number;
  readonly spokenEn?: string;
}

export interface AssembledBlockTiming {
  readonly blockId: string;
  readonly startSeconds: number;
  readonly endSeconds: number;
  readonly durationSeconds: number;
  readonly startFrame: number;
  readonly endFrame: number;
  readonly durationFrames: number;
  readonly spokenEn?: string;
}

export interface AssembledTimelineResult {
  readonly fps: number;
  readonly leadInSeconds: number;
  readonly gapSeconds: number;
  readonly tailSeconds: number;
  readonly totalDurationSeconds: number;
  readonly totalDurationFrames: number;
  readonly blocks: readonly AssembledBlockTiming[];
}

export function secondsToFrame(seconds: number, fps: number = BG_150_SPEC.fps): number {
  return Math.max(0, Math.round(seconds * fps));
}

export function parseSilenceDetectLog(stderr: string): SilenceInterval[] {
  const silences: SilenceInterval[] = [];
  let pendingStart: number | null = null;

  for (const rawLine of stderr.split(/\r?\n/)) {
    const startMatch = rawLine.match(/silence_start:\s*(-?\d+(?:\.\d+)?)/);
    if (startMatch) {
      pendingStart = Math.max(0, Number(startMatch[1]));
      continue;
    }

    const endMatch = rawLine.match(
      /silence_end:\s*(-?\d+(?:\.\d+)?)\s*\|\s*silence_duration:\s*(-?\d+(?:\.\d+)?)/,
    );
    if (endMatch) {
      const endSeconds = Math.max(0, Number(endMatch[1]));
      const durationSeconds = Math.max(0, Number(endMatch[2]));
      const startSeconds =
        pendingStart !== null ? pendingStart : Math.max(0, endSeconds - durationSeconds);
      silences.push({
        startSeconds: Number(startSeconds.toFixed(3)),
        endSeconds: Number(endSeconds.toFixed(3)),
        durationSeconds: Number(durationSeconds.toFixed(3)),
      });
      pendingStart = null;
    }
  }

  return silences.sort((a, b) => a.startSeconds - b.startSeconds);
}

export function deriveSpeechSegmentsFromSilences(
  totalDurationSeconds: number,
  silences: readonly SilenceInterval[],
  options?: {
    fps?: number;
    minSpeechSeconds?: number;
    idPrefix?: string;
  },
): SpeechSegmentTiming[] {
  const fps = options?.fps ?? BG_150_SPEC.fps;
  const minSpeechSeconds = options?.minSpeechSeconds ?? 0.25;
  const idPrefix = options?.idPrefix ?? "seg";
  const clampedTotal = Math.max(0, totalDurationSeconds);
  const totalFrames = Math.max(1, secondsToFrame(clampedTotal, fps));

  const sortedSilences = [...silences]
    .filter((s) => s.endSeconds > s.startSeconds)
    .sort((a, b) => a.startSeconds - b.startSeconds);

  const rawSpeech: Array<{ start: number; end: number }> = [];
  let cursor = 0;

  for (const silence of sortedSilences) {
    const sStart = Math.max(cursor, Math.min(clampedTotal, silence.startSeconds));
    const sEnd = Math.max(sStart, Math.min(clampedTotal, silence.endSeconds));
    if (sStart - cursor >= minSpeechSeconds) {
      rawSpeech.push({ start: cursor, end: sStart });
    }
    cursor = Math.max(cursor, sEnd);
  }

  if (clampedTotal - cursor >= minSpeechSeconds) {
    rawSpeech.push({ start: cursor, end: clampedTotal });
  }

  if (rawSpeech.length === 0 && clampedTotal > 0) {
    rawSpeech.push({ start: 0, end: clampedTotal });
  }

  const result: SpeechSegmentTiming[] = [];
  let previousEndFrame = 0;

  for (let idx = 0; idx < rawSpeech.length; idx += 1) {
    const item = rawSpeech[idx];
    const startFrame = Math.max(previousEndFrame, secondsToFrame(item.start, fps));
    const rawEndFrame = Math.min(totalFrames, secondsToFrame(item.end, fps));
    const endFrame = Math.max(startFrame + 1, rawEndFrame);
    previousEndFrame = endFrame;

    result.push({
      segmentId: `${idPrefix}_${String(idx + 1).padStart(2, "0")}`,
      startSeconds: Number(item.start.toFixed(3)),
      endSeconds: Number(item.end.toFixed(3)),
      durationSeconds: Number((item.end - item.start).toFixed(3)),
      startFrame,
      endFrame,
      durationFrames: endFrame - startFrame,
    });
  }

  return result;
}

export function assembleBlockTimeline(
  blocks: readonly BlockTimingInput[],
  options?: {
    fps?: number;
    leadInSeconds?: number;
    gapSeconds?: number;
    tailSeconds?: number;
  },
): AssembledTimelineResult {
  const fps = options?.fps ?? BG_150_SPEC.fps;
  const leadInSeconds = Math.max(0, options?.leadInSeconds ?? 0.4);
  const gapSeconds = Math.max(0, options?.gapSeconds ?? 0.35);
  const tailSeconds = Math.max(0, options?.tailSeconds ?? 0.6);

  const assembled: AssembledBlockTiming[] = [];
  let cursorSeconds = leadInSeconds;

  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    if (!Number.isFinite(block.durationSeconds) || block.durationSeconds <= 0) {
      throw new Error(`Duração inválida para o bloco ${block.blockId}: ${block.durationSeconds}`);
    }

    const startSeconds = cursorSeconds;
    const endSeconds = startSeconds + block.durationSeconds;
    const startFrame = secondsToFrame(startSeconds, fps);
    const endFrame = Math.max(startFrame + 1, secondsToFrame(endSeconds, fps));

    assembled.push({
      blockId: block.blockId,
      startSeconds: Number(startSeconds.toFixed(3)),
      endSeconds: Number(endSeconds.toFixed(3)),
      durationSeconds: Number(block.durationSeconds.toFixed(3)),
      startFrame,
      endFrame,
      durationFrames: endFrame - startFrame,
      ...(block.spokenEn ? { spokenEn: block.spokenEn } : {}),
    });

    cursorSeconds = endSeconds + (i < blocks.length - 1 ? gapSeconds : 0);
  }

  const totalDurationSeconds = Number((cursorSeconds + tailSeconds).toFixed(3));
  const lastEndFrame = assembled.at(-1)?.endFrame ?? 0;
  const totalDurationFrames = Math.max(
    lastEndFrame + 1,
    secondsToFrame(totalDurationSeconds, fps),
  );

  return {
    fps,
    leadInSeconds,
    gapSeconds,
    tailSeconds,
    totalDurationSeconds,
    totalDurationFrames,
    blocks: assembled,
  };
}

