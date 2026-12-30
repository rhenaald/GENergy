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
import { prisma } from "@/lib/prisma";
import { changePasswordSchema } from "../schemas/auth.schema";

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
