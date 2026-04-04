import { NextRequest, NextResponse } from "next/server";
import type { UserRole } from "@/types/auth";

export interface AuthContext {
  userId: string;
  email: string;
  role: UserRole;
}

export function getAuthContext(req: NextRequest): AuthContext | null {
  const userId = req.headers.get("x-user-id");
  const email  = req.headers.get("x-user-email");
  const role   = req.headers.get("x-user-role") as UserRole | null;

  if (!userId || !email || !role) return null;

  return { userId, email, role };
}

export function requireRole(
  req: NextRequest,
  ...roles: UserRole[]
): AuthContext {
  const ctx = getAuthContext(req);

  if (!ctx) {
    throw NextResponse.json(
      { error: "Unauthorized." },
      { status: 401 }
    );
  }

  if (roles.length > 0 && !roles.includes(ctx.role)) {
    throw NextResponse.json(
      { error: "Forbidden. Insufficient permissions." },
      { status: 403 }
    );
  }

  return ctx;
}