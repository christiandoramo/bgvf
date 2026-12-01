import { Config } from "@remotion/cli/config";
import { webpackOverride } from "./apps/renderer/webpack-override.mjs";

// Software ANGLE (SwiftShader) garante WebGL2 100% determinístico em Linux headless sem GPU dedicada
Config.setChromiumOpenGlRenderer("swangle");
Config.overrideWebpackConfig(webpackOverride);

