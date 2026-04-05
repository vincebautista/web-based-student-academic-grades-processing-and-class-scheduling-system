"use client";

import { useState, useEffect, useCallback } from "react";
import DashboardShell, { NavItem } from "@/components/DashboardShell";
import UserFormDrawer from "@/components/users/UserFormDrawer";
import ResetPasswordModal from "@/components/users/ResetPasswordModal";
import type { UserListItem, UserRole } from "@/types/user";
import ImportCSVModal from "@/components/users/ImportCSVModal";

/* ── Nav (same as admin dashboard) ───────────────────────────────────────── */
const I = {
    dash: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><rect x="2" y="2" width="7" height="7" rx="1" /><rect x="11" y="2" width="7" height="7" rx="1" /><rect x="2" y="11" width="7" height="7" rx="1" /><rect x="11" y="11" width="7" height="7" rx="1" /></svg>,
    users: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><circle cx="8" cy="6" r="3" /><path d="M2 18c0-4 2.7-6 6-6s6 2 6 6" /><circle cx="15" cy="7" r="2.5" /><path d="M18 17c0-2.5-1.3-4-3-4.5" /></svg>,
    calendar: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><rect x="3" y="4" width="14" height="13" rx="1" /><path d="M3 8h14M7 2v4M13 2v4" /></svg>,
    book: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M4 4h12v12H4z" /><path d="M4 8h12M4 12h8" /></svg>,
    clock: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><circle cx="10" cy="10" r="8" /><path d="M10 6v4l3 2" /></svg>,
    grades: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M6 4h8M6 8h8M6 12h5" /><rect x="2" y="2" width="16" height="16" rx="1" /></svg>,
    building: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M3 18V6l7-4 7 4v12" /><path d="M8 18v-5h4v5" /></svg>,
    chart: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M4 17V3h9l3 3v11" /><path d="M13 3v3h3M7 9h6M7 12h6M7 15h4" /></svg>,
    log: <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-5 h-5"><path d="M9 3H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" /><path d="M14 2l4 4-7 7H7v-4l7-7z" /></svg>,
};

const NAV: NavItem[] = [
    { label: "Dashboard", href: "/admin/dashboard", icon: I.dash },
    { label: "User Management", href: "/admin/users", icon: I.users },
    { label: "Academic Calendar", href: "/admin/calendar", icon: I.calendar },
    { label: "Curriculum", href: "/admin/curriculum", icon: I.book },
    { label: "Class Scheduling", href: "/admin/scheduling", icon: I.clock },
    { label: "Grade Management", href: "/admin/grades", icon: I.grades },
    { label: "Room Management", href: "/admin/rooms", icon: I.building },
    { label: "Reports", href: "/admin/reports", icon: I.chart },
    { label: "Audit Log", href: "/admin/audit", icon: I.log },
];

/* ── Badge helpers ────────────────────────────────────────────────────────── */
const ROLE_BADGE: Record<UserRole, string> = {
    admin: "bg-maroon text-amber",
    instructor: "bg-amber/20 text-amber-dark",
    student: "bg-cream text-maroon",
};

const STATUS_BADGE = {
    true: "bg-green-100 text-green-800",
    false: "bg-red-100 text-red-700",
};

const ACADEMIC_STATUS_LABEL: Record<string, string> = {
    good_standing: "Good Standing",
    probation: "Probation",
    dismissed: "Dismissed",
};

/* ── Skeleton row ─────────────────────────────────────────────────────────── */
function SkeletonRow() {
    return (
        <tr className="border-b border-cream-dark animate-pulse">
            {Array.from({ length: 7 }).map((_, i) => (
                <td key={i} className="px-4 py-4">
                    <div className="h-3.5 bg-cream-dark rounded w-3/4" />
                </td>
            ))}
        </tr>
    );
}

/* ── Page ─────────────────────────────────────────────────────────────────── */
export default function UserManagementPage() {
    // ── State ──────────────────────────────────────────────────────────────────
    const [users, setUsers] = useState<UserListItem[]>([]);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
    const [statusFilter, setStatusFilter] = useState<"" | "active" | "inactive">("");

    const [drawerOpen, setDrawerOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserListItem | null>(null);

    const [resetTarget, setResetTarget] = useState<UserListItem | null>(null);
    const [togglingId, setTogglingId] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<UserListItem | null>(null);
    const [deleting, setDeleting] = useState(false);

    const [importOpen, setImportOpen] = useState(false);

    // ── Debounce search ────────────────────────────────────────────────────────
    useEffect(() => {
        const t = setTimeout(() => { setDebouncedSearch(search); setPage(1); }, 350);
        return () => clearTimeout(t);
    }, [search]);

    // ── Fetch users ────────────────────────────────────────────────────────────
    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: String(page),
                pageSize: "20",
                ...(debouncedSearch && { search: debouncedSearch }),
                ...(roleFilter && { role: roleFilter }),
                ...(statusFilter && { status: statusFilter }),
            });
            const res = await fetch(`/api/admin/users?${params}`);
            const data = await res.json();
            if (res.ok) {
                setUsers(data.users);
                setTotal(data.total);
                setTotalPages(data.totalPages);
            }
        } finally {
            setLoading(false);
        }
    }, [page, debouncedSearch, roleFilter, statusFilter]);

    useEffect(() => { fetchUsers(); }, [fetchUsers]);

    // ── Activate / Deactivate ──────────────────────────────────────────────────
    async function toggleStatus(user: UserListItem) {
        setTogglingId(user.id);
        await fetch(`/api/admin/users/${user.id}/toggle-status`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ active: !user.is_active }),
        });
        setTogglingId(null);
        fetchUsers();
    }

    // ── Delete ─────────────────────────────────────────────────────────────────
    async function confirmDelete() {
        if (!deleteTarget) return;
        setDeleting(true);
        await fetch(`/api/admin/users/${deleteTarget.id}`, { method: "DELETE" });
        setDeleting(false);
        setDeleteTarget(null);
        fetchUsers();
    }

    const PAGE_SIZE = 20;

    return (
        <DashboardShell role="admin" userName="Administrator" navItems={NAV}>
            <div className="max-w-full animate-fade-in">

                {/* ── Page header ── */}
                <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
                    <div>
                        <h1 className="font-serif text-maroon text-2xl font-bold">User Management</h1>
                        <p className="font-sans text-sm text-maroon/50 mt-0.5">
                            {total.toLocaleString()} total users across all roles
                        </p>
                    </div>
                    <div className="flex gap-2.5 flex-wrap">
                        {/* Bulk import stub */}
                        <button
                            onClick={() => setImportOpen(true)}
                            className="font-sans text-xs font-bold tracking-wider uppercase px-4 py-2.5 border-2 border-maroon/30 text-maroon hover:border-maroon transition-colors flex items-center gap-2"
                        >
                            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-3.5 h-3.5">
                                <path d="M8 2v8M5 7l3 3 3-3M2 12v1a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-1" />
                            </svg>
                            Import CSV
                        </button>
                        <button
                            onClick={() => { setEditingUser(null); setDrawerOpen(true); }}
                            className="font-sans text-xs font-bold tracking-wider uppercase px-5 py-2.5 bg-maroon text-amber hover:bg-maroon-light transition-colors flex items-center gap-2"
                        >
                            + New User
                        </button>
                    </div>
                </div>

                {/* ── Summary chips ── */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                    {[
                        { label: "All Users", value: total, filter: "" },
                        { label: "Students", value: "—", filter: "student" },
                        { label: "Instructors", value: "—", filter: "instructor" },
                        { label: "Admins", value: "—", filter: "admin" },
                    ].map(c => (
                        <button
                            key={c.label}
                            onClick={() => { setRoleFilter(c.filter as any); setPage(1); }}
                            className={`text-left px-4 py-3 border-2 transition-all ${roleFilter === c.filter
                                ? "border-maroon bg-maroon text-white"
                                : "border-cream-dark bg-white text-maroon hover:border-maroon"
                                }`}
                        >
                            <p className="font-sans text-[10px] tracking-wider uppercase opacity-70">{c.label}</p>
                            <p className="font-serif text-xl font-bold mt-0.5">{c.value}</p>
                        </button>
                    ))}
                </div>

                {/* ── Filters bar ── */}
                <div className="bg-white border border-cream-dark px-4 py-3 mb-4 flex flex-wrap items-center gap-3">
                    {/* Search */}
                    <div className="relative flex-1 min-w-[200px]">
                        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"
                            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-maroon/30">
                            <circle cx="9" cy="9" r="6" /><path d="M15 15l-3-3" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Search by name or email…"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full font-sans text-sm pl-9 pr-4 py-2 border border-cream-dark text-maroon placeholder-maroon/30 outline-none focus:border-amber transition-colors bg-cream-light rounded-none"
                        />
                    </div>

                    {/* Role filter */}
                    <select
                        value={roleFilter}
                        onChange={e => { setRoleFilter(e.target.value as any); setPage(1); }}
                        className="font-sans text-sm px-3 py-2 border border-cream-dark text-maroon outline-none focus:border-amber transition-colors bg-cream-light appearance-none min-w-[130px] rounded-none"
                    >
                        <option value="">All Roles</option>
                        <option value="student">Students</option>
                        <option value="instructor">Instructors</option>
                        <option value="admin">Admins</option>
                    </select>

                    {/* Status filter */}
                    <select
                        value={statusFilter}
                        onChange={e => { setStatusFilter(e.target.value as any); setPage(1); }}
                        className="font-sans text-sm px-3 py-2 border border-cream-dark text-maroon outline-none focus:border-amber transition-colors bg-cream-light appearance-none min-w-[130px] rounded-none"
                    >
                        <option value="">All Statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>

                    {/* Clear filters */}
                    {(roleFilter || statusFilter || search) && (
                        <button
                            onClick={() => { setRoleFilter(""); setStatusFilter(""); setSearch(""); setPage(1); }}
                            className="font-sans text-xs text-maroon/50 hover:text-maroon transition-colors underline underline-offset-2"
                        >
                            Clear filters
                        </button>
                    )}

                    {/* Result count */}
                    <p className="font-sans text-xs text-maroon/40 ml-auto">
                        Showing {users.length} of {total}
                    </p>
                </div>

                {/* ── Table ── */}
                <div className="bg-white border border-cream-dark overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="bg-cream-light border-b border-cream-dark">
                                    <th className="font-sans text-[10px] font-bold tracking-[0.14em] uppercase text-maroon/50 text-left px-4 py-3">Name</th>
                                    <th className="font-sans text-[10px] font-bold tracking-[0.14em] uppercase text-maroon/50 text-left px-4 py-3">Email</th>
                                    <th className="font-sans text-[10px] font-bold tracking-[0.14em] uppercase text-maroon/50 text-left px-4 py-3">Role</th>
                                    <th className="font-sans text-[10px] font-bold tracking-[0.14em] uppercase text-maroon/50 text-left px-4 py-3">ID / Details</th>
                                    <th className="font-sans text-[10px] font-bold tracking-[0.14em] uppercase text-maroon/50 text-left px-4 py-3">Status</th>
                                    <th className="font-sans text-[10px] font-bold tracking-[0.14em] uppercase text-maroon/50 text-left px-4 py-3">Created</th>
                                    <th className="font-sans text-[10px] font-bold tracking-[0.14em] uppercase text-maroon/50 text-right px-4 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading
                                    ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
                                    : users.length === 0
                                        ? (
                                            <tr>
                                                <td colSpan={7} className="text-center py-16 font-sans text-maroon/40 text-sm">
                                                    No users found.{" "}
                                                    {(search || roleFilter || statusFilter) && (
                                                        <button onClick={() => { setSearch(""); setRoleFilter(""); setStatusFilter(""); }}
                                                            className="underline underline-offset-2 hover:text-maroon transition-colors">
                                                            Clear filters
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        )
                                        : users.map(user => (
                                            <tr key={user.id} className="border-b border-cream-dark last:border-0 hover:bg-cream-light/40 transition-colors group">

                                                {/* Name */}
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-maroon flex items-center justify-center text-amber font-bold text-xs flex-shrink-0">
                                                            {user.first_name.charAt(0)}{user.last_name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="font-sans font-bold text-maroon text-sm leading-tight">
                                                                {user.last_name}, {user.first_name}
                                                                {user.middle_name ? ` ${user.middle_name.charAt(0)}.` : ""}
                                                            </p>
                                                            {user.contact_number && (
                                                                <p className="font-sans text-[11px] text-maroon/40">{user.contact_number}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Email */}
                                                <td className="px-4 py-3 font-sans text-xs text-maroon/70 max-w-[180px] truncate">
                                                    {user.email}
                                                </td>

                                                {/* Role */}
                                                <td className="px-4 py-3">
                                                    <span className={`font-sans text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 ${ROLE_BADGE[user.role]}`}>
                                                        {user.role}
                                                    </span>
                                                </td>

                                                {/* ID / Details */}
                                                <td className="px-4 py-3">
                                                    {user.role === "student" && (
                                                        <div className="font-sans text-xs text-maroon/70 leading-relaxed">
                                                            <p className="font-bold text-maroon">{user.student_id}</p>
                                                            {user.program_name && <p className="truncate max-w-[140px]">{user.program_name}</p>}
                                                            {user.year_level && <p>Year {user.year_level} · {user.student_type}</p>}
                                                            {user.academic_status && (
                                                                <span className={`inline-block text-[10px] font-bold uppercase px-1.5 py-0.5 mt-0.5 ${user.academic_status === "good_standing" ? "bg-green-100 text-green-700"
                                                                    : user.academic_status === "probation" ? "bg-amber/20 text-amber-dark"
                                                                        : "bg-red-100 text-red-700"
                                                                    }`}>
                                                                    {ACADEMIC_STATUS_LABEL[user.academic_status]}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                    {user.role === "instructor" && (
                                                        <div className="font-sans text-xs text-maroon/70 leading-relaxed">
                                                            <p className="font-bold text-maroon">{user.employee_id}</p>
                                                            {user.specialization && <p className="truncate max-w-[140px]">{user.specialization}</p>}
                                                            {user.employment_status && <p className="capitalize">{user.employment_status}</p>}
                                                        </div>
                                                    )}
                                                    {user.role === "admin" && (
                                                        <div className="font-sans text-xs text-maroon/70 leading-relaxed">
                                                            {user.employee_id && <p className="font-bold text-maroon">{user.employee_id}</p>}
                                                            {user.position && <p>{user.position}</p>}
                                                            {user.department && <p className="truncate max-w-[140px]">{user.department}</p>}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Status */}
                                                <td className="px-4 py-3">
                                                    <span className={`font-sans text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 ${STATUS_BADGE[String(user.is_active) as "true" | "false"]}`}>
                                                        {user.is_active ? "Active" : "Inactive"}
                                                    </span>
                                                </td>

                                                {/* Created */}
                                                <td className="px-4 py-3 font-sans text-xs text-maroon/40">
                                                    {new Date(user.created_at).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })}
                                                </td>

                                                {/* Actions */}
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        {/* Edit */}
                                                        <button
                                                            title="Edit user"
                                                            onClick={() => { setEditingUser(user); setDrawerOpen(true); }}
                                                            className="p-1.5 text-maroon/40 hover:text-maroon hover:bg-cream transition-colors"
                                                        >
                                                            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-4 h-4">
                                                                <path d="M11 2l3 3-8 8H3v-3l8-8z" />
                                                            </svg>
                                                        </button>

                                                        {/* Reset password */}
                                                        <button
                                                            title="Reset password"
                                                            onClick={() => setResetTarget(user)}
                                                            className="p-1.5 text-maroon/40 hover:text-amber hover:bg-amber/10 transition-colors"
                                                        >
                                                            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-4 h-4">
                                                                <rect x="4" y="7" width="8" height="7" rx="1" />
                                                                <path d="M6 7V5a2 2 0 0 1 4 0v2" />
                                                            </svg>
                                                        </button>

                                                        {/* Toggle status */}
                                                        <button
                                                            title={user.is_active ? "Deactivate" : "Activate"}
                                                            disabled={togglingId === user.id}
                                                            onClick={() => toggleStatus(user)}
                                                            className={`p-1.5 transition-colors ${user.is_active
                                                                ? "text-maroon/40 hover:text-red-600 hover:bg-red-50"
                                                                : "text-maroon/40 hover:text-green-700 hover:bg-green-50"
                                                                } disabled:opacity-40`}
                                                        >
                                                            {togglingId === user.id
                                                                ? <span className="w-4 h-4 rounded-full border-2 border-maroon/20 border-t-maroon animate-spin-slow inline-block" />
                                                                : user.is_active
                                                                    ? (
                                                                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-4 h-4">
                                                                            <circle cx="8" cy="8" r="6" /><path d="M5 8l2 2 4-4" />
                                                                            <path d="M11 5L5 11" stroke="red" strokeWidth="1.8" />
                                                                        </svg>
                                                                    ) : (
                                                                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-4 h-4">
                                                                            <circle cx="8" cy="8" r="6" /><path d="M5 8l2 2 4-4" />
                                                                        </svg>
                                                                    )
                                                            }
                                                        </button>

                                                        {/* Delete */}
                                                        <button
                                                            title="Delete user"
                                                            onClick={() => setDeleteTarget(user)}
                                                            className="p-1.5 text-maroon/40 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                        >
                                                            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-4 h-4">
                                                                <path d="M3 4h10M6 4V3h4v1M5 4v8a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V4" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                }
                            </tbody>
                        </table>
                    </div>

                    {/* ── Pagination ── */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-between px-4 py-3 border-t border-cream-dark bg-cream-light">
                            <p className="font-sans text-xs text-maroon/50">
                                Page {page} of {totalPages} · {total} users
                            </p>
                            <div className="flex gap-1.5">
                                <button
                                    disabled={page === 1}
                                    onClick={() => setPage(p => p - 1)}
                                    className="font-sans text-xs px-3 py-1.5 border border-cream-dark text-maroon hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    ← Prev
                                </button>
                                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                    const p = page <= 3 ? i + 1 : page - 2 + i;
                                    if (p < 1 || p > totalPages) return null;
                                    return (
                                        <button
                                            key={p}
                                            onClick={() => setPage(p)}
                                            className={`font-sans text-xs w-8 h-7 border transition-colors ${p === page
                                                ? "border-maroon bg-maroon text-amber"
                                                : "border-cream-dark text-maroon hover:bg-white"
                                                }`}
                                        >
                                            {p}
                                        </button>
                                    );
                                })}
                                <button
                                    disabled={page === totalPages}
                                    onClick={() => setPage(p => p + 1)}
                                    className="font-sans text-xs px-3 py-1.5 border border-cream-dark text-maroon hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                >
                                    Next →
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Drawers / Modals ── */}
            <UserFormDrawer
                open={drawerOpen}
                onClose={() => { setDrawerOpen(false); setEditingUser(null); }}
                onSaved={fetchUsers}
                editing={editingUser}
            />

            {resetTarget && (
                <ResetPasswordModal
                    userId={resetTarget.id}
                    userName={`${resetTarget.first_name} ${resetTarget.last_name}`}
                    onClose={() => setResetTarget(null)}
                />
            )}

            {/* ── Delete confirm dialog ── */}
            {deleteTarget && (
                <>
                    <div className="fixed inset-0 bg-maroon/50 backdrop-blur-sm z-50" onClick={() => setDeleteTarget(null)} />
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="bg-white w-full max-w-sm shadow-2xl animate-fade-up">
                            <div className="bg-maroon px-6 py-4">
                                <h2 className="font-serif text-white font-bold">Delete User</h2>
                            </div>
                            <div className="px-6 py-5">
                                <p className="font-sans text-sm text-maroon/80 mb-1">
                                    You are about to permanently delete:
                                </p>
                                <p className="font-serif text-maroon font-bold text-base mb-4">
                                    {deleteTarget.first_name} {deleteTarget.last_name}
                                    <span className="font-sans font-normal text-sm text-maroon/50 ml-2">({deleteTarget.email})</span>
                                </p>
                                <p className="font-sans text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2.5 mb-5">
                                    ⚠ This action is irreversible. All records linked to this user will be removed.
                                </p>
                                <div className="flex gap-2.5">
                                    <button
                                        onClick={() => setDeleteTarget(null)}
                                        className="flex-1 font-sans text-xs font-bold tracking-wider uppercase py-2.5 border-2 border-maroon/30 text-maroon hover:border-maroon transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={confirmDelete}
                                        disabled={deleting}
                                        className="flex-1 font-sans text-xs font-bold tracking-wider uppercase py-2.5 bg-red-700 text-white hover:bg-red-800 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                                    >
                                        {deleting
                                            ? <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin-slow" />
                                            : "Delete Permanently"
                                        }
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* ── import csv dialog ── */}
            {importOpen && (
                <ImportCSVModal
                    onClose={() => setImportOpen(false)}
                    onImported={fetchUsers}
                />
            )}
        </DashboardShell>
    );
}