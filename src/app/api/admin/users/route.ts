import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { requireRole } from "@/lib/authContext";
import type { CreateUserPayload } from "@/types/user";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// ── GET — list users ──────────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try { requireRole(req, "admin"); } catch (e) { return e as NextResponse; }

  const { searchParams } = req.nextUrl;
  const role     = searchParams.get("role");       // filter by role name
  const search   = searchParams.get("search")?.trim() ?? "";
  const status   = searchParams.get("status");     // "active" | "inactive"
  const page     = Math.max(1, Number(searchParams.get("page") ?? 1));
  const pageSize = Math.min(50, Number(searchParams.get("pageSize") ?? 20));
  const from     = (page - 1) * pageSize;

  // Base query — join roles for role name
  let query = supabase
    .from("profiles")
    .select(`
      id, email, first_name, last_name, middle_name, contact_number,
      is_active, created_at,
      roles ( name ),
      student_details ( student_id, year_level, student_type, academic_status,
        programs ( name ) ),
      instructor_details ( employee_id, specialization, employment_status ),
      admin_details ( employee_id, position, department )
    `, { count: "exact" })
    .order("last_name", { ascending: true })
    .range(from, from + pageSize - 1);

  if (role) query = query.eq("roles.name", role);
  if (status === "active")   query = query.eq("is_active", true);
  if (status === "inactive") query = query.eq("is_active", false);
  if (search) {
    query = query.or(
      `first_name.ilike.%${search}%,last_name.ilike.%${search}%,email.ilike.%${search}%`
    );
  }

  const { data, count, error } = await query;
  if (error) {
    console.error("[users GET]", error);
    return NextResponse.json({ error: "Failed to fetch users." }, { status: 500 });
  }

  // Flatten the joins into a flat list shape
  const users = (data ?? []).map((p: any) => ({
    id:             p.id,
    email:          p.email,
    first_name:     p.first_name,
    last_name:      p.last_name,
    middle_name:    p.middle_name,
    contact_number: p.contact_number,
    is_active:      p.is_active,
    created_at:     p.created_at,
    role:           p.roles?.name ?? "unknown",
    // student
    student_id:        p.student_details?.student_id,
    year_level:        p.student_details?.year_level,
    student_type:      p.student_details?.student_type,
    academic_status:   p.student_details?.academic_status,
    program_name:      p.student_details?.programs?.name,
    // instructor
    employee_id:       p.instructor_details?.employee_id ?? p.admin_details?.employee_id,
    specialization:    p.instructor_details?.specialization,
    employment_status: p.instructor_details?.employment_status,
    // admin
    position:          p.admin_details?.position,
    department:        p.admin_details?.department,
  }));

  return NextResponse.json({
    users,
    total: count ?? 0,
    page,
    pageSize,
    totalPages: Math.ceil((count ?? 0) / pageSize),
  });
}

// ── POST — create user ────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try { requireRole(req, "admin"); } catch (e) { return e as NextResponse; }

  let body: CreateUserPayload;
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }

  const {
    role, email, first_name, last_name, middle_name,
    contact_number, password,
    // student
    student_id, program_id, year_level, student_type, academic_status,
    // instructor
    employee_id, specialization, hire_date, employment_status,
    // admin
    position, department,
  } = body;

  // ── Validate required fields ────────────────────────────────────────────────
  const missing = [];
  if (!role)       missing.push("role");
  if (!email)      missing.push("email");
  if (!first_name) missing.push("first_name");
  if (!last_name)  missing.push("last_name");
  if (!password || password.length < 8) missing.push("password (min 8 chars)");
  if (missing.length)
    return NextResponse.json({ error: `Missing: ${missing.join(", ")}.` }, { status: 400 });

  // ── Resolve role ID ─────────────────────────────────────────────────────────
  const { data: roleRow, error: roleErr } = await supabase
    .from("roles").select("id").eq("name", role).single();
  if (roleErr || !roleRow)
    return NextResponse.json({ error: `Role "${role}" not found.` }, { status: 400 });

  // ── Hash password ───────────────────────────────────────────────────────────
  const password_hash = await bcrypt.hash(password, 12);

  // ── Insert profile ──────────────────────────────────────────────────────────
  const { data: profile, error: profileErr } = await supabase
    .from("profiles")
    .insert({
      role_id: roleRow.id,
      email: email.toLowerCase().trim(),
      first_name, last_name, middle_name, contact_number,
      password_hash,
      is_active: true,
    })
    .select("id")
    .single();

  if (profileErr) {
    if (profileErr.code === "23505")
      return NextResponse.json({ error: "Email already exists." }, { status: 409 });
    console.error("[users POST] profile insert:", profileErr);
    return NextResponse.json({ error: "Failed to create user." }, { status: 500 });
  }

  const userId = profile.id;

  // ── Insert role-specific detail row ────────────────────────────────────────
  if (role === "student") {
    await supabase.from("student_details").insert({
      id: userId, student_id, program_id, year_level,
      student_type, academic_status: academic_status ?? "good_standing",
    });
  } else if (role === "instructor") {
    await supabase.from("instructor_details").insert({
      id: userId, employee_id, specialization, hire_date, employment_status,
    });
  } else if (role === "admin") {
    await supabase.from("admin_details").insert({
      id: userId, employee_id, position, department,
    });
  }

  return NextResponse.json({ id: userId }, { status: 201 });
}