"use client";

import { useCallback, useRef, useState } from "react";

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface RawRow {
    row_number: number;
    last_name: string;
    first_name: string;
    middle_name: string;
    email: string;
    student_id: string;
    program_code: string;
    year_level: string;
    student_type: string;
    academic_status: string;
    contact_number: string;
    _errors: Record<string, string>;  // field → error message
}

interface ImportResult {
    created: number;
    skipped: number;
    errors: { row: number; field: string; message: string }[];
}

/* ─── Constants ──────────────────────────────────────────────────────────── */
const REQUIRED_COLS = [
    "last_name", "first_name", "email",
    "student_id", "program_code", "year_level",
];

const ALL_COLS = [
    ...REQUIRED_COLS,
    "middle_name", "student_type", "academic_status", "contact_number",
];

const VALID_PROGRAMS = ["BSIT", "BSCS", "BSN", "BSED", "BSBA"];
const VALID_TYPES = ["regular", "irregular", "transferee"];
const VALID_STATUSES = ["good_standing", "probation", "dismissed"];

const COL_LABELS: Record<string, string> = {
    last_name: "Last Name",
    first_name: "First Name",
    middle_name: "Middle Name",
    email: "Email",
    student_id: "Student ID",
    program_code: "Program",
    year_level: "Year Level",
    student_type: "Student Type",
    academic_status: "Academic Status",
    contact_number: "Contact Number",
};

/* ─── CSV parser (no external dep — handles quoted commas) ───────────────── */
function parseCSV(text: string): string[][] {
    const rows: string[][] = [];
    const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
    for (const line of lines) {
        if (!line.trim()) continue;
        const cells: string[] = [];
        let cur = "";
        let inQ = false;
        for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') { inQ = !inQ; continue; }
            if (ch === "," && !inQ) { cells.push(cur.trim()); cur = ""; continue; }
            cur += ch;
        }
        cells.push(cur.trim());
        rows.push(cells);
    }
    return rows;
}

/* ─── Client-side validation ─────────────────────────────────────────────── */
function validateRow(row: Omit<RawRow, "_errors">): Record<string, string> {
    const errs: Record<string, string> = {};
    if (!row.last_name) errs.last_name = "Required";
    if (!row.first_name) errs.first_name = "Required";
    if (!row.email) errs.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) errs.email = "Invalid";
    if (!row.student_id) errs.student_id = "Required";

    const pc = row.program_code?.toUpperCase();
    if (!pc) errs.program_code = "Required";
    else if (!VALID_PROGRAMS.includes(pc)) errs.program_code = `Must be: ${VALID_PROGRAMS.join(", ")}`;

    const yl = Number(row.year_level);
    if (!row.year_level || isNaN(yl) || yl < 1 || yl > 6) errs.year_level = "1–6";

    if (row.student_type && !VALID_TYPES.includes(row.student_type.toLowerCase()))
        errs.student_type = `Must be: ${VALID_TYPES.join(" | ")}`;

    if (row.academic_status && !VALID_STATUSES.includes(row.academic_status.toLowerCase()))
        errs.academic_status = `Must be: ${VALID_STATUSES.join(" | ")}`;

    return errs;
}

/* ─── CSV download helper (template) ─────────────────────────────────────── */
function downloadTemplate() {
    const header = ALL_COLS.join(",");
    const sample = [
        "dela Cruz,Juan,Santos,juan@sccm.edu.ph,2023-00001,BSIT,1,regular,good_standing,09XX-XXX-XXXX",
        "Reyes,Maria,Lopez,maria@sccm.edu.ph,2023-00002,BSCS,2,regular,good_standing,",
    ].join("\n");
    const blob = new Blob([header + "\n" + sample], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "sccm_students_import_template.csv"; a.click();
    URL.revokeObjectURL(url);
}

/* ─── Step indicators ────────────────────────────────────────────────────── */
function Steps({ current }: { current: 1 | 2 | 3 }) {
    const steps = ["Upload File", "Preview & Validate", "Import"];
    return (
        <div className="flex items-center gap-0 px-6 py-3 bg-cream-light border-b border-cream-dark">
            {steps.map((label, i) => {
                const n = (i + 1) as 1 | 2 | 3;
                const done = n < current;
                const active = n === current;
                return (
                    <div key={label} className="flex items-center">
                        <div className="flex items-center gap-2">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center font-sans text-xs font-bold flex-shrink-0 ${done ? "bg-green-600 text-white"
                                    : active ? "bg-maroon text-amber"
                                        : "bg-cream-dark text-maroon/40"
                                }`}>
                                {done ? "✓" : n}
                            </div>
                            <span className={`font-sans text-xs ${active ? "text-maroon font-bold" : "text-maroon/40"}`}>
                                {label}
                            </span>
                        </div>
                        {i < 2 && <div className="w-8 h-px bg-cream-dark mx-3 flex-shrink-0" />}
                    </div>
                );
            })}
        </div>
    );
}

/* ─── Main component ──────────────────────────────────────────────────────── */
interface Props { onClose: () => void; onImported: () => void; }

export default function ImportCSVModal({ onClose, onImported }: Props) {
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [rows, setRows] = useState<RawRow[]>([]);
    const [fileName, setFileName] = useState<string>("");
    const [parseError, setParseError] = useState<string | null>(null);
    const [dragging, setDragging] = useState(false);
    const [importing, setImporting] = useState(false);
    const [result, setResult] = useState<ImportResult | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);

    const errorCount = rows.filter(r => Object.keys(r._errors).length > 0).length;
    const hasErrors = errorCount > 0;

    /* ── Parse file ────────────────────────────────────────────────────────── */
    const processFile = useCallback((file: File) => {
        setParseError(null);
        if (!file.name.endsWith(".csv")) {
            setParseError("Please upload a .csv file.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setParseError("File must be under 5 MB.");
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target?.result as string;
            const matrix = parseCSV(text);
            if (matrix.length < 2) { setParseError("File is empty or has no data rows."); return; }

            const headerRow = matrix[0].map(h => h.toLowerCase().trim().replace(/\s+/g, "_"));

            // Check required columns present
            const missing = REQUIRED_COLS.filter(c => !headerRow.includes(c));
            if (missing.length) {
                setParseError(`Missing required columns: ${missing.map(c => COL_LABELS[c]).join(", ")}`);
                return;
            }

            const idx = (col: string) => headerRow.indexOf(col);

            const parsed: RawRow[] = matrix.slice(1).map((cells, i) => {
                const get = (col: string) => (cells[idx(col)] ?? "").trim();
                const raw = {
                    row_number: i + 2,  // 1-indexed, +1 for header
                    last_name: get("last_name"),
                    first_name: get("first_name"),
                    middle_name: get("middle_name"),
                    email: get("email"),
                    student_id: get("student_id"),
                    program_code: get("program_code").toUpperCase(),
                    year_level: get("year_level"),
                    student_type: get("student_type") || "regular",
                    academic_status: get("academic_status") || "good_standing",
                    contact_number: get("contact_number"),
                };
                return { ...raw, _errors: validateRow(raw) };
            }).filter(r => r.last_name || r.first_name || r.email || r.student_id); // skip blank rows

            if (parsed.length === 0) { setParseError("No valid data rows found."); return; }
            if (parsed.length > 500) { setParseError("Maximum 500 rows per import."); return; }

            setRows(parsed);
            setFileName(file.name);
            setStep(2);
        };
        reader.readAsText(file);
    }, []);

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault(); setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) processFile(file);
    }, [processFile]);

    /* ── Submit ────────────────────────────────────────────────────────────── */
    async function handleImport() {
        setImporting(true);
        try {
            const payload = rows.map(({ _errors: _, ...r }) => r);
            const res = await fetch("/api/admin/users/importCsv", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ rows: payload }),
            });
            const data = await res.json();
            if (!res.ok) {
                // Server returned validation errors — merge into rows
                if (data.errors?.length) {
                    setRows(prev => prev.map(row => {
                        const rowErrs = data.errors.filter((e: any) => e.row === row.row_number);
                        const errs = { ...row._errors };
                        for (const e of rowErrs) errs[e.field] = e.message;
                        return { ...row, _errors: errs };
                    }));
                }
                return;
            }
            setResult(data);
            setStep(3);
            onImported();
        } finally {
            setImporting(false);
        }
    }

    /* ── Render ────────────────────────────────────────────────────────────── */
    return (
        <>
            <div className="fixed inset-0 bg-maroon/50 backdrop-blur-sm z-40" onClick={onClose} />

            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="bg-white w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl animate-fade-up">

                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 bg-maroon flex-shrink-0">
                        <div>
                            <h2 className="font-serif text-white font-bold text-lg">Bulk Import Students</h2>
                            <p className="font-sans text-amber/70 text-xs mt-0.5">
                                {step === 1 && "Upload a CSV file to import multiple student accounts at once"}
                                {step === 2 && `${rows.length} rows parsed from "${fileName}"`}
                                {step === 3 && "Import complete"}
                            </p>
                        </div>
                        <button onClick={onClose} className="text-white/50 hover:text-white text-2xl leading-none transition-colors">×</button>
                    </div>

                    {/* Step indicators */}
                    <Steps current={step} />

                    {/* ── Step 1: Upload ── */}
                    {step === 1 && (
                        <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-5">
                            {/* Drag zone */}
                            <div
                                className={`border-2 border-dashed rounded-none flex flex-col items-center justify-center gap-4 py-16 px-8 text-center cursor-pointer transition-all ${dragging
                                        ? "border-amber bg-amber/5"
                                        : "border-cream-dark hover:border-maroon/40 hover:bg-cream-light/50"
                                    }`}
                                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                                onDragLeave={() => setDragging(false)}
                                onDrop={onDrop}
                                onClick={() => fileRef.current?.click()}
                            >
                                <div className={`w-14 h-14 flex items-center justify-center ${dragging ? "text-amber" : "text-maroon/30"} transition-colors`}>
                                    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-full h-full">
                                        <rect x="8" y="4" width="32" height="40" rx="2" />
                                        <path d="M28 4v12h12M16 28h16M24 20v16" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="font-serif text-maroon font-bold text-lg">
                                        {dragging ? "Drop your CSV here" : "Drag & drop your CSV file"}
                                    </p>
                                    <p className="font-sans text-sm text-maroon/50 mt-1">or click to browse · max 5 MB · up to 500 rows</p>
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="font-sans text-xs font-bold tracking-wider uppercase px-4 py-2 bg-maroon text-amber hover:bg-maroon-light transition-colors">
                                        Choose File
                                    </span>
                                </div>
                                <input
                                    ref={fileRef}
                                    type="file"
                                    accept=".csv"
                                    className="hidden"
                                    onChange={e => e.target.files?.[0] && processFile(e.target.files[0])}
                                />
                            </div>

                            {parseError && (
                                <div className="flex gap-2.5 items-start bg-red-50 border border-red-200 px-4 py-3">
                                    <span className="text-red-600 font-bold text-sm flex-shrink-0">!</span>
                                    <p className="font-sans text-sm text-red-700">{parseError}</p>
                                </div>
                            )}

                            {/* Required columns reference */}
                            <div className="border border-cream-dark">
                                <div className="flex items-center justify-between px-4 py-2.5 bg-cream-light border-b border-cream-dark">
                                    <p className="font-sans text-xs font-bold tracking-wider uppercase text-maroon">Required CSV Columns</p>
                                    <button
                                        onClick={e => { e.stopPropagation(); downloadTemplate(); }}
                                        className="font-sans text-[11px] font-bold tracking-wider uppercase text-amber hover:text-amber-dark transition-colors flex items-center gap-1.5"
                                    >
                                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-3.5 h-3.5">
                                            <path d="M8 2v8M5 7l3 3 3-3M2 12v1a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-1" />
                                        </svg>
                                        Download Template
                                    </button>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-cream-dark">
                                    {ALL_COLS.map(col => {
                                        const required = REQUIRED_COLS.includes(col);
                                        return (
                                            <div key={col} className="bg-white px-3.5 py-2.5 flex items-start gap-2">
                                                <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${required ? "bg-amber" : "bg-cream-dark"}`} />
                                                <div>
                                                    <p className="font-sans text-xs font-bold text-maroon">{col}</p>
                                                    <p className="font-sans text-[10px] text-maroon/50">{COL_LABELS[col]}{required ? " *" : ""}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="px-4 py-2.5 bg-cream-light flex flex-wrap gap-x-4 gap-y-1 border-t border-cream-dark">
                                    <p className="font-sans text-[10px] text-maroon/50"><span className="font-bold">program_code:</span> BSIT · BSCS · BSN · BSED · BSBA</p>
                                    <p className="font-sans text-[10px] text-maroon/50"><span className="font-bold">student_type:</span> regular · irregular · transferee</p>
                                    <p className="font-sans text-[10px] text-maroon/50"><span className="font-bold">academic_status:</span> good_standing · probation · dismissed</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── Step 2: Preview ── */}
                    {step === 2 && (
                        <>
                            {/* Summary bar */}
                            <div className="px-6 py-3 border-b border-cream-dark bg-white flex-shrink-0 flex flex-wrap items-center gap-4">
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-green-500" />
                                    <span className="font-sans text-sm text-maroon">
                                        <strong>{rows.length - errorCount}</strong> valid rows
                                    </span>
                                </div>
                                {hasErrors && (
                                    <div className="flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-red-500" />
                                        <span className="font-sans text-sm text-red-700">
                                            <strong>{errorCount}</strong> rows with errors — fix in your CSV and re-upload
                                        </span>
                                    </div>
                                )}
                                <button
                                    onClick={() => { setStep(1); setRows([]); setFileName(""); }}
                                    className="ml-auto font-sans text-xs text-maroon/50 hover:text-maroon underline underline-offset-2 transition-colors"
                                >
                                    ← Re-upload
                                </button>
                            </div>

                            {/* Table */}
                            <div className="flex-1 overflow-auto">
                                <table className="w-full border-collapse text-xs min-w-[900px]">
                                    <thead className="sticky top-0 z-10">
                                        <tr className="bg-cream-light border-b border-cream-dark">
                                            <th className="font-sans text-[10px] font-bold tracking-wider uppercase text-maroon/50 px-3 py-2.5 text-left w-10">#</th>
                                            {ALL_COLS.map(col => (
                                                <th key={col} className="font-sans text-[10px] font-bold tracking-wider uppercase text-maroon/50 px-3 py-2.5 text-left whitespace-nowrap">
                                                    {COL_LABELS[col]}
                                                    {REQUIRED_COLS.includes(col) && <span className="text-amber ml-0.5">*</span>}
                                                </th>
                                            ))}
                                            <th className="font-sans text-[10px] font-bold tracking-wider uppercase text-maroon/50 px-3 py-2.5 text-left">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rows.map((row) => {
                                            const hasErr = Object.keys(row._errors).length > 0;
                                            return (
                                                <tr
                                                    key={row.row_number}
                                                    className={`border-b border-cream-dark ${hasErr ? "bg-red-50" : "hover:bg-cream-light/30"}`}
                                                >
                                                    <td className="px-3 py-2 font-sans text-maroon/40 font-mono">{row.row_number}</td>
                                                    {ALL_COLS.map(col => {
                                                        const val = (row as any)[col];
                                                        const err = row._errors[col];
                                                        return (
                                                            <td key={col} className={`px-3 py-2 font-sans max-w-[140px] ${err ? "text-red-700" : "text-maroon/80"}`}>
                                                                {err ? (
                                                                    <div>
                                                                        <span className="line-through opacity-50">{val || "—"}</span>
                                                                        <span className="block text-[10px] text-red-600 font-bold mt-0.5">{err}</span>
                                                                    </div>
                                                                ) : (
                                                                    <span className="truncate block">{val || <span className="text-maroon/25">—</span>}</span>
                                                                )}
                                                            </td>
                                                        );
                                                    })}
                                                    <td className="px-3 py-2">
                                                        {hasErr
                                                            ? <span className="font-sans text-[10px] font-bold uppercase px-2 py-1 bg-red-100 text-red-700">Error</span>
                                                            : <span className="font-sans text-[10px] font-bold uppercase px-2 py-1 bg-green-100 text-green-700">Valid</span>
                                                        }
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Footer */}
                            <div className="px-6 py-4 border-t border-cream-dark bg-cream-light flex-shrink-0 flex items-center justify-between gap-3 flex-wrap">
                                <p className="font-sans text-xs text-maroon/50">
                                    Default password: <code className="bg-white border border-cream-dark px-1.5 py-0.5 text-maroon font-mono">SCCM-&lt;student_id&gt;</code>
                                    &nbsp;· Students should change it on first login.
                                </p>
                                <div className="flex gap-2.5">
                                    <button
                                        onClick={() => { setStep(1); setRows([]); setFileName(""); }}
                                        className="font-sans text-xs font-bold tracking-wider uppercase px-5 py-2.5 border-2 border-maroon/30 text-maroon hover:border-maroon transition-colors"
                                    >
                                        Re-upload
                                    </button>
                                    <button
                                        disabled={hasErrors || importing}
                                        onClick={handleImport}
                                        className="font-sans text-xs font-bold tracking-wider uppercase px-6 py-2.5 bg-maroon text-amber hover:bg-maroon-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                    >
                                        {importing
                                            ? <><span className="w-4 h-4 rounded-full border-2 border-amber/30 border-t-amber animate-spin-slow" /> Importing…</>
                                            : hasErrors
                                                ? `Fix ${errorCount} error${errorCount !== 1 ? "s" : ""} first`
                                                : `Import ${rows.length} Students →`
                                        }
                                    </button>
                                </div>
                            </div>
                        </>
                    )}

                    {/* ── Step 3: Result ── */}
                    {step === 3 && result && (
                        <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6 py-12 text-center">
                            {/* Big check */}
                            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
                                <svg viewBox="0 0 40 40" fill="none" stroke="#16a34a" strokeWidth="3" className="w-10 h-10">
                                    <path d="M8 21l8 8 16-16" />
                                </svg>
                            </div>

                            <div>
                                <h3 className="font-serif text-maroon font-bold text-2xl">Import Complete</h3>
                                <p className="font-sans text-maroon/60 text-sm mt-1">Students have been added and can log in immediately.</p>
                            </div>

                            {/* Result cards */}
                            <div className="grid grid-cols-3 gap-4 w-full max-w-sm">
                                <div className="bg-white border border-cream-dark border-t-4 border-t-maroon px-4 py-3 text-center">
                                    <p className="font-serif text-3xl font-bold text-maroon">{result.created}</p>
                                    <p className="font-sans text-[10px] tracking-wider uppercase text-maroon/50 mt-0.5">Created</p>
                                </div>
                                <div className="bg-white border border-cream-dark border-t-4 border-t-amber px-4 py-3 text-center">
                                    <p className="font-serif text-3xl font-bold text-maroon">{result.skipped}</p>
                                    <p className="font-sans text-[10px] tracking-wider uppercase text-maroon/50 mt-0.5">Skipped</p>
                                </div>
                                <div className="bg-white border border-cream-dark border-t-4 border-t-green-500 px-4 py-3 text-center">
                                    <p className="font-serif text-3xl font-bold text-maroon">{result.created + result.skipped}</p>
                                    <p className="font-sans text-[10px] tracking-wider uppercase text-maroon/50 mt-0.5">Total</p>
                                </div>
                            </div>

                            {result.skipped > 0 && (
                                <p className="font-sans text-xs text-maroon/50 max-w-sm">
                                    {result.skipped} row{result.skipped !== 1 ? "s were" : " was"} skipped because the email already exists in the system.
                                </p>
                            )}

                            <p className="font-sans text-xs text-maroon/50 bg-cream-light border border-cream-dark px-4 py-2.5 max-w-sm">
                                Default password: <code className="font-mono text-maroon font-bold">SCCM-&lt;student_id&gt;</code>
                            </p>

                            <div className="flex gap-2.5">
                                <button
                                    onClick={() => { setStep(1); setRows([]); setFileName(""); setResult(null); }}
                                    className="font-sans text-xs font-bold tracking-wider uppercase px-5 py-2.5 border-2 border-maroon/30 text-maroon hover:border-maroon transition-colors"
                                >
                                    Import Another
                                </button>
                                <button
                                    onClick={onClose}
                                    className="font-sans text-xs font-bold tracking-wider uppercase px-6 py-2.5 bg-maroon text-amber hover:bg-maroon-light transition-colors"
                                >
                                    Done
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}