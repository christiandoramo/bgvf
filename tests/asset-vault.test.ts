import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  AssetRegistrySchema,
  type AssetRegistry,
} from "../packages/schemas/src/asset-registry.ts";
import { ALL_LANGUAGE_CODES } from "../packages/schemas/src/video-spec.ts";

const registryPath = resolve(
  process.cwd(),
  "asset-vault/registry/asset-registry.json",
);

describe("Sprint 2 Asset Vault & Asset Registry", () => {
  it("loads and validates the complete asset-registry.json against AssetRegistrySchema", () => {
    expect(existsSync(registryPath)).toBe(true);
    const raw = JSON.parse(readFileSync(registryPath, "utf8")) as AssetRegistry;
    const parsed = AssetRegistrySchema.safeParse(raw);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    // Essential BG001 coverage across all required categories
    const categories = new Set(parsed.data.assets.map((a) => a.category));
    expect(categories.has("brand")).toBe(true);
    expect(categories.has("character_3d")).toBe(true);
    expect(categories.has("environment_3d")).toBe(true);
    expect(categories.has("prop_3d")).toBe(true);
    expect(categories.has("material_texture")).toBe(true);
    expect(categories.has("vector_2d")).toBe(true);
    expect(categories.has("music")).toBe(true);
    expect(categories.has("sfx")).toBe(true);
    expect(categories.has("font")).toBe(true);

    // Every registered asset and license file exists on disk
    for (const asset of parsed.data.assets) {
      expect(existsSync(resolve(process.cwd(), asset.localPath))).toBe(true);
      expect(existsSync(resolve(process.cwd(), asset.licenseFile))).toBe(true);
    }
  });

  it("maps all 16 BG-150 languages to local fonts with RTL strictly enforced for Arabic", () => {
    const raw = JSON.parse(readFileSync(registryPath, "utf8")) as AssetRegistry;
    const parsed = AssetRegistrySchema.parse(raw);

    const mappedCodes = parsed.languageFontBindings.map((b) => b.languageCode);
    expect(new Set(mappedCodes)).toEqual(new Set(ALL_LANGUAGE_CODES));

    const arabic = parsed.languageFontBindings.find((b) => b.languageCode === "ar");
    expect(arabic?.direction).toBe("rtl");
    expect(arabic?.scriptTag).toBe("arab");

    for (const binding of parsed.languageFontBindings) {
      if (binding.languageCode !== "ar") {
        expect(binding.direction).toBe("ltr");
      }
    }
  });

  it("rejects unknown licenses, CDN URLs, or wrong RTL configuration", () => {
    const raw = JSON.parse(readFileSync(registryPath, "utf8")) as AssetRegistry;

    const unknownLicense = structuredClone(raw);
    unknownLicense.assets[0].licenseId = "unknown";
    expect(AssetRegistrySchema.safeParse(unknownLicense).success).toBe(false);

    const cdnUrlAttempt = structuredClone(raw);
    cdnUrlAttempt.assets[0].localPath = "https://cdn.example.com/font.woff2";
    expect(AssetRegistrySchema.safeParse(cdnUrlAttempt).success).toBe(false);

    const brokenRtl = structuredClone(raw);
    const arBinding = brokenRtl.languageFontBindings.find((b) => b.languageCode === "ar")!;
    arBinding.direction = "ltr";
    expect(AssetRegistrySchema.safeParse(brokenRtl).success).toBe(false);
  });
});

