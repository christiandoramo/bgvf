export { MainVisualArea, type MainVisualAreaProps } from "./MainVisualArea.tsx";
export { MascotLayer, type MascotLayerProps } from "./MascotLayer.tsx";
export {
  ProgressIndicator,
  type ProgressIndicatorProps,
} from "./ProgressIndicator.tsx";
export { SafeZones, type SafeZonesProps } from "./SafeZones.tsx";
export {
  auditSafeZoneGeometry,
  BG_150_SAFE_ZONES,
  type SafeZoneAuditResult,
  type SafeZoneViolation,
} from "./safe-zones.ts";
export {
  buildStarterManifestForTemplate,
  type StarterManifestOptions,
  TEMPLATE_PRESETS,
  type TemplateAuditResult,
  type TemplateAuditViolation,
  type TemplatePresetDescriptor,
  validateManifestTemplateRules,
} from "./template-presets.ts";

