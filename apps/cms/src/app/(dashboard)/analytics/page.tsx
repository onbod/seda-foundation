"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Download, FileSpreadsheet, RefreshCw } from "lucide-react";
import { Btn, card, FilterSelect, PageTitle, PillTabs, inputClass } from "@/components/admin/kit";
import { useAdminUser } from "@/components/admin/shell";
import { hasRole } from "@/lib/site";
import { PRESETS, TZ_LABEL, downloadReport, presetRange, type Preset } from "@/lib/analytics-api";
import {
  AdminSection, ContentSection, EnquiriesSection, FocusSection, FundraisingSection, NewsSection, OverviewSection, TrafficSection, type SectionProps,
} from "@/components/analytics/sections";

const VIEW = ["SUPER_ADMIN", "ADMIN", "EDITOR", "FINANCE"];
const ENQ = ["SUPER_ADMIN", "ADMIN", "EDITOR", "FINANCE"];
const FIN = ["SUPER_ADMIN", "ADMIN", "FINANCE"];
const ADM = ["SUPER_ADMIN", "ADMIN"];

const TABS = [
  { value: "overview", label: "Overview", roles: VIEW },
  { value: "traffic", label: "Traffic", roles: VIEW },
  { value: "content", label: "Content", roles: VIEW },
  { value: "news", label: "News & Updates", roles: VIEW },
  { value: "focus", label: "Focus Areas", roles: VIEW },
  { value: "enquiries", label: "Enquiries", roles: ENQ },
  { value: "fundraising", label: "Donations & Pledges", roles: FIN },
  { value: "admin", label: "Admin Activity", roles: ADM },
  { value: "reports", label: "Reports", roles: VIEW },
] as const;
type Tab = (typeof TABS)[number]["value"];

const REPORTS = [
  { type: "website", title: "Website Performance Report", roles: VIEW },
  { type: "audience", title: "Audience and Traffic Report", roles: VIEW },
  { type: "content", title: "Content Performance Report", roles: VIEW },
  { type: "news", title: "News & Updates Report", roles: VIEW },
  { type: "focus", title: "Focus Areas Report", roles: VIEW },
  { type: "enquiries", title: "Enquiries Report", roles: ENQ },
  { type: "donations", title: "Donations Report", roles: FIN },
  { type: "pledges", title: "Pledges Report", roles: FIN },
  { type: "admin", title: "Administrator Activity Report", roles: ADM },
];

function AnalyticsPage() {
  const user = useAdminUser();
  const router = useRouter();
  const params = useSearchParams();
  const roles = user?.roles ?? [];
  const tabs = TABS.filter((t) => hasRole(roles, t.roles));
  const tab = (tabs.find((t) => t.value === params.get("tab"))?.value ?? "overview") as Tab;
  const [preset, setPreset] = useState<Preset>("30d");
  const [custom, setCustom] = useState(presetRange("30d"));
  const [compare, setCompare] = useState(true);
  const [nonce, setNonce] = useState(0);
  const [updated, setUpdated] = useState("");
  const { from, to } = presetRange(preset, custom);
  const props: SectionProps = { from, to, compare, nonce, onLoaded: setUpdated };

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageTitle
        title="Advanced Analytics & Insights"
        description="Monitor website performance, audience engagement, content activity and organisational support through detailed reports and insights."
        actions={<Btn variant="secondary" icon={Download} onClick={() => router.push("/analytics?tab=reports")}>Export report</Btn>}
      />
      <div className={`${card} mb-5 flex flex-col gap-3 p-4 lg:flex-row lg:flex-wrap lg:items-center`}>
        <FilterSelect label="Date range" value={preset} onChange={(v) => setPreset(v as Preset)} className="lg:w-48" options={PRESETS} />
        {preset === "custom" && (
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="text-xs text-stone-600">From<input type="date" value={custom.from} max={custom.to} onChange={(e) => e.target.value && setCustom({ ...custom, from: e.target.value })} className={inputClass} /></label>
            <label className="text-xs text-stone-600">To<input type="date" value={custom.to} min={custom.from} onChange={(e) => e.target.value && setCustom({ ...custom, to: e.target.value })} className={inputClass} /></label>
          </div>
        )}
        <label className="flex items-center gap-2 text-sm text-seda-dark">
          <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} className="h-4 w-4 accent-seda-green" />
          Compare with previous period
        </label>
        <Btn variant="secondary" size="sm" icon={RefreshCw} onClick={() => setNonce((n) => n + 1)}>Refresh</Btn>
        <p className="text-xs text-stone-500 lg:ml-auto">
          {from} to {to} · {TZ_LABEL}
          {updated && <> · Updated {new Date(updated).toLocaleTimeString("en-GB", { timeZone: "Africa/Freetown", hour: "2-digit", minute: "2-digit" })}</>}
        </p>
      </div>
      <PillTabs label="Analytics sections" tabs={tabs.map((t) => ({ value: t.value as Tab, label: t.label }))} value={tab} onChange={(v) => router.replace(`/analytics?tab=${v}`)} />
      {tab === "overview" && <OverviewSection {...props} />}
      {tab === "traffic" && <TrafficSection {...props} />}
      {tab === "content" && <ContentSection {...props} />}
      {tab === "news" && <NewsSection {...props} />}
      {tab === "focus" && <FocusSection {...props} />}
      {tab === "enquiries" && <EnquiriesSection {...props} />}
      {tab === "fundraising" && <FundraisingSection {...props} />}
      {tab === "admin" && <AdminSection {...props} />}
      {tab === "reports" && <ReportsCentre roles={roles} from={from} to={to} />}
    </div>
  );
}

function ReportsCentre({ roles, from, to }: { roles: string[]; from: string; to: string }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  async function get(type: string, format: "csv" | "xlsx") {
    setBusy(`${type}-${format}`);
    setError("");
    try {
      await downloadReport(type, format, from, to);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The report couldn't be downloaded.");
    } finally {
      setBusy("");
    }
  }
  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-600">Reports cover {from} to {to} ({TZ_LABEL}) and include SEDA branding, summary figures, tables and definitions. Only reports your role can open are listed.</p>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {REPORTS.filter((r) => hasRole(roles, r.roles)).map((r) => (
          <li key={r.type} className={`${card} flex flex-col justify-between gap-3 p-4`}>
            <p className="flex items-center gap-2 font-semibold text-seda-dark"><FileSpreadsheet className="h-4 w-4 text-seda-green" aria-hidden="true" />{r.title}</p>
            <div className="flex flex-wrap gap-2">
              <Btn size="sm" variant="secondary" loading={busy === `${r.type}-csv`} onClick={() => get(r.type, "csv")}>CSV</Btn>
              <Btn size="sm" variant="secondary" loading={busy === `${r.type}-xlsx`} onClick={() => get(r.type, "xlsx")}>Excel</Btn>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <AnalyticsPage />
    </Suspense>
  );
}
