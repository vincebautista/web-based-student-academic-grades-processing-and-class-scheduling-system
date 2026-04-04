import DashboardShell, { NavItem } from "@/components/DashboardShell";

const I = {
  dash:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><rect x="2" y="2" width="7" height="7" rx="1"/><rect x="11" y="2" width="7" height="7" rx="1"/><rect x="2" y="11" width="7" height="7" rx="1"/><rect x="11" y="11" width="7" height="7" rx="1"/></svg>,
  grades:   <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M6 4h8M6 8h8M6 12h5"/><rect x="2" y="2" width="16" height="16" rx="1"/></svg>,
  schedule: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><circle cx="10" cy="10" r="8"/><path d="M10 6v4l3 2"/></svg>,
  subjects: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M4 4h12v12H4z"/><path d="M4 8h12M4 12h8"/></svg>,
  profile:  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><circle cx="10" cy="7" r="4"/><path d="M3 18c0-4 3.1-6 7-6s7 2 7 6"/></svg>,
};

const NAV: NavItem[] = [
  { label: "Dashboard",         href: "/student/dashboard", icon: I.dash     },
  { label: "My Grades",         href: "/student/grades",    icon: I.grades    },
  { label: "Class Schedule",    href: "/student/schedule",  icon: I.schedule  },
  { label: "Enrolled Subjects", href: "/student/subjects",  icon: I.subjects  },
  { label: "My Profile",        href: "/student/profile",   icon: I.profile   },
];

interface GradeEntry {
  subject: string; section: string; units: number;
  prelim?: number; midterm?: number; semifinal?: number; final?: number;
  finalGrade?: number; remarks: "Passed" | "Pending" | "Failed";
}

const GRADES: GradeEntry[] = [
  { subject: "IT 302 — Web Development",         section: "BSIT 2-A", units: 3, prelim: 1.5, midterm: 1.5, semifinal: 1.75, final: 1.5,  finalGrade: 1.5,  remarks: "Passed"  },
  { subject: "CS 401 — Algorithms & Complexity", section: "BSIT 2-A", units: 3, prelim: 2.0, midterm: 2.0, semifinal: 1.75, final: 2.0,  finalGrade: 1.75, remarks: "Passed"  },
  { subject: "GE 101 — Purposive Communication", section: "Mixed 1",  units: 3, prelim: 1.25,midterm: 1.5, semifinal: 1.5,  final: 1.25, finalGrade: 1.5,  remarks: "Passed"  },
  { subject: "IT 201 — Data Structures",         section: "BSIT 2-A", units: 3, prelim: 2.5, midterm: 2.5, semifinal: 3.0,                finalGrade: undefined, remarks: "Pending" },
  { subject: "PE 2 — Team Sports",               section: "PE-B",     units: 2, prelim: 1.0, midterm: 1.0, semifinal: 1.0,  final: 1.0,  finalGrade: 1.0,  remarks: "Passed"  },
];

const BADGE_REMARKS: Record<string, string> = {
  Passed:  "bg-green-100 text-green-800",
  Pending: "bg-amber/20 text-amber-dark",
  Failed:  "bg-red-100 text-red-800",
};

function gradeColor(g?: number): string {
  if (!g) return "text-maroon/30";
  if (g <= 1.5) return "text-green-700";
  if (g <= 2.5) return "text-blue-700";
  if (g <= 3.0) return "text-amber-dark";
  return "text-red-700";
}

const SCHEDULE = [
  { time: "7:30 – 9:00",   days: "MWF", subject: "IT 302", room: "Rm 201", instructor: "Cruz, M."    },
  { time: "9:00 – 10:30",  days: "TTh", subject: "CS 401", room: "Rm 305", instructor: "Reyes, J."   },
  { time: "10:30 – 12:00", days: "MWF", subject: "GE 101", room: "Rm 102", instructor: "Santos, A."  },
  { time: "13:00 – 14:30", days: "MWF", subject: "IT 201", room: "Lab 1",  instructor: "Lim, P."     },
  { time: "14:30 – 16:00", days: "TTh", subject: "PE 2",   room: "Gym",    instructor: "Torres, L."  },
];

export default function StudentDashboardPage() {
  const gradedRows   = GRADES.filter(g => g.finalGrade);
  const totalUnits   = GRADES.reduce((s, g) => s + g.units, 0);
  const gradedUnits  = gradedRows.reduce((s, g) => s + g.units, 0);
  const gwa          = gradedUnits
    ? (gradedRows.reduce((s, g) => s + g.finalGrade! * g.units, 0) / gradedUnits).toFixed(2)
    : "—";

  return (
    <DashboardShell role="student" userName="Juan dela Cruz" navItems={NAV}>
      <div className="max-w-5xl mx-auto animate-fade-in">

        {/* ── Header ── */}
        <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
          <div>
            <h1 className="font-serif text-maroon text-2xl font-bold">Hello, Juan</h1>
            <p className="font-sans text-sm text-maroon/50 mt-0.5">BSIT 2-A · AY 2024–2025 · 2nd Semester</p>
          </div>
          {/* GWA chip */}
          <div className="bg-white border border-cream-dark border-t-4 border-t-amber px-5 py-3 text-center">
            <p className="font-sans text-[10px] tracking-[0.16em] uppercase text-maroon/50">GWA</p>
            <p className="font-serif text-2xl font-bold text-amber leading-none mt-0.5">{gwa}</p>
            <p className="font-sans text-[10px] text-maroon/40 mt-0.5">2nd Sem</p>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
          <div className="bg-white border border-cream-dark border-t-4 border-t-maroon px-5 py-4">
            <p className="font-sans text-[11px] tracking-[0.14em] uppercase text-maroon/50 mb-1">Student No.</p>
            <p className="font-serif text-xl font-bold text-maroon">2023-00142</p>
          </div>
          <div className="bg-white border border-cream-dark border-t-4 border-t-amber px-5 py-4">
            <p className="font-sans text-[11px] tracking-[0.14em] uppercase text-maroon/50 mb-1">Total Units</p>
            <p className="font-serif text-3xl font-bold text-maroon">{totalUnits}</p>
          </div>
          <div className="bg-white border border-cream-dark border-t-4 border-t-amber-dark px-5 py-4">
            <p className="font-sans text-[11px] tracking-[0.14em] uppercase text-maroon/50 mb-1">Subjects Enrolled</p>
            <p className="font-serif text-3xl font-bold text-maroon">{GRADES.length}</p>
          </div>
          <div className="bg-white border border-cream-dark border-t-4 border-t-maroon-light px-5 py-4">
            <p className="font-sans text-[11px] tracking-[0.14em] uppercase text-maroon/50 mb-1">Grades Released</p>
            <p className="font-serif text-3xl font-bold text-maroon">
              {gradedRows.length}
              <span className="font-sans text-sm font-normal text-maroon/40"> / {GRADES.length}</span>
            </p>
          </div>
        </div>

        {/* ── Grades table ── */}
        <div className="bg-white border border-cream-dark p-5 mb-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-maroon font-bold">Academic Grades — 2nd Semester</h2>
            <button className="font-sans text-[11px] font-bold tracking-wider uppercase px-3.5 py-2 border border-cream-dark text-maroon hover:bg-maroon hover:text-white transition-colors">
              ↓ Download
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-cream-light border-b border-cream-dark">
                  {["Subject", "Units", "Prelim", "Midterm", "Semi-Final", "Final", "Final Grade", "Remarks"].map(h => (
                    <th key={h} className="font-sans text-[10px] font-bold tracking-[0.12em] uppercase text-maroon/50 text-left px-3.5 py-2.5 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {GRADES.map((g, i) => (
                  <tr key={i} className="border-b border-cream-dark last:border-0 hover:bg-cream-light/50 transition-colors">
                    <td className="px-3.5 py-3">
                      <p className="font-sans font-bold text-maroon text-xs">{g.subject}</p>
                      <p className="font-sans text-maroon/40 text-[11px]">{g.section}</p>
                    </td>
                    <td className="px-3.5 py-3 font-sans text-maroon/70 text-center">{g.units}</td>
                    {[g.prelim, g.midterm, g.semifinal, g.final].map((v, vi) => (
                      <td key={vi} className="px-3.5 py-3 font-sans text-center text-maroon/70 tabular-nums">
                        {v ?? <span className="text-maroon/25">—</span>}
                      </td>
                    ))}
                    <td className="px-3.5 py-3 text-center">
                      {g.finalGrade
                        ? <span className={`font-serif font-bold text-base tabular-nums ${gradeColor(g.finalGrade)}`}>{g.finalGrade.toFixed(1)}</span>
                        : <span className="font-sans text-xs text-maroon/30">Pending</span>
                      }
                    </td>
                    <td className="px-3.5 py-3">
                      <span className={`font-sans text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 ${BADGE_REMARKS[g.remarks]}`}>
                        {g.remarks}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="font-sans text-[11px] text-maroon/40 mt-3 italic">
            Grading system: 1.0 (Excellent) → 3.0 (Passing mark) → 5.0 (Failed)
          </p>
        </div>

        {/* ── Schedule ── */}
        <div className="bg-white border border-cream-dark p-5">
          <h2 className="font-serif text-maroon font-bold mb-4">Class Schedule</h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-cream-light border-b border-cream-dark">
                  {["Time", "Days", "Subject", "Room", "Instructor"].map(h => (
                    <th key={h} className="font-sans text-[10px] font-bold tracking-[0.12em] uppercase text-maroon/50 text-left px-4 py-2.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SCHEDULE.map((s, i) => (
                  <tr key={i} className="border-b border-cream-dark last:border-0 hover:bg-cream-light/50 transition-colors">
                    <td className="px-4 py-3 font-sans text-maroon tabular-nums text-xs whitespace-nowrap">{s.time}</td>
                    <td className="px-4 py-3">
                      <span className="font-sans text-[10px] font-bold tracking-wider bg-amber/15 text-amber-dark px-2 py-1">
                        {s.days}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-sans font-bold text-maroon text-xs">{s.subject}</td>
                    <td className="px-4 py-3 font-sans text-maroon/70 text-xs">{s.room}</td>
                    <td className="px-4 py-3 font-sans text-maroon/70 text-xs">{s.instructor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}