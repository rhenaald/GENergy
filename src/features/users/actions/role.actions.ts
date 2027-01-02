"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { logAudit } from "@/lib/audit";
import { auth } from "@/lib/auth";
import {
  ForbiddenError,
  requireActivePermissionForAction,
  UnauthorizedError,
} from "@/lib/auth-guard";
import { deriveSummaryRole, roleRequiresDivision } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { grantRoleSchema, revokeRoleSchema } from "../schemas/user.schema";

type RoleActionResult = { ok: true } | { ok: false; error: string };

function handleRoleError(err: unknown, fallback: string): RoleActionResult {
  if (err instanceof UnauthorizedError || err instanceof ForbiddenError) {
    return { ok: false, error: err.message };
  }
  const code =
    err && typeof err === "object" && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";
  if (code === "P2002") {
    return {
      ok: false,
      error: "Role aktif tersebut sudah dimiliki oleh pengguna ini.",
    };
  }
  return { ok: false, error: fallback };
}

async function syncSummaryRole(userId: string, periodId: string) {
  const activeRoles = await prisma.userRole.findMany({
    where: { userId, periodId, revokedAt: null },
    select: { role: true },
  });
  await prisma.user.update({
    where: { id: userId },
    data: { role: deriveSummaryRole(activeRoles) },
  });
}

export async function grantUserRoleAction(
  rawInput: unknown
): Promise<RoleActionResult> {
  try {
    const session = await requireActivePermissionForAction("roles:manage");
    const parsed = grantRoleSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Input role tidak valid.",
      };
    }

    const activePeriod = await prisma.period.findFirst({
      where: { isActive: true },
      orderBy: { startDate: "desc" },
      select: { id: true },
    });
    if (!activePeriod) {
      return { ok: false, error: "Tidak ada periode kepengurusan aktif." };
    }

    const requiresDivision = roleRequiresDivision(parsed.data.role);
    const divisionId = requiresDivision
      ? parsed.data.divisionId?.trim() || null
      : null;

    if (requiresDivision) {
      if (!divisionId) {
        return {
          ok: false,
          error: "Divisi wajib dipilih untuk role ini.",
        };
      }
      const divisionExists = await prisma.division.findUnique({
        where: { id: divisionId },
        select: { id: true },
      });
      if (!divisionExists) {
        return { ok: false, error: "Divisi cakupan tidak ditemukan." };
      }
    }

    const existing = await prisma.userRole.findFirst({
      where: {
        userId: parsed.data.userId,
        role: parsed.data.role,
        divisionId,
        periodId: activePeriod.id,
        revokedAt: null,
      },
      select: { id: true },
    });

    if (existing) {
      return {
        ok: false,
        error: "Role aktif tersebut sudah dimiliki oleh pengguna ini.",
      };
    }

    const previousKetuaUserIds: string[] = [];

    await prisma.$transaction(async (tx) => {
      if (parsed.data.role === "KETUA") {
        const currentKetuaRoles = await tx.userRole.findMany({
          where: {
            role: "KETUA",
            periodId: activePeriod.id,
            revokedAt: null,
          },
          select: { id: true, userId: true },
        });

        for (const prev of currentKetuaRoles) {
          previousKetuaUserIds.push(prev.userId);
          await tx.userRole.update({
            where: { id: prev.id },
            data: {
              revokedAt: new Date(),
              revokedById: session.user.id,
            },
          });
          await tx.session.updateMany({
            where: { activeUserRoleId: prev.id },
            data: { activeUserRoleId: null },
          });
          await logAudit({
            actorId: session.user.id,
            action: "KETUA_REASSIGNED",
            entityType: "UserRole",
            entityId: prev.id,
            metadata: {
              previousKetuaUserId: prev.userId,
              newKetuaUserId: parsed.data.userId,
              periodId: activePeriod.id,
            },
            tx,
          });
        }
      }

      const created = await tx.userRole.create({
        data: {
          userId: parsed.data.userId,
          role: parsed.data.role,
          divisionId,
          periodId: activePeriod.id,
          grantedById: session.user.id,
        },
      });
      await logAudit({
        actorId: session.user.id,
        action: "ROLE_GRANTED",
        entityType: "UserRole",
        entityId: created.id,
        metadata: {
          targetUserId: parsed.data.userId,
          role: parsed.data.role,
          divisionId,
        },
        tx,
      });
    });

    await syncSummaryRole(parsed.data.userId, activePeriod.id);
    for (const prevUserId of new Set(previousKetuaUserIds)) {
      await syncSummaryRole(prevUserId, activePeriod.id);
    }

    revalidatePath("/users");
    revalidatePath("/audit");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (err) {
    return handleRoleError(err, "Gagal menambahkan role.");
  }
}

export async function revokeUserRoleAction(
  rawInput: unknown
): Promise<RoleActionResult> {
  try {
    const session = await requireActivePermissionForAction("roles:manage");
    const parsed = revokeRoleSchema.safeParse(rawInput);
    if (!parsed.success) {
      return { ok: false, error: "ID role tidak valid." };
    }

    const target = await prisma.userRole.findUnique({
      where: { id: parsed.data.userRoleId },
      select: {
        id: true,
        userId: true,
        role: true,
        divisionId: true,
        periodId: true,
        revokedAt: true,
      },
    });

    if (!target || target.revokedAt) {
      return { ok: false, error: "Role tidak ditemukan atau sudah dicabut." };
    }

    if (target.role === "ADMIN") {
      const remainingAdmins = await prisma.userRole.count({
        where: {
          role: "ADMIN",
          periodId: target.periodId,
          revokedAt: null,
          id: { not: target.id },
        },
      });
      if (remainingAdmins === 0) {
        return {
          ok: false,
          error: "Tidak dapat mencabut ADMIN terakhir pada periode ini.",
        };
      }
      if (target.userId === session.user.id) {
        return {
          ok: false,
          error: "Anda tidak dapat mencabut role ADMIN milik Anda sendiri.",
        };
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.userRole.update({
        where: { id: target.id },
        data: {
          revokedAt: new Date(),
          revokedById: session.user.id,
        },
      });
      // Immediately clear activeUserRoleId on any session currently using the revoked role
      await tx.session.updateMany({
        where: { activeUserRoleId: target.id },
        data: { activeUserRoleId: null },
      });
      await logAudit({
        actorId: session.user.id,
        action: "ROLE_REVOKED",
        entityType: "UserRole",
        entityId: target.id,
        metadata: {
          targetUserId: target.userId,
          role: target.role,
          divisionId: target.divisionId,
        },
        tx,
      });
    });

    await syncSummaryRole(target.userId, target.periodId);

    // Revoke active sessions immediately when an ADMIN role is revoked
    if (target.role === "ADMIN") {
      await auth.api
        .revokeUserSessions({
          body: { userId: target.userId },
          headers: await headers(),
        })
        .catch(async () => {
          await prisma.session.deleteMany({ where: { userId: target.userId } });
        });
    }

    revalidatePath("/users");
    revalidatePath("/audit");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (err) {
    return handleRoleError(err, "Gagal mencabut role.");
  }
}
