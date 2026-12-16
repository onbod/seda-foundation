"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText, Newspaper, UsersRound, Mail, ChevronRight, ArrowUp, Calendar, Eye, Users, Clock,
  BarChart3, FilePlus2, ImagePlus, UserPlus, PenSquare, Trash2, Upload, Settings, Sprout,
  GraduationCap, Zap, HeartHandshake, HandCoins, Activity, RefreshCw, type LucideIcon,
} from "lucide-react";
import { dashboardApi, type ActivityItem, type DashboardStats } from "@/lib/admin-api";
import { useAdminUser } from "@/components/admin/shell";
import { BrandLoader, SIGNED_IN_FLAG } from "@/components/admin/brand-loader";
import { getDemoUser } from "@/lib/demo";
import { FOCUS_AREAS, canOpen } from "@/lib/site";

const card = "rounded-2xl border border-seda-grey bg-white shadow-[0_1px_3px_rgba(3,39,30,0.06)]";

// ─── Overview statistics ────────────────────────────────────────────────────

const TONES = {
  green: { box: "bg-emerald-50 text-seda-green", wash: "from-emerald-50/70" },
  blue: { box: "bg-sky-50 text-sky-600", wash: "from-sky-50/70" },
  amber: { box: "bg-amber-50 text-amber-600", wash: "from-amber-50/70" },
  violet: { box: "bg-violet-50 text-violet-600", wash: "from-violet-50/70" },
} as const;

function StatTile({
  href, icon: Icon, tone, value, label, note, up,
}: {
  href: string; icon: LucideIcon; tone: keyof typeof TONES; value: string; label: string; note: string; up?: boolean;
}) {
  const t = TONES[tone];
  // Only link to sections this user's role can open.
  const linked = canOpen(useAdminUser()?.roles, href);
  const Box = (linked ? Link : "div") as typeof Link;
  return (
    <Box
      href={linked ? href : (undefined as never)}
      className={`${card} group flex flex-col justify-between bg-gradient-to-br ${t.wash} to-white to-60% p-5 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green`}
    >
      <div className="flex items-start gap-4">
        <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${t.box}`}>
          <Icon className="h-7 w-7" strokeWidth={1.75} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-serif text-3xl font-extrabold leading-none text-seda-dark">{value}</p>
          <p className="mt-1.5 text-[0.95rem] font-medium text-seda-dark/90">{label}</p>
        </div>
        {linked && <ChevronRight className="mt-1 h-5 w-5 text-seda-dark/60 transition-transform group-hover:translate-x-0.5" />}
      </div>
      <p className={`mt-4 flex items-center justify-center gap-1.5 text-sm ${up ? "font-medium text-seda-green" : "text-stone-500"}`}>
        {up && <ArrowUp className="h-4 w-4" />}
        {note}
      </p>
    </Box>
  );
}

function StatSkeleton() {
  return <div className={`${card} h-[9.5rem] animate-pulse bg-white`} aria-hidden="true" />;
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// ─── Recent activity ────────────────────────────────────────────────────────

const KIND_ICON: Record<string, { icon: LucideIcon; tone: string }> = {
  enquiry: { icon: Mail, tone: "bg-emerald-50 text-seda-green" },
  pledge: { icon: HandCoins, tone: "bg-emerald-50 text-seda-green" },
  news: { icon: Newspaper, tone: "bg-sky-50 text-sky-600" },
  story: { icon: FileText, tone: "bg-sky-50 text-sky-600" },
  media: { icon: Upload, tone: "bg-violet-50 text-violet-600" },
  user: { icon: UserPlus, tone: "bg-violet-50 text-violet-600" },
  board_member: { icon: UsersRound, tone: "bg-amber-50 text-amber-600" },
  settings: { icon: Settings, tone: "bg-stone-100 text-stone-600" },
};

function activityIcon(item: ActivityItem) {
  if (item.title.endsWith("deleted")) return { icon: Trash2, tone: "bg-red-50 text-red-600" };
  return KIND_ICON[item.kind] ?? { icon: PenSquare, tone: "bg-amber-50 text-amber-600" };
}

function timeAgo(iso: string) {
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "Just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min${m === 1 ? "" : "s"} ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.round(h / 24);
  if (d === 1) return "Yesterday";
  if (d < 7) return `${d} days ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// ─── Quick actions ──────────────────────────────────────────────────────────

const QUICK_ACTIONS = [
  { href: "/news/new", label: "Publish News", icon: Newspaper, tone: "bg-sky-50 text-sky-600" },
  { href: "/hero-slides/new", label: "Add Hero Slide", icon: FilePlus2, tone: "bg-emerald-50 text-seda-green" },
  { href: "/media", label: "Upload Media", icon: ImagePlus, tone: "bg-violet-50 text-violet-600" },
  { href: "/board-members/new", label: "Add Team Member", icon: UserPlus, tone: "bg-amber-50 text-amber-600" },
];

const FOCUS_ICON: Record<string, LucideIcon> = {
  agriculture: Sprout,
  education: GraduationCap,
  energy: Zap,
  "social-services": HeartHandshake,
};

// ─── Page ───────────────────────────────────────────────────────────────────

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; stats: DashboardStats; activity: ActivityItem[] | null };

export default function DashboardPage() {
  const user = useAdminUser();
  const [state, setState] = useState<State>({ status: "loading" });
  // Straight after sign-in, keep the loader up until the figures arrive.
  const [splash] = useState(() => {
    try {
      return sessionStorage.getItem(SIGNED_IN_FLAG) === "1";
    } catch {
      return false;
    }
  });
  const loaded = state.status !== "loading";
  useEffect(() => {
    if (!loaded) return;
    try {
      sessionStorage.removeItem(SIGNED_IN_FLAG);
    } catch {}
  }, [loaded]);
  const [today, setToday] = useState("");
  const [range, setRange] = useState("30");

  const load = useCallback(() => {
    if (getDemoUser()) {
      setState({ status: "error", message: "Demo sign-in has no access to the database, so live figures can't be shown." });
      return;
    }
    setState({ status: "loading" });
    dashboardApi.summary()
      .then((s) => setState({ status: "ready", stats: s.stats, activity: s.activity }))
      .catch(() => setState({ status: "error", message: "The dashboard figures couldn't be loaded. Check that the API is running, then try again." }));
  }, []);

  useEffect(() => {
    load();
    setToday(new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).replace(",", ","));
  }, [load]);

  const firstName = user?.name.trim().split(/\s+/)[0] ?? "";
  const stats = state.status === "ready" ? state.stats : null;

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      {splash && <BrandLoader label="Loading your dashboard…" done={loaded} />}
      {/* Welcome */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-extrabold tracking-tight text-seda-forest sm:text-3xl">
            Welcome back{firstName ? `, ${firstName}` : ""}
          </h1>
          <p className="mt-1.5 text-[0.95rem] text-stone-600 sm:text-base">
            Manage your content, programmes and organisation information.
          </p>
        </div>
        {today && (
          <p className={`${card} flex items-center gap-3 px-4 py-3 text-sm font-medium text-seda-dark sm:text-base`}>
            <Calendar className="h-5 w-5 text-seda-forest" />
            <time dateTime={new Date().toISOString().slice(0, 10)}>{today}</time>
          </p>
        )}
      </div>

      {state.status === "error" && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
          <span>{state.message}</span>
          {!getDemoUser() && (
            <button onClick={load} className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-semibold hover:bg-amber-100">
              <RefreshCw className="h-4 w-4" /> Try again
            </button>
          )}
        </div>
      )}

      {/* Overview statistics */}
      <section aria-label="Overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {state.status === "loading" ? (
          <>
            <StatSkeleton /><StatSkeleton /><StatSkeleton /><StatSkeleton />
          </>
        ) : (
          <>
            <StatTile
              href="/pages"
              icon={FileText}
              tone="green"
              value={stats ? String(stats.pageContent.heroSlides + stats.pageContent.galleryPhotos) : "–"}
              label="Page Content"
              note={stats ? (stats.pageContent.changedThisWeek > 0 ? `${plural(stats.pageContent.changedThisWeek, "change")} this week` : "No changes this week") : "Unavailable"}
              up={!!stats && stats.pageContent.changedThisWeek > 0}
            />
            <StatTile
              href="/news"
              icon={Newspaper}
              tone="blue"
              value={stats ? String(stats.news.total) : "–"}
              label="News & Updates"
              note={stats ? (stats.news.publishedThisMonth > 0 ? `${stats.news.publishedThisMonth} published this month` : `${stats.news.published} published`) : "Unavailable"}
              up={!!stats && stats.news.publishedThisMonth > 0}
            />
            <StatTile
              href="/board-members"
              icon={UsersRound}
              tone="amber"
              value={stats ? String(stats.board.total) : "–"}
              label="Board Members"
              note={stats ? (stats.board.changedThisWeek > 0 ? `${plural(stats.board.changedThisWeek, "change")} this week` : "No recent changes") : "Unavailable"}
              up={!!stats && stats.board.changedThisWeek > 0}
            />
            <StatTile
              href="/contact"
              icon={Mail}
              tone="violet"
              value={stats ? String(stats.enquiries.unread) : "–"}
              label="New Enquiries"
              note={stats ? (stats.enquiries.thisWeek > 0 ? `${stats.enquiries.thisWeek} received this week` : "None received this week") : "Unavailable"}
              up={!!stats && stats.enquiries.thisWeek > 0}
            />
          </>
        )}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.72fr)]">
        {/* Website analytics */}
        <section className={`${card} p-5 sm:p-6`} aria-labelledby="analytics-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="analytics-title" className="font-serif text-xl font-bold text-seda-forest">Website Overview</h2>
            <label className="sr-only" htmlFor="range">Date range</label>
            <select
              id="range"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              disabled
              title="Available once website analytics is connected"
              className="rounded-xl border border-seda-grey bg-white px-3 py-2 text-sm text-seda-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3 sm:divide-x sm:divide-seda-grey">
            {[
              { icon: Eye, label: "Page Views" },
              { icon: Users, label: "Unique Visitors" },
              { icon: Clock, label: "Avg. Visit Duration" },
            ].map((m) => (
              <div key={m.label} className="flex items-center gap-4 sm:pl-4 sm:first:pl-0">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-seda-green">
                  <m.icon className="h-6 w-6" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="font-serif text-2xl font-extrabold text-stone-300">—</p>
                  <p className="text-sm text-stone-600">{m.label}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex min-h-[14rem] flex-col items-center justify-center rounded-2xl border border-dashed border-seda-grey bg-seda-off px-6 py-8 text-center">
            <BarChart3 className="h-9 w-9 text-seda-green" strokeWidth={1.5} />
            <p className="mt-3 font-serif text-base font-bold text-seda-forest">Website analytics isn&rsquo;t connected yet</p>
            <p className="mt-1 max-w-md text-sm text-stone-600">
              Page views, visitors, visit duration and the traffic trend will appear here once an analytics
              provider is set up for the public website. No figures are shown until real data is available.
            </p>
          </div>
        </section>

        {/* Recent activity */}
        <section className={`${card} p-5 sm:p-6`} aria-labelledby="activity-title">
          <div className="flex items-center justify-between gap-3">
            <h2 id="activity-title" className="font-serif text-xl font-bold text-seda-forest">Recent Activity</h2>
            {state.status === "ready" && state.activity && (
              <Link href="/audit-logs" className="text-sm font-semibold text-seda-forest underline underline-offset-4 hover:text-seda-green">
                View All
              </Link>
            )}
          </div>

          {state.status === "loading" ? (
            <ul className="mt-4 space-y-4" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => <li key={i} className="h-12 animate-pulse rounded-xl bg-seda-off" />)}
            </ul>
          ) : state.status === "error" ? (
            <p className="mt-6 text-sm text-stone-500">Activity is unavailable right now.</p>
          ) : state.activity === null ? (
            <p className="mt-6 text-sm text-stone-500">The activity feed is visible to administrators.</p>
          ) : state.activity.length === 0 ? (
            <div className="mt-6 flex flex-col items-center py-8 text-center">
              <Activity className="h-8 w-8 text-stone-300" />
              <p className="mt-2 text-sm text-stone-500">No activity yet. Changes made in the CMS and new enquiries will appear here.</p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-seda-grey">
              {state.activity.map((item) => {
                const { icon: Icon, tone } = activityIcon(item);
                return (
                  <li key={item.id} className="flex items-start gap-3 py-3">
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-seda-dark">{item.title}</p>
                      <p className="truncate text-[0.8rem] text-stone-500">
                        {[item.detail, item.actor && `by ${item.actor}`].filter(Boolean).join(" · ") || " "}
                      </p>
                    </div>
                    <time dateTime={item.at} title={new Date(item.at).toLocaleString("en-GB")} className="shrink-0 text-xs text-stone-500">
                      {timeAgo(item.at)}
                    </time>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.78fr)_minmax(0,1fr)]">
        {/* Quick actions */}
        <section className={`${card} p-5 sm:p-6`} aria-labelledby="quick-title">
          <h2 id="quick-title" className="font-serif text-xl font-bold text-seda-forest">Quick Actions</h2>
          <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {QUICK_ACTIONS.filter((a) => canOpen(user?.roles, a.href)).map((a) => (
              <li key={a.href}>
                <Link href={a.href} className="group flex flex-col items-center gap-3 rounded-2xl p-2 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-green">
                  <span className={`flex h-20 w-20 items-center justify-center rounded-2xl transition-transform group-hover:-translate-y-0.5 ${a.tone}`}>
                    <a.icon className="h-8 w-8" strokeWidth={1.5} />
                  </span>
                  <span className="text-[0.95rem] font-medium leading-snug text-seda-dark">{a.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Focus areas */}
        <section className={`${card} p-5 sm:p-6`} aria-labelledby="focus-title">
          <div className="flex items-center justify-between">
            <h2 id="focus-title" className="font-serif text-xl font-bold text-seda-forest">Focus Areas</h2>
            <Link href="/focus-areas" className="text-sm font-semibold text-seda-forest underline underline-offset-4 hover:text-seda-green">
              Manage
            </Link>
          </div>
          <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            {FOCUS_AREAS.map((f) => {
              const Icon = FOCUS_ICON[f.slug] ?? Sprout;
              return (
                <li key={f.slug} className="overflow-hidden rounded-xl border border-seda-grey bg-white">
                  <img src={f.image} alt={f.alt} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                  <div className="p-3">
                    <Icon className="h-6 w-6 text-seda-green" strokeWidth={1.75} />
                    <p className="mt-1.5 font-serif text-[0.95rem] font-bold leading-tight text-seda-forest">{f.title}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
