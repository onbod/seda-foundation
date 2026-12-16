"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus, HandHeart, Clock, BadgeCheck, CheckCircle2, Wallet, Pencil, Trash2, Download, Eye, CircleDollarSign,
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
  PARTIALLY_FULFILLED: { label: "Partially Fulfilled", tone: "violet" },
  FULFILLED: { label: "Fulfilled", tone: "green" },
  CANCELLED: { label: "Cancelled", tone: "grey" },
  EXPIRED: { label: "Expired", tone: "red" },
};
const FOCUS: Record<string, string> = {
  agriculture: "Agriculture", education: "Education", energy: "Energy", health: "Health", "social-services": "Social Services",
};
const FREQUENCIES = ["One-time", "Monthly", "Quarterly", "Annually"];

const amountText = (p: PledgeDto) => (p.pledgeType === "IN_KIND" ? "In-kind" : fmtMoney(p.amount, p.currency));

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
    <div className="mx-auto max-w-[1400px]">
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
        <StatTile icon={BadgeCheck} tone="blue" value={stats ? (by.CONFIRMED ?? 0) + (by.PARTIALLY_FULFILLED ?? 0) : "–"} label="Confirmed" hint="incl. partially fulfilled" />
        <StatTile icon={CheckCircle2} tone="violet" value={stats ? by.FULFILLED ?? 0 : "–"} label="Fulfilled" />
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
                    <tr key={p.id} className={tr}>
                      <td className={td}><p className="font-semibold">{p.name}</p>{p.organisation && <p className="text-xs text-stone-500">{p.organisation}</p>}</td>
                      <td className={`${td} whitespace-nowrap font-mono text-xs`}>{p.reference}</td>
                      <td className={td}>{p.focusArea ? FOCUS[p.focusArea] ?? p.focusArea : "—"}</td>
                      <td className={`${td} whitespace-nowrap`}>
                        {amountText(p)}
                        {p.pledgeType !== "IN_KIND" && Number(p.fulfilledAmount) > 0 && <p className="text-xs text-stone-500">{fmtMoney(p.fulfilledAmount, p.currency)} received</p>}
                      </td>
                      <td className={td}><Badge tone={st.tone}>{st.label}</Badge></td>
                      <td className={`${td} whitespace-nowrap`}>{fmtDate(p.createdAt)}</td>
                      <td className={`${td} whitespace-nowrap`}>{fmtDate(p.expectedDate)}</td>
                      <td className={`${td} whitespace-nowrap text-right`}>
                        <IconBtn label={`View pledge ${p.reference}`} icon={Eye} onClick={() => setViewing(p)} />
                        <IconBtn label={`Edit pledge ${p.reference}`} icon={Pencil} onClick={() => setEditing(p)} />
                        {canDelete && <IconBtn label={`Delete pledge ${p.reference}`} icon={Trash2} tone="danger" onClick={() => remove(p)} />}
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
          onSaved={(p) => { setViewing(p); refresh(); }} />
      )}
    </div>
  );
}

function PledgeView({ pledge: p, onClose, onEdit, onSaved }: { pledge: PledgeDto; onClose: () => void; onEdit: () => void; onSaved: (p: PledgeDto) => void }) {
  const toast = useToast();
  const [status, setStatus] = useState(p.status);
  const [received, setReceived] = useState("");
  const [notes, setNotes] = useState(p.adminNotes ?? "");
  const [followUp, setFollowUp] = useState(p.followUpDate ?? "");
  const [saving, setSaving] = useState(false);
  const financial = p.pledgeType !== "IN_KIND";

  async function save() {
    const data: Record<string, unknown> = {};
    if (status !== p.status) data.status = status;
    if (notes.trim() !== (p.adminNotes ?? "")) data.adminNotes = notes.trim() || null;
    if (followUp !== (p.followUpDate ?? "")) data.followUpDate = followUp || null;
    if (received) {
      const add = Number(received);
      if (!Number.isFinite(add) || add <= 0) return toast("error", "Enter the amount received as a positive number.");
      const total = Number(p.fulfilledAmount) + add;
      data.fulfilledAmount = total;
      // Move the status along with the money, unless staff chose one themselves.
      if (status === p.status && p.amount) data.status = total >= Number(p.amount) ? "FULFILLED" : "PARTIALLY_FULFILLED";
    }
    if (!Object.keys(data).length) return onClose();
    setSaving(true);
    try {
      const u = await pledgesApi.update(p.id, data);
      toast("success", received ? "Fulfilment recorded." : "Pledge updated.");
      setReceived("");
      onSaved(u);
    } catch (e) {
      toast("error", errorText(e));
    } finally {
      setSaving(false);
    }
  }

  const row = (k: string, v: React.ReactNode) => <div className="grid grid-cols-[8.5rem_1fr] gap-2 py-1.5 text-sm"><dt className="text-stone-500">{k}</dt><dd className="break-words text-seda-dark">{v || "—"}</dd></div>;
  return (
    <Modal open onClose={onClose} title={`Pledge ${p.reference}`} size="lg"
      footer={<><Btn variant="secondary" icon={Pencil} onClick={onEdit}>Edit details</Btn><Btn loading={saving} onClick={save}>Save</Btn></>}>
      <dl className="divide-y divide-seda-grey">
        {row("Supporter", <>{p.name}{p.organisation && ` · ${p.organisation}`}</>)}
        {row("Email", <a href={`mailto:${p.email}`} className="text-seda-green hover:underline">{p.email}</a>)}
        {row("Phone", p.phone)}
        {row("Type", financial ? "Financial" : "In-kind")}
        {row(financial ? "Amount" : "Description", financial ? `${fmtMoney(p.amount, p.currency)} · ${p.frequency}` : p.inKindDescription)}
        {financial && row("Received", fmtMoney(p.fulfilledAmount, p.currency))}
        {row("Focus area", p.focusArea ? FOCUS[p.focusArea] : null)}
        {row("Pledged on", fmtDate(p.createdAt))}
        {row("Expected", fmtDate(p.expectedDate))}
        {row("Payment method", p.paymentMethod)}
        {row("Message", p.message && <span className="whitespace-pre-wrap">{p.message}</span>)}
      </dl>
      <div className="mt-4 grid gap-4 rounded-2xl bg-seda-off p-4 sm:grid-cols-2">
        <FormField label="Status">{(id) => (
          <select id={id} value={status} onChange={(e) => setStatus(e.target.value as PledgeDto["status"])} className={inputClass}>
            {Object.entries(STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
          </select>)}
        </FormField>
        <FormField label="Follow-up date">{(id) => <input id={id} type="date" value={followUp} onChange={(e) => setFollowUp(e.target.value)} className={inputClass} />}</FormField>
        {financial && (
          <div className="sm:col-span-2">
            <FormField label={`Record amount received (${p.currency})`} hint="Added to what has already been received. Only record money you have confirmed in the account.">
              {(id) => (
                <div className="relative">
                  <CircleDollarSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input id={id} type="number" min="0" step="0.01" inputMode="decimal" value={received} onChange={(e) => setReceived(e.target.value)} className={`${inputClass} pl-9`} />
                </div>
              )}
            </FormField>
          </div>
        )}
        <div className="sm:col-span-2">
          <FormField label="Internal notes">{(id) => <textarea id={id} rows={3} maxLength={5000} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />}</FormField>
        </div>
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
