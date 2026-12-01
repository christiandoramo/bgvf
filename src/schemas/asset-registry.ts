import { z } from "zod";
import { ALL_LANGUAGE_CODES } from "./video-spec.ts";

export const ALLOWED_PROJECTS = ["BG001", "BG003"] as const;

export const ASSET_CATEGORIES = [
  "brand",
  "character_3d",
  "environment_3d",
  "prop_3d",
  "material_texture",
  "vector_2d",
  "music",
  "sfx",
  "font",
] as const;

export const ASSET_ORIGINS = [
  "procedural_internal",
  "licensed_local_package",
  "external_licensed",
] as const;

export const ASSET_ID_REGEX = /^[a-z0-9]+(?:_[a-z0-9]+)+$/;
export const SEMVER_REGEX = /^\d+\.\d+\.\d+$/;
export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const SHA256_REGEX = /^[a-f0-9]{64}$/;
export const VAULT_LOCAL_PATH_REGEX = /^asset-vault\/[A-Za-z0-9._/-]+$/;
export const VAULT_LICENSE_PATH_REGEX = /^asset-vault\/licenses\/[A-Za-z0-9._/-]+$/;

const FORBIDDEN_LICENSE_VALUES = new Set([
  "unknown",
  "unlicensed",
  "none",
  "tbd",
  "todo",
  "pending",
]);

export const AssetEntrySchema = z
  .object({
    assetId: z.string().regex(ASSET_ID_REGEX, "Use snake_case estável (ex.: prop_door_anomaly_v1)"),
    name: z.string().trim().min(3),
    category: z.enum(ASSET_CATEGORIES),
    origin: z.enum(ASSET_ORIGINS),
    author: z.string().trim().min(2),
    sourceReference: z.string().trim().min(3),
    licenseId: z.string().trim().min(3),
    licenseFile: z.string().regex(VAULT_LICENSE_PATH_REGEX),
    obtainedAt: z.string().regex(ISO_DATE_REGEX),
    version: z.string().regex(SEMVER_REGEX),
    sha256: z.string().regex(SHA256_REGEX),
    byteSize: z.number().int().positive(),
    localPath: z.string().regex(VAULT_LOCAL_PATH_REGEX),
    modifications: z.string().trim().min(3),
    usedInProjects: z.array(z.enum(ALLOWED_PROJECTS)).min(1),
    tags: z.array(z.string().trim().min(1)).min(1),
  })
  .superRefine((entry, ctx) => {
    if (entry.localPath.includes("..") || entry.licenseFile.includes("..")) {
      ctx.addIssue({
        code: "custom",
        path: ["localPath"],
        message: "Caminhos não podem conter '..'.",
      });
    }

    if (/^https?:\/\//i.test(entry.localPath)) {
      ctx.addIssue({
        code: "custom",
        path: ["localPath"],
        message: "localPath deve apontar para arquivo local em asset-vault/, nunca CDN/URL.",
      });
    }

    if (FORBIDDEN_LICENSE_VALUES.has(entry.licenseId.toLowerCase())) {
      ctx.addIssue({
        code: "custom",
        path: ["licenseId"],
        message: `Licença inválida ou desconhecida (${entry.licenseId}) bloqueia o registro.`,
      });
    }

    if (new Set(entry.usedInProjects).size !== entry.usedInProjects.length) {
      ctx.addIssue({
        code: "custom",
        path: ["usedInProjects"],
        message: "Projetos duplicados em usedInProjects.",
      });
    }
  });

export const LanguageFontBindingSchema = z.object({
  languageCode: z.enum(ALL_LANGUAGE_CODES),
  primaryFontAssetId: z.string().regex(ASSET_ID_REGEX),
  boldFontAssetId: z.string().regex(ASSET_ID_REGEX).nullable(),
  direction: z.enum(["ltr", "rtl"]),
  scriptTag: z.enum(["latn", "cyrl", "arab", "deva", "thai", "hani", "kana", "hang"]),
  lineBreakStrategy: z.enum(["space_delimited", "cjk_grapheme", "thai_cluster"]),
  validationSample: z.string().trim().min(2),
});

export const AssetRegistrySchema = z
  .object({
    schemaVersion: z.literal("1.0"),
    generatedAt: z.string().regex(ISO_DATE_REGEX),
    assets: z.array(AssetEntrySchema).min(1),
    languageFontBindings: z.array(LanguageFontBindingSchema).length(ALL_LANGUAGE_CODES.length),
  })
  .superRefine((registry, ctx) => {
    const ids = new Set<string>();
    const paths = new Set<string>();
    const fontIds = new Set<string>();

    for (const [idx, asset] of registry.assets.entries()) {
      if (ids.has(asset.assetId)) {
        ctx.addIssue({
          code: "custom",
          path: ["assets", idx, "assetId"],
          message: `assetId duplicado: ${asset.assetId}`,
        });
      }
      ids.add(asset.assetId);

      if (paths.has(asset.localPath)) {
        ctx.addIssue({
          code: "custom",
          path: ["assets", idx, "localPath"],
          message: `localPath duplicado: ${asset.localPath}`,
        });
      }
      paths.add(asset.localPath);

      if (asset.category === "font") {
        fontIds.add(asset.assetId);
      }
    }

    const boundLangs = new Set<string>();
    for (const [idx, binding] of registry.languageFontBindings.entries()) {
      if (boundLangs.has(binding.languageCode)) {
        ctx.addIssue({
          code: "custom",
          path: ["languageFontBindings", idx, "languageCode"],
          message: `Idioma duplicado em languageFontBindings: ${binding.languageCode}`,
        });
      }
      boundLangs.add(binding.languageCode);

      if (!fontIds.has(binding.primaryFontAssetId)) {
        ctx.addIssue({
          code: "custom",
          path: ["languageFontBindings", idx, "primaryFontAssetId"],
          message: `Fonte primária não registrada em assets (categoria 'font'): ${binding.primaryFontAssetId}`,
        });
      }
      if (binding.boldFontAssetId && !fontIds.has(binding.boldFontAssetId)) {
        ctx.addIssue({
          code: "custom",
          path: ["languageFontBindings", idx, "boldFontAssetId"],
          message: `Fonte bold não registrada em assets (categoria 'font'): ${binding.boldFontAssetId}`,
        });
      }

      if (binding.languageCode === "ar" && binding.direction !== "rtl") {
        ctx.addIssue({
          code: "custom",
          path: ["languageFontBindings", idx, "direction"],
          message: "O idioma 'ar' exige obrigatoriamente direction: 'rtl'.",
        });
      }
      if (binding.languageCode !== "ar" && binding.direction !== "ltr") {
        ctx.addIssue({
          code: "custom",
          path: ["languageFontBindings", idx, "direction"],
          message: `O idioma '${binding.languageCode}' exige direction: 'ltr'.`,
        });
      }
    }

    for (const requiredCode of ALL_LANGUAGE_CODES) {
      if (!boundLangs.has(requiredCode)) {
        ctx.addIssue({
          code: "custom",
          path: ["languageFontBindings"],
          message: `Idioma obrigatório ausente no mapeamento de fontes: ${requiredCode}`,
        });
      }
    }
  });

export type AssetEntry = z.infer<typeof AssetEntrySchema>;
export type LanguageFontBinding = z.infer<typeof LanguageFontBindingSchema>;
export type AssetRegistry = z.infer<typeof AssetRegistrySchema>;

