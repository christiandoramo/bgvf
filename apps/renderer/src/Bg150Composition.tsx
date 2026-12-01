import type { FC } from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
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
} from "../../../packages/components-2d/src/index.ts";
import {
  Ps1Stage3D,
  usePreloaded3DVault,
} from "../../../packages/components-3d/src/index.ts";
import type { BeatManifest } from "../../../packages/schemas/src/beat-manifest.ts";
import { LANGUAGE_BANDS } from "../../../packages/schemas/src/video-spec.ts";
import {
  resolveBeatAtFrame,
  resolveCaptionAtFrame,
} from "../../../packages/story-engine/src/deterministic.ts";
import {
  BGVF_FONT_FAMILIES,
  fontFamilyForLanguage,
  LOCAL_AUDIO_URLS,
  LOCAL_SVG_URLS,
  type LanguageCode,
  usePreloadLocalAssets,
} from "./local-assets.ts";

export interface Bg150CompositionProps {
  manifest: BeatManifest;
}

const CaptionBandGrid: FC<{
  codes: readonly LanguageCode[];
  translations: Record<LanguageCode, string> | null;
  monoFontFamily: string;
}> = ({ codes, translations, monoFontFamily }) => {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "repeat(4, 1fr)",
        gap: 8,
        height: 444,
        width: "100%",
      }}
    >
      {codes.map((code) => {
        const isRtl = code === "ar";
        const text = translations ? translations[code] : "";
        return (
          <div
            key={code}
            dir={isRtl ? "rtl" : "ltr"}
            style={{
              backgroundColor: TACTICAL_PALETTE.stageShadow,
              border: `2px solid ${TACTICAL_PALETTE.slateGrid}`,
              borderRadius: 8,
              padding: "7px 12px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              overflow: "hidden",
              fontFamily: fontFamilyForLanguage(code),
              fontSize: 21,
              lineHeight: 1.25,
              color: TACTICAL_PALETTE.bonePaper,
              textAlign: isRtl ? "right" : "left",
            }}
          >
            <span
              dir="ltr"
              style={{
                fontFamily: monoFontFamily,
                fontSize: 13,
                color: TACTICAL_PALETTE.amberSignal,
                backgroundColor: "rgba(240, 199, 94, 0.12)",
                border: `1px solid rgba(240, 199, 94, 0.35)`,
                borderRadius: 4,
                padding: "1px 5px",
                flexShrink: 0,
              }}
            >
              {code}
            </span>
            <span style={{ flex: 1, overflow: "hidden" }}>{text}</span>
          </div>
        );
      })}
    </div>
  );
};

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
  const activeCaption = resolveCaptionAtFrame(manifest, frame);

  const sansFont = `"${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
  const monoFont = `"${BGVF_FONT_FAMILIES.mono}", monospace`;
  const iconResolver = (assetId?: string) => (assetId ? LOCAL_SVG_URLS[assetId] : undefined);

  const musicUrl = manifest.audio.musicAssetId
    ? LOCAL_AUDIO_URLS[manifest.audio.musicAssetId]
    : undefined;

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
      {/* Audio Timeline: Music Loop + Frame-Exact SFX Sequences */}
      {musicUrl ? (
        <Audio src={musicUrl} volume={manifest.audio.musicVolume} loop />
      ) : null}

      {manifest.beats.map((b) =>
        b.sfxCues.map((cue, idx) => {
          const sfxUrl = LOCAL_AUDIO_URLS[cue.assetId];
          if (!sfxUrl) return null;
          return (
            <Sequence
              key={`${b.beatId}_sfx_${idx}`}
              from={b.startFrame + cue.offsetFrame}
              durationInFrames={Math.max(1, b.endFrame - (b.startFrame + cue.offsetFrame))}
            >
              <Audio src={sfxUrl} volume={cue.volume} />
            </Sequence>
          );
        }),
      )}

      {/* Top 8 Languages Band */}
      <CaptionBandGrid
        codes={LANGUAGE_BANDS.top}
        translations={activeCaption?.translations ?? null}
        monoFontFamily={monoFont}
      />

      {/* Central Visual Stage (960px wide x ~900px tall, respecting safe zones) */}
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
      <CaptionBandGrid
        codes={LANGUAGE_BANDS.bottom}
        translations={activeCaption?.translations ?? null}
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

