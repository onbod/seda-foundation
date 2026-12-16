"use client";

import { useCallback, useEffect, useState } from "react";
import {
  HandCoins, Inbox, Clock, CheckCircle2, Archive, Eye, Plus, Trash2, Save, Info, Smartphone, Landmark, AlertTriangle,
} from "lucide-react";
import { contactApi, settingsApi, type MessageCounts } from "@/lib/admin-api";
import { useAdminUser } from "@/components/admin/shell";
import { ADMIN_ROLES, SITE_URL, hasRole } from "@/lib/site";
import { MessageDetail, MESSAGE_STATUS } from "@/components/admin/message-detail";
import { RecordedDonations } from "@/components/admin/recorded-donations";
import {
  PageTitle, Btn, IconBtn, StatGrid, StatTile, Toolbar, SearchBox, FilterSelect, PillTabs, TableCard, th, td, tr,
  Pagination, Badge, EmptyBlock, ErrorBlock, SkeletonRows, Modal, FormField, inputClass, card, useDebounced, useToast,
  errorText, fmtDate,
} from "@/components/admin/kit";

type Tab = "recorded" | "enquiries" | "details" | "info";

export default function DonationsPage() {
  const me = useAdminUser();
  const canEdit = hasRole(me?.roles, ADMIN_ROLES);
  const [tab, setTab] = useState<Tab>("recorded");
  // Dashboard links: /donations?tab=enquiries opens that tab.
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t === "recorded" || t === "enquiries" || t === "details" || t === "info") setTab(t);
  }, []);
  return (
    <div className="max-w-[1400px]">
      <PageTitle title="Donations" description="Record donations received, answer donation enquiries and manage the payment details shown on the website." />
      <PillTabs<Tab> label="Donation sections" value={tab} onChange={setTab} tabs={[
        { value: "recorded", label: "Recorded Donations" },
        { value: "enquiries", label: "Donation Enquiries" },
        { value: "details", label: "Mobile Money & Bank Details" },
        { value: "info", label: "Donation Information" },
      ]} />
      {tab === "recorded" && <RecordedDonations canDelete={canEdit} />}
      {tab === "enquiries" && <Enquiries canDelete={canEdit} />}
      {tab === "details" && <PaymentDetails canEdit={canEdit} />}
      {tab === "info" && <DonationInfo canEdit={canEdit} />}
    </div>
  );
}

function Enquiries({ canDelete }: { canDelete: boolean }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  const [data, setData] = useState<{ items: any[]; total: number; totalPages: number } | null>(null);
  const [counts, setCounts] = useState<MessageCounts | null>(null);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(() => {
    setError("");
    contactApi.list({ type: "donation", folder: "all", page, pageSize: 20, status: status || undefined, search: q || undefined, from: from || undefined, to: to || undefined })
      .then(setData)
      .catch((e) => setError(errorText(e, "Donation enquiries couldn't be loaded.")));
  }, [page, status, q, from, to]);
  const loadCounts = useCallback(() => { contactApi.counts("donation").then(setCounts).catch(() => {}); }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { loadCounts(); }, [loadCounts]);
  useEffect(() => { setPage(1); }, [status, q, from, to]);
  const refresh = () => { load(); loadCounts(); };
  const items = data?.items ?? [];

  return (
    <>
      <p className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        Donation enquiries are messages from people who want to give. They are not confirmed payments; check your bank or mobile money statement before thanking a donor for a gift.
      </p>
      <StatGrid>
        <StatTile icon={Inbox} tone="blue" value={counts?.byStatus.NEW ?? "–"} label="New" />
        <StatTile icon={Clock} tone="amber" value={counts?.byStatus.IN_REVIEW ?? "–"} label="In Review" />
        <StatTile icon={CheckCircle2} tone="green" value={counts?.byStatus.REPLIED ?? "–"} label="Responded" />
        <StatTile icon={Archive} tone="violet" value={counts?.byStatus.CLOSED ?? "–"} label="Closed" />
      </StatGrid>
      <Toolbar>
        <SearchBox value={search} onChange={setSearch} placeholder="Search by name, email or message…" className="sm:flex-1 sm:min-w-[16rem]" />
        <FilterSelect label="Status" value={status} onChange={setStatus} className="sm:w-40"
          options={[{ value: "", label: "All Status" }, ...Object.entries(MESSAGE_STATUS).map(([v, s]) => ({ value: v, label: s.label }))]} />
        <label className="flex items-center gap-2 text-sm text-stone-600">From <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className={`${inputClass} sm:w-40`} /></label>
        <label className="flex items-center gap-2 text-sm text-stone-600">To <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={`${inputClass} sm:w-40`} /></label>
      </Toolbar>
      {error ? <ErrorBlock message={error} onRetry={load} /> : (
        <TableCard footer={data && <Pagination page={page} totalPages={data.totalPages} total={data.total} onPage={setPage} noun="enquiries" />}>
          {!data ? <SkeletonRows /> : items.length === 0 ? (
            <EmptyBlock icon={HandCoins} title={q || status || from || to ? "No matching enquiries" : "No donation enquiries yet"}
              message={q || status || from || to ? "Try another search or filter." : "When someone contacts SEDA about donating through the website, it appears here."} />
          ) : (
            <table className="w-full min-w-[760px]">
              <thead><tr>
                <th className={th}>Name</th><th className={th}>Email</th><th className={th}>Subject</th>
                <th className={th}>Status</th><th className={th}>Received</th><th className={`${th} text-right`}>Actions</th>
              </tr></thead>
              <tbody>
                {items.map((m) => {
                  const st = MESSAGE_STATUS[m.status];
                  return (
                    <tr key={m.id} className={tr}>
                      <td className={`${td} ${m.isRead ? "" : "font-bold"}`}>{m.name}</td>
                      <td className={`${td} break-all`}>{m.email}</td>
                      <td className={`${td} max-w-[18rem] truncate`}>{m.subject}</td>
                      <td className={td}>{st ? <Badge tone={st.tone}>{st.label}</Badge> : m.status}</td>
                      <td className={`${td} whitespace-nowrap`}>{fmtDate(m.createdAt)}</td>
                      <td className={`${td} text-right`}><IconBtn label={`Open enquiry from ${m.name}`} icon={Eye} onClick={() => setOpenId(m.id)} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </TableCard>
      )}
      <Modal open={!!openId} onClose={() => setOpenId(null)} title="Donation enquiry" size="lg">
        {openId && <MessageDetail id={openId} canDelete={canDelete} onChanged={refresh} onDeleted={() => { setOpenId(null); refresh(); }} />}
      </Modal>
    </>
  );
}

type MM = { provider: string; number: string; accountName?: string };
type Bank = { bankName: string; accountName: string; accountNumber: string; branch?: string };

function useDonationSettings() {
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    setError("");
    settingsApi.donationDetails().then(setD).catch((e) => setError(errorText(e, "Donation settings couldn't be loaded.")));
  }, []);
  useEffect(load, [load]);
  return { d, setD, error, load };
}

function PaymentDetails({ canEdit }: { canEdit: boolean }) {
  const toast = useToast();
  const { d, error, load } = useDonationSettings();
  const [mm, setMm] = useState<MM[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errs, setErrs] = useState<string[]>([]);

  useEffect(() => {
    if (!d) return;
    setMm(d.donationDetails?.mobileMoney ?? []);
    setBanks(d.donationDetails?.banks ?? []);
    setConfirmed(!!d.donationDetails?.confirmed);
  }, [d]);

  async function save() {
    const e: string[] = [];
    mm.forEach((m, i) => { if (!m.provider.trim() || m.number.trim().length < 3) e.push(`Mobile money ${i + 1}: enter the provider and number.`); });
    banks.forEach((b, i) => { if (!b.bankName.trim() || !b.accountName.trim() || b.accountNumber.trim().length < 3) e.push(`Bank account ${i + 1}: enter the bank, account name and number.`); });
    if (confirmed && mm.length === 0 && banks.length === 0) e.push("Add at least one payment method before showing details on the website.");
    setErrs(e);
    if (e.length) return;
    setSaving(true);
    try {
      const clean = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]).filter(([, v]) => v !== "")) as T;
      await settingsApi.update({ donationDetails: { mobileMoney: mm.map(clean), banks: banks.map(clean), confirmed } });
      toast("success", confirmed ? "Saved. The details are shown on the Donate page." : "Saved. The details are hidden from the website until confirmed.");
      load();
    } catch (err) {
      toast("error", errorText(err));
    } finally {
      setSaving(false);
    }
  }

  if (error) return <ErrorBlock message={error} onRetry={load} />;
  if (!d) return <div className={card}><SkeletonRows /></div>;
  const ro = !canEdit;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-6">
        {ro && <p className="rounded-xl bg-seda-off px-4 py-3 text-sm text-stone-600">Only administrators can change payment details.</p>}
        <section className={`${card} p-5`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-seda-forest"><Smartphone className="h-5 w-5" /> Mobile Money</h2>
            {!ro && <Btn size="sm" variant="secondary" icon={Plus} onClick={() => setMm([...mm, { provider: "", number: "", accountName: "" }])}>Add</Btn>}
          </div>
          {mm.length === 0 && <p className="text-sm text-stone-500">No mobile money numbers added.</p>}
          <div className="space-y-3">
            {mm.map((m, i) => (
              <fieldset key={i} disabled={ro} className="grid gap-3 rounded-xl border border-seda-grey p-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
                <legend className="sr-only">Mobile money {i + 1}</legend>
                <FormField label="Provider">{(id) => <input id={id} value={m.provider} placeholder="e.g. Orange Money" maxLength={60} onChange={(e) => setMm(mm.map((x, j) => j === i ? { ...x, provider: e.target.value } : x))} className={inputClass} />}</FormField>
                <FormField label="Number">{(id) => <input id={id} value={m.number} inputMode="tel" maxLength={40} onChange={(e) => setMm(mm.map((x, j) => j === i ? { ...x, number: e.target.value } : x))} className={inputClass} />}</FormField>
                <FormField label="Account name">{(id) => <input id={id} value={m.accountName ?? ""} maxLength={200} onChange={(e) => setMm(mm.map((x, j) => j === i ? { ...x, accountName: e.target.value } : x))} className={inputClass} />}</FormField>
                {!ro && <IconBtn label={`Remove mobile money ${i + 1}`} icon={Trash2} tone="danger" onClick={() => setMm(mm.filter((_, j) => j !== i))} />}
              </fieldset>
            ))}
          </div>
        </section>
        <section className={`${card} p-5`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-seda-forest"><Landmark className="h-5 w-5" /> Bank Accounts</h2>
            {!ro && <Btn size="sm" variant="secondary" icon={Plus} onClick={() => setBanks([...banks, { bankName: "", accountName: "", accountNumber: "", branch: "" }])}>Add</Btn>}
          </div>
          {banks.length === 0 && <p className="text-sm text-stone-500">No bank accounts added.</p>}
          <div className="space-y-3">
            {banks.map((b, i) => (
              <fieldset key={i} disabled={ro} className="grid gap-3 rounded-xl border border-seda-grey p-3 sm:grid-cols-2">
                <legend className="sr-only">Bank account {i + 1}</legend>
                {(["bankName", "accountName", "accountNumber", "branch"] as const).map((k) => (
                  <FormField key={k} label={{ bankName: "Bank name", accountName: "Account name", accountNumber: "Account number", branch: "Branch (optional)" }[k]}>
                    {(id) => <input id={id} value={b[k] ?? ""} maxLength={200} onChange={(e) => setBanks(banks.map((x, j) => j === i ? { ...x, [k]: e.target.value } : x))} className={inputClass} />}
                  </FormField>
                ))}
                {!ro && <div className="sm:col-span-2"><Btn size="sm" variant="ghost" icon={Trash2} className="text-red-700" onClick={() => setBanks(banks.filter((_, j) => j !== i))}>Remove account</Btn></div>}
              </fieldset>
            ))}
          </div>
        </section>
        <section className={`${card} space-y-4 p-5`}>
          <label className="flex items-start gap-3">
            <input type="checkbox" disabled={ro} checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-1 h-4 w-4 accent-seda-green" />
            <span className="text-sm">
              <span className="block font-semibold text-seda-dark">These details are correct. Show them on the website.</span>
              <span className="block text-stone-600">Leave this off until a finance officer has checked every number. Unconfirmed details are never shown publicly.</span>
            </span>
          </label>
          {errs.length > 0 && <ul role="alert" className="list-disc space-y-1 rounded-xl bg-red-50 px-8 py-3 text-sm text-red-700">{errs.map((e) => <li key={e}>{e}</li>)}</ul>}
          {!ro && <div className="flex justify-end"><Btn icon={Save} loading={saving} onClick={save}>Save Details</Btn></div>}
        </section>
      </div>

      <aside aria-label="Website preview" className={`${card} h-fit p-5`}>
        <h2 className="font-serif text-base font-bold text-seda-forest">Website preview</h2>
        {!confirmed ? (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> Not confirmed: the Donate page won&rsquo;t show these details.</p>
        ) : (
          <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-seda-forest">Shown on the <a href={`${SITE_URL}/donate`} target="_blank" rel="noopener noreferrer" className="font-semibold underline">Donate page</a> after saving.</p>
        )}
        <div className="mt-4 space-y-3 rounded-xl bg-seda-forest p-4 text-sm text-white">
          {mm.filter((m) => m.number).map((m, i) => (
            <div key={`m${i}`}><p className="font-semibold text-seda-lime">{m.provider || "Mobile money"}</p><p>{m.number}</p>{m.accountName && <p className="text-white/70">{m.accountName}</p>}</div>
          ))}
          {banks.filter((b) => b.accountNumber).map((b, i) => (
            <div key={`b${i}`}><p className="font-semibold text-seda-lime">{b.bankName || "Bank"}</p><p>{b.accountName}</p><p>Account: {b.accountNumber}</p>{b.branch && <p className="text-white/70">{b.branch}</p>}</div>
          ))}
          {mm.length + banks.length === 0 && <p className="text-white/70">No details yet.</p>}
        </div>
      </aside>
    </div>
  );
}

function DonationInfo({ canEdit }: { canEdit: boolean }) {
  const toast = useToast();
  const { d, error, load } = useDonationSettings();
  const [amounts, setAmounts] = useState("");
  const [currencies, setCurrencies] = useState("");
  const [instructions, setInstructions] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!d) return;
    setAmounts((d.donationSuggestedAmounts ?? []).join(", "));
    setCurrencies((d.donationCurrencies ?? []).join(", "));
    setInstructions(d.donationDetails?.instructions ?? "");
  }, [d]);

  async function save() {
    const a = amounts.split(",").map((x) => x.trim()).filter(Boolean);
    const nums = a.map(Number);
    if (nums.some((n) => !Number.isFinite(n) || n <= 0)) return setErr("Suggested amounts must be positive numbers, separated by commas.");
    const c = currencies.split(",").map((x) => x.trim().toUpperCase()).filter(Boolean);
    if (c.some((x) => !/^[A-Z]{3}$/.test(x))) return setErr("Currencies must be 3-letter codes, e.g. SLE, USD.");
    setErr("");
    setSaving(true);
    try {
      await settingsApi.update({
        donationSuggestedAmounts: nums,
        donationCurrencies: c,
        donationDetails: { instructions: instructions.trim() || null },
      });
      toast("success", "Donation information saved.");
      load();
    } catch (e) {
      toast("error", errorText(e));
    } finally {
      setSaving(false);
    }
  }

  if (error) return <ErrorBlock message={error} onRetry={load} />;
  if (!d) return <div className={card}><SkeletonRows /></div>;
  return (
    <section className={`${card} max-w-3xl space-y-4 p-5`}>
      {!canEdit && <p className="rounded-xl bg-seda-off px-4 py-3 text-sm text-stone-600">Only administrators can change donation information.</p>}
      <fieldset disabled={!canEdit} className="space-y-4">
        <FormField label="Suggested amounts" hint="Separated by commas, e.g. 100, 250, 500.">{(id) => <input id={id} value={amounts} onChange={(e) => setAmounts(e.target.value)} className={inputClass} />}</FormField>
        <FormField label="Accepted currencies" hint="3-letter codes, e.g. SLE, USD.">{(id) => <input id={id} value={currencies} onChange={(e) => setCurrencies(e.target.value)} className={inputClass} />}</FormField>
        <FormField label="Instructions for donors" hint="Shown with the payment details, e.g. what reference to use.">{(id) => <textarea id={id} rows={5} maxLength={2000} value={instructions} onChange={(e) => setInstructions(e.target.value)} className={inputClass} />}</FormField>
      </fieldset>
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
      {canEdit && <div className="flex justify-end"><Btn icon={Save} loading={saving} onClick={save}>Save Information</Btn></div>}
    </section>
  );
}
