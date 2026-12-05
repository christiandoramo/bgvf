import type { FC } from "react";
import { interpolate } from "remotion";
import {
  ClueDiagram,
  CutawayFloorplan,
  DiegeticOverlayLayer,
  KineticCounter,
  RuleCard,
  TACTICAL_PALETTE,
  TacticalPanel,
  TapeHeaderHUD,
  TitleCard,
} from "../components-2d/index.ts";
import {
  type Preloaded3DVault,
  Ps1Stage3D,
  usePreloaded3DVault,
} from "../components-3d/index.ts";
import type { BeatEntry, BeatManifest, TemplateId } from "../schemas/beat-manifest.ts";
import { MascotLayer } from "./MascotLayer.tsx";
import { BG_150_SAFE_ZONES } from "./safe-zones.ts";

const Ps1BeatMount: FC<{
  beatId: string;
  payload: NonNullable<BeatEntry["ps13d"]>;
  localFrame: number;
  beatDuration: number;
  fps: number;
  monoFontFamily: string;
  vault3D?: Preloaded3DVault | null;
}> = ({ beatId, payload, localFrame, beatDuration, fps, monoFontFamily, vault3D }) => {
  const fallbackVault = usePreloaded3DVault(vault3D === undefined);
  const resolvedVault = vault3D !== undefined ? vault3D : fallbackVault;
  if (!resolvedVault) return null;
  return (
    <Ps1Stage3D
      beatId={beatId}
      payload={payload}
      localFrame={localFrame}
      beatDuration={beatDuration}
      fps={fps}
      vault={resolvedVault}
      monoFontFamily={monoFontFamily}
    />
  );
};

const ObservationTimerHUD: FC<{
  localFrame: number;
  beatDuration: number;
  fps: number;
  monoFontFamily: string;
}> = ({ localFrame, beatDuration, fps, monoFontFamily }) => {
  const remainingFrames = Math.max(0, beatDuration - localFrame);
  const remainingSec = Math.ceil(remainingFrames / fps);
  const progressLeft = interpolate(
    localFrame,
    [0, Math.max(1, beatDuration - 1)],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const { observationHudBox } = BG_150_SAFE_ZONES.stageSafeAnchors;

  return (
    <div
      data-hud="puzzle-observation-timer"
      style={{
        position: "absolute",
        right: observationHudBox.rightPx,
        top: observationHudBox.topPx,
        backgroundColor: "rgba(16, 16, 24, 0.88)",
        border: `2px solid ${TACTICAL_PALETTE.gardenMoss}`,
        borderRadius: 8,
        padding: "8px 14px",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        minWidth: 186,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: monoFontFamily,
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: 1.8,
          color: TACTICAL_PALETTE.bonePaper,
          display: "flex",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <span style={{ color: "#7ad3a8" }}>OBSERVE</span>
        <span>{String(remainingSec).padStart(2, "0")}S</span>
      </div>
      <div
        style={{
          width: "100%",
          height: 6,
          borderRadius: 3,
          backgroundColor: TACTICAL_PALETTE.slateGrid,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${Math.round(progressLeft * 100)}%`,
            height: "100%",
            backgroundColor: "#7ad3a8",
          }}
        />
      </div>
    </div>
  );
};

function resolveStageAccent(template: TemplateId, beat: BeatEntry): string {
  if (beat.narrativePhase === "observation" && template === "BG-150-PUZZLE") {
    return TACTICAL_PALETTE.gardenMoss;
  }
  if (beat.narrativePhase === "reveal" || beat.narrativePhase === "payoff") {
    return TACTICAL_PALETTE.alertCrimson;
  }
  return TACTICAL_PALETTE.amberSignal;
}

export interface MainVisualAreaProps {
  manifest: BeatManifest;
  beat: BeatEntry;
  frame: number;
  localFrame: number;
  beatDuration: number;
  fps: number;
  sansFontFamily: string;
  monoFontFamily: string;
  iconResolver: (assetId?: string) => string | undefined;
  mascotSvgUrl: string;
  vault3D?: Preloaded3DVault | null;
}

export const MainVisualArea: FC<MainVisualAreaProps> = ({
  manifest,
  beat,
  frame,
  localFrame,
  beatDuration,
  fps,
  sansFontFamily,
  monoFontFamily,
  iconResolver,
  mascotSvgUrl,
  vault3D,
}) => {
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
              sansFontFamily={sansFontFamily}
              monoFontFamily={monoFontFamily}
            />
          );
        case "cutaway_floorplan":
          return (
            <CutawayFloorplan
              payload={beat.tactical2d}
              localFrame={localFrame}
              beatDuration={beatDuration}
              monoFontFamily={monoFontFamily}
            />
          );
        case "rule_card":
          return (
            <RuleCard
              payload={beat.tactical2d}
              localFrame={localFrame}
              fps={fps}
              iconUrl={iconResolver(beat.tactical2d.iconAssetId)}
              sansFontFamily={sansFontFamily}
              monoFontFamily={monoFontFamily}
            />
          );
        case "kinetic_counter":
          return (
            <KineticCounter
              beatId={beat.beatId}
              payload={beat.tactical2d}
              localFrame={localFrame}
              beatDuration={beatDuration}
              monoFontFamily={monoFontFamily}
            />
          );
        case "clue_diagram":
          return (
            <ClueDiagram
              payload={beat.tactical2d}
              localFrame={localFrame}
              iconResolver={iconResolver}
              monoFontFamily={monoFontFamily}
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
          monoFontFamily={monoFontFamily}
          vault3D={vault3D}
        />
      );
    }

    return null;
  };

  const showPuzzleObservationTimer =
    manifest.template === "BG-150-PUZZLE" && beat.narrativePhase === "observation";

  return (
    <div
      data-layer="main-visual-area"
      style={{
        height: BG_150_SAFE_ZONES.bands.mainVisualAreaHeightPx,
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
      <TacticalPanel
        accentColor={resolveStageAccent(manifest.template, beat)}
        header={
          <TapeHeaderHUD
            config={beat.hud}
            frame={frame}
            fps={fps}
            monoFontFamily={monoFontFamily}
          />
        }
      >
        {renderStageBody()}

        {showPuzzleObservationTimer ? (
          <ObservationTimerHUD
            localFrame={localFrame}
            beatDuration={beatDuration}
            fps={fps}
            monoFontFamily={monoFontFamily}
          />
        ) : null}

        <DiegeticOverlayLayer
          beatId={beat.beatId}
          overlay={beat.overlay2d}
          localFrame={localFrame}
          fps={fps}
          monoFontFamily={monoFontFamily}
        />

        <MascotLayer
          visible={manifest.showMascotBadge}
          frame={frame}
          mascotSvgUrl={mascotSvgUrl}
          activeBeat={beat}
        />
      </TacticalPanel>
    </div>
  );
};
