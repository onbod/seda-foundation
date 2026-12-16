"use client";

/**
 * Donations recorded by hand. Online payment isn't connected, so staff record each gift
 * once it has arrived by mobile money, bank transfer or cash.
 */
import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Download, Eye, HandCoins, Info, Pencil, Plus, Trash2, Wallet, Clock, ListChecks } from "lucide-react";
import type { DonationDto } from "@dbc/types";
import { donationsApi, type DonationStats } from "@/lib/admin-api";
import {
  Btn, IconBtn, StatGrid, StatTile, Toolbar, SearchBox, FilterSelect, TableCard, th, td, tr, Pagination, Badge,
  EmptyBlock, ErrorBlock, SkeletonRows, Modal, FormField, inputClass, useDebounced, useConfirm, useToast,
  errorText, fmtDate, fmtMoney, downloadCsv, type BadgeTone,
} from "@/components/admin/kit";

const METHODS = ["Orange Money", "Afrimoney", "Bank transfer", "Cash", "Cheque", "Other"];
const STATUS: Record<string, { label: string; tone: BadgeTone }> = {
  SUCCESSFUL: { label: "Received", tone: "green" },
  PENDING: { label: "Awaiting confirmation", tone: "amber" },
  REFUNDED: { label: "Refunded", tone: "violet" },
  CANCELLED: { label: "Cancelled", tone: "grey" },
  PROCESSING: { label: "Processing", tone: "blue" },
  FAILED: { label: "Failed", tone: "red" },
};
const RECORDABLE = ["SUCCESSFUL", "PENDING", "REFUNDED", "CANCELLED"];
const FOCUS: Record<string, string> = {
  agriculture: "Agriculture", education: "Education", energy: "Energy", health: "Health", "social-services": "Social Services",
};

const today = () => new Date().toISOString().slice(0, 10);
const totals = (rows: { currency: string; total: string }[] | undefined) =>
  rows?.length ? rows.map((r) => fmtMoney(r.total, r.currency)).join(" · ") : fmtMoney(0);
const donor = (d: DonationDto) => (d.isAnonymous ? "Anonymous" : d.donorName || d.donorEmail || "—");

export function RecordedDonations({ canDelete }: { canDelete: boolean }) {
  const confirm = useConfirm();
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [method, setMethod] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  const [data, setData] = useState<{ items: DonationDto[]; total: number; totalPages: number } | null>(null);
  const [stats, setStats] = useState<DonationStats | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<DonationDto | "new" | null>(null);
  const [viewing, setViewing] = useState<DonationDto | null>(null);
  const [exporting, setExporting] = useState(false);

  const filters = { search: q || undefined, paymentMethod: method || undefined, status: status || undefined, from: from || undefined, to: to || undefined };
  const load = useCallback(() => {
    setError("");
    donationsApi.list({ page, pageSize: 20, ...filters })
      .then(setData)
      .catch((e) => setError(errorText(e, "Donations couldn't be loaded.")));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, q, method, status, from, to]);
  const loadStats = useCallback(() => { donationsApi.stats().then(setStats).catch(() => setStats(null)); }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { setPage(1); }, [q, method, status, from, to]);
  const refresh = () => { load(); loadStats(); };

  async function remove(d: DonationDto) {
    if (!(await confirm({ title: "Delete donation record?", message: `${d.reference} (${fmtMoney(d.amount, d.currency)} from ${donor(d)}) will be permanently deleted. To keep a record of a returned gift, mark it Refunded instead.`, confirmLabel: "Delete", danger: true }))) return;
    try {
      await donationsApi.remove(d.id);
      toast("success", "Donation record deleted.");
      setViewing(null);
      refresh();
    } catch (e) {
      toast("error", errorText(e));
    }
  }

  async function exportCsv() {
    setExporting(true);
    try {
      const all: DonationDto[] = [];
      for (let p = 1; p <= 50; p++) {
        const r = await donationsApi.list({ page: p, pageSize: 100, ...filters });
        all.push(...r.items);
        if (p >= r.totalPages) break;
      }
      downloadCsv(`seda-donations-${today()}.csv`,
        ["Reference", "Date received", "Donor", "Email", "Phone", "Amount", "Currency", "Method", "Transaction reference", "Focus area", "Status", "Recorded by", "Donor's message", "Notes"],
        all.map((d) => [d.reference, d.receivedAt.slice(0, 10), donor(d), d.donorEmail, d.donorPhone, d.amount, d.currency, d.paymentMethod ?? "Online",
          d.paymentReference, d.supportArea ? FOCUS[d.supportArea] ?? d.supportArea : "", STATUS[d.status]?.label ?? d.status, d.recordedByName, d.message, d.adminNotes]));
      toast("success", `Exported ${all.length} donations.`);
    } catch (e) {
      toast("error", errorText(e, "The export failed."));
    } finally {
      setExporting(false);
    }
  }

  const items = data?.items ?? [];
  const filtered = !!(q || method || status || from || to);

  return (
    <>
      <p className="mb-4 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        Online payment isn&rsquo;t connected yet. Record each gift here once you&rsquo;ve confirmed it arrived in the mobile money or bank account, or received it in cash.
      </p>

      <StatGrid>
        <StatTile icon={Wallet} tone="green" value={<span className="text-xl">{stats ? totals(stats.received) : "–"}</span>} label="Total received" />
        <StatTile icon={CalendarDays} tone="blue" value={<span className="text-xl">{stats ? totals(stats.thisMonth) : "–"}</span>} label="Received this month" />
        <StatTile icon={ListChecks} tone="violet" value={stats?.total ?? "–"} label="Donations recorded" />
        <StatTile icon={Clock} tone="amber" value={stats?.byStatus.PENDING ?? (stats ? 0 : "–")} label="Awaiting confirmation" />
      </StatGrid>

      <Toolbar>
        <SearchBox value={search} onChange={setSearch} placeholder="Search donor, reference or transaction ID…" className="sm:flex-1 sm:min-w-[16rem]" />
        <FilterSelect label="Payment method" value={method} onChange={setMethod} className="sm:w-44" options={[{ value: "", label: "All Methods" }, ...METHODS.map((m) => ({ value: m, label: m }))]} />
        <FilterSelect label="Status" value={status} onChange={setStatus} className="sm:w-48" options={[{ value: "", label: "All Status" }, ...RECORDABLE.map((s) => ({ value: s, label: STATUS[s]!.label }))]} />
        <label className="flex items-center gap-2 text-sm text-stone-600">From <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className={`${inputClass} sm:w-40`} /></label>
        <label className="flex items-center gap-2 text-sm text-stone-600">To <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={`${inputClass} sm:w-40`} /></label>
        <div className="flex gap-2 sm:ml-auto">
          <Btn variant="secondary" icon={Download} loading={exporting} disabled={!data?.total} onClick={exportCsv}>Export</Btn>
          <Btn icon={Plus} onClick={() => setEditing("new")}>Record Donation</Btn>
        </div>
      </Toolbar>

      {error ? <ErrorBlock message={error} onRetry={load} /> : (
        <TableCard footer={data && <Pagination page={page} totalPages={data.totalPages} total={data.total} onPage={setPage} noun="donations" />}>
          {!data ? <SkeletonRows /> : items.length === 0 ? (
            <EmptyBlock icon={HandCoins} title={filtered ? "No matching donations" : "No donations recorded yet"}
              message={filtered ? "Try another search or filter." : "When a gift arrives by mobile money, bank transfer or cash, record it here so SEDA has a full record of what was received."}
              action={!filtered ? <Btn icon={Plus} onClick={() => setEditing("new")}>Record Donation</Btn> : undefined} />
          ) : (
            <table className="w-full min-w-[900px]">
              <thead><tr>
                <th className={th}>Date Received</th><th className={th}>Donor</th><th className={th}>Amount</th><th className={th}>Method</th>
                <th className={th}>Reference</th><th className={th}>Focus Area</th><th className={th}>Status</th><th className={`${th} text-right`}>Actions</th>
              </tr></thead>
              <tbody>
                {items.map((d) => {
                  const st = STATUS[d.status] ?? { label: d.status, tone: "grey" as BadgeTone };
                  return (
                    <tr key={d.id} className={tr}>
                      <td className={`${td} whitespace-nowrap`}>{fmtDate(d.receivedAt)}</td>
                      <td className={td}><p className="font-semibold">{donor(d)}</p>{!d.isAnonymous && d.donorEmail && d.donorName && <p className="text-xs text-stone-500">{d.donorEmail}</p>}</td>
                      <td className={`${td} whitespace-nowrap font-semibold`}>{fmtMoney(d.amount, d.currency)}</td>
                      <td className={`${td} whitespace-nowrap`}>{d.paymentMethod ?? "Online"}</td>
                      <td className={`${td} whitespace-nowrap`}><p className="font-mono text-xs">{d.reference}</p>{d.paymentReference && <p className="font-mono text-xs text-stone-500">{d.paymentReference}</p>}</td>
                      <td className={td}>{d.supportArea ? FOCUS[d.supportArea] ?? d.supportArea : "General"}</td>
                      <td className={td}><Badge tone={st.tone}>{st.label}</Badge></td>
                      <td className={`${td} whitespace-nowrap text-right`}>
                        <IconBtn label={`View donation ${d.reference}`} icon={Eye} onClick={() => setViewing(d)} />
                        {d.source === "MANUAL" && <IconBtn label={`Edit donation ${d.reference}`} icon={Pencil} onClick={() => setEditing(d)} />}
                        {canDelete && d.source === "MANUAL" && <IconBtn label={`Delete donation ${d.reference}`} icon={Trash2} tone="danger" onClick={() => remove(d)} />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </TableCard>
      )}

      {editing && <DonationForm donation={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); setViewing(null); refresh(); }} />}
      {viewing && !editing && (
        <DonationView donation={viewing} canDelete={canDelete} onClose={() => setViewing(null)}
          onEdit={() => setEditing(viewing)} onDelete={() => remove(viewing)} />
      )}
    </>
  );
}

function DonationView({ donation: d, canDelete, onClose, onEdit, onDelete }: { donation: DonationDto; canDelete: boolean; onClose: () => void; onEdit: () => void; onDelete: () => void }) {
  const st = STATUS[d.status] ?? { label: d.status, tone: "grey" as BadgeTone };
  const row = (k: string, v: React.ReactNode) => <div className="grid grid-cols-[9rem_1fr] gap-2 py-1.5 text-sm"><dt className="text-stone-500">{k}</dt><dd className="break-words text-seda-dark">{v || "—"}</dd></div>;
  const manual = d.source === "MANUAL";
  return (
    <Modal open onClose={onClose} title={`Donation ${d.reference}`} size="lg"
      footer={manual ? <>
        {canDelete && <Btn variant="secondary" icon={Trash2} className="text-red-700" onClick={onDelete}>Delete</Btn>}
        <Btn icon={Pencil} onClick={onEdit}>Edit</Btn>
      </> : undefined}>
      <dl className="divide-y divide-seda-grey">
        {row("Amount", <span className="font-semibold">{fmtMoney(d.amount, d.currency)}</span>)}
        {row("Status", <Badge tone={st.tone}>{st.label}</Badge>)}
        {row("Date received", fmtDate(d.receivedAt))}
        {row("Donor", donor(d))}
        {!d.isAnonymous && row("Email", d.donorEmail && <a href={`mailto:${d.donorEmail}`} className="text-seda-green hover:underline">{d.donorEmail}</a>)}
        {!d.isAnonymous && row("Phone", d.donorPhone)}
        {row("Payment method", d.paymentMethod ?? "Online")}
        {row("Transaction ID", d.paymentReference && <span className="font-mono text-xs">{d.paymentReference}</span>)}
        {row("Focus area", d.supportArea ? FOCUS[d.supportArea] ?? d.supportArea : "General (where most needed)")}
        {row("Donor's message", d.message && <span className="whitespace-pre-wrap">{d.message}</span>)}
        {row("Internal notes", d.adminNotes && <span className="whitespace-pre-wrap">{d.adminNotes}</span>)}
        {row("Recorded", manual ? `${fmtDate(d.createdAt, true)}${d.recordedByName ? ` by ${d.recordedByName}` : ""}` : "Online payment")}
      </dl>
    </Modal>
  );
}

function DonationForm({ donation, onClose, onSaved }: { donation: DonationDto | null; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const [f, setF] = useState({
    isAnonymous: donation?.isAnonymous ?? false,
    donorName: donation?.donorName ?? "", donorEmail: donation?.donorEmail ?? "", donorPhone: donation?.donorPhone ?? "",
    amount: donation?.amount ?? "", currency: donation?.currency ?? "SLE",
    paymentMethod: donation?.paymentMethod ?? "Orange Money", paymentReference: donation?.paymentReference ?? "",
    receivedAt: donation?.receivedAt.slice(0, 10) ?? today(), focusArea: donation?.supportArea ?? "",
    status: (donation && RECORDABLE.includes(donation.status) ? donation.status : "SUCCESSFUL") as string,
    message: donation?.message ?? "", adminNotes: donation?.adminNotes ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!f.isAnonymous && !f.donorName.trim()) errs.donorName = "Enter the donor's name, or tick Anonymous.";
    if (!f.isAnonymous && f.donorEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.donorEmail.trim())) errs.donorEmail = "Enter a valid email address.";
    if (!(Number(f.amount) > 0)) errs.amount = "Enter the amount received.";
    if (!f.receivedAt) errs.receivedAt = "Enter the date the money arrived.";
    else if (f.receivedAt > today()) errs.receivedAt = "The date can't be in the future.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const nul = (v: string) => v.trim() || null;
    const data = {
      isAnonymous: f.isAnonymous,
      donorName: f.isAnonymous ? null : f.donorName.trim(),
      donorEmail: f.isAnonymous ? null : nul(f.donorEmail),
      donorPhone: f.isAnonymous ? null : nul(f.donorPhone),
      amount: Math.round(Number(f.amount) * 100) / 100,
      currency: f.currency,
      paymentMethod: f.paymentMethod,
      paymentReference: nul(f.paymentReference),
      receivedAt: f.receivedAt,
      focusArea: f.focusArea || null,
      status: f.status,
      message: nul(f.message),
      adminNotes: nul(f.adminNotes),
    };
    setSaving(true);
    try {
      const saved = donation ? await donationsApi.update(donation.id, data) : await donationsApi.record(data);
      toast("success", donation ? "Donation updated." : `Donation recorded as ${saved.reference}.`);
      onSaved();
    } catch (err) {
      setErrors({ form: errorText(err) });
      setSaving(false);
    }
  }

  const text = (k: "donorName" | "donorEmail" | "donorPhone" | "paymentReference", label: string, opts: { type?: string; required?: boolean; hint?: string } = {}) => (
    <FormField label={label} required={opts.required} error={errors[k]} hint={opts.hint}>
      {(id) => <input id={id} type={opts.type ?? "text"} value={f[k]} onChange={(e) => set(k, e.target.value)} className={inputClass} maxLength={k === "paymentReference" ? 100 : 200} />}
    </FormField>
  );

  return (
    <Modal open onClose={onClose} title={donation ? `Edit donation ${donation.reference}` : "Record Donation"} size="lg"
      footer={<><Btn variant="secondary" onClick={onClose}>Cancel</Btn><Btn type="submit" form="donation-form" loading={saving}>{donation ? "Save Changes" : "Record Donation"}</Btn></>}>
      <form id="donation-form" onSubmit={save} noValidate className="grid gap-4 sm:grid-cols-2">
        <fieldset className="space-y-4 sm:col-span-2">
          <legend className="mb-1 text-sm font-semibold text-seda-forest">Donor</legend>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={f.isAnonymous} onChange={(e) => set("isAnonymous", e.target.checked)} className="mt-0.5 h-4 w-4 accent-seda-green" />
            <span><span className="font-medium text-seda-dark">Anonymous gift</span><span className="block text-xs text-stone-500">The donor asked not to be named. Their details won&rsquo;t be stored.</span></span>
          </label>
          {!f.isAnonymous && (
            <div className="grid gap-4 sm:grid-cols-3">
              {text("donorName", "Name or organisation", { required: true })}
              {text("donorEmail", "Email", { type: "email" })}
              {text("donorPhone", "Phone", { type: "tel" })}
            </div>
          )}
        </fieldset>

        <fieldset className="grid gap-4 sm:col-span-2 sm:grid-cols-2">
          <legend className="mb-1 text-sm font-semibold text-seda-forest sm:col-span-2">Gift</legend>
          <div className="grid grid-cols-[1fr_6.5rem] gap-3">
            <FormField label="Amount received" required error={errors.amount}>
              {(id) => <input id={id} type="number" min="0" step="0.01" inputMode="decimal" value={f.amount} onChange={(e) => set("amount", e.target.value)} className={inputClass} />}
            </FormField>
            <FormField label="Currency">
              {(id) => <select id={id} value={f.currency} onChange={(e) => set("currency", e.target.value)} className={inputClass}><option value="SLE">SLE</option><option value="USD">USD</option></select>}
            </FormField>
          </div>
          <FormField label="Date received" required error={errors.receivedAt}>
            {(id) => <input id={id} type="date" max={today()} value={f.receivedAt} onChange={(e) => set("receivedAt", e.target.value)} className={inputClass} />}
          </FormField>
          <FormField label="Payment method">
            {(id) => <select id={id} value={f.paymentMethod} onChange={(e) => set("paymentMethod", e.target.value)} className={inputClass}>{METHODS.map((m) => <option key={m} value={m}>{m}</option>)}</select>}
          </FormField>
          {text("paymentReference", "Transaction ID", { hint: "From the mobile money message or bank statement, to match it later." })}
          <FormField label="Focus area">
            {(id) => <select id={id} value={f.focusArea} onChange={(e) => set("focusArea", e.target.value)} className={inputClass}><option value="">General (where most needed)</option>{Object.entries(FOCUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>}
          </FormField>
          <FormField label="Status" hint="Received means you've seen the money in the account.">
            {(id) => <select id={id} value={f.status} onChange={(e) => set("status", e.target.value)} className={inputClass}>{RECORDABLE.map((s) => <option key={s} value={s}>{STATUS[s]!.label}</option>)}</select>}
          </FormField>
        </fieldset>

        <div className="sm:col-span-2">
          <FormField label="Donor's message">{(id) => <textarea id={id} rows={2} maxLength={2000} value={f.message} onChange={(e) => set("message", e.target.value)} className={inputClass} />}</FormField>
        </div>
        <div className="sm:col-span-2">
          <FormField label="Internal notes" hint="Only visible to staff in the CMS.">{(id) => <textarea id={id} rows={2} maxLength={5000} value={f.adminNotes} onChange={(e) => set("adminNotes", e.target.value)} className={inputClass} />}</FormField>
        </div>
        {errors.form && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">{errors.form}</p>}
      </form>
    </Modal>
  );
}
