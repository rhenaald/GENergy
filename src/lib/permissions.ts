import type { RoleType, UserRoleDTO } from "@/types/shared";

export type SummaryRole = "super_user" | "admin" | "anggota";

export function isSuperUser(roles: UserRoleDTO[]): boolean {
  return roles.some((r) => r.role === "SUPER_USER");
}

export function hasMemberRole(roles: UserRoleDTO[]): boolean {
  return roles.some((r) => r.role === "ANGGOTA");
}

export function canManageContent(roles: UserRoleDTO[]): boolean {
  return (
    isSuperUser(roles) ||
    roles.some(
      (r) => r.role === "ADMIN" && r.divisionId === "div-medinkom"
    )
  );
}

export function canMonitorMembers(roles: UserRoleDTO[]): boolean {
  return (
    isSuperUser(roles) ||
    roles.some((r) => r.role === "ADMIN" && r.divisionId === "div-msdm")
  );
}

export function canManageDivision(
  roles: UserRoleDTO[],
  divisionId: string
): boolean {
  return (
    isSuperUser(roles) ||
    roles.some((r) => r.role === "ADMIN" && r.divisionId === divisionId)
  );
}

export function hasScopedRole(
  roles: UserRoleDTO[],
  role: RoleType,
  divisionId?: string
): boolean {
  if (isSuperUser(roles)) return true;
  if (divisionId) {
    return roles.some(
      (r) => r.role === role && r.divisionId === divisionId
    );
  }
  return roles.some((r) => r.role === role);
}

export function deriveSummaryRole(
  roles: { role: RoleType }[]
): SummaryRole {
  if (roles.some((r) => r.role === "SUPER_USER")) return "super_user";
  if (roles.some((r) => r.role === "ADMIN")) return "admin";
  return "anggota";
}
