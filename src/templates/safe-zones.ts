import type { BeatManifest } from "../schemas/beat-manifest.ts";
import { BG_150_SPEC } from "../schemas/video-spec.ts";

/**
 * Geometria canônica das Safe Zones do formato BG-150 (1080×1920, 9:16):
 * - Margens externas protegem contra corte de bordas, barra de status superior e barra de gestos inferior,
 *   sem sacrificar a área útil das 16 células de legenda (D-026: 476×105 px externos em 960×444 px por faixa).
 * - Soma vertical das 4 regiões estruturais: 444 + 908 + 444 + 16 = 1812 px dentro dos 1844 px úteis
 *   (32 px de respiro vertical distribuídos em 3 vãos de ~10.67 px).
 */
export const BG_150_SAFE_ZONES = {
  canvasWidthPx: BG_150_SPEC.width,
  canvasHeightPx: BG_150_SPEC.height,
  outerPadding: {
    topPx: 34,
    rightPx: 60,
    bottomPx: 42,
    leftPx: 60,
  },
  contentBox: {
    xPx: 60,
    yPx: 34,
    widthPx: 960,
    heightPx: 1844,
  },
  bands: {
    topCaptionGridHeightPx: 444,
    mainVisualAreaHeightPx: 908,
    bottomCaptionGridHeightPx: 444,
    progressIndicatorHeightPx: 16,
    tapeHeaderHeightPx: 62,
    stageBodyHeightPx: 842,
  },
  stageSafeAnchors: {
    minOverlayPercentX: 10,
    maxOverlayPercentX: 90,
    minOverlayPercentY: 12,
    maxOverlayPercentY: 88,
    mascotBox: { rightPx: 36, bottomPx: 34, sizePx: 54 },
    diegeticPhoneBox: { leftPx: 38, bottomPx: 34, widthPx: 248 },
    observationHudBox: { rightPx: 28, topPx: 22 },
  },
} as const;

export interface SafeZoneViolation {
  readonly path: string;
  readonly message: string;
}

export interface SafeZoneAuditResult {
  readonly ok: boolean;
  readonly contentWidthPx: number;
  readonly contentHeightPx: number;
  readonly allocatedVerticalPx: number;
  readonly verticalBreathingPx: number;
  readonly violations: readonly SafeZoneViolation[];
}

export function auditSafeZoneGeometry(manifest?: BeatManifest): SafeZoneAuditResult {
  const violations: SafeZoneViolation[] = [];

  const contentWidthPx =
    BG_150_SAFE_ZONES.canvasWidthPx -
    BG_150_SAFE_ZONES.outerPadding.leftPx -
    BG_150_SAFE_ZONES.outerPadding.rightPx;
  const contentHeightPx =
    BG_150_SAFE_ZONES.canvasHeightPx -
    BG_150_SAFE_ZONES.outerPadding.topPx -
    BG_150_SAFE_ZONES.outerPadding.bottomPx;

  const allocatedVerticalPx =
    BG_150_SAFE_ZONES.bands.topCaptionGridHeightPx +
    BG_150_SAFE_ZONES.bands.mainVisualAreaHeightPx +
    BG_150_SAFE_ZONES.bands.bottomCaptionGridHeightPx +
    BG_150_SAFE_ZONES.bands.progressIndicatorHeightPx;

  const verticalBreathingPx = contentHeightPx - allocatedVerticalPx;

  if (contentWidthPx !== BG_150_SAFE_ZONES.contentBox.widthPx) {
    violations.push({
      path: "safeZones.contentWidthPx",
      message: `Largura útil calculada (${contentWidthPx}px) difere de ${BG_150_SAFE_ZONES.contentBox.widthPx}px.`,
    });
  }

  if (verticalBreathingPx < 24) {
    violations.push({
      path: "safeZones.verticalBreathingPx",
      message: `Respiro vertical insuficiente entre bandas (${verticalBreathingPx}px < 24px).`,
    });
  }

  if (manifest) {
    if (manifest.width !== BG_150_SAFE_ZONES.canvasWidthPx || manifest.height !== BG_150_SAFE_ZONES.canvasHeightPx) {
      violations.push({
        path: "manifest.dimensions",
        message: `Dimensões do manifesto (${manifest.width}x${manifest.height}) fora do canvas BG-150 (1080x1920).`,
      });
    }

    for (let i = 0; i < manifest.beats.length; i += 1) {
      const beat = manifest.beats[i];
      const ov = beat.overlay2d;
      if (!ov) continue;

      if (ov.type === "onomatopoeia") {
        if (
          ov.anchorX < BG_150_SAFE_ZONES.stageSafeAnchors.minOverlayPercentX ||
          ov.anchorX > BG_150_SAFE_ZONES.stageSafeAnchors.maxOverlayPercentX ||
          ov.anchorY < BG_150_SAFE_ZONES.stageSafeAnchors.minOverlayPercentY ||
          ov.anchorY > BG_150_SAFE_ZONES.stageSafeAnchors.maxOverlayPercentY
        ) {
          violations.push({
            path: `beats.${i}.overlay2d`,
            message: `Onomatopeia em ${beat.beatId} fora da zona segura do palco (${ov.anchorX}%, ${ov.anchorY}%).`,
          });
        }
      } else if (ov.type === "anomaly_reticle") {
        if (
          ov.targetX < 12 ||
          ov.targetX > 88 ||
          ov.targetY < 14 ||
          ov.targetY > 86
        ) {
          violations.push({
            path: `beats.${i}.overlay2d`,
            message: `Retícula de anomalia em ${beat.beatId} fora da zona segura do palco (${ov.targetX}%, ${ov.targetY}%).`,
          });
        }
      }
    }
  }

  return {
    ok: violations.length === 0,
    contentWidthPx,
    contentHeightPx,
    allocatedVerticalPx,
    verticalBreathingPx,
    violations,
  };
}

