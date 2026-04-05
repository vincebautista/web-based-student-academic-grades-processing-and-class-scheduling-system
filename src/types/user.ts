export type UserRole = "admin" | "instructor" | "student";

export type AcademicStatus = "good_standing" | "probation" | "dismissed";
export type StudentType    = "regular" | "irregular" | "transferee";
export type EmploymentStatus = "full-time" | "part-time";

// ── What we join from the DB for the user list ────────────────────────────────
export interface UserListItem {
  id:             string;
  email:          string;
  first_name:     string;
  last_name:      string;
  middle_name:    string | null;
  contact_number: string | null;
  is_active:      boolean;
  created_at:     string;
  role:           UserRole;
  // role-specific id fields (null for other roles)
  student_id?:    string | null;
  employee_id?:   string | null;
  program_name?:  string | null;
  year_level?:    number | null;
  academic_status?: AcademicStatus | null;
  student_type?:  StudentType | null;
  specialization?: string | null;
  employment_status?: EmploymentStatus | null;
  position?:      string | null;
  department?:    string | null;
}

// ── Create user payload ───────────────────────────────────────────────────────
export interface CreateUserPayload {
  role:           UserRole;
  email:          string;
  first_name:     string;
  last_name:      string;
  middle_name?:   string;
  contact_number?: string;
  password:       string;
  // student-specific
  student_id?:    string;
  program_id?:    string;
  year_level?:    number;
  student_type?:  StudentType;
  academic_status?: AcademicStatus;
  // instructor-specific
  employee_id?:   string;
  specialization?: string;
  hire_date?:     string;
  employment_status?: EmploymentStatus;
  // admin-specific
  position?:      string;
  department?:    string;
}

// ── Edit user payload (no password, no role change) ───────────────────────────
export type EditUserPayload = Omit<CreateUserPayload, "password" | "role">;

export interface Program {
  id:   string;
  code: string;
  name: string;
}