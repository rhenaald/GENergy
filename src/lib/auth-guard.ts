import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import type {
  PermissionKey,
  SessionContextDTO,
  UserRoleDTO,
} from "@/types/shared";
import { auth } from "./auth";
import {
  deriveSummaryRole,
  getActiveScopeDivisionId,
  getRoleLandingPath,
  hasActivePermission,
} from "./permissions";
import { prisma } from "./prisma";

export class UnauthorizedError extends Error {
  constructor(message = "Silakan masuk terlebih dahulu.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor(message = "Anda tidak memiliki izin untuk aksi ini.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const getCurrentSession = cache(
  async (): Promise<SessionContextDTO | null> => {
    const rawSession = await auth.api.getSession({
      headers: await headers(),
    });

    if (!rawSession?.user?.id || !rawSession?.session?.id) {
      return null;
    }

    const [dbUser, dbSession, activePeriod] = await Promise.all([
      prisma.user.findUnique({
        where: { id: rawSession.user.id },
        select: {
          id: true,
          username: true,
          displayUsername: true,
          name: true,
          email: true,
          divisionId: true,
          division: { select: { name: true } },
          prodi: true,
          isActive: true,
          mustChangePassword: true,
        },
      }),
      prisma.session.findUnique({
        where: { id: rawSession.session.id },
        select: { id: true, activeUserRoleId: true },
      }),
      prisma.period.findFirst({
        where: { isActive: true },
        orderBy: { startDate: "desc" },
        select: { id: true, label: true },
      }),
    ]);

    if (!dbUser || !dbUser.isActive || !dbSession) {
      return null;
    }

    const roleRows = activePeriod
      ? await prisma.userRole.findMany({
          where: {
            userId: dbUser.id,
            periodId: activePeriod.id,
            revokedAt: null,
          },
          orderBy: { grantedAt: "asc" },
          select: {
            id: true,
            role: true,
            divisionId: true,
            division: { select: { name: true } },
            periodId: true,
            grantedAt: true,
          },
        })
      : [];

    const activeRoles: UserRoleDTO[] = roleRows.map((row) => ({
      id: row.id,
      role: row.role,
      divisionId: row.divisionId,
      divisionName: row.division?.name ?? null,
      periodId: row.periodId,
      grantedAt: row.grantedAt.toISOString(),
    }));

    // Strict activeRole resolution driven solely by DB Session.activeUserRoleId
    let activeRole: UserRoleDTO | null = null;
    let nextSessionRoleId: string | null = dbSession.activeUserRoleId;

    if (activeRoles.length === 0) {
      activeRole = null;
      nextSessionRoleId = null;
    } else if (activeRoles.length === 1) {
      activeRole = activeRoles[0];
      nextSessionRoleId = activeRoles[0].id;
    } else {
      const matched = dbSession.activeUserRoleId
        ? activeRoles.find((r) => r.id === dbSession.activeUserRoleId) ?? null
        : null;
      activeRole = matched;
      nextSessionRoleId = matched ? matched.id : null;
    }

    if (nextSessionRoleId !== dbSession.activeUserRoleId) {
      await prisma.session
        .update({
          where: { id: dbSession.id },
          data: { activeUserRoleId: nextSessionRoleId },
        })
        .catch(() => {});
    }

    return {
      sessionId: dbSession.id,
      activePeriod,
      user: {
        id: dbUser.id,
        username: dbUser.displayUsername ?? dbUser.username ?? "",
        name: dbUser.name,
        email: dbUser.email,
        avatarInitials: getInitials(dbUser.name),
        divisionId: dbUser.divisionId,
        divisionName: dbUser.division?.name ?? null,
        prodi: dbUser.prodi,
        isActive: dbUser.isActive,
        mustChangePassword: dbUser.mustChangePassword,
        summaryRole: deriveSummaryRole(activeRoles),
        activeRole,
        activeRoles,
      },
    };
  }
);

export async function redirectIfAuthenticated(): Promise<void> {
  const session = await getCurrentSession();
  if (!session) return;

  if (session.user.mustChangePassword) {
    redirect("/settings?forcePasswordChange=1");
  }
  if (session.user.activeRoles.length >= 2 && !session.user.activeRole) {
    redirect("/select-role");
  }
  if (session.user.activeRole) {
    redirect(getRoleLandingPath(session.user.activeRole.role));
  }
  redirect("/select-role");
}

export async function requireSession(options?: {
  allowPasswordChange?: boolean;
}): Promise<SessionContextDTO> {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }
  if (session.user.mustChangePassword && !options?.allowPasswordChange) {
    redirect("/settings?forcePasswordChange=1");
  }
  return session;
}

export async function requireSessionForAction(options?: {
  allowPasswordChange?: boolean;
}): Promise<SessionContextDTO> {
  const session = await getCurrentSession();
  if (!session) {
    throw new UnauthorizedError();
  }
  if (session.user.mustChangePassword && !options?.allowPasswordChange) {
    throw new ForbiddenError("Anda wajib mengganti password terlebih dahulu.");
  }
  return session;
}

export async function requireActiveRole(options?: {
  allowPasswordChange?: boolean;
}): Promise<SessionContextDTO & { activeRole: UserRoleDTO }> {
  const session = await requireSession(options);
  if (session.user.activeRoles.length === 0) {
    forbidden();
  }
  if (!session.user.activeRole) {
    redirect("/select-role");
  }
  return { ...session, activeRole: session.user.activeRole };
}

export async function requireActivePermission(
  permission: PermissionKey,
  options?: { allowPasswordChange?: boolean }
): Promise<SessionContextDTO & { activeRole: UserRoleDTO }> {
  const session = await requireActiveRole(options);
  if (!hasActivePermission(session.activeRole, permission)) {
    forbidden();
  }
  return session;
}

export async function requireActivePermissionForAction(
  permission: PermissionKey,
  options?: { allowPasswordChange?: boolean }
): Promise<SessionContextDTO & { activeRole: UserRoleDTO }> {
  const session = await requireSessionForAction(options);
  if (!session.user.activeRole) {
    throw new ForbiddenError(
      "Silakan pilih mode role aktif terlebih dahulu."
    );
  }
  if (!hasActivePermission(session.user.activeRole, permission)) {
    throw new ForbiddenError(
      "Akses ditolak untuk mode role aktif Anda saat ini."
    );
  }
  return { ...session, activeRole: session.user.activeRole };
}

export async function requireScopedDivision(
  targetDivisionId: string,
  permission: PermissionKey
): Promise<SessionContextDTO & { activeRole: UserRoleDTO; scopeDivisionId: string }> {
  const session = await requireActivePermissionForAction(permission);
  const scopeDivisionId = getActiveScopeDivisionId(session.activeRole);
  if (!scopeDivisionId || scopeDivisionId !== targetDivisionId) {
    throw new ForbiddenError(
      "Anda hanya berwenang mengakses data divisi sesuai role aktif."
    );
  }
  return { ...session, scopeDivisionId };
}
