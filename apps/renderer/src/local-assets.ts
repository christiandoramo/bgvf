import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender } from "remotion";
import type { ALL_LANGUAGE_CODES } from "../../../packages/schemas/src/video-spec.ts";

// Local licensed fonts (SIL OFL 1.1) — bundled directly from asset-vault/fonts/ (zero CDN)
import notoMonoRegularUrl from "../../../asset-vault/fonts/NotoMono-Regular.ttf";
import notoSansBoldUrl from "../../../asset-vault/fonts/NotoSans-Bold.ttf";
import notoSansRegularUrl from "../../../asset-vault/fonts/NotoSans-Regular.ttf";
import notoSansArabicBoldUrl from "../../../asset-vault/fonts/NotoSansArabic-Bold.ttf";
import notoSansArabicRegularUrl from "../../../asset-vault/fonts/NotoSansArabic-Regular.ttf";
import notoSansCjkJpRegularUrl from "../../../asset-vault/fonts/NotoSansCJKjp-Regular.otf";
import notoSansCjkKrRegularUrl from "../../../asset-vault/fonts/NotoSansCJKkr-Regular.otf";
import notoSansCjkScRegularUrl from "../../../asset-vault/fonts/NotoSansCJKsc-Regular.otf";
import notoSansDevanagariBoldUrl from "../../../asset-vault/fonts/NotoSansDevanagari-Bold.ttf";
import notoSansDevanagariRegularUrl from "../../../asset-vault/fonts/NotoSansDevanagari-Regular.ttf";
import notoSansThaiBoldUrl from "../../../asset-vault/fonts/NotoSansThai-Bold.ttf";
import notoSansThaiRegularUrl from "../../../asset-vault/fonts/NotoSansThai-Regular.ttf";

// Local Tactical 2D SVGs — bundled directly from asset-vault/svg/
import svgClueKeyUrl from "../../../asset-vault/svg/svg_clue_key_icon.svg";
import svgDoorAnomalyUrl from "../../../asset-vault/svg/svg_door_anomaly_icon.svg";
import svgExitStairsUrl from "../../../asset-vault/svg/svg_exit_stairs_icon.svg";
import svgHudEyeUrl from "../../../asset-vault/svg/svg_hud_eye_observation.svg";
import svgMascotSilhouetteUrl from "../../../asset-vault/svg/svg_mascot_silhouette.svg";
import svgPropFlashlightUrl from "../../../asset-vault/svg/svg_prop_flashlight_icon.svg";
import svgPropPhoneUrl from "../../../asset-vault/svg/svg_prop_phone_icon.svg";
import svgProtagonistUrl from "../../../asset-vault/svg/svg_protagonist_marker.svg";
import svgThreatEntityUrl from "../../../asset-vault/svg/svg_threat_entity_marker.svg";
import svgVoidHatchUrl from "../../../asset-vault/svg/svg_void_hatch_tile.svg";

// Local Music & SFX WAVs — bundled directly from asset-vault/audio/
import musMysteryUrl from "../../../asset-vault/audio/music/mus_mystery_ps1_drone_loop_v1.wav";
import musNeutralUrl from "../../../asset-vault/audio/music/mus_neutral_tactical_pulse_loop_v1.wav";
import sfxDoorCreakUrl from "../../../asset-vault/audio/sfx/sfx_door_creak_01.wav";
import sfxDoorKnockUrl from "../../../asset-vault/audio/sfx/sfx_door_knock_three_01.wav";
import sfxFloorCreakUrl from "../../../asset-vault/audio/sfx/sfx_floor_creak_01.wav";
import sfxFootstepUrl from "../../../asset-vault/audio/sfx/sfx_footstep_wood_01.wav";
import sfxRadioStaticUrl from "../../../asset-vault/audio/sfx/sfx_radio_static_short_01.wav";
import sfxTacticalClickUrl from "../../../asset-vault/audio/sfx/sfx_tactical_click_01.wav";

export type LanguageCode = (typeof ALL_LANGUAGE_CODES)[number];

export const BGVF_FONT_FAMILIES = {
  latinCyrillic: "BGVF Noto Sans",
  arabic: "BGVF Noto Sans Arabic",
  devanagari: "BGVF Noto Sans Devanagari",
  thai: "BGVF Noto Sans Thai",
  cjkSc: "BGVF Noto Sans CJK SC",
  cjkJp: "BGVF Noto Sans CJK JP",
  cjkKr: "BGVF Noto Sans CJK KR",
  mono: "BGVF Noto Mono",
} as const;

interface LocalFontDescriptor {
  family: string;
  url: string;
  weight: string;
}

const LOCAL_FONT_DESCRIPTORS: readonly LocalFontDescriptor[] = [
  { family: BGVF_FONT_FAMILIES.latinCyrillic, url: notoSansRegularUrl, weight: "400" },
  { family: BGVF_FONT_FAMILIES.latinCyrillic, url: notoSansBoldUrl, weight: "700" },
  { family: BGVF_FONT_FAMILIES.arabic, url: notoSansArabicRegularUrl, weight: "400" },
  { family: BGVF_FONT_FAMILIES.arabic, url: notoSansArabicBoldUrl, weight: "700" },
  { family: BGVF_FONT_FAMILIES.devanagari, url: notoSansDevanagariRegularUrl, weight: "400" },
  { family: BGVF_FONT_FAMILIES.devanagari, url: notoSansDevanagariBoldUrl, weight: "700" },
  { family: BGVF_FONT_FAMILIES.thai, url: notoSansThaiRegularUrl, weight: "400" },
  { family: BGVF_FONT_FAMILIES.thai, url: notoSansThaiBoldUrl, weight: "700" },
  { family: BGVF_FONT_FAMILIES.cjkSc, url: notoSansCjkScRegularUrl, weight: "400" },
  { family: BGVF_FONT_FAMILIES.cjkJp, url: notoSansCjkJpRegularUrl, weight: "400" },
  { family: BGVF_FONT_FAMILIES.cjkKr, url: notoSansCjkKrRegularUrl, weight: "400" },
  { family: BGVF_FONT_FAMILIES.mono, url: notoMonoRegularUrl, weight: "400" },
];

export function fontFamilyForLanguage(code: LanguageCode): string {
  switch (code) {
    case "ar":
      return `"${BGVF_FONT_FAMILIES.arabic}", "${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
    case "hi":
      return `"${BGVF_FONT_FAMILIES.devanagari}", "${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
    case "th":
      return `"${BGVF_FONT_FAMILIES.thai}", "${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
    case "zh-CN":
      return `"${BGVF_FONT_FAMILIES.cjkSc}", "${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
    case "ja":
      return `"${BGVF_FONT_FAMILIES.cjkJp}", "${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
    case "ko":
      return `"${BGVF_FONT_FAMILIES.cjkKr}", "${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
    default:
      return `"${BGVF_FONT_FAMILIES.latinCyrillic}", sans-serif`;
  }
}

export const LOCAL_SVG_URLS: Readonly<Record<string, string>> = {
  svg_mascot_silhouette_v1: svgMascotSilhouetteUrl,
  svg_protagonist_marker_v1: svgProtagonistUrl,
  svg_threat_entity_marker_v1: svgThreatEntityUrl,
  svg_door_anomaly_icon_v1: svgDoorAnomalyUrl,
  svg_clue_key_icon_v1: svgClueKeyUrl,
  svg_prop_flashlight_icon_v1: svgPropFlashlightUrl,
  svg_prop_phone_icon_v1: svgPropPhoneUrl,
  svg_exit_stairs_icon_v1: svgExitStairsUrl,
  svg_void_hatch_tile_v1: svgVoidHatchUrl,
  svg_hud_eye_observation_v1: svgHudEyeUrl,
};

export const LOCAL_AUDIO_URLS: Readonly<Record<string, string>> = {
  mus_mystery_ps1_drone_loop_v1: musMysteryUrl,
  mus_neutral_tactical_pulse_loop_v1: musNeutralUrl,
  sfx_footstep_wood_01: sfxFootstepUrl,
  sfx_floor_creak_01: sfxFloorCreakUrl,
  sfx_door_creak_01: sfxDoorCreakUrl,
  sfx_door_knock_three_01: sfxDoorKnockUrl,
  sfx_radio_static_short_01: sfxRadioStaticUrl,
  sfx_tactical_click_01: sfxTacticalClickUrl,
};

let cachedPreloadPromise: Promise<void> | null = null;

function ensureLocalAssetsLoaded(): Promise<void> {
  if (!cachedPreloadPromise) {
    cachedPreloadPromise = (async () => {
      await Promise.all(
        LOCAL_FONT_DESCRIPTORS.map(async (desc) => {
          const face = new FontFace(desc.family, `url(${desc.url})`, {
            weight: desc.weight,
            style: "normal",
            display: "block",
          });
          const loaded = await face.load();
          document.fonts.add(loaded);
        }),
      );
      await document.fonts.ready;

      // Preload SVG images into browser memory before frame 0 renders
      await Promise.all(
        Object.values(LOCAL_SVG_URLS).map(
          (url) =>
            new Promise<void>((resolveImg, rejectImg) => {
              const img = new Image();
              img.onload = () => resolveImg();
              img.onerror = () => rejectImg(new Error(`Falha ao pré-carregar SVG local: ${url}`));
              img.src = url;
            }),
        ),
      );
    })();
  }
  return cachedPreloadPromise;
}

export function usePreloadLocalAssets(): boolean {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("bgvf-preload-local-fonts-and-svgs"));

  useEffect(() => {
    let active = true;
    ensureLocalAssetsLoaded()
      .then(() => {
        if (active) setReady(true);
        continueRender(handle);
      })
      .catch((err) => {
        cancelRender(err);
      });
    return () => {
      active = false;
    };
  }, [handle]);

  return ready;
}

