"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const ROLE_HOME: Record<string, string> = {
    admin: "/admin/dashboard",
    instructor: "/instructor/dashboard",
    student: "/student/dashboard",
};

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [showPass, setShowPass] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim(), password }),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.error ?? "Login failed."); return; }
            if (typeof sessionStorage !== "undefined")
                sessionStorage.setItem("accessToken", data.accessToken);
            router.replace(ROLE_HOME[data.user.role] ?? "/dashboard");
        } catch {
            setError("Network error. Check your connection.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex bg-cream-light">

            {/* ── Left brand panel ── */}
            <div className="hidden lg:flex w-[420px] flex-shrink-0 flex-col items-center justify-center bg-maroon relative overflow-hidden px-12">

                {/* dot texture */}
                <div aria-hidden="true" className="absolute inset-0 pointer-events-none"
                    style={{
                        backgroundImage: "radial-gradient(circle, rgba(234,221,187,.1) 1px, transparent 1px)",
                        backgroundSize: "28px 28px",
                    }}
                />
                {/* glow */}
                <div aria-hidden="true" className="absolute inset-0 pointer-events-none"
                    style={{ background: "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(248,115,9,.12) 0%, transparent 65%)" }}
                />
                {/* corner decoration */}
                <div aria-hidden="true" className="absolute top-8 left-8 w-16 h-16 border-l border-t border-cream/20" />
                <div aria-hidden="true" className="absolute bottom-8 right-8 w-16 h-16 border-r border-b border-cream/20" />

                <div className="relative flex flex-col items-center text-center gap-5 animate-fade-up">
                    {/* Cross */}
                    <div className="w-16 h-16 mb-2">
                        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
                            <circle cx="32" cy="32" r="30" stroke="#eaddbb" strokeWidth="0.75" opacity="0.2" />
                            <rect x="30" y="8" width="4" height="48" rx="1" fill="#eaddbb" opacity="0.85" />
                            <rect x="12" y="28" width="40" height="4" rx="1" fill="#eaddbb" opacity="0.85" />
                            <circle cx="32" cy="32" r="3.5" fill="#f87309" />
                        </svg>
                    </div>

                    <div className="w-8 h-px bg-amber opacity-60" />

                    <h2 className="font-serif text-white font-bold text-2xl leading-snug">
                        St. Camillus<br />College
                    </h2>
                    <p className="font-sans text-amber text-[11px] tracking-[0.22em] uppercase">
                        Higher Education Department
                    </p>

                    <div className="w-8 h-px bg-cream/20" />

                    <p className="font-sans text-cream/50 text-xs leading-relaxed max-w-[220px]">
                        Academic Grades &amp; Class Scheduling System — Web Portal
                    </p>
                </div>

                {/* Bottom year */}
                <p className="absolute bottom-6 font-sans text-cream/25 text-[11px] tracking-widest">
                    AY 2024–2025
                </p>
            </div>

            {/* ── Right form panel ── */}
            <div className="flex-1 flex items-center justify-center px-6 py-12">
                <div className="w-full max-w-[400px] animate-fade-up">

                    {/* Back link */}
                    <Link href="/" className="inline-flex items-center gap-1.5 font-sans text-xs text-maroon/50 hover:text-maroon transition-colors mb-10 tracking-wide">
                        ← Back to home
                    </Link>

                    {/* Heading */}
                    <h1 className="font-serif text-maroon font-bold text-3xl mb-1">Welcome back</h1>
                    <p className="font-sans text-maroon/50 text-sm mb-8">Sign in to your account to continue.</p>

                    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">

                        {/* Email */}
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="email"
                                className="font-sans text-[11px] font-bold tracking-[0.14em] uppercase text-maroon">
                                Email Address
                            </label>
                            <input
                                id="email" type="email" autoComplete="email" required
                                value={email} onChange={e => setEmail(e.target.value)}
                                placeholder="you@sccm.edu.ph"
                                disabled={loading}
                                className="font-sans text-sm px-4 py-3 bg-white border-2 border-cream-dark text-maroon placeholder-maroon/30 outline-none focus:border-amber transition-colors disabled:opacity-60 rounded-none"
                            />
                        </div>

                        {/* Password */}
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="password"
                                className="font-sans text-[11px] font-bold tracking-[0.14em] uppercase text-maroon">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPass ? "text" : "password"}
                                    autoComplete="current-password"
                                    required
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    disabled={loading}
                                    className="w-full font-sans text-sm px-4 py-3 bg-white border-2 border-cream-dark text-maroon placeholder-maroon/30 outline-none focus:border-amber transition-colors disabled:opacity-60 rounded-none pr-12"
                                />
                                <button
                                    type="button"
                                    tabIndex={-1}
                                    onClick={() => setShowPass(v => !v)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-maroon/30 hover:text-maroon transition-colors text-xs font-sans select-none"
                                >
                                    {showPass ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="flex items-start gap-3 bg-maroon/5 border border-maroon/20 px-4 py-3">
                                <span className="flex-shrink-0 w-5 h-5 rounded-full border border-maroon/40 flex items-center justify-center text-maroon text-[11px] font-bold mt-px">!</span>
                                <p className="font-sans text-sm text-maroon">{error}</p>
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-1 flex items-center justify-center gap-3 px-6 py-3.5 bg-maroon text-white font-sans font-bold text-sm tracking-widest uppercase transition-all duration-200 hover:bg-maroon-light disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading
                                ? <span className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin-slow" />
                                : <>Sign In <span>→</span></>
                            }
                        </button>
                    </form>

                    {/* Amber divider */}
                    <div className="flex items-center gap-3 my-7">
                        <div className="flex-1 h-px bg-cream-dark" />
                        <span className="w-1.5 h-1.5 bg-amber rounded-full" />
                        <div className="flex-1 h-px bg-cream-dark" />
                    </div>

                    <p className="font-sans text-xs text-maroon/40 text-center leading-relaxed">
                        Forgot your password? Contact the{" "}
                        <span className="font-bold text-maroon/60">System Administrator</span>.
                    </p>
                </div>
            </div>
        </div>
    );
}