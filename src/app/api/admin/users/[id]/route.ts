import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireRole } from "@/lib/authContext";
import type { EditUserPayload } from "@/types/users";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

type Ctx = { params: { id: string } };

// ── GET ───────────────────────────────────────────────────────────────────────
export async function GET(req: NextRequest, { params }: Ctx) {
  try { requireRole(req, "admin"); } catch (e) { return e as NextResponse; }

  const { data, error } = await supabase
    .from("profiles")
    .select(`
      id, email, first_name, last_name, middle_name,
      contact_number, is_active, created_at, updated_at,
      roles ( name ),
      student_details ( student_id, year_level, student_type, academic_status,
        programs ( id, name, code ) ),
      instructor_details ( employee_id, specialization, hire_date, employment_status ),
      admin_details ( employee_id, position, department )
    `)
    .eq("id", params.id)
    .single();

  if (error || !data)
    return NextResponse.json({ error: "User not found." }, { status: 404 });

  return NextResponse.json(data);
}

// ── PATCH ─────────────────────────────────────────────────────────────────────
export async function PATCH(req: NextRequest, { params }: Ctx) {
  try { requireRole(req, "admin"); } catch (e) { return e as NextResponse; }

  let body: EditUserPayload;
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "Invalid body." }, { status: 400 }); }

  const {
    email, first_name, last_name, middle_name, contact_number,
    student_id, program_id, year_level, student_type, academic_status,
    employee_id, specialization, hire_date, employment_status,
    position, department,
  } = body;

  // Update base profile
  const { error: profErr } = await supabase
    .from("profiles")
    .update({
      email: email?.toLowerCase().trim(),
      first_name, last_name, middle_name, contact_number,
      updated_at: new Date().toISOString(),
    })
    .eq("id", params.id);

  if (profErr) {
    if (profErr.code === "23505")
      return NextResponse.json({ error: "Email already in use." }, { status: 409 });
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }

  // Upsert role-specific detail (we don't know the role here, try all three;
  // Supabase upsert on non-existent rows is a no-op for wrong-role tables).
  await Promise.allSettled([
    supabase.from("student_details").update({
      student_id, program_id, year_level, student_type, academic_status,
    }).eq("id", params.id),

    supabase.from("instructor_details").update({
      employee_id, specialization, hire_date, employment_status,
    }).eq("id", params.id),

    supabase.from("admin_details").update({
      employee_id, position, department,
    }).eq("id", params.id),
  ]);

  return NextResponse.json({ ok: true });
}

// ── DELETE ────────────────────────────────────────────────────────────────────
export async function DELETE(req: NextRequest, { params }: Ctx) {
  try { requireRole(req, "admin"); } catch (e) { return e as NextResponse; }

  // Prevent self-deletion
  const ctx = (req as any).headers.get("x-user-id");
  if (ctx === params.id)
    return NextResponse.json({ error: "Cannot delete your own account." }, { status: 400 });

  const { error } = await supabase.from("profiles").delete().eq("id", params.id);
  if (error)
    return NextResponse.json({ error: "Delete failed." }, { status: 500 });

  return NextResponse.json({ ok: true });
}