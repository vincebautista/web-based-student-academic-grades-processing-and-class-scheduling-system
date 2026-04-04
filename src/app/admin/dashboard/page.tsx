import DashboardShell, { NavItem } from "@/components/DashboardShell";

/* ── Inline SVG icon set ─────────────────────────────────────────────────── */
const I = {
  dash:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><rect x="2" y="2" width="7" height="7" rx="1"/><rect x="11" y="2" width="7" height="7" rx="1"/><rect x="2" y="11" width="7" height="7" rx="1"/><rect x="11" y="11" width="7" height="7" rx="1"/></svg>,
  users:    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><circle cx="8" cy="6" r="3"/><path d="M2 18c0-4 2.7-6 6-6s6 2 6 6"/><circle cx="15" cy="7" r="2.5"/><path d="M18 17c0-2.5-1.3-4-3-4.5"/></svg>,
  calendar: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><rect x="3" y="4" width="14" height="13" rx="1"/><path d="M3 8h14M7 2v4M13 2v4"/></svg>,
  book:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M4 4h12v12H4z"/><path d="M4 8h12M4 12h8"/></svg>,
  clock:    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><circle cx="10" cy="10" r="8"/><path d="M10 6v4l3 2"/></svg>,
  grades:   <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M6 4h8M6 8h8M6 12h5"/><rect x="2" y="2" width="16" height="16" rx="1"/></svg>,
  building: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M3 18V6l7-4 7 4v12"/><path d="M8 18v-5h4v5"/></svg>,
  chart:    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M4 17V3h9l3 3v11"/><path d="M13 3v3h3M7 9h6M7 12h6M7 15h4"/></svg>,
  log:      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M9 3H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/><path d="M14 2l4 4-7 7H7v-4l7-7z"/></svg>,
};

const NAV: NavItem[] = [
  { label: "Dashboard",          href: "/admin/dashboard",   icon: I.dash     },
  { label: "User Management",    href: "/admin/users",        icon: I.users    },
  { label: "Academic Calendar",  href: "/admin/calendar",     icon: I.calendar },
  { label: "Curriculum",         href: "/admin/curriculum",   icon: I.book     },
  { label: "Class Scheduling",   href: "/admin/scheduling",   icon: I.clock    },
  { label: "Grade Management",   href: "/admin/grades",       icon: I.grades   },
  { label: "Room Management",    href: "/admin/rooms",        icon: I.building },
  { label: "Reports",            href: "/admin/reports",      icon: I.chart    },
  { label: "Audit Log",          href: "/admin/audit",        icon: I.log      },
];

/* ── Sub-components ─────────────────────────────────────────────────────── */
function StatCard({ label, value, sub, borderColor }: {
  label: string; value: string | number; sub?: string; borderColor: string;
}) {
  return (
    <div className={`bg-white border border-cream-dark border-t-4 px-5 py-4 ${borderColor}`}>
      <p className="font-sans text-[11px] tracking-[0.14em] uppercase text-maroon/50 mb-1">{label}</p>
      <p className="font-serif text-3xl font-bold text-maroon leading-none">{value}</p>
      {sub && <p className="font-sans text-xs text-maroon/40 mt-1.5">{sub}</p>}
    </div>
  );
}

type BadgeVariant = "submitted" | "locked" | "pending" | "draft";
const BADGE: Record<BadgeVariant, string> = {
  submitted: "bg-green-100 text-green-800",
  locked:    "bg-blue-100 text-blue-800",
  pending:   "bg-amber/20 text-amber-dark",
  draft:     "bg-cream text-maroon/60",
};

export default function AdminDashboardPage() {
  const stats = [
    { label: "Total Students",     value: 1248, sub: "+12 this semester",   borderColor: "border-t-amber"    },
    { label: "Active Instructors", value: 38,   sub: "3 currently on leave", borderColor: "border-t-maroon"  },
    { label: "Scheduled Classes",  value: 94,   sub: "AY 2024–2025 S2",     borderColor: "border-t-amber-dark" },
    { label: "Pending Grades",     value: 11,   sub: "Awaiting submission",  borderColor: "border-t-red-600"  },
  ];

  const actions = [
    { text: "Unlock grade record — IT 401 Section A",              dot: "bg-maroon" },
    { text: "Resolve room conflict — Rm 301 Thu 10:00",            dot: "bg-amber"  },
    { text: "Faculty overload — Instructor Reyes (26 units)",      dot: "bg-amber"  },
  ];

  const activity = [
    { actor: "Admin",             action: "Locked grade records for BSCS 3-A",         time: "2 min ago"  },
    { actor: "Instructor Cruz",   action: "Submitted grades — IT 302 (MW 1:00–2:30)",  time: "18 min ago" },
    { actor: "Admin",             action: "Enrolled 14 students in BSIT 1-B",          time: "1 hr ago"   },
    { actor: "Instructor Reyes",  action: "Updated room booking — Room 205",           time: "3 hrs ago"  },
    { actor: "Admin",             action: "Created AY 2025–2026 school year record",   time: "Yesterday"  },
  ];

  const gradeRows: [string, string, string, number, BadgeVariant][] = [
    ["Cruz, Maria",   "IT 302 — Web Development",       "BSIT 2-A", 38, "submitted"],
    ["Reyes, Jose",   "CS 401 — Algorithms",             "BSCS 3-A", 35, "locked"   ],
    ["Santos, Ana",   "GE 101 — Purposive Comm.",        "Mixed 1",  42, "pending"   ],
    ["Lim, Patrick",  "IT 201 — Data Structures",        "BSIT 2-B", 37, "draft"     ],
    ["Torres, Lena",  "CS 201 — Discrete Mathematics",   "BSCS 2-A", 33, "pending"   ],
  ];

  return (
    <DashboardShell role="admin" userName="Administrator" navItems={NAV}>
      <div className="max-w-6xl mx-auto animate-fade-in">

        {/* ── Page header ── */}
        <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
          <div>
            <h1 className="font-serif text-maroon text-2xl font-bold">Dashboard</h1>
            <p className="font-sans text-sm text-maroon/50 mt-0.5">
              AY 2024–2025 · 2nd Semester ·{" "}
              <span className="inline-block bg-green-100 text-green-700 text-[10px] font-bold tracking-wider uppercase px-2 py-0.5">Active</span>
            </p>
          </div>
          <div className="flex gap-2.5">
            <a href="/admin/reports"  className="font-sans text-xs font-bold tracking-wider uppercase px-4 py-2.5 border-2 border-maroon text-maroon hover:bg-maroon hover:text-white transition-colors">Export Report</a>
            <a href="/admin/users/new" className="font-sans text-xs font-bold tracking-wider uppercase px-4 py-2.5 bg-maroon text-amber hover:bg-maroon-light transition-colors">+ New User</a>
          </div>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
          {stats.map(s => <StatCard key={s.label} {...s} />)}
        </div>

        {/* ── Two-col middle ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">

          {/* Pending actions */}
          <div className="bg-white border border-cream-dark p-5">
            <h2 className="font-serif text-maroon font-bold mb-4">Pending Actions</h2>
            <div className="flex flex-col gap-2.5">
              {actions.map((a, i) => (
                <div key={i} className="flex items-center gap-3 bg-cream-light border border-cream-dark px-4 py-3">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${a.dot}`} />
                  <span className="font-sans text-sm text-maroon flex-1">{a.text}</span>
                  <button className="font-sans text-[11px] font-bold tracking-wider uppercase px-3 py-1.5 border border-cream-dark text-maroon hover:bg-maroon hover:text-white transition-colors">
                    Review
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Recent activity */}
          <div className="bg-white border border-cream-dark p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-maroon font-bold">Recent Activity</h2>
              <a href="/admin/audit" className="font-sans text-[11px] text-amber hover:text-amber-dark tracking-wide">See all →</a>
            </div>
            <div className="flex flex-col gap-3.5">
              {activity.map((a, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="w-7 h-7 rounded-full bg-maroon flex items-center justify-center text-amber font-bold text-xs flex-shrink-0 mt-px">
                    {a.actor.charAt(0)}
                  </div>
                  <div>
                    <p className="font-sans text-sm text-maroon leading-snug">
                      <strong>{a.actor}</strong> — {a.action}
                    </p>
                    <p className="font-sans text-xs text-maroon/40 mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Grade submission table ── */}
        <div className="bg-white border border-cream-dark p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-maroon font-bold">Grade Submission — 2nd Semester</h2>
            <a href="/admin/grades" className="font-sans text-[11px] text-amber hover:text-amber-dark tracking-wide">Manage →</a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-cream-light border-b border-cream-dark">
                  {["Instructor", "Subject", "Section", "Students", "Status"].map(h => (
                    <th key={h} className="font-sans text-[11px] font-bold tracking-[0.12em] uppercase text-maroon/50 text-left px-4 py-2.5">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {gradeRows.map(([name, subject, section, count, status], i) => (
                  <tr key={i} className="border-b border-cream-dark last:border-0 hover:bg-cream-light/50 transition-colors">
                    <td className="font-sans px-4 py-3 text-maroon">{name}</td>
                    <td className="font-sans px-4 py-3 text-maroon/70">{subject}</td>
                    <td className="font-sans px-4 py-3 text-maroon/70">{section}</td>
                    <td className="font-sans px-4 py-3 text-maroon/70 text-center">{count}</td>
                    <td className="font-sans px-4 py-3">
                      <span className={`inline-block text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 ${BADGE[status]}`}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </span>
                    </td>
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