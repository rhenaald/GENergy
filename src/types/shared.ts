export type MainTab =
  | "dashboard"
  | "events"
  | "tasks"
  | "content"
  | "rapor"
  | "monitoring";

export type NavGroup = "UTAMA" | "KOLABORASI" | "EVALUASI";

export interface NavItem {
  id: MainTab;
  group: NavGroup;
  label: string;
  shortLabel: string;
  subtitle: string;
}

export type RoleType = "SUPER_USER" | "ADMIN" | "ANGGOTA";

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
  summaryRole: "super_user" | "admin" | "anggota";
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
