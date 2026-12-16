"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Settings as SettingsIcon, Building2, Phone, Share2, Search, Palette, Mail, ShieldCheck, Save, Upload, X, Plus,
  CheckCircle2, AlertTriangle, type LucideIcon,
} from "lucide-react";
import { mediaApi, settingsApi } from "@/lib/admin-api";
import {
  PageTitle, Btn, ErrorBlock, SkeletonRows, FormField, inputClass, card, useToast, errorText,
} from "@/components/admin/kit";

type Section = "general" | "organisation" | "contact" | "social" | "seo" | "appearance" | "email" | "security";

const SECTIONS: { id: Section; label: string; icon: LucideIcon; description: string }[] = [
  { id: "general", label: "General", icon: SettingsIcon, description: "Basic website information and branding." },
  { id: "organisation", label: "Organisation", icon: Building2, description: "About SEDA, its vision, mission and focus areas." },
  { id: "contact", label: "Contact Information", icon: Phone, description: "How people can reach the organisation." },
  { id: "social", label: "Social Media", icon: Share2, description: "Links to SEDA's official social media accounts." },
  { id: "seo", label: "SEO", icon: Search, description: "How the website appears in search engines and when shared." },
  { id: "appearance", label: "Appearance", icon: Palette, description: "Logo, favicon and brand assets." },
  { id: "email", label: "Email & Notifications", icon: Mail, description: "Email set-up and which notifications staff receive." },
  { id: "security", label: "Security", icon: ShieldCheck, description: "Passwords, sessions and sign-in protection." },
];

const SOCIAL = [
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "x", label: "X (Twitter)" },
  { key: "youtube", label: "YouTube" },
];

/** The focus areas shown on the public website, offered as a starting point. */
const WEBSITE_FOCUS_AREAS = ["Agriculture", "Education", "Energy", "Health", "Social Services"];

type Form = {
  organisationName: string; shortName: string; tagline: string; description: string;
  about: string; vision: string; mission: string; focusAreas: string[];
  email: string; phone: string; address: string; workingHours: string;
  socialLinks: Record<string, string>;
  seoTitle: string; seoDescription: string; seoKeywords: string; allowIndexing: boolean; socialImageUrl: string;
  logoUrl: string; faviconUrl: string;
  notificationPrefs: { contactForm: boolean; pledges: boolean; donationEnquiries: boolean };
};

const s = (v: unknown) => (typeof v === "string" ? v : "");

function toForm(d: any): Form {
  return {
    organisationName: s(d.organisationName), shortName: s(d.shortName), tagline: s(d.tagline), description: s(d.description),
    about: s(d.about), vision: s(d.vision), mission: s(d.mission), focusAreas: Array.isArray(d.focusAreas) ? d.focusAreas : [],
    email: s(d.email), phone: s(d.phone), address: s(d.address), workingHours: s(d.workingHours),
    socialLinks: { ...(d.socialLinks ?? {}) },
    seoTitle: s(d.seoTitle), seoDescription: s(d.seoDescription), seoKeywords: s(d.seoKeywords),
    allowIndexing: d.allowIndexing !== false, socialImageUrl: s(d.socialImageUrl),
    logoUrl: s(d.logoUrl), faviconUrl: s(d.faviconUrl),
    notificationPrefs: {
      contactForm: d.notificationPrefs?.contactForm !== false,
      pledges: d.notificationPrefs?.pledges !== false,
      donationEnquiries: d.notificationPrefs?.donationEnquiries !== false,
    },
  };
}

function validate(f: Form): Record<string, string> {
  const e: Record<string, string> = {};
  if (!f.organisationName.trim()) e.organisationName = "Enter the website name.";
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email address.";
  for (const { key, label } of SOCIAL) {
    const v = f.socialLinks[key]?.trim();
    if (v && !/^https?:\/\/\S+\.\S+/.test(v)) e[`social.${key}`] = `Enter the full ${label} link, starting with https://`;
  }
  for (const k of ["logoUrl", "faviconUrl", "socialImageUrl"] as const) {
    const v = f[k].trim();
    if (v && !v.startsWith("/") && !/^https?:\/\//.test(v)) e[k] = "Use an uploaded image, a link starting with https:// or a path starting with /.";
  }
  if (f.seoDescription.length > 500) e.seoDescription = "Keep it under 500 characters.";
  return e;
}

/** Which section each field lives in, so a validation error can open it. */
const FIELD_SECTION: Record<string, Section> = {
  organisationName: "general", email: "contact", logoUrl: "appearance", faviconUrl: "appearance", socialImageUrl: "seo", seoDescription: "seo",
};

export default function SettingsPage() {
  const toast = useToast();
  const [section, setSection] = useState<Section>("general");
  const [form, setForm] = useState<Form | null>(null);
  const [meta, setMeta] = useState<any>(null);
  const [saved, setSaved] = useState<string>("");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const load = () => {
    setError("");
    settingsApi.get()
      .then((d) => { const f = toForm(d); setForm(f); setSaved(JSON.stringify(f)); setMeta(d); })
      .catch((e) => setError(errorText(e, "Settings couldn't be loaded.")));
  };
  useEffect(load, []);

  const dirty = !!form && JSON.stringify(form) !== saved;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  async function save() {
    if (!form) return;
    const errs = validate(form);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      setSection(first.startsWith("social.") ? "social" : FIELD_SECTION[first] ?? section);
      toast("error", "Please fix the highlighted fields.");
      return;
    }
    setSaving(true);
    const socialLinks = Object.fromEntries(Object.entries(form.socialLinks).map(([k, v]) => [k, v.trim()]).filter(([, v]) => v));
    try {
      const d = await settingsApi.update({
        ...form,
        organisationName: form.organisationName.trim(),
        focusAreas: form.focusAreas.map((x) => x.trim()).filter(Boolean),
        socialLinks,
      });
      const f = toForm({ ...meta, ...d });
      setForm(f);
      setSaved(JSON.stringify(f));
      toast("success", "Settings saved.");
    } catch (e) {
      toast("error", errorText(e, "Settings couldn't be saved."));
    } finally {
      setSaving(false);
    }
  }

  const current = SECTIONS.find((x) => x.id === section)!;

  return (
    <div className="max-w-[1300px]">
      <PageTitle
        title="Settings"
        description="Manage your website, organisation and system settings."
        actions={<Btn icon={Save} onClick={save} loading={saving} disabled={!form || !dirty}>Save Changes</Btn>}
      />
      {error ? (
        <ErrorBlock message={error} onRetry={load} />
      ) : !form ? (
        <div className={card}><SkeletonRows rows={6} /></div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <nav aria-label="Settings sections" className={`${card} h-fit p-2`}>
            <ul className="flex gap-1 overflow-x-auto lg:flex-col">
              {SECTIONS.map((x) => {
                const on = x.id === section;
                return (
                  <li key={x.id} className="shrink-0">
                    <button
                      type="button"
                      aria-current={on ? "true" : undefined}
                      onClick={() => setSection(x.id)}
                      className={`flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green ${
                        on ? "bg-[#DDF3D0] text-seda-forest" : "text-seda-dark/80 hover:bg-seda-off"
                      }`}
                    >
                      <x.icon className="h-4 w-4 shrink-0" /> {x.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <section className={`${card} p-5 sm:p-6`} aria-labelledby="section-title">
            <div className="mb-5 border-b border-seda-grey pb-4">
              <h2 id="section-title" className="font-serif text-xl font-bold text-seda-forest">{current.label} Settings</h2>
              <p className="mt-1 text-sm text-stone-600">{current.description}</p>
            </div>

            {section === "general" && (
              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-4">
                  <FormField label="Website name" required error={errors.organisationName}>
                    {(id) => <input id={id} value={form.organisationName} maxLength={200} onChange={(e) => set("organisationName", e.target.value)} className={inputClass} />}
                  </FormField>
                  <FormField label="Short name" hint="e.g. SEDA">{(id) => <input id={id} value={form.shortName} maxLength={100} onChange={(e) => set("shortName", e.target.value)} className={inputClass} />}</FormField>
                  <FormField label="Tagline">{(id) => <input id={id} value={form.tagline} maxLength={300} onChange={(e) => set("tagline", e.target.value)} className={inputClass} />}</FormField>
                  <FormField label="Website description" hint="A sentence or two about the website.">
                    {(id) => <textarea id={id} rows={4} value={form.description} maxLength={2000} onChange={(e) => set("description", e.target.value)} className={inputClass} />}
                  </FormField>
                </div>
                <div className="space-y-5">
                  <ImageField label="Website logo" value={form.logoUrl} onChange={(v) => set("logoUrl", v)} error={errors.logoUrl} hint="PNG, JPG or WebP, up to 10 MB." />
                  <ImageField label="Favicon" value={form.faviconUrl} onChange={(v) => set("faviconUrl", v)} error={errors.faviconUrl} hint="A small square image, e.g. 512 × 512 PNG." small />
                </div>
              </div>
            )}

            {section === "organisation" && (
              <div className="space-y-4">
                <p className="rounded-xl bg-seda-off px-4 py-3 text-sm text-stone-600">The organisation&rsquo;s name is set under General.</p>
                <FormField label="About the organisation">{(id) => <textarea id={id} rows={5} value={form.about} maxLength={10000} onChange={(e) => set("about", e.target.value)} className={inputClass} />}</FormField>
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField label="Vision">{(id) => <textarea id={id} rows={3} value={form.vision} maxLength={2000} onChange={(e) => set("vision", e.target.value)} className={inputClass} />}</FormField>
                  <FormField label="Mission">{(id) => <textarea id={id} rows={3} value={form.mission} maxLength={2000} onChange={(e) => set("mission", e.target.value)} className={inputClass} />}</FormField>
                </div>
                <ListEditor
                  label="Official focus areas"
                  items={form.focusAreas}
                  onChange={(v) => set("focusAreas", v)}
                  placeholder="e.g. Agriculture"
                  suggestion={form.focusAreas.length === 0 ? { label: "Use the website's focus areas", items: WEBSITE_FOCUS_AREAS } : undefined}
                />
              </div>
            )}

            {section === "contact" && (
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="Official email" error={errors.email}>{(id) => <input id={id} type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={inputClass} placeholder="Not set" />}</FormField>
                <FormField label="Phone number">{(id) => <input id={id} type="tel" value={form.phone} maxLength={50} onChange={(e) => set("phone", e.target.value)} className={inputClass} placeholder="Not set" />}</FormField>
                <FormField label="Office address">{(id) => <textarea id={id} rows={3} value={form.address} maxLength={500} onChange={(e) => set("address", e.target.value)} className={inputClass} placeholder="Not set" />}</FormField>
                <FormField label="Working hours" hint="e.g. Monday to Friday, 9:00 to 17:00">{(id) => <input id={id} value={form.workingHours} maxLength={200} onChange={(e) => set("workingHours", e.target.value)} className={inputClass} placeholder="Not set" />}</FormField>
              </div>
            )}

            {section === "social" && (
              <div className="grid gap-4 md:grid-cols-2">
                {SOCIAL.map(({ key, label }) => (
                  <FormField key={key} label={label} error={errors[`social.${key}`]}>
                    {(id) => (
                      <input id={id} type="url" value={form.socialLinks[key] ?? ""} placeholder="Not set"
                        onChange={(e) => set("socialLinks", { ...form.socialLinks, [key]: e.target.value })} className={inputClass} />
                    )}
                  </FormField>
                ))}
                <p className="text-sm text-stone-500 md:col-span-2">Leave a field empty if SEDA doesn&rsquo;t have that account.</p>
              </div>
            )}

            {section === "seo" && (
              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-4">
                  <FormField label="Default SEO title" hint="Shown in search results when a page has no title of its own.">
                    {(id) => <input id={id} value={form.seoTitle} maxLength={200} onChange={(e) => set("seoTitle", e.target.value)} className={inputClass} />}
                  </FormField>
                  <FormField label="Meta description" error={errors.seoDescription} hint={`${form.seoDescription.length}/500 characters. About 150 to 160 is ideal.`}>
                    {(id) => <textarea id={id} rows={3} value={form.seoDescription} maxLength={500} onChange={(e) => set("seoDescription", e.target.value)} className={inputClass} />}
                  </FormField>
                  <FormField label="Keywords" hint="Comma-separated.">{(id) => <input id={id} value={form.seoKeywords} maxLength={500} onChange={(e) => set("seoKeywords", e.target.value)} className={inputClass} />}</FormField>
                  <Toggle label="Allow search engines to index the website" checked={form.allowIndexing} onChange={(v) => set("allowIndexing", v)}
                    hint="Turn off only while the site is not ready to be found." />
                </div>
                <ImageField label="Social sharing image" value={form.socialImageUrl} onChange={(v) => set("socialImageUrl", v)} error={errors.socialImageUrl}
                  hint="Shown when a page is shared on social media. 1200 × 630 works best." />
              </div>
            )}

            {section === "appearance" && (
              <div className="space-y-6">
                <div className="grid gap-5 md:grid-cols-2">
                  <ImageField label="Website logo" value={form.logoUrl} onChange={(v) => set("logoUrl", v)} error={errors.logoUrl} />
                  <ImageField label="Favicon" value={form.faviconUrl} onChange={(v) => set("faviconUrl", v)} error={errors.faviconUrl} small />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-seda-dark">Brand colours</h3>
                  <p className="mt-1 text-sm text-stone-600">The website and CMS use SEDA&rsquo;s brand palette. Colours are part of the website design and can&rsquo;t be changed here.</p>
                  <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[["Deep Forest Green", "#063B2B"], ["Secondary Green", "#0B4935"], ["Vibrant Lime", "#8FEA20"], ["Brand Green", "#19A65A"]].map(([n, c]) => (
                      <li key={c} className="flex items-center gap-2 rounded-xl border border-seda-grey p-2 text-xs">
                        <span className="h-8 w-8 shrink-0 rounded-lg ring-1 ring-black/10" style={{ background: c }} />
                        <span><span className="block font-semibold text-seda-dark">{n}</span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {section === "email" && (
              <div className="space-y-5">
                {meta?.emailStatus?.configured ? (
                  <p className="flex items-start gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-seda-forest">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>Email sending is set up{meta.emailStatus.fromAddress ? ` and sends from ${meta.emailStatus.fromAddress}` : ""}.{" "}
                      {meta.emailStatus.notifyAddress ? `Notifications go to ${meta.emailStatus.notifyAddress}.` : "No notification address is set (CONTACT_NOTIFY_EMAIL); notifications go to the sending address."}</span>
                  </p>
                ) : (
                  <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>Email sending isn&rsquo;t set up yet, so no notifications or replies are sent. A developer needs to add the info@sedaafricafoundation.org mailbox password (SMTP_PASSWORD) to the server settings.</span>
                  </p>
                )}
                <fieldset className="space-y-3">
                  <legend className="mb-2 text-sm font-semibold text-seda-dark">Email staff when…</legend>
                  <Toggle label="A contact form message arrives" checked={form.notificationPrefs.contactForm} onChange={(v) => set("notificationPrefs", { ...form.notificationPrefs, contactForm: v })} />
                  <Toggle label="A donation enquiry arrives" checked={form.notificationPrefs.donationEnquiries} onChange={(v) => set("notificationPrefs", { ...form.notificationPrefs, donationEnquiries: v })} />
                  <Toggle label="Someone makes a pledge" checked={form.notificationPrefs.pledges} onChange={(v) => set("notificationPrefs", { ...form.notificationPrefs, pledges: v })} />
                </fieldset>
              </div>
            )}

            {section === "security" && (
              <div className="space-y-5 text-sm text-stone-700">
                <div className="rounded-xl border border-seda-grey p-4">
                  <h3 className="font-semibold text-seda-dark">Password management</h3>
                  <p className="mt-1">Passwords must be at least 8 characters and are stored encrypted. Change your own password from <Link href="/account#security" className="font-semibold text-seda-forest underline">My Account</Link>; administrators can set a new password for others on the <Link href="/users" className="font-semibold text-seda-forest underline">Admins</Link> page.</p>
                </div>
                <div className="rounded-xl border border-seda-grey p-4">
                  <h3 className="font-semibold text-seda-dark">Sessions</h3>
                  <p className="mt-1">
                    Sign-in sessions use secure, HTTP-only cookies. The access cookie lasts {meta?.security?.accessTokenLifetime ?? "15m"} and is renewed
                    automatically; staff are signed out after {meta?.security?.refreshTokenLifetime ?? "7d"} without activity, or when they log out.
                  </p>
                </div>
                <div className="rounded-xl border border-seda-grey p-4">
                  <h3 className="font-semibold text-seda-dark">Sign-in protection</h3>
                  <p className="mt-1">
                    After {meta?.security?.maxFailedLogins ?? 5} wrong passwords, an account is locked for {meta?.security?.lockMinutes ?? 15} minutes.
                    Every change in the CMS is recorded in the <Link href="/audit-logs" className="font-semibold text-seda-forest underline">audit log</Link>.
                  </p>
                </div>
                <p className="text-xs text-stone-500">These limits are set in the server configuration.</p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-seda-grey pt-4">
              {dirty && <span className="text-sm text-amber-700">You have unsaved changes.</span>}
              <Btn variant="secondary" disabled={!dirty || saving} onClick={() => { setForm(JSON.parse(saved)); setErrors({}); }}>Discard</Btn>
              <Btn icon={Save} onClick={save} loading={saving} disabled={!dirty}>Save Changes</Btn>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="h-6 w-11 rounded-full bg-stone-300 transition-colors peer-checked:bg-seda-green peer-focus-visible:ring-2 peer-focus-visible:ring-seda-green peer-focus-visible:ring-offset-2" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
      <span>
        <span className="block text-sm font-medium text-seda-dark">{label}</span>
        {hint && <span className="block text-xs text-stone-500">{hint}</span>}
      </span>
    </label>
  );
}

function ImageField({ label, value, onChange, hint, error, small }: { label: string; value: string; onChange: (v: string) => void; hint?: string; error?: string; small?: boolean }) {
  const toast = useToast();
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function upload(f?: File) {
    if (!f) return;
    if (!/^image\/(png|jpeg|webp|gif|avif)$/.test(f.type)) return toast("error", "Choose a PNG, JPG, WebP, GIF or AVIF image.");
    if (f.size > 10 * 1024 * 1024) return toast("error", "Images must be 10 MB or smaller.");
    setBusy(true);
    try {
      const m = await mediaApi.upload(f, { altText: label });
      onChange(m.url);
    } catch (e) {
      toast("error", errorText(e, "The image couldn't be uploaded."));
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  }
  return (
    <FormField label={label} error={error} hint={hint}>
      {(id) => (
        <div className="space-y-2">
          <div className={`flex items-center justify-center rounded-xl border border-dashed border-seda-grey bg-seda-off ${small ? "h-24" : "h-36"}`}>
            {value ? <img src={value} alt={`${label} preview`} className={`object-contain ${small ? "h-14 w-14" : "max-h-28 max-w-[85%]"}`} /> : <span className="text-sm text-stone-500">No image set</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Btn variant="secondary" size="sm" icon={Upload} loading={busy} onClick={() => file.current?.click()}>{value ? "Change" : "Upload"}</Btn>
            {value && <Btn variant="ghost" size="sm" icon={X} className="text-red-700" onClick={() => onChange("")}>Remove</Btn>}
            <input ref={file} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
          </div>
          <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} placeholder="…or paste an image link" />
        </div>
      )}
    </FormField>
  );
}

function ListEditor({ label, items, onChange, placeholder, suggestion }: { label: string; items: string[]; onChange: (v: string[]) => void; placeholder: string; suggestion?: { label: string; items: string[] } }) {
  const [draft, setDraft] = useState("");
  const add = () => { const v = draft.trim(); if (v && !items.includes(v)) onChange([...items, v]); setDraft(""); };
  return (
    <FormField label={label}>
      {(id) => (
        <div>
          <ul className="mb-2 flex flex-wrap gap-2">
            {items.map((it) => (
              <li key={it} className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF3D0] px-3 py-1 text-sm text-seda-forest">
                {it}
                <button type="button" aria-label={`Remove ${it}`} onClick={() => onChange(items.filter((x) => x !== it))} className="rounded-full hover:text-red-700"><X className="h-3.5 w-3.5" /></button>
              </li>
            ))}
            {items.length === 0 && <li className="text-sm text-stone-500">None added.</li>}
          </ul>
          <div className="flex gap-2">
            <input id={id} value={draft} placeholder={placeholder} maxLength={100} onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} className={inputClass} />
            <Btn variant="secondary" icon={Plus} onClick={add}>Add</Btn>
          </div>
          {suggestion && <button type="button" onClick={() => onChange(suggestion.items)} className="mt-2 text-sm font-semibold text-seda-forest underline">{suggestion.label}</button>}
        </div>
      )}
    </FormField>
  );
}
