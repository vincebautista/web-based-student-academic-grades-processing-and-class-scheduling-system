"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export interface NavItem {
    label: string;
    href: string;
    icon: React.ReactNode;
}

interface Props {
    role: "admin" | "instructor" | "student";
    userName: string;
    navItems: NavItem[];
    children: React.ReactNode;
}

// All three roles share the maroon/amber/cream palette.
// Sidebar active highlight differs slightly per role.
const ROLE_META = {
    admin: { label: "Administrator", activeText: "text-amber", activeBg: "bg-amber/10", activeBorder: "border-amber" },
    instructor: { label: "Instructor", activeText: "text-cream", activeBg: "bg-cream/10", activeBorder: "border-cream" },
    student: { label: "Student", activeText: "text-amber", activeBg: "bg-amber/10", activeBorder: "border-amber" },
};

export default function DashboardShell({ role, userName, navItems, children }: Props) {
    const pathname = usePathname();
    const router = useRouter();
    const [collapsed, setCollapsed] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const meta = ROLE_META[role];

    async function handleLogout() {
        if (loggingOut) return;
        setLoggingOut(true);

        try {
            await fetch("/api/auth/logout", {
                method: "POST",
                cache: "no-store",
            });
        } catch {
            // Continue local logout even if server call fails.
        } finally {
            if (typeof sessionStorage !== "undefined") {
                sessionStorage.removeItem("accessToken");
            }
            router.replace("/login");
            router.refresh();
            setLoggingOut(false);
        }
    }

    const sidebarW = collapsed ? "w-16" : "w-60";

    return (
        <div className="flex min-h-screen bg-cream-light font-sans">

            {/* ════ SIDEBAR ════ */}
            <aside className={`${sidebarW} flex-shrink-0 bg-maroon flex flex-col sticky top-0 h-screen transition-all duration-300 overflow-hidden border-r border-maroon-dark`}>

                {/* Brand header */}
                <div className={`flex items-center ${collapsed ? "justify-center" : "justify-between"} px-3.5 py-4 border-b border-white/10 min-h-[60px]`}>
                    {!collapsed && (
                        <div className="flex items-center gap-2.5 overflow-hidden">
                            {/* mini cross */}
                            <div className="w-7 h-7 flex-shrink-0">
                                <svg viewBox="0 0 28 28" fill="none" className="w-full h-full">
                                    <rect x="12.5" y="3" width="3" height="22" rx="0.75" fill="#eaddbb" opacity="0.9" />
                                    <rect x="4" y="11.5" width="20" height="3" rx="0.75" fill="#eaddbb" opacity="0.9" />
                                    <circle cx="14" cy="14" r="2" fill="#f87309" />
                                </svg>
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-white font-bold text-[13px] leading-tight whitespace-nowrap truncate">St. Camillus</p>
                                <p className="text-amber text-[10px] tracking-widest uppercase leading-tight">HE Portal</p>
                            </div>
                        </div>
                    )}
                    {collapsed && (
                        <div className="w-6 h-6">
                            <svg viewBox="0 0 28 28" fill="none" className="w-full h-full">
                                <rect x="12.5" y="3" width="3" height="22" rx="0.75" fill="#eaddbb" opacity="0.9" />
                                <rect x="4" y="11.5" width="20" height="3" rx="0.75" fill="#eaddbb" opacity="0.9" />
                                <circle cx="14" cy="14" r="2" fill="#f87309" />
                            </svg>
                        </div>
                    )}
                    {!collapsed && (
                        <button onClick={() => setCollapsed(true)} className="text-white/30 hover:text-white transition-colors text-lg leading-none ml-1 flex-shrink-0">‹</button>
                    )}
                </div>

                {/* Expand button when collapsed */}
                {collapsed && (
                    <button onClick={() => setCollapsed(false)} className="w-full flex justify-center py-2 text-white/30 hover:text-white transition-colors text-lg">›</button>
                )}

                {/* Role badge */}
                {!collapsed && (
                    <div className="px-4 pt-4 pb-1">
                        <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-amber/70">{meta.label}</span>
                    </div>
                )}

                {/* Nav */}
                <nav className="flex-1 px-2 py-2 flex flex-col gap-0.5 overflow-y-auto overflow-x-hidden">
                    {navItems.map(item => {
                        const active = pathname === item.href || pathname.startsWith(item.href + "/");
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                title={collapsed ? item.label : undefined}
                                className={`flex items-center gap-3 px-3 py-2.5 border-l-2 transition-all duration-150 group
                  ${active
                                        ? `${meta.activeBg} ${meta.activeText} ${meta.activeBorder} font-bold`
                                        : "border-transparent text-white/50 hover:text-white hover:bg-white/5"
                                    }
                  ${collapsed ? "justify-center px-0" : ""}
                `}
                            >
                                <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                                    {item.icon}
                                </span>
                                {!collapsed && <span className="text-sm whitespace-nowrap overflow-hidden">{item.label}</span>}
                            </Link>
                        );
                    })}
                </nav>

                {/* Logout */}
                <div className="px-2 pb-4 border-t border-white/10 pt-2">
                    <button
                        onClick={handleLogout}
                        disabled={loggingOut}
                        title={collapsed ? "Sign Out" : undefined}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-white/40 hover:text-red-300 hover:bg-red-900/20 transition-all duration-150 disabled:opacity-40 ${collapsed ? "justify-center px-0" : ""}`}
                    >
                        <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5">
                                <path d="M7 3H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h3" />
                                <path d="M13 15l4-5-4-5M17 10H8" />
                            </svg>
                        </span>
                        {!collapsed && <span className="text-sm">Sign Out</span>}
                    </button>
                </div>
            </aside>

            {/* ════ MAIN ════ */}
            <div className="flex-1 flex flex-col min-w-0">

                {/* Topbar */}
                <header className="h-[60px] bg-white border-b border-cream-dark flex items-center justify-between px-6 sticky top-0 z-10 flex-shrink-0">
                    <div className="w-px" />
                    <div className="flex items-center gap-3">
                        {/* avatar */}
                        <div className="w-8 h-8 rounded-full bg-maroon flex items-center justify-center text-amber font-bold text-sm flex-shrink-0">
                            {userName.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-sans text-sm text-maroon font-medium">{userName}</span>
                        <span className="hidden sm:inline-block text-xs text-maroon/30 border border-maroon/20 px-2 py-0.5 uppercase tracking-wider">
                            {meta.label}
                        </span>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 p-6 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}