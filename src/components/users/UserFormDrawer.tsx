"use client";

import { useEffect, useState } from "react";
import type { UserListItem, UserRole, CreateUserPayload } from "@/types/user";

const PROGRAMS = [
  { id: "prog-bsit",  code: "BSIT",  name: "BS Information Technology"  },
  { id: "prog-bscs",  code: "BSCS",  name: "BS Computer Science"         },
  { id: "prog-bsn",   code: "BSN",   name: "BS Nursing"                   },
  { id: "prog-bsed",  code: "BSEd",  name: "BS Education"                 },
  { id: "prog-bsba",  code: "BSBA",  name: "BS Business Administration"   },
];

interface Props {
  open:     boolean;
  onClose:  () => void;
  onSaved:  () => void;
  editing?: UserListItem | null;  // null = create mode
}

const EMPTY: CreateUserPayload = {
  role: "student", email: "", first_name: "", last_name: "",
  middle_name: "", contact_number: "", password: "",
  student_id: "", program_id: "", year_level: 1,
  student_type: "regular", academic_status: "good_standing",
  employee_id: "", specialization: "", employment_status: "full-time",
  hire_date: "", position: "", department: "",
};

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="font-sans text-[11px] font-bold tracking-[0.14em] uppercase text-maroon">
        {label}{required && <span className="text-amber ml-1">*</span>}
      </label>
      {children}
    </div>
  );
}

const INPUT_CLS = "font-sans text-sm px-3 py-2.5 bg-white border-2 border-cream-dark text-maroon placeholder-maroon/30 outline-none focus:border-amber transition-colors w-full rounded-none";
const SELECT_CLS = `${INPUT_CLS} appearance-none bg-no-repeat pr-8`;

export default function UserFormDrawer({ open, onClose, onSaved, editing }: Props) {
  const isEdit = !!editing;
  const [form, setForm] = useState<CreateUserPayload>(EMPTY);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [showPass, setShowPass] = useState(false);

  // Pre-fill when editing
  useEffect(() => {
    if (editing) {
      setForm({
        ...EMPTY,
        role:               editing.role,
        email:              editing.email,
        first_name:         editing.first_name,
        last_name:          editing.last_name,
        middle_name:        editing.middle_name ?? "",
        contact_number:     editing.contact_number ?? "",
        student_id:         editing.student_id ?? "",
        program_id:         "",   // we only have program_name, not id — fetch on demand
        year_level:         editing.year_level ?? 1,
        student_type:       editing.student_type ?? "regular",
        academic_status:    editing.academic_status ?? "good_standing",
        employee_id:        editing.employee_id ?? "",
        specialization:     editing.specialization ?? "",
        employment_status:  editing.employment_status ?? "full-time",
        hire_date:          "",
        position:           editing.position ?? "",
        department:         editing.department ?? "",
        password:           "",   // never pre-fill
      });
    } else {
      setForm(EMPTY);
    }
    setError(null);
  }, [editing, open]);

  function set<K extends keyof CreateUserPayload>(k: K, v: CreateUserPayload[K]) {
    setForm(f => ({ ...f, [k]: v }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const url    = isEdit ? `/api/admin/users/${editing!.id}` : "/api/admin/users";
      const method = isEdit ? "PATCH" : "POST";
      const res    = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Save failed."); return; }
      onSaved();
      onClose();
    } catch {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-maroon/40 backdrop-blur-sm z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <aside className="fixed right-0 top-0 h-full w-full max-w-[540px] bg-white z-50 flex flex-col shadow-2xl animate-slide-in">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-cream-dark bg-maroon">
          <div>
            <h2 className="font-serif text-white font-bold text-lg">
              {isEdit ? "Edit User" : "Create New User"}
            </h2>
            <p className="font-sans text-amber/70 text-xs mt-0.5">
              {isEdit ? `Editing: ${editing!.first_name} ${editing!.last_name}` : "Fill in all required fields"}
            </p>
          </div>
          <button onClick={onClose} className="text-white/50 hover:text-white text-2xl leading-none transition-colors">×</button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">

          {/* ── Role selector (create only) ── */}
          {!isEdit && (
            <div>
              <p className="font-sans text-[11px] font-bold tracking-[0.14em] uppercase text-maroon mb-2">
                Account Role <span className="text-amber">*</span>
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(["student", "instructor", "admin"] as UserRole[]).map(r => (
                  <button
                    key={r} type="button"
                    onClick={() => set("role", r)}
                    className={`py-2.5 font-sans text-xs font-bold tracking-wider uppercase border-2 transition-all ${
                      form.role === r
                        ? "border-maroon bg-maroon text-amber"
                        : "border-cream-dark bg-white text-maroon hover:border-maroon"
                    }`}
                  >
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── Base profile fields ── */}
          <div className="border-t border-cream-dark pt-4">
            <p className="font-serif text-maroon font-bold text-sm mb-3">Personal Information</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Last Name" required>
                <input className={INPUT_CLS} value={form.last_name}
                  onChange={e => set("last_name", e.target.value)} placeholder="dela Cruz" required />
              </Field>
              <Field label="First Name" required>
                <input className={INPUT_CLS} value={form.first_name}
                  onChange={e => set("first_name", e.target.value)} placeholder="Juan" required />
              </Field>
              <Field label="Middle Name">
                <input className={INPUT_CLS} value={form.middle_name ?? ""}
                  onChange={e => set("middle_name", e.target.value)} placeholder="Santos" />
              </Field>
              <Field label="Contact Number">
                <input className={INPUT_CLS} value={form.contact_number ?? ""}
                  onChange={e => set("contact_number", e.target.value)} placeholder="09XX-XXX-XXXX" />
              </Field>
            </div>
          </div>

          {/* ── Account credentials ── */}
          <div className="border-t border-cream-dark pt-4">
            <p className="font-serif text-maroon font-bold text-sm mb-3">Account Credentials</p>
            <div className="flex flex-col gap-3">
              <Field label="Email Address" required>
                <input className={INPUT_CLS} type="email" value={form.email}
                  onChange={e => set("email", e.target.value)} placeholder="juan@sccm.edu.ph" required />
              </Field>
              {!isEdit && (
                <Field label="Password" required>
                  <div className="relative">
                    <input
                      className={INPUT_CLS + " pr-16"}
                      type={showPass ? "text" : "password"}
                      value={form.password}
                      onChange={e => set("password", e.target.value)}
                      placeholder="Min. 8 characters"
                      minLength={8}
                      required
                    />
                    <button type="button" tabIndex={-1}
                      onClick={() => setShowPass(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 font-sans text-[11px] text-maroon/40 hover:text-maroon transition-colors">
                      {showPass ? "Hide" : "Show"}
                    </button>
                  </div>
                </Field>
              )}
            </div>
          </div>

          {/* ── Student-specific fields ── */}
          {form.role === "student" && (
            <div className="border-t border-cream-dark pt-4">
              <p className="font-serif text-maroon font-bold text-sm mb-3">Student Details</p>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Student ID" required>
                  <input className={INPUT_CLS} value={form.student_id ?? ""}
                    onChange={e => set("student_id", e.target.value)} placeholder="2023-00001" required />
                </Field>
                <Field label="Year Level" required>
                  <select className={SELECT_CLS} value={form.year_level}
                    onChange={e => set("year_level", Number(e.target.value))}>
                    {[1,2,3,4,5,6].map(y => <option key={y} value={y}>Year {y}</option>)}
                  </select>
                </Field>
                <Field label="Program" required>
                  <select className={SELECT_CLS} value={form.program_id}
                    onChange={e => set("program_id", e.target.value)}>
                    <option value="">— Select Program —</option>
                    {PROGRAMS.map(p => (
                      <option key={p.id} value={p.id}>{p.code} — {p.name}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Student Type">
                  <select className={SELECT_CLS} value={form.student_type}
                    onChange={e => set("student_type", e.target.value as any)}>
                    <option value="regular">Regular</option>
                    <option value="irregular">Irregular</option>
                    <option value="transferee">Transferee</option>
                  </select>
                </Field>
                <Field label="Academic Status">
                  <select className={SELECT_CLS} value={form.academic_status}
                    onChange={e => set("academic_status", e.target.value as any)}>
                    <option value="good_standing">Good Standing</option>
                    <option value="probation">Probation</option>
                    <option value="dismissed">Dismissed</option>
                  </select>
                </Field>
              </div>
            </div>
          )}

          {/* ── Instructor-specific fields ── */}
          {form.role === "instructor" && (
            <div className="border-t border-cream-dark pt-4">
              <p className="font-serif text-maroon font-bold text-sm mb-3">Instructor Details</p>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Employee ID" required>
                  <input className={INPUT_CLS} value={form.employee_id ?? ""}
                    onChange={e => set("employee_id", e.target.value)} placeholder="EMP-0001" required />
                </Field>
                <Field label="Employment Status">
                  <select className={SELECT_CLS} value={form.employment_status}
                    onChange={e => set("employment_status", e.target.value as any)}>
                    <option value="full-time">Full-time</option>
                    <option value="part-time">Part-time</option>
                  </select>
                </Field>
                <div className="col-span-2">
                  <Field label="Specialization">
                    <input className={INPUT_CLS} value={form.specialization ?? ""}
                      onChange={e => set("specialization", e.target.value)} placeholder="Software Engineering" />
                  </Field>
                </div>
                <Field label="Hire Date">
                  <input className={INPUT_CLS} type="date" value={form.hire_date ?? ""}
                    onChange={e => set("hire_date", e.target.value)} />
                </Field>
              </div>
            </div>
          )}

          {/* ── Admin-specific fields ── */}
          {form.role === "admin" && (
            <div className="border-t border-cream-dark pt-4">
              <p className="font-serif text-maroon font-bold text-sm mb-3">Administrator Details</p>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Employee ID">
                  <input className={INPUT_CLS} value={form.employee_id ?? ""}
                    onChange={e => set("employee_id", e.target.value)} placeholder="EMP-0001" />
                </Field>
                <Field label="Position">
                  <input className={INPUT_CLS} value={form.position ?? ""}
                    onChange={e => set("position", e.target.value)} placeholder="Registrar" />
                </Field>
                <div className="col-span-2">
                  <Field label="Department">
                    <input className={INPUT_CLS} value={form.department ?? ""}
                      onChange={e => set("department", e.target.value)} placeholder="Higher Education Office" />
                  </Field>
                </div>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2.5 bg-maroon/5 border border-maroon/25 px-4 py-3">
              <span className="w-5 h-5 rounded-full border border-maroon/40 flex items-center justify-center text-maroon text-[10px] font-bold flex-shrink-0 mt-px">!</span>
              <p className="font-sans text-sm text-maroon">{error}</p>
            </div>
          )}
        </form>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-cream-dark bg-cream-light flex items-center justify-between gap-3">
          <button type="button" onClick={onClose}
            className="font-sans text-xs font-bold tracking-wider uppercase px-5 py-2.5 border-2 border-maroon/30 text-maroon hover:border-maroon transition-colors">
            Cancel
          </button>
          <button
            form="user-form"
            type="submit"
            disabled={saving}
            onClick={e => { e.preventDefault(); handleSubmit(e as any); }}
            className="font-sans text-xs font-bold tracking-wider uppercase px-6 py-2.5 bg-maroon text-amber hover:bg-maroon-light transition-colors disabled:opacity-60 flex items-center gap-2"
          >
            {saving
              ? <><span className="w-4 h-4 rounded-full border-2 border-amber/30 border-t-amber animate-spin-slow" /> Saving…</>
              : isEdit ? "Save Changes" : "Create User"
            }
          </button>
        </div>
      </aside>
    </>
  );
}