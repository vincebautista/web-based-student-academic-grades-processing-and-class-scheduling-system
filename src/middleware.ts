import { NextRequest, NextResponse } from "next/server";
import { verifyAccessToken } from "@/lib/jwt";
import { COOKIE_ACCESS } from "@/lib/cookies";
import type { UserRole } from "@/types/auth";

const PROTECTED_ROUTES: Record<string, UserRole[]> = {
  "/admin":      ["admin"],
  "/instructor": ["instructor"],
  "/student":    ["student"],
  "/dashboard":  [],
  "/api":        [],
};

const PUBLIC_API_PREFIXES = [
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/refresh",
];

const ROLE_HOME: Record<UserRole, string> = {
  admin:      "/admin/dashboard",
  instructor: "/instructor/dashboard",
  student:    "/student/dashboard",
};

function isPublicApiRoute(pathname: string): boolean {
  return PUBLIC_API_PREFIXES.some((p) => pathname.startsWith(p));
}

function matchProtectedRoute(
  pathname: string
): { prefix: string; allowedRoles: UserRole[] } | undefined {
  for (const [prefix, roles] of Object.entries(PROTECTED_ROUTES)) {
    if (pathname === prefix || pathname.startsWith(prefix + "/")) {
      return { prefix, allowedRoles: roles };
    }
  }
  return undefined;
}

function redirectToLogin(req: NextRequest, reason?: string): NextResponse {
  const loginUrl = new URL("/login", req.url);
  loginUrl.searchParams.set("next", req.nextUrl.pathname);
  if (reason) loginUrl.searchParams.set("reason", reason);
  return NextResponse.redirect(loginUrl);
}

function redirectToForbidden(req: NextRequest): NextResponse {
  return NextResponse.redirect(new URL("/403", req.url));
}

export async function middleware(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl;
 
  if (isPublicApiRoute(pathname)) {
    return NextResponse.next();
  }
 
  const token = req.cookies.get(COOKIE_ACCESS)?.value;
  let userPayload: Awaited<ReturnType<typeof verifyAccessToken>> | null = null;
 
  if (token) {
    try {
      userPayload = await verifyAccessToken(token);
    } catch {
      userPayload = null;
    }
  }
 
  if (pathname === "/login" || pathname === "/") {
    if (userPayload) {
      const home = ROLE_HOME[userPayload.role] ?? "/dashboard";
      return NextResponse.redirect(new URL(home, req.url));
    }
    return NextResponse.next();
  }
 
  const match = matchProtectedRoute(pathname);
 
  if (!match) {
    return NextResponse.next();
  }
 
  if (!userPayload) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }
    return redirectToLogin(req, "session_expired");
  }
 
  const { allowedRoles } = match;
  if (allowedRoles.length > 0 && !allowedRoles.includes(userPayload.role)) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Forbidden. Insufficient permissions." },
        { status: 403 }
      );
    }
    return redirectToForbidden(req);
  }
 
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-user-id",   userPayload.sub);
  requestHeaders.set("x-user-email", userPayload.email);
  requestHeaders.set("x-user-role",  userPayload.role);
 
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public/).*)",
  ],
};