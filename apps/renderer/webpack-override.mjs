/**
 * Adiciona suporte nativo a modelos binários .glb/.gltf como asset/resource local
 * no bundle Webpack do Remotion (zero CDN, zero duplicação manual em public/).
 *
 * @param {import("webpack").Configuration} currentConfig
 * @returns {import("webpack").Configuration}
 */
export function webpackOverride(currentConfig) {
  return {
    ...currentConfig,
    module: {
      ...currentConfig.module,
      rules: [
        ...(currentConfig.module?.rules ?? []),
        {
          test: /\.(glb|gltf)$/i,
          type: "asset/resource",
        },
      ],
    },
  };
}

