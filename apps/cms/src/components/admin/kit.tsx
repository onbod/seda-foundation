"use client";

/**
 * Shared building blocks for the CMS management pages: page title, stat tiles,
 * search and filters, tabs, tables, pagination, badges, modals, confirmation
 * dialogs, toasts and empty / error / loading states.
 */
import Link from "next/link";
import {
  createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState,
} from "react";
import {
  AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Inbox, Loader2, RefreshCw, Search, X, XCircle,
  type LucideIcon,
} from "lucide-react";

export const card = "rounded-2xl border border-seda-grey bg-white shadow-[0_1px_3px_rgba(3,39,30,0.06)]";

// ─── Page title ─────────────────────────────────────────────────────────────

export function PageTitle({
  title, description, actions, crumbs,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  /** Trail above the title, e.g. [{ label: "News", href: "/news" }, { label: "Edit" }]. */
  crumbs?: { label: string; href?: string }[];
}) {
  return (
    <div className="mb-6">
      <nav aria-label="Breadcrumb" className="mb-2 text-xs text-stone-500">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/dashboard" className="hover:text-seda-forest">Dashboard</Link></li>
          {(crumbs ?? [{ label: title }]).map((c, i, all) => (
            <li key={i} className="flex items-center gap-1">
              <ChevronRight className="h-3 w-3" aria-hidden="true" />
              {c.href && i < all.length - 1 ? (
                <Link href={c.href} className="hover:text-seda-forest">{c.label}</Link>
              ) : (
                <span aria-current="page" className="font-medium text-seda-dark/80">{c.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-serif text-2xl font-extrabold tracking-tight text-seda-forest sm:text-[1.75rem]">{title}</h1>
          {description && <p className="mt-1 text-sm text-stone-600 sm:text-[0.95rem]">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

// ─── Buttons ────────────────────────────────────────────────────────────────

const BTN = {
  primary: "bg-seda-lime text-seda-dark hover:bg-[#7fd61a] shadow-sm",
  dark: "bg-seda-forest text-white hover:bg-seda-pine",
  secondary: "border border-seda-grey bg-white text-seda-dark hover:bg-seda-off",
  danger: "bg-red-600 text-white hover:bg-red-700",
  ghost: "text-seda-dark hover:bg-seda-off",
} as const;

export function Btn({
  variant = "primary", size = "md", icon: Icon, loading, className = "", children, ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof BTN; size?: "sm" | "md"; icon?: LucideIcon; loading?: boolean;
}) {
  return (
    <button
      type="button"
      {...props}
      disabled={loading || props.disabled}
      className={`inline-flex min-h-[2.5rem] items-center justify-center gap-2 rounded-xl font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50 ${
        size === "sm" ? "min-h-[2.25rem] px-3 text-xs" : "px-4 text-sm"
      } ${BTN[variant]} ${className}`}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon ? <Icon className="h-4 w-4" /> : null}
      {children}
    </button>
  );
}

export function BtnLink({ href, icon: Icon, children, variant = "primary" }: { href: string; icon?: LucideIcon; children: React.ReactNode; variant?: keyof typeof BTN }) {
  return (
    <Link href={href} className={`inline-flex min-h-[2.5rem] items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green ${BTN[variant]}`}>
      {Icon && <Icon className="h-4 w-4" />}
      {children}
    </Link>
  );
}

/** Square icon button with an accessible label (shown as a tooltip). */
export function IconBtn({ label, icon: Icon, tone = "default", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; icon: LucideIcon; tone?: "default" | "danger" }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green disabled:opacity-40 ${
        tone === "danger" ? "text-red-600 hover:bg-red-50" : "text-seda-forest hover:bg-seda-off"
      } ${props.className ?? ""}`}
    >
      <Icon className="h-[1.1rem] w-[1.1rem]" />
    </button>
  );
}

// ─── Stat tiles ─────────────────────────────────────────────────────────────

const TONES = {
  green: "bg-emerald-50 text-seda-green",
  blue: "bg-sky-50 text-sky-600",
  amber: "bg-amber-50 text-amber-600",
  violet: "bg-violet-50 text-violet-600",
  red: "bg-red-50 text-red-600",
} as const;

export function StatTile({ icon: Icon, tone, value, label, hint }: { icon: LucideIcon; tone: keyof typeof TONES; value: React.ReactNode; label: string; hint?: string }) {
  return (
    <div className={`${card} flex items-center gap-4 p-4`}>
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${TONES[tone]}`}>
        <Icon className="h-6 w-6" strokeWidth={1.75} />
      </span>
      <div className="min-w-0">
        <p className="truncate font-serif text-2xl font-extrabold leading-tight text-seda-dark">{value}</p>
        <p className="text-sm text-stone-600">{label}</p>
        {hint && <p className="text-xs text-stone-500">{hint}</p>}
      </div>
    </div>
  );
}

export function StatGrid({ children }: { children: React.ReactNode }) {
  return <div className="mb-6 grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 xl:grid-cols-4">{children}</div>;
}

// ─── Search, filters, tabs ──────────────────────────────────────────────────

export function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export const inputClass =
  "w-full rounded-xl border border-seda-grey bg-white px-3.5 py-2.5 text-sm text-seda-dark placeholder:text-stone-400 focus:border-seda-green focus:outline-none focus:ring-2 focus:ring-seda-green/20 disabled:bg-seda-off";

export function SearchBox({ value, onChange, placeholder, className = "" }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <label className={`relative block min-w-0 ${className}`}>
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden="true" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${inputClass} pl-10`} />
    </label>
  );
}

export function FilterSelect({
  label, value, onChange, options, className = "",
}: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} pr-8`}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

/** Wraps search and filter controls; stacks on phones. */
export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">{children}</div>;
}

export function PillTabs<T extends string>({
  tabs, value, onChange, label,
}: { tabs: { value: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="mb-4 flex gap-2 overflow-x-auto pb-1">
      {tabs.map((t) => {
        const on = t.value === value;
        return (
          <button
            key={t.value}
            role="tab"
            type="button"
            aria-selected={on}
            onClick={() => onChange(t.value)}
            className={`shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green ${
              on ? "bg-seda-lime text-seda-dark" : "border border-seda-grey bg-white text-seda-dark/80 hover:bg-seda-off"
            }`}
          >
            {t.label}
            {t.count !== undefined && <span className={`ml-1.5 ${on ? "" : "text-stone-500"}`}>({t.count})</span>}
          </button>
        );
      })}
    </div>
  );
}

// ─── Tables ─────────────────────────────────────────────────────────────────

/** A card holding a table that scrolls sideways on small screens instead of overflowing the page. */
/**
 * A card holding a table. On phones each row is shown as a card with every value
 * labelled by its column heading (see .stack-table in globals.css), instead of a
 * table wider than the screen; from 640px up it's a normal table that scrolls sideways
 * if it has to.
 */
export function TableCard({ children, footer }: { children: React.ReactNode; footer?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  // Copy each column's heading onto its cells (data-label) for the phone layout.
  // Runs after every render, since rows change as data loads and filters change.
  useLayoutEffect(() => {
    const table = ref.current?.querySelector("table");
    if (!table) return;
    const heads = [...table.querySelectorAll("thead th")].map((h) => h.textContent?.trim() ?? "");
    table.querySelectorAll("tbody tr").forEach((row) => {
      [...row.children].forEach((cell, i) => {
        const label = heads[i] ?? "";
        if (cell.getAttribute("data-label") !== label) cell.setAttribute("data-label", label);
      });
    });
  });
  return (
    <div className={`${card} overflow-hidden`}>
      <div ref={ref} className="stack-table overflow-x-auto">{children}</div>
      {footer}
    </div>
  );
}

export const th = "whitespace-nowrap bg-seda-off px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-stone-600";
export const td = "px-4 py-3 align-middle text-sm text-seda-dark";
export const tr = "border-t border-seda-grey hover:bg-seda-off/60";

export function Checkbox({ checked, onChange, label, indeterminate }: { checked: boolean; onChange: (v: boolean) => void; label: string; indeterminate?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (ref.current) ref.current.indeterminate = !!indeterminate; }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label={label}
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="h-4 w-4 cursor-pointer rounded border-stone-300 accent-seda-green"
    />
  );
}

export function Pagination({ page, totalPages, total, onPage, noun = "items" }: { page: number; totalPages: number; total: number; onPage: (p: number) => void; noun?: string }) {
  if (total === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-seda-grey px-4 py-3 text-sm text-stone-600">
      <span>{total} {noun}</span>
      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <IconBtn label="Previous page" icon={ChevronLeft} disabled={page <= 1} onClick={() => onPage(page - 1)} />
          <span>Page {page} of {totalPages}</span>
          <IconBtn label="Next page" icon={ChevronRight} disabled={page >= totalPages} onClick={() => onPage(page + 1)} />
        </div>
      )}
    </div>
  );
}

/** Bar shown when rows are selected, holding bulk actions. */
export function BulkBar({ count, onClear, children }: { count: number; onClear: () => void; children: React.ReactNode }) {
  if (count === 0) return null;
  return (
    <div role="region" aria-label="Bulk actions" className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-seda-green/30 bg-emerald-50 px-4 py-2.5 text-sm">
      <span className="font-semibold text-seda-forest">{count} selected</span>
      <div className="flex flex-wrap gap-2">{children}</div>
      <button type="button" onClick={onClear} className="ml-auto text-sm font-medium text-stone-600 hover:text-seda-dark">Clear</button>
    </div>
  );
}

// ─── Badges ─────────────────────────────────────────────────────────────────

const BADGE = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  lime: "bg-[#DDF3D0] text-seda-forest ring-seda-green/20",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/20",
  blue: "bg-sky-50 text-sky-700 ring-sky-600/20",
  violet: "bg-violet-50 text-violet-700 ring-violet-600/20",
  red: "bg-red-50 text-red-700 ring-red-600/20",
  grey: "bg-stone-100 text-stone-600 ring-stone-500/20",
} as const;
export type BadgeTone = keyof typeof BADGE;

export function Badge({ tone = "grey", children }: { tone?: BadgeTone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${BADGE[tone]}`}>
      {children}
    </span>
  );
}

// ─── States ─────────────────────────────────────────────────────────────────

export function EmptyBlock({ icon: Icon = Inbox, title, message, action }: { icon?: LucideIcon; title: string; message?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-seda-off text-seda-green">
        <Icon className="h-7 w-7" strokeWidth={1.5} />
      </span>
      <p className="mt-3 font-serif text-base font-bold text-seda-forest">{title}</p>
      {message && <p className="mt-1 max-w-md text-sm text-stone-600">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
      <span className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 shrink-0" /> {message}</span>
      {onRetry && <Btn variant="secondary" size="sm" icon={RefreshCw} onClick={onRetry}>Try again</Btn>}
    </div>
  );
}

export function SkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-4" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="h-11 animate-pulse rounded-xl bg-seda-off" />)}
    </div>
  );
}

// ─── Forms ──────────────────────────────────────────────────────────────────

export function FormField({ label, error, hint, required, children }: { label: string; error?: string; hint?: string; required?: boolean; children: (id: string) => React.ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-seda-dark">
        {label}{required && <span className="text-red-600"> *</span>}
      </label>
      {children(id)}
      {error ? <p className="mt-1 text-xs text-red-700">{error}</p> : hint ? <p className="mt-1 text-xs text-stone-500">{hint}</p> : null}
    </div>
  );
}

// ─── Modal ──────────────────────────────────────────────────────────────────

export function Modal({
  open, onClose, title, children, footer, size = "md",
}: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; size?: "sm" | "md" | "lg" }) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0]!, last = f[f.length - 1]!;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    // Focus the first field, else the panel.
    setTimeout(() => (panel.current?.querySelector<HTMLElement>("input, select, textarea") ?? panel.current)?.focus(), 0);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  const width = size === "sm" ? "sm:max-w-md" : size === "lg" ? "sm:max-w-3xl" : "sm:max-w-xl";
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-seda-dark/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative flex max-h-[92vh] w-full flex-col rounded-t-2xl bg-white shadow-xl focus:outline-none sm:rounded-2xl ${width}`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-seda-grey px-5 py-4">
          <h2 id={titleId} className="font-serif text-lg font-bold text-seda-forest">{title}</h2>
          <IconBtn label="Close" icon={X} onClick={onClose} />
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-seda-grey px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

// ─── Confirmation dialogs and toasts ────────────────────────────────────────

interface ConfirmOptions { title: string; message: string; confirmLabel?: string; danger?: boolean }
type Toast = { id: number; tone: "success" | "error"; message: string };

const FeedbackContext = createContext<{
  confirm: (o: ConfirmOptions) => Promise<boolean>;
  toast: (tone: Toast["tone"], message: string) => void;
} | null>(null);

/** Provides useConfirm() and useToast() to the CMS pages. */
export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const confirm = useCallback((o: ConfirmOptions) => new Promise<boolean>((resolve) => setPending({ ...o, resolve })), []);
  const toast = useCallback((tone: Toast["tone"], message: string) => {
    const id = nextId.current++;
    setToasts((t) => [...t, { id, tone, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === "error" ? 7000 : 4000);
  }, []);
  const close = (v: boolean) => { pending?.resolve(v); setPending(null); };

  return (
    <FeedbackContext.Provider value={{ confirm, toast }}>
      {children}
      <Modal
        open={!!pending}
        onClose={() => close(false)}
        title={pending?.title ?? ""}
        size="sm"
        footer={
          <>
            <Btn variant="secondary" onClick={() => close(false)}>Cancel</Btn>
            <Btn variant={pending?.danger ? "danger" : "primary"} onClick={() => close(true)}>{pending?.confirmLabel ?? "Confirm"}</Btn>
          </>
        }
      >
        <p className="text-sm text-stone-700">{pending?.message}</p>
      </Modal>
      <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${
              t.tone === "success" ? "border-emerald-200 bg-white text-seda-dark" : "border-red-200 bg-white text-red-800"
            }`}
          >
            {t.tone === "success" ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-seda-green" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />}
            <span className="flex-1">{t.message}</span>
            <button type="button" aria-label="Dismiss" onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))} className="text-stone-400 hover:text-stone-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </FeedbackContext.Provider>
  );
}

function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error("FeedbackProvider missing");
  return ctx;
}
export const useConfirm = () => useFeedback().confirm;
export const useToast = () => useFeedback().toast;

/** A readable message from an API error. */
export function errorText(err: unknown, fallback = "Something went wrong. Please try again.") {
  if (err && typeof err === "object" && "message" in err && typeof (err as { message: unknown }).message === "string") {
    const m = (err as { message: string }).message;
    if (m && !/^Request failed/.test(m) && m !== "Failed to fetch") return m;
  }
  return fallback;
}

// ─── Formatting ─────────────────────────────────────────────────────────────

export function fmtDate(iso?: string | Date | null, withTime = false) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}) });
}

export function fmtMoney(value: string | number | null | undefined, currency = "SLE") {
  if (value === null || value === undefined || value === "") return "—";
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  return `${currency} ${n.toLocaleString("en-GB", { maximumFractionDigits: 2 })}`;
}

/** Downloads rows as a CSV file. */
export function downloadCsv(filename: string, header: string[], rows: (string | number | null | undefined)[][]) {
  const esc = (v: string | number | null | undefined) => {
    const s = v === null || v === undefined ? "" : String(v);
    // Neutralise spreadsheet formulas and quote every cell.
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const csv = [header, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
