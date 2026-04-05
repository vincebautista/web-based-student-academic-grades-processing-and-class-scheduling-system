import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { requireRole } from "@/lib/authContext";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const PROGRAMS: Record<string, string> = {
  BSIT:  "prog-bsit",
  BSCS:  "prog-bscs",
  BSN:   "prog-bsn",
  BSED:  "prog-bsed",
  BSBA:  "prog-bsba",
};

type StudentType    = "regular" | "irregular" | "transferee";
type AcademicStatus = "good_standing" | "probation" | "dismissed";

export interface ImportRow {
  row_number:      number;
  last_name:       string;
  first_name:      string;
  middle_name?:    string;
  email:           string;
  student_id:      string;
  program_code:    string;   // e.g. BSIT
  year_level:      string;   // "1"–"6"
  student_type?:   string;
  academic_status?: string;
  contact_number?: string;
}

interface RowError { row: number; field: string; message: string; }

function validateRow(row: ImportRow): RowError[] {
  const errs: RowError[] = [];
  const r = row.row_number;

  if (!row.last_name?.trim())  errs.push({ row: r, field: "last_name",  message: "Required" });
  if (!row.first_name?.trim()) errs.push({ row: r, field: "first_name", message: "Required" });
  if (!row.email?.trim())      errs.push({ row: r, field: "email",      message: "Required" });
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email))
    errs.push({ row: r, field: "email", message: "Invalid format" });

  if (!row.student_id?.trim()) errs.push({ row: r, field: "student_id", message: "Required" });

  const pc = row.program_code?.trim().toUpperCase();
  if (!pc)                     errs.push({ row: r, field: "program_code", message: "Required" });
  else if (!PROGRAMS[pc])      errs.push({ row: r, field: "program_code", message: `Unknown program "${pc}". Valid: ${Object.keys(PROGRAMS).join(", ")}` });

  const yl = Number(row.year_level);
  if (!row.year_level || isNaN(yl) || yl < 1 || yl > 6)
    errs.push({ row: r, field: "year_level", message: "Must be 1–6" });

  const validTypes: StudentType[] = ["regular", "irregular", "transferee"];
  if (row.student_type && !validTypes.includes(row.student_type.toLowerCase() as StudentType))
    errs.push({ row: r, field: "student_type", message: `Must be: ${validTypes.join(" | ")}` });

  const validStatuses: AcademicStatus[] = ["good_standing", "probation", "dismissed"];
  if (row.academic_status && !validStatuses.includes(row.academic_status.toLowerCase() as AcademicStatus))
    errs.push({ row: r, field: "academic_status", message: `Must be: ${validStatuses.join(" | ")}` });

  return errs;
}

export async function POST(req: NextRequest) {
  try { requireRole(req, "admin"); } catch (e) { return e as NextResponse; }

  let rows: ImportRow[];
  try {
    const body = await req.json();
    rows = body.rows;
    if (!Array.isArray(rows) || rows.length === 0)
      return NextResponse.json({ error: "No rows provided." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  if (rows.length > 500)
    return NextResponse.json({ error: "Max 500 rows per import." }, { status: 400 });

  // ── 1. Validate all rows ────────────────────────────────────────────────────
  const allErrors: RowError[] = [];
  for (const row of rows) {
    allErrors.push(...validateRow(row));
  }
  if (allErrors.length > 0)
    return NextResponse.json({ ok: false, errors: allErrors }, { status: 422 });

  // ── 2. Fetch student role ID ────────────────────────────────────────────────
  const { data: roleRow } = await supabase
    .from("roles").select("id").eq("name", "student").single();
  if (!roleRow)
    return NextResponse.json({ error: "Student role not found in DB." }, { status: 500 });

  // ── 3. Check for existing emails (skip duplicates, don't error) ─────────────
  const emails = rows.map(r => r.email.toLowerCase().trim());
  const { data: existing } = await supabase
    .from("profiles").select("email").in("email", emails);
  const existingEmails = new Set((existing ?? []).map((e: any) => e.email.toLowerCase()));

  const toInsert = rows.filter(r => !existingEmails.has(r.email.toLowerCase().trim()));
  const skipped  = rows.length - toInsert.length;

  if (toInsert.length === 0)
    return NextResponse.json({ ok: true, created: 0, skipped, errors: [] });

  // ── 4. Hash passwords (auto-generated: SCCM-<student_id>) ──────────────────
  const SALT_ROUNDS = 12;
  const profileInserts = await Promise.all(
    toInsert.map(async (row) => ({
      role_id:        roleRow.id,
      email:          row.email.toLowerCase().trim(),
      first_name:     row.first_name.trim(),
      last_name:      row.last_name.trim(),
      middle_name:    row.middle_name?.trim() || null,
      contact_number: row.contact_number?.trim() || null,
      password_hash:  await bcrypt.hash(`SCCM-${row.student_id.trim()}`, SALT_ROUNDS),
      is_active:      true,
    }))
  );

  // ── 5. Batch insert profiles ────────────────────────────────────────────────
  const { data: inserted, error: insertErr } = await supabase
    .from("profiles")
    .insert(profileInserts)
    .select("id, email");

  if (insertErr) {
    console.error("[import] profiles insert:", insertErr);
    return NextResponse.json({ error: "Batch insert failed.", detail: insertErr.message }, { status: 500 });
  }

  // ── 6. Map inserted profile IDs back to rows ────────────────────────────────
  const emailToId = Object.fromEntries(
    (inserted ?? []).map((p: any) => [p.email, p.id])
  );

  const detailInserts = toInsert
    .map(row => {
      const profileId = emailToId[row.email.toLowerCase().trim()];
      if (!profileId) return null;
      return {
        id:              profileId,
        student_id:      row.student_id.trim(),
        program_id:      PROGRAMS[row.program_code.trim().toUpperCase()],
        year_level:      Number(row.year_level),
        student_type:    (row.student_type?.toLowerCase() as StudentType) || "regular",
        academic_status: (row.academic_status?.toLowerCase() as AcademicStatus) || "good_standing",
      };
    })
    .filter(Boolean);

  const { error: detailErr } = await supabase
    .from("student_details")
    .insert(detailInserts);

  if (detailErr) {
    console.error("[import] student_details insert:", detailErr);
    // Profiles were already inserted — log but don't fail the whole operation
  }

  return NextResponse.json({
    ok:      true,
    created: inserted?.length ?? 0,
    skipped,
    errors:  [],
  });
}