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
import { prisma } from "@/lib/prisma";
import {
  createUserSchema,
  csvImportSchema,
  resetPasswordSchema,
  toggleActiveSchema,
  updateUserSchema,
} from "../schemas/user.schema";
import type { CsvImportResultDTO } from "../types/users.types";

type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string };

function handleActionError(
  err: unknown,
  fallback: string
): ActionResult<never> {
  if (err instanceof UnauthorizedError || err instanceof ForbiddenError) {
    return { ok: false, error: err.message };
  }
  const code =
    err && typeof err === "object" && "code" in err
      ? String((err as { code?: unknown }).code)
      : "";
  if (code === "P2002") {
    return { ok: false, error: "Data duplikat sudah terdaftar." };
  }
  return { ok: false, error: fallback };
}

async function getActivePeriodId(): Promise<string> {
  const period = await prisma.period.findFirst({
    where: { isActive: true },
    orderBy: { startDate: "desc" },
    select: { id: true },
  });
  if (!period) {
    throw new Error("Tidak ada periode kepengurusan aktif.");
  }
  return period.id;
}

export async function createUserAction(
  rawInput: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    const session = await requireActivePermissionForAction("users:manage");
    const parsed = createUserSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Input tidak valid.",
      };
    }

    const { username, name, email, divisionId, prodi, temporaryPassword } =
      parsed.data;
    const normalizedUsername = username.toLowerCase();
    const periodId = await getActivePeriodId();

    const [existing, division] = await Promise.all([
      prisma.user.findFirst({
        where: { OR: [{ username: normalizedUsername }, { email }] },
        select: { id: true },
      }),
      prisma.division.findUnique({
        where: { id: divisionId },
        select: { id: true },
      }),
    ]);

    if (existing) {
      return { ok: false, error: "NPM atau email sudah terdaftar." };
    }
    if (!division) {
      return { ok: false, error: "Divisi tidak ditemukan." };
    }

    const created = await auth.api.createUser({
      body: {
        email,
        password: temporaryPassword,
        name,
        data: {
          username: normalizedUsername,
          displayUsername: username,
          divisionId,
          prodi,
          isActive: true,
          mustChangePassword: true,
        },
      },
    });

    const userId = created.user.id;
    await prisma.$transaction(async (tx) => {
      await tx.userRole.create({
        data: {
          userId,
          role: "ANGGOTA",
          divisionId,
          periodId,
          grantedById: session.user.id,
        },
      });
      await logAudit({
        actorId: session.user.id,
        action: "USER_CREATED",
        entityType: "User",
        entityId: userId,
        metadata: { username: normalizedUsername, divisionId },
        tx,
      });
    });

    revalidatePath("/users");
    revalidatePath("/audit");
    return { ok: true, data: { id: userId } };
  } catch (err) {
    return handleActionError(err, "Gagal membuat akun baru.");
  }
}

export async function updateUserAction(
  rawInput: unknown
): Promise<ActionResult> {
  try {
    const session = await requireActivePermissionForAction("users:manage");
    const parsed = updateUserSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Input tidak valid.",
      };
    }

    const { userId, name, divisionId, prodi } = parsed.data;
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: { name, divisionId, prodi },
      });
      await logAudit({
        actorId: session.user.id,
        action: "USER_UPDATED",
        entityType: "User",
        entityId: userId,
        metadata: { divisionId, prodi },
        tx,
      });
    });

    revalidatePath("/users");
    revalidatePath("/audit");
    return { ok: true };
  } catch (err) {
    return handleActionError(err, "Gagal memperbarui data anggota.");
  }
}

export async function importUsersCsvAction(
  rawInput: unknown
): Promise<ActionResult<CsvImportResultDTO>> {
  try {
    const session = await requireActivePermissionForAction("users:manage");
    const parsed = csvImportSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Format CSV tidak valid.",
      };
    }

    const periodId = await getActivePeriodId();
    const divisions = await prisma.division.findMany({
      select: { id: true, code: true },
    });
    const divisionByCode = new Map(
      divisions.map((d) => [d.code.toUpperCase(), d.id])
    );

    let createdCount = 0;
    let skippedCount = 0;
    const errors: string[] = [];

    for (const row of parsed.data.rows) {
      const normalizedUsername = row.username.toLowerCase();
      const divisionId = divisionByCode.get(row.divisionCode.toUpperCase());

      if (!divisionId) {
        errors.push(
          `${row.username}: Kode divisi "${row.divisionCode}" tidak ditemukan.`
        );
        skippedCount += 1;
        continue;
      }

      const duplicate = await prisma.user.findFirst({
        where: { OR: [{ username: normalizedUsername }, { email: row.email }] },
        select: { id: true },
      });

      if (duplicate) {
        skippedCount += 1;
        continue;
      }

      try {
        const created = await auth.api.createUser({
          body: {
            email: row.email,
            password: parsed.data.defaultPassword,
            name: row.name,
            data: {
              username: normalizedUsername,
              displayUsername: row.username,
              divisionId,
              prodi: row.prodi,
              isActive: true,
              mustChangePassword: true,
            },
          },
        });
        await prisma.userRole.create({
          data: {
            userId: created.user.id,
            role: "ANGGOTA",
            divisionId,
            periodId,
            grantedById: session.user.id,
          },
        });
        createdCount += 1;
      } catch {
        errors.push(`${row.username}: Gagal dibuat.`);
        skippedCount += 1;
      }
    }

    await logAudit({
      actorId: session.user.id,
      action: "USER_IMPORTED",
      entityType: "UserBatch",
      entityId: periodId,
      metadata: { createdCount, skippedCount, errorCount: errors.length },
    });

    revalidatePath("/users");
    revalidatePath("/audit");
    return { ok: true, data: { createdCount, skippedCount, errors } };
  } catch (err) {
    return handleActionError(err, "Gagal mengimpor data CSV.");
  }
}

export async function toggleUserActiveAction(
  rawInput: unknown
): Promise<ActionResult> {
  try {
    const session = await requireActivePermissionForAction("users:manage");
    const parsed = toggleActiveSchema.safeParse(rawInput);
    if (!parsed.success) {
      return { ok: false, error: "Input status tidak valid." };
    }

    if (parsed.data.userId === session.user.id && !parsed.data.isActive) {
      return {
        ok: false,
        error: "Anda tidak dapat menonaktifkan akun Anda sendiri.",
      };
    }

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: parsed.data.userId },
        data: {
          isActive: parsed.data.isActive,
          banned: !parsed.data.isActive,
        },
      });
      await logAudit({
        actorId: session.user.id,
        action: parsed.data.isActive ? "USER_ACTIVATED" : "USER_DEACTIVATED",
        entityType: "User",
        entityId: parsed.data.userId,
        tx,
      });
    });

    if (!parsed.data.isActive) {
      await prisma.session.deleteMany({
        where: { userId: parsed.data.userId },
      });
    }

    revalidatePath("/users");
    revalidatePath("/audit");
    return { ok: true };
  } catch (err) {
    return handleActionError(err, "Gagal memperbarui status akun.");
  }
}

export async function resetUserPasswordAction(
  rawInput: unknown
): Promise<ActionResult> {
  try {
    const session = await requireActivePermissionForAction("users:manage");
    const parsed = resetPasswordSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Password tidak valid.",
      };
    }

    if (parsed.data.userId === session.user.id) {
      return {
        ok: false,
        error: "Gunakan halaman Pengaturan untuk mengganti password sendiri.",
      };
    }

    await auth.api.setUserPassword({
      body: {
        userId: parsed.data.userId,
        newPassword: parsed.data.newPassword,
      },
      headers: await headers(),
    });

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: parsed.data.userId },
        data: { mustChangePassword: true },
      });
      await tx.session.deleteMany({
        where: { userId: parsed.data.userId },
      });
      await logAudit({
        actorId: session.user.id,
        action: "PASSWORD_RESET",
        entityType: "User",
        entityId: parsed.data.userId,
        tx,
      });
    });

    revalidatePath("/users");
    revalidatePath("/audit");
    return { ok: true };
  } catch (err) {
    return handleActionError(err, "Gagal mereset password pengguna.");
  }
}
