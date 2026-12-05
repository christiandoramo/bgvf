import type { FC } from "react";
import { Composition } from "remotion";
import {
  BeatManifestSchema,
  type BeatManifest,
} from "../schemas/beat-manifest.ts";
import { BG_150_SPEC, SMOKE_TEST_SPEC } from "../schemas/video-spec.ts";
import defaultGateManifestJson from "../../projects/BG001/manifests/validation-3d-hybrid.manifest.json";
import { Bg150Composition, type Bg150CompositionProps } from "./Bg150Composition.tsx";
import { FactorySmokeTest } from "./FactorySmokeTest.tsx";

const defaultManifest = BeatManifestSchema.parse(defaultGateManifestJson) as BeatManifest;

const TypedBg150Composition = Bg150Composition as unknown as FC<Record<string, unknown>>;

export const Root: FC = () => {
  return (
    <>
      <Composition
        id="Bg150Video"
        component={TypedBg150Composition}
        durationInFrames={defaultManifest.durationInFrames}
        fps={BG_150_SPEC.fps}
        width={BG_150_SPEC.width}
        height={BG_150_SPEC.height}
        defaultProps={{
          manifest: defaultManifest,
          showSafeZoneGuides: false,
        } satisfies Bg150CompositionProps}
        calculateMetadata={({ props }) => {
          const rawProps = props as unknown as Bg150CompositionProps;
          const parsed = BeatManifestSchema.parse(rawProps.manifest);
          return {
            durationInFrames: parsed.durationInFrames,
            fps: parsed.fps,
            width: parsed.width,
            height: parsed.height,
            props: {
              manifest: parsed,
              showSafeZoneGuides: Boolean(rawProps.showSafeZoneGuides),
            },
          };
        }}
      />

      <Composition
        id={SMOKE_TEST_SPEC.compositionId}
        component={FactorySmokeTest}
        durationInFrames={SMOKE_TEST_SPEC.durationInFrames}
        fps={SMOKE_TEST_SPEC.fps}
        width={SMOKE_TEST_SPEC.width}
        height={SMOKE_TEST_SPEC.height}
      />
    </>
  );
};
