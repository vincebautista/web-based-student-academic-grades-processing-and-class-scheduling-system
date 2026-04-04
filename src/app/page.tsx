import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="relative min-h-screen bg-maroon flex flex-col items-center justify-center overflow-hidden px-6">

      {/* ── subtle dot-grid texture ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(234,221,187,.12) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* ── warm radial glow ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(ellipse 65% 50% at 50% 50%, rgba(248,115,9,.10) 0%, transparent 70%)",
        }}
      />

      {/* ── decorative corner lines ── */}
      <div aria-hidden="true" className="pointer-events-none absolute top-8 left-8 w-24 h-24 border-l-2 border-t-2 border-cream/20" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-8 right-8 w-24 h-24 border-r-2 border-b-2 border-cream/20" />

      {/* ── center card ── */}
      <div className="relative flex flex-col items-center text-center">

        {/* School name */}
        <p className="animate-fade-up-1 font-serif text-cream/60 text-xs tracking-[0.25em] uppercase mb-3">
          St. Camillus College of Manaoag
        </p>

        {/* Main wordmark */}
        <h1 className="animate-fade-up-2 font-serif leading-none mb-2">
          <span className="block text-cream/80 text-2xl tracking-wide font-normal">Higher Education</span>
          <span className="block text-white font-bold tracking-tight"
            style={{ fontSize: "clamp(3.5rem, 10vw, 6rem)" }}>
            Portal
          </span>
        </h1>

        {/* Amber accent rule */}
        <div className="animate-fade-up-3 w-16 h-0.5 bg-amber my-6" />

        {/* Tagline */}
        <p className="animate-fade-up-3 font-sans text-cream/50 text-xs tracking-[0.18em] uppercase mb-10">
          Academic Grades &amp; Scheduling System
        </p>

        {/* Login CTA */}
        <Link
          href="/login"
          className="animate-fade-up-4 group inline-flex items-center gap-4 px-10 py-4 bg-amber text-white font-sans font-bold text-sm tracking-widest uppercase transition-all duration-200 hover:bg-amber-light hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber/30"
        >
          Sign In to Portal
          <span className="transition-transform duration-200 group-hover:translate-x-1.5">→</span>
        </Link>
      </div>

      {/* footer */}
      <footer className="absolute bottom-6 font-sans text-cream/30 text-[11px] tracking-wider">
        © {new Date().getFullYear()} St. Camillus College of Manaoag — Higher Education Department
      </footer>
    </main>
  );
}