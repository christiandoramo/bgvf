import type { FC } from "react";
import { Audio, Sequence, staticFile } from "remotion";
import type { BeatManifest } from "../schemas/beat-manifest.ts";
import {
  computeMusicVolumeAtFrame,
  resolveStaticNarrationPath,
} from "./audio-mix.ts";

export interface AudioTimelineProps {
  manifest: BeatManifest;
  audioUrls: Readonly<Record<string, string>>;
}

export const AudioTimeline: FC<AudioTimelineProps> = ({ manifest, audioUrls }) => {
  const musicUrl = manifest.audio.musicAssetId
    ? audioUrls[manifest.audio.musicAssetId]
    : undefined;

  return (
    <>
      {musicUrl ? (
        <Audio
          src={musicUrl}
          volume={(frame) =>
            computeMusicVolumeAtFrame(
              frame,
              manifest.audio.musicVolume,
              manifest.audio.narrationClips,
            )
          }
          loop
        />
      ) : null}

      {manifest.audio.narrationClips.map((clip) => (
        <Sequence
          key={clip.clipId}
          from={clip.startFrame}
          durationInFrames={clip.durationInFrames}
        >
          <Audio src={staticFile(resolveStaticNarrationPath(clip.localWavPath))} volume={clip.volume} />
        </Sequence>
      ))}

      {manifest.beats.map((beat) =>
        beat.sfxCues.map((cue, idx) => {
          const sfxUrl = audioUrls[cue.assetId];
          if (!sfxUrl) return null;
          const from = beat.startFrame + cue.offsetFrame;
          const duration = Math.max(1, beat.endFrame - from);
          return (
            <Sequence key={`${beat.beatId}_sfx_${idx}`} from={from} durationInFrames={duration}>
              <Audio src={sfxUrl} volume={cue.volume} />
            </Sequence>
          );
        }),
      )}
    </>
  );
};

