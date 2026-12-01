import { BG_150_SPEC } from "../schemas/video-spec.ts";
import { secondsToFrame } from "./voice-sync.ts";

export interface ScriptCueInput {
  readonly cueId: string;
  readonly text: string;
}

export interface AcousticPauseValley {
  readonly startSeconds: number;
  readonly endSeconds: number;
  readonly centerSeconds: number;
  readonly durationSeconds: number;
  readonly minEnergy: number;
  readonly depthScore: number;
}

export interface AlignedScriptCue {
  readonly cueId: string;
  readonly text: string;
  readonly audioStartSeconds: number;
  readonly audioEndSeconds: number;
  readonly timelineStartSeconds: number;
  readonly timelineEndSeconds: number;
  readonly durationSeconds: number;
  readonly startFrame: number;
  readonly endFrame: number;
  readonly durationFrames: number;
  readonly snappedToAcousticPause: boolean;
}

export interface AcousticAlignmentReport {
  readonly fps: number;
  readonly windowMs: number;
  readonly audioDurationSeconds: number;
  readonly leadInSeconds: number;
  readonly tailSeconds: number;
  readonly totalTimelineSeconds: number;
  readonly totalTimelineFrames: number;
  readonly speechStartSeconds: number;
  readonly speechEndSeconds: number;
  readonly adaptiveNoiseFloor: number;
  readonly speechReferenceLevel: number;
  readonly pausesDetected: number;
  readonly cuesSnappedToPause: number;
  readonly cues: readonly AlignedScriptCue[];
}

export function percentile(values: readonly number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const clamped = Math.max(0, Math.min(1, p));
  const index = (sorted.length - 1) * clamped;
  const lo = Math.floor(index);
  const hi = Math.ceil(index);
  if (lo === hi) return sorted[lo];
  const frac = index - lo;
  return sorted[lo] * (1 - frac) + sorted[hi] * frac;
}

export function computeRmsEnvelopeFromPcm16(
  pcmBytes: Uint8Array,
  sampleRate: number,
  windowMs: number = 20,
): number[] {
  const totalSamples = Math.floor(pcmBytes.byteLength / 2);
  const samplesPerWindow = Math.max(1, Math.round((sampleRate * windowMs) / 1000));
  const view = new DataView(pcmBytes.buffer, pcmBytes.byteOffset, pcmBytes.byteLength);

  const raw: number[] = [];
  for (let start = 0; start < totalSamples; start += samplesPerWindow) {
    const end = Math.min(totalSamples, start + samplesPerWindow);
    let sumSq = 0;
    for (let i = start; i < end; i += 1) {
      const sample = view.getInt16(i * 2, true) / 32768;
      sumSq += sample * sample;
    }
    raw.push(Math.sqrt(sumSq / Math.max(1, end - start)));
  }

  // 3-window moving average (~60 ms) keeps pauses crisp while smoothing single-sample spikes
  return raw.map((_, idx) => {
    const a = raw[Math.max(0, idx - 1)];
    const b = raw[idx];
    const c = raw[Math.min(raw.length - 1, idx + 1)];
    return (a + b * 2 + c) / 4;
  });
}

export function estimateWordSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const vowelGroups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, vowelGroups ? vowelGroups.length : 1);
}

export function estimateSentenceAcousticWeight(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 1;

  let weight = 0;
  for (const w of words) {
    weight += estimateWordSyllables(w) + 0.35;
    if (/[,.]$/.test(w)) weight += 0.9;
    if (/[;:!?]$/.test(w)) weight += 1.1;
  }
  return Math.max(1.2, weight);
}

export function detectAcousticPauseValleys(
  envelope: readonly number[],
  windowMs: number = 20,
  options?: {
    thresholdRatio?: number;
    minPauseMs?: number;
  },
): {
  noiseFloor: number;
  speechLevel: number;
  threshold: number;
  speechStartSeconds: number;
  speechEndSeconds: number;
  valleys: AcousticPauseValley[];
} {
  const secPerWin = windowMs / 1000;
  const totalSec = envelope.length * secPerWin;
  if (envelope.length === 0) {
    return {
      noiseFloor: 0,
      speechLevel: 0,
      threshold: 0,
      speechStartSeconds: 0,
      speechEndSeconds: 0,
      valleys: [],
    };
  }

  const noiseFloor = percentile(envelope, 0.18);
  const speechLevel = Math.max(noiseFloor + 1e-6, percentile(envelope, 0.85));
  const thresholdRatio = options?.thresholdRatio ?? 0.24;
  const threshold = noiseFloor + thresholdRatio * (speechLevel - noiseFloor);
  const minPauseWins = Math.max(2, Math.round((options?.minPauseMs ?? 160) / windowMs));

  let firstActive = 0;
  while (firstActive < envelope.length && envelope[firstActive] <= threshold) {
    firstActive += 1;
  }
  let lastActive = envelope.length - 1;
  while (lastActive > firstActive && envelope[lastActive] <= threshold) {
    lastActive -= 1;
  }

  const speechStartSeconds = Math.max(0, (firstActive - 1) * secPerWin);
  const speechEndSeconds = Math.min(totalSec, (lastActive + 2) * secPerWin);

  const valleys: AcousticPauseValley[] = [];
  let inLow = false;
  let lowStart = 0;
  let lowMin = Number.POSITIVE_INFINITY;

  for (let i = firstActive; i <= lastActive; i += 1) {
    const val = envelope[i];
    if (val <= threshold) {
      if (!inLow) {
        inLow = true;
        lowStart = i;
        lowMin = val;
      } else if (val < lowMin) {
        lowMin = val;
      }
    } else if (inLow) {
      const len = i - lowStart;
      if (len >= minPauseWins) {
        const startSeconds = lowStart * secPerWin;
        const endSeconds = i * secPerWin;
        const durationSeconds = endSeconds - startSeconds;
        const relativeDepth = Math.max(
          0,
          Math.min(1, (threshold - lowMin) / Math.max(1e-6, threshold - noiseFloor + 1e-5)),
        );
        const durationScore = Math.min(1, durationSeconds / 0.9);
        valleys.push({
          startSeconds: Number(startSeconds.toFixed(3)),
          endSeconds: Number(endSeconds.toFixed(3)),
          centerSeconds: Number(((startSeconds + endSeconds) / 2).toFixed(3)),
          durationSeconds: Number(durationSeconds.toFixed(3)),
          minEnergy: Number(lowMin.toFixed(6)),
          depthScore: Number((0.45 * relativeDepth + 0.55 * durationScore).toFixed(4)),
        });
      }
      inLow = false;
      lowMin = Number.POSITIVE_INFINITY;
    }
  }

  return {
    noiseFloor,
    speechLevel,
    threshold,
    speechStartSeconds: Number(speechStartSeconds.toFixed(3)),
    speechEndSeconds: Number(speechEndSeconds.toFixed(3)),
    valleys,
  };
}

export function alignScriptToAcousticEnvelope(
  sentences: readonly ScriptCueInput[],
  envelope: readonly number[],
  options?: {
    fps?: number;
    windowMs?: number;
    audioDurationSeconds?: number;
    leadInSeconds?: number;
    tailSeconds?: number;
    minPauseMs?: number;
    thresholdRatio?: number;
  },
): AcousticAlignmentReport {
  if (sentences.length === 0) {
    throw new Error("Informe ao menos uma frase para o alinhamento acústico.");
  }

  const fps = options?.fps ?? BG_150_SPEC.fps;
  const windowMs = options?.windowMs ?? 20;
  const audioDurationSeconds =
    options?.audioDurationSeconds ?? Number(((envelope.length * windowMs) / 1000).toFixed(3));
  const leadInSeconds = Math.max(0, options?.leadInSeconds ?? 0);
  const tailSeconds = Math.max(0, options?.tailSeconds ?? 0);

  const detected = detectAcousticPauseValleys(envelope, windowMs, {
    minPauseMs: options?.minPauseMs ?? 160,
    thresholdRatio: options?.thresholdRatio ?? 0.24,
  });

  const speechStart = detected.speechStartSeconds;
  const speechEnd =
    detected.speechEndSeconds > speechStart + 0.2
      ? detected.speechEndSeconds
      : audioDurationSeconds;
  const activeSpan = Math.max(0.2, speechEnd - speechStart);

  const weights = sentences.map((s) => estimateSentenceAcousticWeight(s.text));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const weightShares = weights.map((w) => w / totalWeight);

  const expectedCumTime: number[] = [];
  let accShare = 0;
  for (let i = 0; i < sentences.length; i += 1) {
    accShare += weightShares[i];
    expectedCumTime.push(speechStart + accShare * activeSpan);
  }

  interface CandidatePoint {
    time: number;
    isAcousticPause: boolean;
    pauseBonus: number;
  }

  const candidates: CandidatePoint[] = [
    { time: speechStart, isAcousticPause: true, pauseBonus: 1 },
  ];

  // Add real acoustic pause centers
  for (const v of detected.valleys) {
    if (v.centerSeconds > speechStart + 0.15 && v.centerSeconds < speechEnd - 0.15) {
      candidates.push({
        time: v.centerSeconds,
        isAcousticPause: true,
        pauseBonus: v.depthScore,
      });
    }
  }

  // Add fine fallback anchors at expected cumulative boundaries (heavily penalized vs real pauses)
  for (let i = 0; i < sentences.length - 1; i += 1) {
    const exp = expectedCumTime[i];
    const hasNearbyPause = candidates.some((c) => Math.abs(c.time - exp) < 0.22);
    if (!hasNearbyPause && exp > speechStart + 0.1 && exp < speechEnd - 0.1) {
      candidates.push({
        time: Number(exp.toFixed(3)),
        isAcousticPause: false,
        pauseBonus: -2.5,
      });
    }
  }

  candidates.push({ time: speechEnd, isAcousticPause: true, pauseBonus: 1 });
  candidates.sort((a, b) => a.time - b.time);

  // Deduplicate candidates closer than 80 ms, keeping the stronger acoustic pause
  const deduped: CandidatePoint[] = [];
  for (const pt of candidates) {
    const last = deduped.at(-1);
    if (last && Math.abs(pt.time - last.time) < 0.08) {
      if (pt.pauseBonus > last.pauseBonus) {
        deduped[deduped.length - 1] = pt;
      }
    } else {
      deduped.push(pt);
    }
  }

  const n = sentences.length;
  const m = deduped.length;
  const INF = 1e12;
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m).fill(INF));
  const parent: number[][] = Array.from({ length: n + 1 }, () => Array(m).fill(-1));
  dp[0][0] = 0;

  for (let i = 1; i <= n; i += 1) {
    const expectedDur = weightShares[i - 1] * activeSpan;
    const expectedEnd = expectedCumTime[i - 1];
    const minDur = Math.max(0.35, expectedDur * 0.42);
    const maxDur = Math.max(1.5, expectedDur * 2.35);

    const kStart = i === n ? m - 1 : i;
    const kEnd = i === n ? m - 1 : m - 1 - (n - i);

    for (let k = kStart; k <= kEnd; k += 1) {
      const endPt = deduped[k];
      for (let prev = i - 1; prev < k; prev += 1) {
        const baseCost = dp[i - 1][prev];
        if (baseCost >= INF * 0.5) continue;

        const dur = endPt.time - deduped[prev].time;
        if (dur < 0.25) continue;

        const durRatioErr = (dur - expectedDur) / Math.max(0.6, expectedDur);
        const rangePenalty =
          dur < minDur ? ((minDur - dur) / minDur) * 18 : dur > maxDur ? ((dur - maxDur) / maxDur) * 14 : 0;
        const cumErr = (endPt.time - expectedEnd) / activeSpan;
        const pauseTerm = i < n ? -endPt.pauseBonus * 1.15 : 0;

        const cost =
          baseCost +
          durRatioErr * durRatioErr * 4.5 +
          cumErr * cumErr * 32.0 +
          rangePenalty +
          pauseTerm;

        if (cost < dp[i][k]) {
          dp[i][k] = cost;
          parent[i][k] = prev;
        }
      }
    }
  }

  // Backtrack optimal cut indices
  const cutIndices: number[] = Array(n + 1).fill(0);
  cutIndices[n] = m - 1;
  let validBacktrack = dp[n][m - 1] < INF * 0.5;
  if (validBacktrack) {
    for (let i = n; i >= 1; i -= 1) {
      const prev = parent[i][cutIndices[i]];
      if (prev < 0) {
        validBacktrack = false;
        break;
      }
      cutIndices[i - 1] = prev;
    }
  }

  const totalTimelineSeconds = Number((leadInSeconds + audioDurationSeconds + tailSeconds).toFixed(3));
  const totalTimelineFrames = secondsToFrame(totalTimelineSeconds, fps);

  const cues: AlignedScriptCue[] = [];
  let prevEndFrame = secondsToFrame(leadInSeconds + speechStart, fps);
  let cuesSnappedToPause = 0;

  for (let i = 0; i < n; i += 1) {
    const startSec = validBacktrack
      ? deduped[cutIndices[i]].time
      : i === 0
        ? speechStart
        : expectedCumTime[i - 1];
    const endPt = validBacktrack ? deduped[cutIndices[i + 1]] : null;
    const endSec = endPt ? endPt.time : expectedCumTime[i];

    const timelineStartSeconds = Number((leadInSeconds + startSec).toFixed(3));
    const timelineEndSeconds = Number((leadInSeconds + endSec).toFixed(3));
    const startFrame = Math.max(prevEndFrame, secondsToFrame(timelineStartSeconds, fps));
    const endFrame = Math.max(startFrame + 1, secondsToFrame(timelineEndSeconds, fps));
    prevEndFrame = endFrame;

    const snapped = i === n - 1 ? true : Boolean(endPt?.isAcousticPause);
    if (snapped) cuesSnappedToPause += 1;

    cues.push({
      cueId: sentences[i].cueId,
      text: sentences[i].text,
      audioStartSeconds: Number(startSec.toFixed(3)),
      audioEndSeconds: Number(endSec.toFixed(3)),
      timelineStartSeconds,
      timelineEndSeconds,
      durationSeconds: Number((endSec - startSec).toFixed(3)),
      startFrame,
      endFrame,
      durationFrames: endFrame - startFrame,
      snappedToAcousticPause: snapped,
    });
  }

  return {
    fps,
    windowMs,
    audioDurationSeconds: Number(audioDurationSeconds.toFixed(3)),
    leadInSeconds,
    tailSeconds,
    totalTimelineSeconds,
    totalTimelineFrames,
    speechStartSeconds: Number(speechStart.toFixed(3)),
    speechEndSeconds: Number(speechEnd.toFixed(3)),
    adaptiveNoiseFloor: Number(detected.noiseFloor.toFixed(6)),
    speechReferenceLevel: Number(detected.speechLevel.toFixed(6)),
    pausesDetected: detected.valleys.length,
    cuesSnappedToPause,
    cues,
  };
}

