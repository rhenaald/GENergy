"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { logAudit } from "@/lib/audit";
import { auth } from "@/lib/auth";
import {
  ForbiddenError,
  requireSessionForAction,
  UnauthorizedError,
} from "@/lib/auth-guard";
import { getRoleLandingPath } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import {
  changePasswordSchema,
  updateProfileSchema,
} from "../schemas/auth.schema";
import { switchActiveRoleSchema } from "../schemas/role-switch.schema";

export type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string };

export async function changePasswordAction(
  rawInput: unknown
): Promise<ActionResult> {
  try {
    const session = await requireSessionForAction({
      allowPasswordChange: true,
    });
    const parsed = changePasswordSchema.safeParse(rawInput);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Input tidak valid.",
      };
    }

    await auth.api.changePassword({
      body: {
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
        revokeOtherSessions: true,
      },
      headers: await headers(),
    });

    await prisma.user.update({
      where: { id: session.user.id },
      data: { mustChangePassword: false },
    });

    await logAudit({
      actorId: session.user.id,
      action: "PASSWORD_CHANGED",
      entityType: "User",
      entityId: session.user.id,
      metadata: {
        wasForced: session.user.mustChangePassword,
      },
    });

    revalidatePath("/settings");
    revalidatePath("/portal");
    return { ok: true };
  } catch (err) {
    if (err instanceof UnauthorizedError || err instanceof ForbiddenError) {
      return { ok: false, error: err.message };
    }
    const message = err instanceof Error ? err.message : "";
    if (message.toLowerCase().includes("password")) {
      return { ok: false, error: "Password saat ini tidak sesuai." };
    }
    return {
      ok: false,
      error: "Gagal memperbarui password. Silakan coba lagi.",
    };
  }
}

export async function updateProfileAction(
  rawInput: unknown
): Promise<ActionResult<{ name: string; prodi: string | null }>> {
  try {
    const session = await requireSessionForAction();
    const parsed = updateProfileSchema.safeParse(rawInput);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Input profil tidak valid.",
      };
    }

    const nextName = parsed.data.name.trim();
    const nextProdi = parsed.data.prodi.trim() || null;

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: nextName,
        prodi: nextProdi,
      },
      select: {
        name: true,
        prodi: true,
      },
    });

    await logAudit({
      actorId: session.user.id,
      action: "PROFILE_UPDATED",
      entityType: "User",
      entityId: session.user.id,
      metadata: {
        previousName: session.user.name,
        nextName: updated.name,
        previousProdi: session.user.prodi,
        nextProdi: updated.prodi,
      },
    });

    revalidatePath("/settings");
    revalidatePath("/portal");
    return {
      ok: true,
      data: updated,
    };
  } catch (err) {
    if (err instanceof UnauthorizedError || err instanceof ForbiddenError) {
      return { ok: false, error: err.message };
    }
    return {
      ok: false,
      error: "Gagal memperbarui profil. Silakan coba lagi.",
    };
  }
}

export async function switchActiveRoleAction(
  rawInput: unknown
): Promise<ActionResult<{ redirectTo: string; activeRoleId: string }>> {
  try {
    const session = await requireSessionForAction({
      allowPasswordChange: false,
    });
    const parsed = switchActiveRoleSchema.safeParse(rawInput);

    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Role tujuan tidak valid.",
      };
    }

    if (!session.activePeriod) {
      return {
        ok: false,
        error: "Belum ada periode kepengurusan aktif saat ini.",
      };
    }

    const targetRole = await prisma.userRole.findFirst({
      where: {
        id: parsed.data.userRoleId,
        userId: session.user.id,
        periodId: session.activePeriod.id,
        revokedAt: null,
      },
      select: {
        id: true,
        role: true,
        divisionId: true,
      },
    });

    if (!targetRole) {
      return {
        ok: false,
        error: "Role tidak valid atau sudah dicabut.",
      };
    }

    const fromRoleId = session.user.activeRole?.id ?? null;

    await prisma.session.update({
      where: {
        id: session.sessionId,
        userId: session.user.id,
      },
      data: {
        activeUserRoleId: targetRole.id,
      },
    });

    await logAudit({
      actorId: session.user.id,
      action: "ACTIVE_ROLE_SWITCHED",
      entityType: "Session",
      entityId: session.sessionId,
      metadata: {
        fromRoleId,
        toRoleId: targetRole.id,
        toRole: targetRole.role,
        toDivisionId: targetRole.divisionId,
      },
    });

    revalidatePath("/", "layout");

    return {
      ok: true,
      data: {
        redirectTo: getRoleLandingPath(targetRole.role),
        activeRoleId: targetRole.id,
      },
    };
  } catch (err) {
    if (err instanceof UnauthorizedError || err instanceof ForbiddenError) {
      return { ok: false, error: err.message };
    }
    return {
      ok: false,
      error: "Gagal mengganti mode role aktif. Silakan coba lagi.",
    };
  }
}
