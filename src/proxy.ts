import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PROTECTED_PREFIXES = [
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

      const targetPath = dbUser.mustChangePassword
        ? "/settings?forcePasswordChange=1"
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
