import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { RoleType, SessionContextDTO, UserRoleDTO } from "@/types/shared";
import { auth } from "./auth";
import { deriveSummaryRole, hasScopedRole, isSuperUser } from "./permissions";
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

    const [dbUser, activePeriod] = await Promise.all([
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
      prisma.period.findFirst({
        where: { isActive: true },
        orderBy: { startDate: "desc" },
        select: { id: true, label: true },
      }),
    ]);

    if (!dbUser || !dbUser.isActive) {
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

    return {
      sessionId: rawSession.session.id,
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
  redirect("/portal");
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
    throw new ForbiddenError(
      "Anda wajib mengganti password terlebih dahulu."
    );
  }
  return session;
}

export async function requireSuperUser(): Promise<SessionContextDTO> {
  const session = await requireSession();
  if (!isSuperUser(session.user.activeRoles)) {
    redirect("/portal");
  }
  return session;
}

export async function requireSuperUserForAction(): Promise<SessionContextDTO> {
  const session = await requireSessionForAction();
  if (!isSuperUser(session.user.activeRoles)) {
    throw new ForbiddenError("Hanya Super User yang dapat mengakses fitur ini.");
  }
  return session;
}

export async function requireRole(
  role: RoleType,
  divisionId?: string
): Promise<SessionContextDTO> {
  const session = await requireSession();
  if (!hasScopedRole(session.user.activeRoles, role, divisionId)) {
    redirect("/portal");
  }
  return session;
}
