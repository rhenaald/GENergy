import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "./prisma";

export type AuditAction =
  | "LOGIN_FAILED"
  | "USER_CREATED"
  | "USER_UPDATED"
  | "PROFILE_UPDATED"
  | "USER_IMPORTED"
  | "USER_ACTIVATED"
  | "USER_DEACTIVATED"
  | "PASSWORD_CHANGED"
  | "PASSWORD_RESET"
  | "ROLE_GRANTED"
  | "ROLE_REVOKED"
  | "ACTIVE_ROLE_SWITCHED"
  | "KETUA_REASSIGNED";

export async function logAudit({
  actorId,
  action,
  entityType,
  entityId,
  metadata,
  tx,
}: {
  actorId?: string | null;
  action: AuditAction;
  entityType: string;
  entityId: string;
  metadata?: Prisma.InputJsonValue;
  tx?: Prisma.TransactionClient;
}) {
  const client = tx ?? prisma;
  await client.auditLog.create({
    data: {
      actorId: actorId ?? null,
      action,
      entityType,
      entityId,
      metadata,
    },
  });
}
