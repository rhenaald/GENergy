import "server-only";
import { requireActivePermission } from "@/lib/auth-guard";
import { prisma } from "@/lib/prisma";
import type { DivisionDTO } from "@/types/shared";
import type { AuditLogDTO, ManagedUserDTO } from "../types/users.types";

export async function listDivisions(): Promise<DivisionDTO[]> {
  return prisma.division.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      code: true,
      name: true,
    },
  });
}

export async function listUsersWithActiveRoles(): Promise<ManagedUserDTO[]> {
  await requireActivePermission("users:manage");

  const users = await prisma.user.findMany({
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
    select: {
      id: true,
      username: true,
      displayUsername: true,
      name: true,
      email: true,
      divisionId: true,
      division: { select: { name: true } },
      prodi: true,
      role: true,
      isActive: true,
      mustChangePassword: true,
      createdAt: true,
      userRoles: {
        orderBy: [{ revokedAt: "asc" }, { grantedAt: "desc" }],
        select: {
          id: true,
          role: true,
          divisionId: true,
          division: { select: { name: true } },
          periodId: true,
          period: { select: { label: true } },
          grantedAt: true,
          grantedBy: { select: { name: true } },
          revokedAt: true,
          revokedBy: { select: { name: true } },
        },
      },
    },
  });

  return users.map((u) => {
    const mappedRoles = u.userRoles.map((r) => ({
      id: r.id,
      role: r.role,
      divisionId: r.divisionId,
      divisionName: r.division?.name ?? null,
      periodId: r.periodId,
      periodLabel: r.period.label,
      grantedAt: r.grantedAt.toISOString(),
      grantedByName: r.grantedBy?.name ?? null,
      revokedAt: r.revokedAt ? r.revokedAt.toISOString() : null,
      revokedByName: r.revokedBy?.name ?? null,
    }));

    return {
      id: u.id,
      username: u.displayUsername ?? u.username ?? "",
      name: u.name,
      email: u.email,
      divisionId: u.divisionId,
      divisionName: u.division?.name ?? null,
      prodi: u.prodi,
      summaryRole: u.role,
      isActive: u.isActive,
      mustChangePassword: u.mustChangePassword,
      createdAt: u.createdAt.toISOString(),
      activeRoles: mappedRoles.filter((r) => r.revokedAt === null),
      revokedRoles: mappedRoles.filter((r) => r.revokedAt !== null),
    };
  });
}

export async function listAuditLogs(options?: {
  action?: string;
  limit?: number;
}): Promise<AuditLogDTO[]> {
  await requireActivePermission("audit:view");

  const where =
    options?.action && options.action !== "ALL"
      ? { action: options.action }
      : {};

  const logs = await prisma.auditLog.findMany({
    where,
    take: Math.min(options?.limit ?? 150, 300),
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      action: true,
      entityType: true,
      entityId: true,
      metadata: true,
      createdAt: true,
      actor: {
        select: {
          name: true,
          displayUsername: true,
          username: true,
        },
      },
    },
  });

  return logs.map((log) => ({
    id: log.id,
    action: log.action,
    entityType: log.entityType,
    entityId: log.entityId,
    actorName: log.actor?.name ?? null,
    actorUsername:
      log.actor?.displayUsername ?? log.actor?.username ?? null,
    metadata:
      log.metadata && typeof log.metadata === "object" && !Array.isArray(log.metadata)
        ? (log.metadata as Record<string, unknown>)
        : null,
    createdAt: log.createdAt.toISOString(),
  }));
}
