export type MainTab =
  | "dashboard"
  | "events"
  | "tasks"
  | "content"
  | "rapor"
  | "monitoring";

export type NavGroup = "UTAMA" | "KOLABORASI" | "EVALUASI";

export type PermissionKey =
  | "portal:view"
  | "attendance:submit_self"
  | "attendance:view_self"
  | "division_members:view_scoped"
  | "division_events:create_scoped"
  | "division_events:view_scoped"
  | "proker:create_scoped"
  | "proker:review_all"
  | "pic_report:manage_scoped"
  | "pic_report:export_scoped"
  | "pic_report:view_all"
  | "global_events:manage"
  | "users:manage"
  | "roles:manage"
  | "audit:view"
  | "settings:self";

export type FeatureFlagKey =
  | "TASKS_MODULE"
  | "CONTENT_MODULE"
  | "RAPOR_LEGACY_MODULE"
  | "PROKER_MODULE"
  | "PIC_REPORT_MODULE";

export interface NavItem {
  id: MainTab;
  group: NavGroup;
  label: string;
  shortLabel: string;
  subtitle: string;
  requiredPermission?: PermissionKey;
  featureFlag?: FeatureFlagKey;
}

export type RoleType =
  | "ANGGOTA"
  | "KEPALA_BIDANG"
  | "PIC_MONITORING"
  | "KETUA"
  | "ADMIN";

export type SummaryRole = "admin" | "anggota";

export interface UserRoleDTO {
  id: string;
  role: RoleType;
  divisionId: string | null;
  divisionName: string | null;
  periodId: string;
  grantedAt: string;
}

export interface SessionUserDTO {
  id: string;
  username: string;
  name: string;
  email: string;
  avatarInitials: string;
  divisionId: string | null;
  divisionName: string | null;
  prodi: string | null;
  isActive: boolean;
  mustChangePassword: boolean;
  summaryRole: SummaryRole;
  activeRole: UserRoleDTO | null;
  activeRoles: UserRoleDTO[];
}

export interface SessionContextDTO {
  sessionId: string;
  user: SessionUserDTO;
  activePeriod: {
    id: string;
    label: string;
  } | null;
}

export interface DivisionDTO {
  id: string;
  code: string;
  name: string;
}
