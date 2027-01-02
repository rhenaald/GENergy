import type { FeatureFlagKey } from "@/types/shared";

export const FEATURES = {
  TASKS_MODULE: false,
  CONTENT_MODULE: false,
  RAPOR_LEGACY_MODULE: false,
  PROKER_MODULE: true,
  PIC_REPORT_MODULE: true,
} as const satisfies Record<FeatureFlagKey, boolean>;

export function isFeatureEnabled(flag: FeatureFlagKey): boolean {
  return FEATURES[flag];
}
