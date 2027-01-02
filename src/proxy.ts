import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PROTECTED_PREFIXES = [
  "/select-role",
  "/portal",
  "/events",
  "/tasks",
  "/content",
  "/rapor",
  "/monitoring",
  "/users",
  "/audit",
  "/settings",
];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function isLoginPath(pathname: string): boolean {
  return pathname === "/login" || pathname.startsWith("/login/");
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = getSessionCookie(request);

  if (isLoginPath(pathname)) {
    if (!sessionCookie) {
      return NextResponse.next();
    }

    // Validate real DB session in Node.js proxy so HTTP 307 fires before /login renders
    // and stale/revoked cookies never trigger an infinite redirect loop.
    try {
      const session = await auth.api.getSession({
        headers: request.headers,
      });

      if (!session?.user?.id) {
        return NextResponse.next();
      }

      const dbUser = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { isActive: true, mustChangePassword: true },
      });

      if (!dbUser?.isActive) {
        return NextResponse.next();
      }

      if (dbUser.mustChangePassword) {
        return NextResponse.redirect(
          new URL("/settings?forcePasswordChange=1", request.url)
        );
      }

      const activePeriod = await prisma.period.findFirst({
        where: { isActive: true },
        orderBy: { startDate: "desc" },
        select: { id: true },
      });

      const [dbSession, activeRoleRows] = await Promise.all([
        prisma.session.findUnique({
          where: { id: session.session.id },
          select: { activeUserRoleId: true },
        }),
        activePeriod
          ? prisma.userRole.findMany({
              where: {
                userId: session.user.id,
                periodId: activePeriod.id,
                revokedAt: null,
              },
              select: { id: true },
            })
          : Promise.resolve([]),
      ]);

      const hasValidActiveRole =
        Boolean(dbSession?.activeUserRoleId) &&
        activeRoleRows.some((r) => r.id === dbSession?.activeUserRoleId);

      const targetPath =
        activeRoleRows.length >= 2 && !hasValidActiveRole
          ? "/select-role"
          : activeRoleRows.length === 0
            ? "/select-role"
            : "/portal";

      return NextResponse.redirect(new URL(targetPath, request.url));
    } catch {
      return NextResponse.next();
    }
  }

  if (!isProtectedPath(pathname)) {
    return NextResponse.next();
  }

  // Optimistic cookie check only — real authorization happens in Server-Only DAL (src/lib/auth-guard.ts)
  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/login/:path*",
    "/select-role",
    "/select-role/:path*",
    "/portal/:path*",
    "/events/:path*",
    "/tasks/:path*",
    "/content/:path*",
    "/rapor/:path*",
    "/monitoring/:path*",
    "/users/:path*",
    "/audit/:path*",
    "/settings/:path*",
  ],
};
