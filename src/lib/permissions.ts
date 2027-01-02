import type {
  FeatureFlagKey,
  MainTab,
  PermissionKey,
  RoleType,
  SummaryRole,
  UserRoleDTO,
} from "@/types/shared";
import { isFeatureEnabled } from "./features";

export const ROLE_TYPES: readonly RoleType[] = [
  "ANGGOTA",
  "KEPALA_BIDANG",
  "PIC_MONITORING",
  "KETUA",
  "ADMIN",
] as const;

export const ROLE_PERMISSIONS: Record<RoleType, readonly PermissionKey[]> = {
  ANGGOTA: [
    "portal:view",
    "attendance:submit_self",
    "attendance:view_self",
    "settings:self",
  ],
  KEPALA_BIDANG: [
    "portal:view",
    "attendance:view_self",
    "division_members:view_scoped",
    "division_events:create_scoped",
    "division_events:view_scoped",
    "proker:create_scoped",
    "settings:self",
  ],
  PIC_MONITORING: [
    "portal:view",
    "attendance:view_self",
    "division_members:view_scoped",
    "division_events:view_scoped",
    "pic_report:manage_scoped",
    "pic_report:export_scoped",
    "settings:self",
  ],
  KETUA: [
    "portal:view",
    "attendance:view_self",
    "proker:review_all",
    "pic_report:view_all",
    "settings:self",
  ],
  ADMIN: [
    "portal:view",
    "attendance:view_self",
    "global_events:manage",
    "users:manage",
    "roles:manage",
    "audit:view",
    "settings:self",
  ],
};

export interface RoleMeta {
  role: RoleType;
  label: string;
  shortLabel: string;
  description: string;
  requiresDivision: boolean;
  landingPath: string;
  badgeClassName: string;
  accentClassName: string;
}

export const ROLE_META: Record<RoleType, RoleMeta> = {
  ANGGOTA: {
    role: "ANGGOTA",
    label: "Anggota GenBI",
    shortLabel: "Anggota",
    description:
      "Absensi mandiri event, dashboard personal, dan riwayat kehadiran pribadi.",
    requiresDivision: true,
    landingPath: "/portal",
    badgeClassName:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
    accentClassName: "bg-slate-500",
  },
  KEPALA_BIDANG: {
    role: "KEPALA_BIDANG",
    label: "Kepala Bidang",
    shortLabel: "Kabid",
    description:
      "Kelola event skala bidang, lihat anggota & kehadiran bidang, dan ajukan Program Kerja ke Ketua.",
    requiresDivision: true,
    landingPath: "/portal",
    badgeClassName:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800",
    accentClassName: "bg-sky-600",
  },
  PIC_MONITORING: {
    role: "PIC_MONITORING",
    label: "PIC Monitoring",
    shortLabel: "PIC",
    description:
      "Pantau kehadiran & event bidang target (read-only), ekspor laporan, dan kelola Laporan Kinerja untuk Ketua.",
    requiresDivision: true,
    landingPath: "/portal?tab=monitoring",
    badgeClassName:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
    accentClassName: "bg-amber-500",
  },
  KETUA: {
    role: "KETUA",
    label: "Ketua Organisasi",
    shortLabel: "Ketua",
    description:
      "Review dan ACC/Tolak Program Kerja seluruh bidang serta pantau seluruh Laporan Kinerja PIC.",
    requiresDivision: false,
    landingPath: "/portal?tab=monitoring",
    badgeClassName:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
    accentClassName: "bg-emerald-600",
  },
  ADMIN: {
    role: "ADMIN",
    label: "Admin / Medinkom",
    shortLabel: "Admin",
    description:
      "Kelola akun anggota, assign/revoke role termasuk reassign Ketua, audit log, dan event global.",
    requiresDivision: false,
    landingPath: "/portal",
    badgeClassName:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800",
    accentClassName: "bg-rose-600",
  },
};

export interface TabAccessRule {
  requiredPermission?: PermissionKey;
  featureFlag?: FeatureFlagKey;
}

export const TAB_ACCESS_RULES: Record<MainTab, TabAccessRule> = {
  dashboard: { requiredPermission: "portal:view" },
  events: { requiredPermission: "portal:view" },
  tasks: { requiredPermission: "portal:view", featureFlag: "TASKS_MODULE" },
  content: { requiredPermission: "portal:view", featureFlag: "CONTENT_MODULE" },
  rapor: {
    requiredPermission: "attendance:view_self",
    featureFlag: "RAPOR_LEGACY_MODULE",
  },
  monitoring: { featureFlag: "PIC_REPORT_MODULE" },
};

export function roleRequiresDivision(role: RoleType): boolean {
  return ROLE_META[role].requiresDivision;
}

export function getRoleLandingPath(role: RoleType): string {
  return ROLE_META[role].landingPath;
}

export function formatRoleScopeLabel(
  role: Pick<UserRoleDTO, "role" | "divisionName">
): string {
  const meta = ROLE_META[role.role];
  return role.divisionName ? role.divisionName : meta.requiresDivision ? "Divisi belum diatur" : "Global";
}

export function hasActivePermission(
  activeRole: UserRoleDTO | null | undefined,
  permission: PermissionKey
): boolean {
  if (!activeRole) return false;
  return ROLE_PERMISSIONS[activeRole.role].includes(permission);
}

export function isActiveRole(
  activeRole: UserRoleDTO | null | undefined,
  allowedRoles: readonly RoleType[]
): boolean {
  if (!activeRole) return false;
  return allowedRoles.includes(activeRole.role);
}

export function getActiveScopeDivisionId(
  activeRole: UserRoleDTO | null | undefined
): string | null {
  if (!activeRole) return null;
  if (!ROLE_META[activeRole.role].requiresDivision) return null;
  return activeRole.divisionId ?? null;
}

export function canAccessMonitoringTab(
  activeRole: UserRoleDTO | null | undefined
): boolean {
  if (!activeRole) return false;
  return (
    hasActivePermission(activeRole, "pic_report:manage_scoped") ||
    hasActivePermission(activeRole, "pic_report:view_all") ||
    hasActivePermission(activeRole, "division_events:view_scoped")
  );
}

export function canAccessNavTab(
  activeRole: UserRoleDTO | null | undefined,
  tab: MainTab
): boolean {
  if (!activeRole) return false;
  const rule = TAB_ACCESS_RULES[tab];
  if (rule.featureFlag && !isFeatureEnabled(rule.featureFlag)) {
    return false;
  }
  if (tab === "monitoring") {
    return canAccessMonitoringTab(activeRole);
  }
  if (rule.requiredPermission) {
    return hasActivePermission(activeRole, rule.requiredPermission);
  }
  return true;
}

export function deriveSummaryRole(roles: { role: RoleType }[]): SummaryRole {
  // Better Auth admin plugin ONLY trusts "admin".
  // KETUA, KEPALA_BIDANG, PIC_MONITORING, and ANGGOTA MUST stay "anggota".
  return roles.some((r) => r.role === "ADMIN") ? "admin" : "anggota";
}
