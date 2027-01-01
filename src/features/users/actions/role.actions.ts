"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { logAudit } from "@/lib/audit";
import { auth } from "@/lib/auth";
import {
  ForbiddenError,
  requireSuperUserForAction,
  UnauthorizedError,
} from "@/lib/auth-guard";
import { deriveSummaryRole } from "@/lib/permissions";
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
    const session = await requireSuperUserForAction();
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

    const divisionId =
      parsed.data.role === "SUPER_USER" ? null : parsed.data.divisionId ?? null;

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

    await prisma.$transaction(async (tx) => {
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

    revalidatePath("/users");
    revalidatePath("/audit");
    return { ok: true };
  } catch (err) {
    return handleRoleError(err, "Gagal menambahkan role.");
  }
}

export async function revokeUserRoleAction(
  rawInput: unknown
): Promise<RoleActionResult> {
  try {
    const session = await requireSuperUserForAction();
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

    if (target.role === "SUPER_USER") {
      const remainingSuperUsers = await prisma.userRole.count({
        where: {
          role: "SUPER_USER",
          periodId: target.periodId,
          revokedAt: null,
          id: { not: target.id },
        },
      });
      if (remainingSuperUsers === 0) {
        return {
          ok: false,
          error: "Tidak dapat mencabut SUPER_USER terakhir pada periode ini.",
        };
      }
      if (target.userId === session.user.id) {
        return {
          ok: false,
          error: "Anda tidak dapat mencabut role SUPER_USER milik Anda sendiri.",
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

    // Revoke active sessions immediately when an administrative role is revoked
    if (target.role === "ADMIN" || target.role === "SUPER_USER") {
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
    return { ok: true };
  } catch (err) {
    return handleRoleError(err, "Gagal mencabut role.");
  }
}
