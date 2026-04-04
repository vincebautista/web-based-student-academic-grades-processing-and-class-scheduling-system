import DashboardShell, { NavItem } from "@/components/DashboardShell";

const I = {
  dash:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><rect x="2" y="2" width="7" height="7" rx="1"/><rect x="11" y="2" width="7" height="7" rx="1"/><rect x="2" y="11" width="7" height="7" rx="1"/><rect x="11" y="11" width="7" height="7" rx="1"/></svg>,
  classes:  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><rect x="2" y="3" width="16" height="14" rx="1"/><path d="M7 3v14M2 8h5M2 13h5"/></svg>,
  grades:   <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M6 4h8M6 8h8M6 12h5"/><rect x="2" y="2" width="16" height="16" rx="1"/></svg>,
  schedule: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><circle cx="10" cy="10" r="8"/><path d="M10 6v4l3 2"/></svg>,
  load:     <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M4 17V3h9l3 3v11"/><path d="M13 3v3h3M7 9h6M7 12h4"/></svg>,
};

const NAV: NavItem[] = [
  { label: "Dashboard",      href: "/instructor/dashboard", icon: I.dash     },
  { label: "My Classes",     href: "/instructor/classes",   icon: I.classes   },
  { label: "Grade Encoding", href: "/instructor/grades",    icon: I.grades    },
  { label: "My Schedule",    href: "/instructor/schedule",  icon: I.schedule  },
  { label: "Teaching Load",  href: "/instructor/load",      icon: I.load      },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const SLOTS = ["7:30", "9:00", "10:00", "11:30", "13:00", "14:30", "16:00"];

type SchedEntry = { subject: string; section: string; room: string };
const SCHED: Record<string, SchedEntry> = {
  "Mon-7:30":  { subject: "IT 302", section: "BSIT 2-A", room: "Rm 201" },
  "Mon-10:00": { subject: "IT 302", section: "BSIT 2-B", room: "Rm 201" },
  "Wed-7:30":  { subject: "IT 302", section: "BSIT 2-A", room: "Rm 201" },
  "Wed-10:00": { subject: "IT 302", section: "BSIT 2-B", room: "Rm 201" },
  "Fri-13:00": { subject: "CS 401", section: "BSCS 3-A", room: "Lab 1"  },
};

type GradeStatus = "draft" | "submitted" | "locked";
const STATUS_BADGE: Record<GradeStatus, string> = {
  draft:     "bg-cream text-maroon/60",
  submitted: "bg-green-100 text-green-800",
  locked:    "bg-blue-100 text-blue-800",
};

export default function InstructorDashboardPage() {
  const classes: { code: string; name: string; section: string; students: number; status: GradeStatus; deadline: string }[] = [
    { code: "IT 302", name: "Web Development",  section: "BSIT 2-A", students: 38, status: "draft",     deadline: "Mar 28" },
    { code: "IT 302", name: "Web Development",  section: "BSIT 2-B", students: 35, status: "draft",     deadline: "Mar 28" },
    { code: "CS 401", name: "Algorithms",        section: "BSCS 3-A", students: 33, status: "submitted", deadline: "Mar 28" },
  ];

  const totalUnits = 18;
  const maxUnits   = 21;
  const loadPct    = Math.round((totalUnits / maxUnits) * 100);

  return (
    <DashboardShell role="instructor" userName="Maria Cruz" navItems={NAV}>
      <div className="max-w-5xl mx-auto animate-fade-in">

        {/* ── Header ── */}
        <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
          <div>
            <h1 className="font-serif text-maroon text-2xl font-bold">Good morning, Ma'am Cruz</h1>
            <p className="font-sans text-sm text-maroon/50 mt-0.5">AY 2024–2025 · 2nd Semester</p>
          </div>
          <a href="/instructor/grades"
            className="font-sans text-xs font-bold tracking-wider uppercase px-5 py-2.5 bg-maroon text-amber hover:bg-maroon-light transition-colors">
            Encode Grades →
          </a>
        </div>

        {/* ── Stat cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
          <div className="bg-white border border-cream-dark border-t-4 border-t-maroon px-5 py-4">
            <p className="font-sans text-[11px] tracking-[0.14em] uppercase text-maroon/50 mb-1">My Classes</p>
            <p className="font-serif text-3xl font-bold text-maroon">3</p>
          </div>
          <div className="bg-white border border-cream-dark border-t-4 border-t-amber px-5 py-4">
            <p className="font-sans text-[11px] tracking-[0.14em] uppercase text-maroon/50 mb-1">Total Students</p>
            <p className="font-serif text-3xl font-bold text-maroon">106</p>
          </div>
          <div className="bg-white border border-cream-dark border-t-4 border-t-amber-dark px-5 py-4">
            <p className="font-sans text-[11px] tracking-[0.14em] uppercase text-maroon/50 mb-1">Grades Pending</p>
            <p className="font-serif text-3xl font-bold text-maroon">2</p>
          </div>
          <div className="bg-white border border-cream-dark border-t-4 border-t-maroon-light px-5 py-4">
            <p className="font-sans text-[11px] tracking-[0.14em] uppercase text-maroon/50 mb-1">Teaching Load</p>
            <p className="font-serif text-2xl font-bold text-maroon leading-none mt-0.5">
              {totalUnits} <span className="text-sm font-sans font-normal text-maroon/40">/ {maxUnits} units</span>
            </p>
            <div className="h-1.5 bg-cream-dark mt-2.5 rounded-full overflow-hidden">
              <div className="h-full bg-amber rounded-full transition-all duration-700" style={{ width: `${loadPct}%` }} />
            </div>
          </div>
        </div>

        {/* ── Two-col ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* My Classes */}
          <div className="bg-white border border-cream-dark p-5">
            <h2 className="font-serif text-maroon font-bold mb-4">My Classes</h2>
            <div className="flex flex-col gap-3">
              {classes.map((c, i) => (
                <div key={i} className="border border-cream-dark bg-cream-light p-4">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div>
                      <p className="font-sans font-bold text-sm text-maroon">{c.code} — {c.section}</p>
                      <p className="font-sans text-xs text-maroon/50">{c.name}</p>
                    </div>
                    <span className={`text-[10px] font-bold tracking-wider uppercase px-2 py-1 flex-shrink-0 ${STATUS_BADGE[c.status]}`}>
                      {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                    </span>
                  </div>
                  <p className="font-sans text-xs text-maroon/50 mb-3">
                    {c.students} students · Grade deadline: <strong className="text-maroon">{c.deadline}</strong>
                  </p>
                  <div className="flex gap-2">
                    <a href={`/instructor/grades?class=${c.section}`}
                      className="font-sans text-[11px] font-bold tracking-wide uppercase px-3 py-1.5 bg-maroon text-amber hover:bg-maroon-light transition-colors">
                      Encode Grades
                    </a>
                    <a href={`/instructor/classes/${i}`}
                      className="font-sans text-[11px] font-bold tracking-wide uppercase px-3 py-1.5 border border-cream-dark text-maroon hover:bg-cream transition-colors">
                      View Roster
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly schedule grid */}
          <div className="bg-white border border-cream-dark p-5">
            <h2 className="font-serif text-maroon font-bold mb-4">This Week's Schedule</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr>
                    <th className="w-12 text-right pr-2 pb-2 font-sans text-[10px] text-maroon/40" />
                    {DAYS.map(d => (
                      <th key={d} className="font-sans text-[10px] font-bold tracking-wider uppercase text-maroon/50 pb-2 text-center">{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SLOTS.map(slot => (
                    <tr key={slot}>
                      <td className="font-sans text-[10px] text-maroon/40 text-right pr-2 py-0.5 whitespace-nowrap align-top pt-1.5">{slot}</td>
                      {DAYS.map(day => {
                        const entry = SCHED[`${day}-${slot}`];
                        return (
                          <td key={day} className="p-0.5 align-top">
                            {entry && (
                              <div className="bg-amber/15 border-l-2 border-amber px-1.5 py-1 leading-tight">
                                <p className="font-bold text-maroon text-[10px]">{entry.subject}</p>
                                <p className="text-maroon/60 text-[9px]">{entry.section}</p>
                                <p className="text-maroon/40 text-[9px]">{entry.room}</p>
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}