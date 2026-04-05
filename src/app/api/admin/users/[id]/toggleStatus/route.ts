import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireRole } from "@/lib/authContext";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try { requireRole(req, "admin"); } catch (e) { return e as NextResponse; }

  const selfId = req.headers.get("x-user-id");
  if (selfId === params.id)
    return NextResponse.json({ error: "Cannot deactivate your own account." }, { status: 400 });

  const { active } = await req.json().catch(() => ({}));
  if (typeof active !== "boolean")
    return NextResponse.json({ error: "Body must include { active: boolean }." }, { status: 400 });

  const updates: Record<string, unknown> = {
    is_active:  active,
    updated_at: new Date().toISOString(),
  };
  // If deactivating, also clear their refresh token so active sessions die.
  if (!active) updates.refresh_token = null;

  const { error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", params.id);

  if (error)
    return NextResponse.json({ error: "Status update failed." }, { status: 500 });

  return NextResponse.json({ ok: true, is_active: active });
}