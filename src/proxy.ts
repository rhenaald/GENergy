import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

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

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!isProtectedPath(pathname)) {
    return NextResponse.next();
  }

  // Optimistic cookie check only — real authorization happens in Server-Only DAL (src/lib/auth-guard.ts)
  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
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
