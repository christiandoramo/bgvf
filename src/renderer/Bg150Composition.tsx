import type { FC } from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { AudioTimeline } from "../audio/index.ts";
import {
  BGVF_FONT_FAMILIES,
  BottomCaptionGrid,
  resolveActiveCaptionState,
  TopCaptionGrid,
} from "../captions/index.ts";
import {
  ClueDiagram,
  CutawayFloorplan,
  DiegeticOverlayLayer,
  KineticCounter,
  ProgressBar,
  RuleCard,
  TACTICAL_PALETTE,
  TacticalPanel,
  TapeHeaderHUD,
  TitleCard,
} from "../components-2d/index.ts";
import { Ps1Stage3D, usePreloaded3DVault } from "../components-3d/index.ts";
import { resolveBeatAtFrame } from "../engine/deterministic.ts";
import type { BeatManifest } from "../schemas/beat-manifest.ts";
import {
  LOCAL_AUDIO_URLS,
  LOCAL_SVG_URLS,
  usePreloadLocalAssets,
} from "./local-assets.ts";

export interface Bg150CompositionProps {
  manifest: BeatManifest;
}

const Ps1BeatMount: FC<{
  beatId: string;
  payload: NonNullable<BeatManifest["beats"][number]["ps13d"]>;
  localFrame: number;
  beatDuration: number;
  fps: number;
  monoFontFamily: string;
}> = ({ beatId, payload, localFrame, beatDuration, fps, monoFontFamily }) => {
  const vault = usePreloaded3DVault();
  if (!vault) return null;
  return (
    <Ps1Stage3D
      beatId={beatId}
      payload={payload}
      localFrame={localFrame}
      beatDuration={beatDuration}
      fps={fps}
      vault={vault}
      monoFontFamily={monoFontFamily}
    />
  );
};

export const Bg150Composition: FC<Bg150CompositionProps> = ({ manifest }) => {
  usePreloadLocalAssets();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const { beat, localFrame, beatDuration } = resolveBeatAtFrame(manifest, frame);
  const activeCaptionState = resolveActiveCaptionState(manifest, frame);

  const sansFont = `"${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
  const monoFont = `"${BGVF_FONT_FAMILIES.mono}", monospace`;
  const iconResolver = (assetId?: string) => (assetId ? LOCAL_SVG_URLS[assetId] : undefined);

  const beatBoundaries = manifest.beats.slice(1).map((b) => b.startFrame);
  const mascotBobY = Math.round(Math.sin(frame * 0.12) * 4);

  const renderStageBody = () => {
    if (beat.mode === "tactical_2d" && beat.tactical2d) {
      switch (beat.tactical2d.component) {
        case "title_card":
          return (
            <TitleCard
              payload={beat.tactical2d}
              localFrame={localFrame}
              fps={fps}
              iconUrl={iconResolver(beat.tactical2d.badgeIconAssetId)}
              sansFontFamily={sansFont}
              monoFontFamily={monoFont}
            />
          );
        case "cutaway_floorplan":
          return (
            <CutawayFloorplan
              payload={beat.tactical2d}
              localFrame={localFrame}
              beatDuration={beatDuration}
              monoFontFamily={monoFont}
            />
          );
        case "rule_card":
          return (
            <RuleCard
              payload={beat.tactical2d}
              localFrame={localFrame}
              fps={fps}
              iconUrl={iconResolver(beat.tactical2d.iconAssetId)}
              sansFontFamily={sansFont}
              monoFontFamily={monoFont}
            />
          );
        case "kinetic_counter":
          return (
            <KineticCounter
              beatId={beat.beatId}
              payload={beat.tactical2d}
              localFrame={localFrame}
              beatDuration={beatDuration}
              monoFontFamily={monoFont}
            />
          );
        case "clue_diagram":
          return (
            <ClueDiagram
              payload={beat.tactical2d}
              localFrame={localFrame}
              iconResolver={iconResolver}
              monoFontFamily={monoFont}
            />
          );
      }
    }

    if (beat.mode === "ps1_3d" && beat.ps13d) {
      return (
        <Ps1BeatMount
          beatId={beat.beatId}
          payload={beat.ps13d}
          localFrame={localFrame}
          beatDuration={beatDuration}
          fps={fps}
          monoFontFamily={monoFont}
        />
      );
    }

    return null;
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: TACTICAL_PALETTE.voidNight,
        padding: "34px 60px 42px 60px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Dedicated Audio Timeline (Music + Deterministic Ducking + Human Narration + SFX) */}
      <AudioTimeline manifest={manifest} audioUrls={LOCAL_AUDIO_URLS} />

      {/* Top 8 Languages Band */}
      <TopCaptionGrid
        translations={activeCaptionState?.cue.translations ?? null}
        monoFontFamily={monoFont}
      />

      {/* Central Visual Stage (960px wide x 908px tall) */}
      <div style={{ height: 908, display: "flex", flexDirection: "column", position: "relative" }}>
        <TacticalPanel
          header={
            <TapeHeaderHUD
              config={beat.hud}
              frame={frame}
              fps={fps}
              monoFontFamily={monoFont}
            />
          }
        >
          {renderStageBody()}

          <DiegeticOverlayLayer
            beatId={beat.beatId}
            overlay={beat.overlay2d}
            localFrame={localFrame}
            fps={fps}
            monoFontFamily={monoFont}
          />

          {manifest.showMascotBadge ? (
            <div
              style={{
                position: "absolute",
                right: 36,
                bottom: 34,
                transform: `translateY(${mascotBobY}px)`,
                opacity: 0.92,
              }}
            >
              <Img
                src={LOCAL_SVG_URLS.svg_mascot_silhouette_v1}
                style={{ width: 54, height: 54 }}
              />
            </div>
          ) : null}
        </TacticalPanel>
      </div>

      {/* Bottom 8 Languages Band */}
      <BottomCaptionGrid
        translations={activeCaptionState?.cue.translations ?? null}
        monoFontFamily={monoFont}
      />

      {/* Timeline Progress Bar */}
      <ProgressBar
        frame={frame}
        durationInFrames={durationInFrames}
        beatBoundaries={beatBoundaries}
      />
    </AbsoluteFill>
  );
};
