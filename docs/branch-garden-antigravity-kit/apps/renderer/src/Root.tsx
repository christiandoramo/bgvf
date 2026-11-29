import type { FC } from "react";
import { Composition } from "remotion";
import { FactorySmokeTest } from "./FactorySmokeTest";

export const Root: FC = () => {
  return (
    <>
      <Composition
        id="FactorySmokeTest"
        component={FactorySmokeTest}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
