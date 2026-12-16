"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Plus, HandHeart, Clock, BadgeCheck, CheckCircle2, Wallet, Pencil, Trash2, Download, CircleDollarSign,
  ChevronDown, Mail, Phone, Building2, CalendarClock, XCircle, RotateCcw, Hourglass, MessageSquareText, StickyNote,
} from "lucide-react";
import type { PledgeDto } from "@dbc/types";
import { pledgesApi } from "@/lib/admin-api";
import { useAdminUser } from "@/components/admin/shell";
import { ADMIN_ROLES, hasRole } from "@/lib/site";
import {
  PageTitle, Btn, IconBtn, StatGrid, StatTile, Toolbar, SearchBox, FilterSelect, TableCard, th, td, tr, Pagination,
  Badge, EmptyBlock, ErrorBlock, SkeletonRows, Modal, FormField, inputClass, useDebounced, useConfirm, useToast,
  errorText, fmtDate, fmtMoney, downloadCsv, type BadgeTone,
} from "@/components/admin/kit";

const STATUS: Record<string, { label: string; tone: BadgeTone }> = {
  NEW: { label: "Pending", tone: "amber" },
  CONTACTED: { label: "Contacted", tone: "blue" },
  CONFIRMED: { label: "Confirmed", tone: "blue" },
  PARTIALLY_FULFILLED: { label: "Partly Collected", tone: "violet" },
  FULFILLED: { label: "Collected", tone: "green" },
  CANCELLED: { label: "Cancelled", tone: "grey" },
  EXPIRED: { label: "Expired", tone: "red" },
};
const FOCUS: Record<string, string> = {
  agriculture: "Agriculture", education: "Education", energy: "Energy", health: "Health", "social-services": "Social Services",
};
const FREQUENCIES = ["One-time", "Monthly", "Quarterly", "Annually"];

const amountText = (p: PledgeDto) => (p.pledgeType === "IN_KIND" ? "In-kind" : fmtMoney(p.amount, p.currency));

/** Status changes offered as one-click actions (CONTACTED is kept only for older pledges). */
const STATUS_ACTIONS: { status: PledgeDto["status"]; label: string; icon: typeof CheckCircle2 }[] = [
  { status: "FULFILLED", label: "Mark as collected", icon: CheckCircle2 },
  { status: "CONFIRMED", label: "Mark as confirmed", icon: BadgeCheck },
  { status: "NEW", label: "Back to pending", icon: RotateCcw },
  { status: "EXPIRED", label: "Mark as expired", icon: Hourglass },
  { status: "CANCELLED", label: "Cancel pledge", icon: XCircle },
];

/**
 * Changes a pledge's status. "Collected" on a financial pledge also records the
 * full pledged amount as received, so it asks for confirmation first.
 */
function useStatusChange(onDone: (p: PledgeDto) => void) {
  const confirm = useConfirm();
  const toast = useToast();
  return async (p: PledgeDto, status: PledgeDto["status"]) => {
    if (status === p.status) return;
    const data: Record<string, unknown> = { status };
    if (status === "FULFILLED") {
      const financial = p.pledgeType !== "IN_KIND" && p.amount;
      const ok = await confirm({
        title: "Mark as collected?",
        message: financial
          ? `This records ${fmtMoney(p.amount, p.currency)} from ${p.name} as received. Only do this once the money is confirmed in the account.`
          : `This records the in-kind pledge from ${p.name} as received.`,
        confirmLabel: "Mark collected",
      });
      if (!ok) return;
      if (financial) data.fulfilledAmount = Number(p.amount);
    }
    // Undoing "collected" also clears the amount it recorded as received.
    if (p.status === "FULFILLED" && status !== "CANCELLED" && p.pledgeType !== "IN_KIND" && Number(p.fulfilledAmount) > 0) {
      const ok = await confirm({
        title: "Undo collected?",
        message: `This pledge will no longer count as collected, and the ${fmtMoney(p.fulfilledAmount, p.currency)} recorded as received will be cleared.`,
        confirmLabel: "Undo collected",
        danger: true,
      });
      if (!ok) return;
      data.fulfilledAmount = 0;
    }
    if (status === "CANCELLED" && !(await confirm({ title: "Cancel this pledge?", message: `Pledge ${p.reference} from ${p.name} will be marked as cancelled. You can reopen it later.`, confirmLabel: "Cancel pledge", danger: true }))) return;
    try {
      const u = await pledgesApi.update(p.id, data);
      toast("success", `Pledge ${p.reference}: ${STATUS[status]?.label ?? status}.`);
      onDone(u);
    } catch (e) {
      toast("error", errorText(e));
    }
  };
}

/** A small dropdown of status actions for one pledge. */
function StatusMenu({ pledge, onChange }: { pledge: PledgeDto; onChange: (s: PledgeDto["status"]) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);
  return (
    <div ref={box} className="relative inline-block text-left" onClick={(e) => e.stopPropagation()}>
      <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 rounded-lg border border-seda-grey bg-white px-2.5 py-1.5 text-xs font-semibold text-seda-dark hover:bg-seda-off focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green">
        Status <ChevronDown className="h-3.5 w-3.5" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-20 mt-1 w-48 overflow-hidden rounded-xl border border-seda-grey bg-white py-1 text-left shadow-lg">
          {STATUS_ACTIONS.filter((a) => a.status !== pledge.status).map((a) => (
            <button key={a.status} type="button" role="menuitem" onClick={() => { setOpen(false); onChange(a.status); }}
              className={`flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-seda-off ${a.status === "CANCELLED" ? "text-red-700" : "text-seda-dark"}`}>
              <a.icon className="h-4 w-4 shrink-0" /> {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PledgesPage() {
  const me = useAdminUser();
  const canDelete = hasRole(me?.roles, ADMIN_ROLES);
  const confirm = useConfirm();
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [focus, setFocus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  const [data, setData] = useState<{ items: PledgeDto[]; total: number; totalPages: number } | null>(null);
  const [stats, setStats] = useState<Awaited<ReturnType<typeof pledgesApi.stats>> | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<PledgeDto | "new" | null>(null);
  const [viewing, setViewing] = useState<PledgeDto | null>(null);
  const [exporting, setExporting] = useState(false);

  const filters = { status: status || undefined, search: q || undefined, focusArea: focus || undefined, from: from || undefined, to: to || undefined };
  const load = useCallback(() => {
    setError("");
    pledgesApi.list({ page, pageSize: 20, ...filters })
      .then(setData)
      .catch((e) => setError(errorText(e, "Pledges couldn't be loaded.")));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, q, focus, from, to]);
  const loadStats = useCallback(() => { pledgesApi.stats().then(setStats).catch(() => setStats(null)); }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadStats(); }, [loadStats]);
  // Dashboard quick action: /pledges?new=1 opens the Add Pledge dialog.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("new") === "1") {
      setEditing("new");
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);
  useEffect(() => { setPage(1); }, [status, q, focus, from, to]);
  const refresh = () => { load(); loadStats(); };
  const changeStatus = useStatusChange((u) => { if (viewing?.id === u.id) setViewing(u); refresh(); });

  async function remove(p: PledgeDto) {
    if (!(await confirm({ title: "Delete pledge?", message: `Pledge ${p.reference} from ${p.name} will be permanently deleted.`, confirmLabel: "Delete", danger: true }))) return;
    try {
      await pledgesApi.remove(p.id);
      toast("success", "Pledge deleted.");
      setViewing(null);
      refresh();
    } catch (e) {
      toast("error", errorText(e));
    }
  }

  async function exportCsv() {
    setExporting(true);
    try {
      const all: PledgeDto[] = [];
      for (let p = 1; p <= 50; p++) {
        const r = await pledgesApi.list({ page: p, pageSize: 100, ...filters });
        all.push(...r.items);
        if (p >= r.totalPages) break;
      }
      downloadCsv(`seda-pledges-${new Date().toISOString().slice(0, 10)}.csv`,
        ["Reference", "Name", "Organisation", "Email", "Phone", "Type", "Amount", "Currency", "In-kind description", "Fulfilled", "Focus area", "Frequency", "Status", "Pledge date", "Expected date", "Follow-up date", "Notes"],
        all.map((p) => [p.reference, p.name, p.organisation, p.email, p.phone, p.pledgeType === "IN_KIND" ? "In-kind" : "Financial", p.amount, p.currency, p.inKindDescription,
          p.fulfilledAmount, p.focusArea ? FOCUS[p.focusArea] ?? p.focusArea : "", p.frequency, STATUS[p.status]?.label ?? p.status, p.createdAt.slice(0, 10), p.expectedDate, p.followUpDate, p.adminNotes]));
      toast("success", `Exported ${all.length} pledges.`);
    } catch (e) {
      toast("error", errorText(e, "The export failed."));
    } finally {
      setExporting(false);
    }
  }

  const items = data?.items ?? [];
  const by = stats?.byStatus ?? {};
  const outstanding = stats?.outstanding.length ? stats.outstanding.map((o) => fmtMoney(o.value, o.currency)).join(" · ") : stats ? fmtMoney(0) : "–";
  const filtered = !!(q || status || focus || from || to);

  return (
    <div className="max-w-[1400px]">
      <PageTitle
        title="Pledges"
        description="Track pledges of support. A pledge is a promise, not money received; record fulfilment as gifts arrive."
        actions={<>
          <Btn variant="secondary" icon={Download} loading={exporting} disabled={!data?.total} onClick={exportCsv}>Export</Btn>
          <Btn icon={Plus} onClick={() => setEditing("new")}>Add Pledge</Btn>
        </>}
      />
      <div className="mb-6 grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        <StatTile icon={HandHeart} tone="green" value={stats?.total ?? "–"} label="Total Pledges" />
        <StatTile icon={Clock} tone="amber" value={stats ? (by.NEW ?? 0) + (by.CONTACTED ?? 0) : "–"} label="Pending" />
        <StatTile icon={BadgeCheck} tone="blue" value={stats ? (by.CONFIRMED ?? 0) + (by.PARTIALLY_FULFILLED ?? 0) : "–"} label="Confirmed" hint="incl. partly collected" />
        <StatTile icon={CheckCircle2} tone="violet" value={stats ? by.FULFILLED ?? 0 : "–"} label="Collected" />
        <StatTile icon={Wallet} tone="red" value={<span className="text-xl">{outstanding}</span>} label="Outstanding value" hint="Financial pledges still open" />
      </div>
      <Toolbar>
        <SearchBox value={search} onChange={setSearch} placeholder="Search name, organisation, email or reference…" className="sm:flex-1 sm:min-w-[16rem]" />
        <FilterSelect label="Focus area" value={focus} onChange={setFocus} className="sm:w-44" options={[{ value: "", label: "All Focus Areas" }, ...Object.entries(FOCUS).map(([v, l]) => ({ value: v, label: l }))]} />
        <FilterSelect label="Status" value={status} onChange={setStatus} className="sm:w-44" options={[{ value: "", label: "All Status" }, ...Object.entries(STATUS).map(([v, s]) => ({ value: v, label: s.label }))]} />
        <label className="flex items-center gap-2 text-sm text-stone-600">From <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className={`${inputClass} sm:w-40`} /></label>
        <label className="flex items-center gap-2 text-sm text-stone-600">To <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={`${inputClass} sm:w-40`} /></label>
      </Toolbar>
      {error ? <ErrorBlock message={error} onRetry={load} /> : (
        <TableCard footer={data && <Pagination page={page} totalPages={data.totalPages} total={data.total} onPage={setPage} noun="pledges" />}>
          {!data ? <SkeletonRows /> : items.length === 0 ? (
            <EmptyBlock icon={HandHeart} title={filtered ? "No matching pledges" : "No pledges yet"}
              message={filtered ? "Try another search or filter." : "Pledges made on the website, or recorded here by staff, will appear here."}
              action={!filtered ? <Btn icon={Plus} onClick={() => setEditing("new")}>Add Pledge</Btn> : undefined} />
          ) : (
            <table className="w-full min-w-[980px]">
              <thead><tr>
                <th className={th}>Supporter</th><th className={th}>Reference</th><th className={th}>Focus Area</th><th className={th}>Amount</th>
                <th className={th}>Status</th><th className={th}>Pledge Date</th><th className={th}>Expected</th><th className={`${th} text-right`}>Actions</th>
              </tr></thead>
              <tbody>
                {items.map((p) => {
                  const st = STATUS[p.status] ?? { label: p.status, tone: "grey" as BadgeTone };
                  return (
                    <tr key={p.id} className={`${tr} cursor-pointer`} onClick={() => setViewing(p)}>
                      <td className={td}>
                        {/* The name is the keyboard-accessible way in; the whole row is clickable with a mouse. */}
                        <button type="button" onClick={(e) => { e.stopPropagation(); setViewing(p); }} className="text-left font-semibold text-seda-dark hover:text-seda-green hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green rounded">
                          {p.name}
                        </button>
                        {p.organisation && <p className="text-xs text-stone-500">{p.organisation}</p>}
                      </td>
                      <td className={`${td} whitespace-nowrap font-mono text-xs`}>{p.reference}</td>
                      <td className={td}>{p.focusArea ? FOCUS[p.focusArea] ?? p.focusArea : "—"}</td>
                      <td className={`${td} whitespace-nowrap`}>
                        {amountText(p)}
                        {p.pledgeType !== "IN_KIND" && Number(p.fulfilledAmount) > 0 && <p className="text-xs text-stone-500">{fmtMoney(p.fulfilledAmount, p.currency)} received</p>}
                      </td>
                      <td className={td}><Badge tone={st.tone}>{st.label}</Badge></td>
                      <td className={`${td} whitespace-nowrap`}>{fmtDate(p.createdAt)}</td>
                      <td className={`${td} whitespace-nowrap`}>{fmtDate(p.expectedDate)}</td>
                      <td className={`${td} whitespace-nowrap text-right`} onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1">
                          {p.status !== "FULFILLED" && p.status !== "CANCELLED" && (
                            <button type="button" onClick={() => changeStatus(p, "FULFILLED")}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-seda-green ring-1 ring-inset ring-emerald-200 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Collected
                            </button>
                          )}
                          <StatusMenu pledge={p} onChange={(s) => changeStatus(p, s)} />
                          <IconBtn label={`Edit pledge ${p.reference}`} icon={Pencil} onClick={() => setEditing(p)} />
                          {canDelete && <IconBtn label={`Delete pledge ${p.reference}`} icon={Trash2} tone="danger" onClick={() => remove(p)} />}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </TableCard>
      )}
      {editing && <PledgeForm pledge={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); setViewing(null); refresh(); }} />}
      {viewing && !editing && (
        <PledgeView pledge={viewing} onClose={() => setViewing(null)} onEdit={() => setEditing(viewing)}
          onSaved={(p) => { setViewing(p); refresh(); }}
          onStatus={(s) => changeStatus(viewing, s)}
          onDelete={canDelete ? () => remove(viewing) : undefined} />
      )}
    </div>
  );
}

function PledgeView({ pledge: p, onClose, onEdit, onSaved, onStatus, onDelete }: {
  pledge: PledgeDto; onClose: () => void; onEdit: () => void; onSaved: (p: PledgeDto) => void;
  onStatus: (s: PledgeDto["status"]) => void; onDelete?: () => void;
}) {
  const toast = useToast();
  const [received, setReceived] = useState("");
  const [notes, setNotes] = useState(p.adminNotes ?? "");
  const [followUp, setFollowUp] = useState(p.followUpDate ?? "");
  const [saving, setSaving] = useState(false);
  useEffect(() => { setNotes(p.adminNotes ?? ""); setFollowUp(p.followUpDate ?? ""); }, [p]);
  const financial = p.pledgeType !== "IN_KIND";
  const st = STATUS[p.status] ?? { label: p.status, tone: "grey" as BadgeTone };
  const pledged = Number(p.amount) || 0;
  const got = Number(p.fulfilledAmount) || 0;
  const pct = financial && pledged > 0 ? Math.min(100, Math.round((got / pledged) * 100)) : p.status === "FULFILLED" ? 100 : 0;
  const dirty = received !== "" || notes.trim() !== (p.adminNotes ?? "") || followUp !== (p.followUpDate ?? "");

  async function save() {
    const data: Record<string, unknown> = {};
    if (notes.trim() !== (p.adminNotes ?? "")) data.adminNotes = notes.trim() || null;
    if (followUp !== (p.followUpDate ?? "")) data.followUpDate = followUp || null;
    if (received) {
      const add = Number(received);
      if (!Number.isFinite(add) || add <= 0) return toast("error", "Enter the amount received as a positive number.");
      const total = got + add;
      data.fulfilledAmount = total;
      // Move the status along with the money.
      if (pledged) data.status = total >= pledged ? "FULFILLED" : "PARTIALLY_FULFILLED";
    }
    if (!Object.keys(data).length) return;
    setSaving(true);
    try {
      const u = await pledgesApi.update(p.id, data);
      toast("success", received ? "Payment recorded." : "Pledge updated.");
      setReceived("");
      onSaved(u);
    } catch (e) {
      toast("error", errorText(e));
    } finally {
      setSaving(false);
    }
  }

  const fact = (icon: typeof Mail, label: string, value: React.ReactNode) => {
    const Icon = icon;
    return (
      <div className="flex items-start gap-3 rounded-xl border border-seda-grey bg-white p-3">
        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-seda-forest" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-stone-500">{label}</p>
          <p className="mt-0.5 break-words text-sm text-seda-dark">{value || "—"}</p>
        </div>
      </div>
    );
  };

  return (
    <Modal open onClose={onClose} title={`Pledge ${p.reference}`} size="lg"
      footer={
        <div className="flex w-full flex-wrap items-center gap-2">
          {onDelete && <Btn variant="ghost" icon={Trash2} className="mr-auto text-red-700 hover:bg-red-50" onClick={onDelete}>Delete</Btn>}
          <Btn variant="secondary" icon={Pencil} onClick={onEdit} className={onDelete ? "" : "mr-auto"}>Edit details</Btn>
          <Btn variant="secondary" onClick={onClose}>Close</Btn>
          <Btn loading={saving} disabled={!dirty} onClick={save}>Save changes</Btn>
        </div>
      }>
      <div className="space-y-5">
        {/* Summary */}
        <section className="rounded-2xl bg-gradient-to-br from-seda-forest to-seda-pine p-5 text-white">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/70">{financial ? `Financial pledge · ${p.frequency}` : "In-kind pledge"}</p>
              <p className="mt-1 font-serif text-xl font-bold">{p.name}</p>
              {p.organisation && <p className="flex items-center gap-1.5 text-sm text-white/80"><Building2 className="h-3.5 w-3.5" /> {p.organisation}</p>}
            </div>
            <Badge tone={st.tone}>{st.label}</Badge>
          </div>
          <div className="mt-4">
            {financial ? (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-serif text-3xl font-extrabold">{fmtMoney(p.amount, p.currency)}</p>
                  <p className="text-sm text-white/80">{fmtMoney(p.fulfilledAmount, p.currency)} collected · {pct}%</p>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Collected so far">
                  <div className="h-full rounded-full bg-seda-lime transition-[width]" style={{ width: `${pct}%` }} />
                </div>
              </>
            ) : (
              <p className="text-sm leading-relaxed text-white/90">{p.inKindDescription}</p>
            )}
          </div>
        </section>

        {/* Quick status actions */}
        <section aria-label="Change status">
          <p className="mb-2 text-sm font-semibold text-seda-dark">Change status</p>
          <div className="flex flex-wrap gap-2">
            {STATUS_ACTIONS.filter((a) => a.status !== p.status).map((a) => (
              <button key={a.status} type="button" onClick={() => onStatus(a.status)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold ring-1 ring-inset focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green ${
                  a.status === "FULFILLED" ? "bg-seda-lime text-seda-dark ring-transparent hover:bg-[#7fd61a]"
                  : a.status === "CANCELLED" ? "bg-white text-red-700 ring-red-200 hover:bg-red-50"
                  : "bg-white text-seda-dark ring-seda-grey hover:bg-seda-off"}`}>
                <a.icon className="h-4 w-4" /> {a.label}
              </button>
            ))}
          </div>
        </section>

        {/* Contact and details */}
        <section className="grid gap-3 sm:grid-cols-2">
          {fact(Mail, "Email", <a href={`mailto:${p.email}`} className="text-seda-green hover:underline">{p.email}</a>)}
          {fact(Phone, "Phone", p.phone && <a href={`tel:${p.phone.replace(/\s/g, "")}`} className="text-seda-green hover:underline">{p.phone}</a>)}
          {fact(HandHeart, "Focus area", p.focusArea ? FOCUS[p.focusArea] ?? p.focusArea : null)}
          {fact(Wallet, "Payment method", p.paymentMethod)}
          {fact(CalendarClock, "Pledged on", fmtDate(p.createdAt))}
          {fact(Clock, "Expected", fmtDate(p.expectedDate))}
          {p.message && <div className="sm:col-span-2">{fact(MessageSquareText, "Message from supporter", <span className="whitespace-pre-wrap">{p.message}</span>)}</div>}
        </section>

        {/* Follow-up */}
        <section className="space-y-4 rounded-2xl border border-seda-grey bg-seda-off p-4">
          {financial && p.status !== "CANCELLED" && (
            <FormField label={`Record a payment received (${p.currency})`} hint="Added to what's already been collected. Only record money confirmed in the account.">
              {(id) => (
                <div className="relative">
                  <CircleDollarSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input id={id} type="number" min="0" step="0.01" inputMode="decimal" value={received} onChange={(e) => setReceived(e.target.value)} className={`${inputClass} pl-9`} placeholder="0.00" />
                </div>
              )}
            </FormField>
          )}
          <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
            <FormField label="Follow-up date">{(id) => <input id={id} type="date" value={followUp} onChange={(e) => setFollowUp(e.target.value)} className={inputClass} />}</FormField>
            <FormField label="Internal notes" hint="Only staff see these.">{(id) => (
              <div className="relative">
                <StickyNote className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" />
                <textarea id={id} rows={3} maxLength={5000} value={notes} onChange={(e) => setNotes(e.target.value)} className={`${inputClass} pl-9`} />
              </div>
            )}</FormField>
          </div>
        </section>
      </div>
    </Modal>
  );
}

function PledgeForm({ pledge, onClose, onSaved }: { pledge: PledgeDto | null; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const [f, setF] = useState({
    name: pledge?.name ?? "", organisation: pledge?.organisation ?? "", email: pledge?.email ?? "", phone: pledge?.phone ?? "",
    pledgeType: pledge?.pledgeType === "IN_KIND" ? "IN_KIND" : "FINANCIAL", amount: pledge?.amount ?? "", currency: pledge?.currency ?? "SLE",
    frequency: pledge?.frequency ?? "One-time", inKindDescription: pledge?.inKindDescription ?? "", focusArea: pledge?.focusArea ?? "",
    expectedDate: pledge?.expectedDate ?? "", followUpDate: pledge?.followUpDate ?? "", status: pledge?.status ?? "NEW", adminNotes: pledge?.adminNotes ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!f.name.trim()) errs.name = "Enter the supporter's name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) errs.email = "Enter a valid email address.";
    if (f.pledgeType === "FINANCIAL" && !(Number(f.amount) > 0)) errs.amount = "Enter the amount pledged.";
    if (f.pledgeType === "IN_KIND" && !f.inKindDescription.trim()) errs.inKindDescription = "Describe what is pledged.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const nul = (v: string) => v.trim() || null;
    const data = {
      name: f.name.trim(), organisation: nul(f.organisation), email: f.email.trim(), phone: nul(f.phone),
      pledgeType: f.pledgeType, amount: f.pledgeType === "FINANCIAL" ? Number(f.amount) : null, currency: f.currency, frequency: f.frequency,
      inKindDescription: f.pledgeType === "IN_KIND" ? f.inKindDescription.trim() : null, focusArea: nul(f.focusArea),
      expectedDate: nul(f.expectedDate), followUpDate: nul(f.followUpDate), status: f.status, adminNotes: nul(f.adminNotes),
    };
    setSaving(true);
    try {
      if (pledge) await pledgesApi.update(pledge.id, data);
      else await pledgesApi.create(data);
      toast("success", pledge ? "Pledge updated." : "Pledge added.");
      onSaved();
    } catch (err) {
      setErrors({ form: errorText(err) });
      setSaving(false);
    }
  }

  const input = (k: keyof typeof f, label: string, opts: { type?: string; required?: boolean; hint?: string } = {}) => (
    <FormField label={label} required={opts.required} error={errors[k]} hint={opts.hint}>
      {(id) => <input id={id} type={opts.type ?? "text"} value={f[k]} onChange={(e) => set(k, e.target.value)} className={inputClass} {...(opts.type === "number" ? { min: "0", step: "0.01" } : {})} />}
    </FormField>
  );
  const select = (k: keyof typeof f, label: string, options: [string, string][]) => (
    <FormField label={label}>{(id) => <select id={id} value={f[k]} onChange={(e) => set(k, e.target.value)} className={inputClass}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>}</FormField>
  );

  return (
    <Modal open onClose={onClose} title={pledge ? `Edit pledge ${pledge.reference}` : "Add Pledge"} size="lg"
      footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn type="submit" form="pledge-form" loading={saving}>{pledge ? "Save Changes" : "Add Pledge"}</Btn></>}>
      <form id="pledge-form" onSubmit={save} noValidate className="grid gap-4 sm:grid-cols-2">
        {input("name", "Supporter name", { required: true })}
        {input("organisation", "Organisation")}
        {input("email", "Email", { type: "email", required: true })}
        {input("phone", "Phone", { type: "tel" })}
        {select("pledgeType", "Pledge type", [["FINANCIAL", "Financial"], ["IN_KIND", "In-kind (goods or services)"]])}
        {select("focusArea", "Focus area", [["", "Not specified"], ...Object.entries(FOCUS)])}
        {f.pledgeType === "FINANCIAL" ? (
          <>
            {input("amount", "Amount", { type: "number", required: true })}
            <div className="grid grid-cols-2 gap-3">
              {select("currency", "Currency", [["SLE", "SLE"], ["USD", "USD"]])}
              {select("frequency", "Frequency", FREQUENCIES.map((x) => [x, x]))}
            </div>
          </>
        ) : (
          <div className="sm:col-span-2">
            <FormField label="What is pledged" required error={errors.inKindDescription}>
              {(id) => <textarea id={id} rows={3} maxLength={2000} value={f.inKindDescription} onChange={(e) => set("inKindDescription", e.target.value)} className={inputClass} />}
            </FormField>
          </div>
        )}
        {input("expectedDate", "Expected date", { type: "date" })}
        {input("followUpDate", "Follow-up date", { type: "date" })}
        {select("status", "Status", Object.entries(STATUS).map(([v, s]) => [v, s.label]))}
        <div className="sm:col-span-2">
          <FormField label="Internal notes">{(id) => <textarea id={id} rows={3} maxLength={5000} value={f.adminNotes} onChange={(e) => set("adminNotes", e.target.value)} className={inputClass} />}</FormField>
        </div>
        {errors.form && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">{errors.form}</p>}
      </form>
    </Modal>
  );
}
