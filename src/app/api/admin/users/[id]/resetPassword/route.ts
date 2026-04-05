import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { requireRole } from "@/lib/authContext";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try { requireRole(req, "admin"); } catch (e) { return e as NextResponse; }

  const { password } = await req.json().catch(() => ({}));

  if (!password || typeof password !== "string" || password.length < 8)
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });

  const password_hash = await bcrypt.hash(password, 12);

  const { error } = await supabase
    .from("profiles")
    .update({
      password_hash,
      refresh_token: null,          // invalidate existing sessions
      updated_at:    new Date().toISOString(),
    })
    .eq("id", params.id);

  if (error)
    return NextResponse.json({ error: "Password reset failed." }, { status: 500 });

  return NextResponse.json({ ok: true });
}