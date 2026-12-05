import { defineConfig } from "vitest/config";

export default defineConfig({
  assetsInclude: ["**/*.glb"],
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    clearMocks: true,
    restoreMocks: true,
  },
});
