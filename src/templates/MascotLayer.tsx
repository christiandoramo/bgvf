import type { FC } from "react";
import { Img } from "remotion";
import type { BeatEntry } from "../schemas/beat-manifest.ts";
import { BG_150_SAFE_ZONES } from "./safe-zones.ts";

export interface MascotLayerProps {
  visible: boolean;
  frame: number;
  mascotSvgUrl: string;
  activeBeat: BeatEntry;
}

export const MascotLayer: FC<MascotLayerProps> = ({
  visible,
  frame,
  mascotSvgUrl,
  activeBeat,
}) => {
  if (!visible) return null;

  // Se uma retícula de revelação ocupar exatamente o quadrante inferior direito, reduzimos opacidade para zero colisão
  const ov = activeBeat.overlay2d;
  const reticleNearCorner =
    ov?.type === "anomaly_reticle" && ov.targetX > 72 && ov.targetY > 72;

  const bobY = Math.round(Math.sin(frame * 0.12) * 4);
  const isAlertPhase =
    activeBeat.narrativePhase === "reveal" || activeBeat.narrativePhase === "payoff";
  const scale = isAlertPhase ? 1.06 : 1;
  const { mascotBox } = BG_150_SAFE_ZONES.stageSafeAnchors;

  return (
    <div
      data-layer="mascot-layer"
      style={{
        position: "absolute",
        right: mascotBox.rightPx,
        bottom: mascotBox.bottomPx,
        transform: `translateY(${bobY}px) scale(${scale})`,
        opacity: reticleNearCorner ? 0.25 : 0.92,
        pointerEvents: "none",
      }}
    >
      <Img
        src={mascotSvgUrl}
        style={{ width: mascotBox.sizePx, height: mascotBox.sizePx }}
      />
    </div>
  );
};

