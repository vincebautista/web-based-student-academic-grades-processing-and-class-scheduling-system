"use client";

import { useState } from "react";

interface Props {
  userId:   string;
  userName: string;
  onClose:  () => void;
}

export default function ResetPasswordModal({ userId, userName, onClose }: Props) {
  const [password,  setPassword]  = useState("");
  const [confirm,   setConfirm]   = useState("");
  const [saving,    setSaving]    = useState(false);
  const [done,      setDone]      = useState(false);
  const [error,     setError]     = useState<string | null>(null);
  const [showPass,  setShowPass]  = useState(false);

  const mismatch = confirm && password !== confirm;

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) { setError("Passwords do not match."); return; }
    if (password.length < 8)  { setError("Password must be at least 8 characters."); return; }
    setError(null);
    setSaving(true);
    try {
      const res  = await fetch(`/api/admin/users/${userId}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Reset failed."); return; }
      setDone(true);
    } catch { setError("Network error."); }
    finally { setSaving(false); }
  }

  return (
    <>
      <div className="fixed inset-0 bg-maroon/50 backdrop-blur-sm z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md shadow-2xl animate-fade-up">

          {/* Header */}
          <div className="bg-maroon px-6 py-4 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-white font-bold">Reset Password</h2>
              <p className="font-sans text-amber/70 text-xs mt-0.5">{userName}</p>
            </div>
            <button onClick={onClose} className="text-white/50 hover:text-white text-2xl leading-none">×</button>
          </div>

          {done ? (
            <div className="px-6 py-8 text-center flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" className="w-7 h-7">
                  <path d="M5 13l4 4L19 7"/>
                </svg>
              </div>
              <p className="font-serif text-maroon font-bold text-lg">Password Reset</p>
              <p className="font-sans text-sm text-maroon/60">The password has been updated successfully. All active sessions for this user have been invalidated.</p>
              <button onClick={onClose}
                className="font-sans text-xs font-bold tracking-wider uppercase px-6 py-2.5 bg-maroon text-amber hover:bg-maroon-light transition-colors mt-2">
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleReset} className="px-6 py-5 flex flex-col gap-4">
              <p className="font-sans text-sm text-maroon/70">
                Set a new password for this user. They will need to use this password on their next login.
              </p>

              <div className="flex flex-col gap-1">
                <label className="font-sans text-[11px] font-bold tracking-[0.14em] uppercase text-maroon">
                  New Password <span className="text-amber">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="w-full font-sans text-sm px-3 py-2.5 bg-white border-2 border-cream-dark text-maroon outline-none focus:border-amber transition-colors pr-14 rounded-none"
                    required
                  />
                  <button type="button" tabIndex={-1}
                    onClick={() => setShowPass(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 font-sans text-[11px] text-maroon/40 hover:text-maroon transition-colors">
                    {showPass ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-sans text-[11px] font-bold tracking-[0.14em] uppercase text-maroon">
                  Confirm Password <span className="text-amber">*</span>
                </label>
                <input
                  type={showPass ? "text" : "password"}
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  placeholder="Repeat password"
                  className={`font-sans text-sm px-3 py-2.5 bg-white border-2 text-maroon outline-none transition-colors rounded-none w-full ${
                    mismatch ? "border-red-400 focus:border-red-400" : "border-cream-dark focus:border-amber"
                  }`}
                  required
                />
                {mismatch && <p className="font-sans text-xs text-red-600">Passwords do not match.</p>}
              </div>

              {error && (
                <div className="flex gap-2 bg-maroon/5 border border-maroon/20 px-3 py-2.5">
                  <span className="text-maroon font-bold text-xs">!</span>
                  <p className="font-sans text-sm text-maroon">{error}</p>
                </div>
              )}

              <div className="flex gap-2.5 pt-1">
                <button type="button" onClick={onClose}
                  className="flex-1 font-sans text-xs font-bold tracking-wider uppercase py-2.5 border-2 border-maroon/30 text-maroon hover:border-maroon transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving || !!mismatch}
                  className="flex-1 font-sans text-xs font-bold tracking-wider uppercase py-2.5 bg-maroon text-amber hover:bg-maroon-light transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                  {saving
                    ? <span className="w-4 h-4 rounded-full border-2 border-amber/30 border-t-amber animate-spin-slow" />
                    : "Reset Password"
                  }
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}