import { useMemo, type FC } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { AudioTimeline } from "../audio/index.ts";
import {
  BGVF_FONT_FAMILIES,
  BottomCaptionGrid,
  resolveActiveCaptionState,
  TopCaptionGrid,
} from "../captions/index.ts";
import { usePreloaded3DVault } from "../components-3d/index.ts";
import { resolveBeatAtFrame } from "../engine/deterministic.ts";
import type { BeatManifest } from "../schemas/beat-manifest.ts";
import {
  MainVisualArea,
  ProgressIndicator,
  SafeZones,
} from "../templates/index.ts";
import {
  LOCAL_AUDIO_URLS,
  LOCAL_SVG_URLS,
  usePreloadLocalAssets,
} from "./local-assets.ts";

export interface Bg150CompositionProps {
  manifest: BeatManifest;
  showSafeZoneGuides?: boolean;
}

export const Bg150Composition: FC<Bg150CompositionProps> = ({
  manifest,
  showSafeZoneGuides = false,
}) => {
  usePreloadLocalAssets();
  const has3DBeats = useMemo(
    () => manifest.beats.some((entry) => entry.mode === "ps1_3d"),
    [manifest.beats],
  );
  const vault3D = usePreloaded3DVault(has3DBeats);
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const { beat, localFrame, beatDuration } = resolveBeatAtFrame(manifest, frame);
  const activeCaptionState = resolveActiveCaptionState(manifest, frame);

  const sansFont = `"${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
  const monoFont = `"${BGVF_FONT_FAMILIES.mono}", monospace`;
  const iconResolver = (assetId?: string) => (assetId ? LOCAL_SVG_URLS[assetId] : undefined);

  return (
    <SafeZones showGuides={showSafeZoneGuides} monoFontFamily={monoFont}>
      {/* Layer 1: Dedicated Audio Timeline (Music + Deterministic Ducking + Human Narration + SFX) */}
      <AudioTimeline manifest={manifest} audioUrls={LOCAL_AUDIO_URLS} />

      {/* Layer 2: Top 8 Languages Band (4x2) */}
      <TopCaptionGrid
        translations={activeCaptionState?.cue.translations ?? null}
        monoFontFamily={monoFont}
      />

      {/* Layer 3 & 4: Central Main Visual Area (960x908) + MascotLayer + Diegetic/Template HUD */}
      <MainVisualArea
        manifest={manifest}
        beat={beat}
        frame={frame}
        localFrame={localFrame}
        beatDuration={beatDuration}
        fps={fps}
        sansFontFamily={sansFont}
        monoFontFamily={monoFont}
        iconResolver={iconResolver}
        mascotSvgUrl={LOCAL_SVG_URLS.svg_mascot_silhouette_v1}
        vault3D={vault3D}
      />

      {/* Layer 5: Bottom 8 Languages Band (4x2) */}
      <BottomCaptionGrid
        translations={activeCaptionState?.cue.translations ?? null}
        monoFontFamily={monoFont}
      />

      {/* Layer 6: Real-time Timeline Progress Indicator (960x16) */}
      <ProgressIndicator
        frame={frame}
        durationInFrames={durationInFrames}
        beats={manifest.beats}
      />
    </SafeZones>
  );
};
