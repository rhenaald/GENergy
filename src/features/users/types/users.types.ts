import type { RoleType } from "@/types/shared";

export interface ManagedUserRoleDTO {
  id: string;
  role: RoleType;
  divisionId: string | null;
  divisionName: string | null;
  periodId: string;
  periodLabel: string;
  grantedAt: string;
  grantedByName: string | null;
  revokedAt: string | null;
  revokedByName: string | null;
}

export interface ManagedUserDTO {
  id: string;
  username: string;
  name: string;
  email: string;
  divisionId: string | null;
  divisionName: string | null;
  prodi: string | null;
  summaryRole: string;
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: string;
  activeRoles: ManagedUserRoleDTO[];
  revokedRoles: ManagedUserRoleDTO[];
}

export interface AuditLogDTO {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorName: string | null;
  actorUsername: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface CsvImportResultDTO {
  createdCount: number;
  skippedCount: number;
  errors: string[];
}
