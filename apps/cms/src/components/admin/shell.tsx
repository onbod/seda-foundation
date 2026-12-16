"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  Home, Newspaper, UsersRound, Mail, HandCoins, HandHeart, Images, UserCog, Settings,
  LogOut, Menu, X, Bell, ChevronDown, ExternalLink, UserRound, KeyRound, PanelLeftClose, PanelLeftOpen,
  type LucideIcon,
} from "lucide-react";
import { BarChart3 } from "lucide-react";
import { authApi, dashboardApi } from "@/lib/admin-api";
import { endDemoSession, getDemoUser } from "@/lib/demo";
import { ADMIN_ROLES, ENQUIRY_ROLES, FINANCE_ROLES, SITE_URL, canOpen, hasRole } from "@/lib/site";
import { BASE_PATH } from "@/lib/api";
import { BrandLoader } from "@/components/admin/brand-loader";
import { FeedbackProvider } from "@/components/admin/kit";
import type { UserDto } from "@dbc/types";

interface NavLink { href: string; label: string; roles?: readonly string[] }
interface NavEntry extends NavLink { icon: LucideIcon; children?: NavLink[] }

const NAV: NavEntry[] = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/news", label: "News & Updates", icon: Newspaper },
  { href: "/users", label: "Admins", icon: UserCog, roles: ADMIN_ROLES },
  { href: "/donations", label: "Donations", icon: HandCoins, roles: FINANCE_ROLES },
  { href: "/contact", label: "Messages", icon: Mail, roles: ENQUIRY_ROLES },
  { href: "/pledges", label: "Pledges", icon: HandHeart, roles: FINANCE_ROLES },
  { href: "/board-members", label: "Board Members", icon: UsersRound },
  { href: "/gallery", label: "Gallery", icon: Images },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings, roles: ADMIN_ROLES },
];

const COLLAPSE_KEY = "seda-cms-sidebar-collapsed";

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(href + "/");

// ─── Signed-in user, for pages (e.g. the dashboard greeting) ────────────────

const AdminUserContext = createContext<UserDto | null>(null);
export const useAdminUser = () => useContext(AdminUserContext);

/** The SEDA seal and wordmark, as on the sign-in screen. */
function Logo({ compact }: { compact: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <img src={`${BASE_PATH}/brand/seda-icon-512.png`} alt="" width={512} height={501} className="h-10 w-auto shrink-0" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-serif text-[1.6rem] font-extrabold tracking-tight text-white">
            SED<span className="text-seda-lime">A</span>
          </span>
          <span className="mt-1 text-[0.55rem] font-bold uppercase tracking-[0.38em] text-seda-lime">Foundation</span>
        </span>
      )}
    </span>
  );
}

function Sidebar({
  nav, pathname, compact, onNavigate, badges,
}: {
  nav: NavEntry[]; pathname: string; compact: boolean; onNavigate: () => void; badges: Record<string, number>;
}) {
  // Groups open by default when they hold the current page; the user can toggle them.
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const groupOpen = (e: NavEntry) =>
    openGroups[e.label] ?? (e.children ?? []).some((c) => isActive(pathname, c.href));

  const itemClass = (active: boolean) =>
    `group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[0.95rem] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-lime ${
      compact ? "justify-center" : ""
    } ${active ? "bg-seda-lime text-seda-dark shadow-sm" : "text-white/85 hover:bg-white/10 hover:text-white"}`;

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-seda-forest">
      <div className={`relative z-10 pb-5 pt-6 ${compact ? "px-3 text-center" : "px-6"}`}>
        <Link href="/dashboard" onClick={onNavigate} className={`inline-flex ${compact ? "justify-center" : ""}`} aria-label="SEDA Foundation CMS dashboard">
          <Logo compact={compact} />
        </Link>
        {!compact && <p className="mt-3 text-sm font-medium text-white/80">CMS Administration</p>}
      </div>

      <nav className="relative z-10 flex-1 overflow-y-auto px-3 pb-6" aria-label="CMS">
        <ul className="space-y-1">
          {nav.map((entry, i) => {
            const children = entry.children;
            const childActive = children?.some((c) => isActive(pathname, c.href)) ?? false;
            const active = children ? childActive : isActive(pathname, entry.href);
            const badge = badges[entry.href] ?? 0;
            const divider = entry.label === "Programmes" && !compact;

            // Collapsed sidebar: every entry is a single icon link (groups go to their first page).
            if (!children || compact) {
              const href = children?.[0]?.href ?? entry.href;
              return (
                <li key={entry.label} className={divider || (compact && i > 0 && entry.label === "Programmes") ? "mt-2 border-t border-white/10 pt-2" : ""}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    title={compact ? entry.label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={itemClass(active)}
                  >
                    <span className="relative">
                      <entry.icon className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                      {compact && badge > 0 && (
                        <span className="absolute -right-2.5 -top-2 min-w-[1.1rem] rounded-full bg-red-500 px-1 text-center text-[0.65rem] font-bold leading-[1.1rem] text-white ring-2 ring-seda-forest">
                          {badge > 99 ? "99+" : badge}
                        </span>
                      )}
                    </span>
                    {!compact && <span className="flex-1">{entry.label}</span>}
                    {!compact && badge > 0 && (
                      <span className="min-w-[1.5rem] rounded-full bg-red-500 px-1.5 py-0.5 text-center text-xs font-bold text-white">
                        {badge > 99 ? "99+" : badge}
                      </span>
                    )}
                    {badge > 0 && <span className="sr-only">({badge} new)</span>}
                  </Link>
                </li>
              );
            }

            const open = groupOpen(entry);
            const id = `nav-group-${i}`;
            return (
              <li key={entry.label} className={divider ? "mt-2 border-t border-white/10 pt-2" : ""}>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={id}
                  onClick={() => setOpenGroups((g) => ({ ...g, [entry.label]: !open }))}
                  className={`${itemClass(false)} ${childActive && !open ? "text-white" : ""}`}
                >
                  <entry.icon className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                  <span className="flex-1 text-left">{entry.label}</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
                </button>
                {open && (
                  <ul id={id} className="mb-1 mt-1 space-y-0.5 pl-11">
                    {children.map((c) => {
                      const on = isActive(pathname, c.href);
                      return (
                        <li key={c.href}>
                          <Link
                            href={c.href}
                            onClick={onNavigate}
                            aria-current={on ? "page" : undefined}
                            className={`relative block rounded-lg px-3 py-1.5 text-sm transition-colors before:absolute before:-left-3 before:top-1/2 before:h-1.5 before:w-1.5 before:-translate-y-1/2 before:rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-lime ${
                              on
                                ? "bg-white/10 font-semibold text-seda-lime before:bg-seda-lime"
                                : "text-white/75 before:bg-white/40 hover:bg-white/5 hover:text-white"
                            }`}
                          >
                            {c.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Landscape from the sign-in screen, faded into the sidebar. */}
      {!compact && (
        <div aria-hidden="true" className="pointer-events-none relative h-40 shrink-0 [@media(max-height:920px)]:hidden">
          <img src={`${BASE_PATH}/brand/login-landscape.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover object-bottom opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-b from-seda-forest via-seda-forest/40 to-transparent" />
        </div>
      )}
    </div>
  );
}

/** Closes a popover on outside click or Escape. */
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open, close]);
  return ref;
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "?";
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserDto | null>(null);
  const [checked, setChecked] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [counts, setCounts] = useState<{ unread: number; pledges: number; donations: number } | null>(null);

  useEffect(() => {
    try { setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1"); } catch { /* storage blocked */ }
  }, []);

  useEffect(() => {
    const demo = getDemoUser();
    if (demo) {
      setUser(demo);
      setChecked(true);
      return;
    }
    authApi.me()
      .then(setUser)
      .catch(() => router.replace("/login"))
      .finally(() => setChecked(true));
  }, [router]);

  // Unread enquiries and new pledges for the notification bell; refreshed on navigation.
  useEffect(() => {
    if (!user || getDemoUser()) return;
    dashboardApi.summary()
      .then((s) => setCounts({ unread: s.stats.enquiries.unread, pledges: s.stats.enquiries.newPledges, donations: s.stats.donations.pending }))
      .catch(() => setCounts(null));
  }, [user, pathname]);

  // Close the drawer and menus on navigation.
  useEffect(() => { setDrawer(false); setProfileOpen(false); setBellOpen(false); }, [pathname]);

  const closeProfile = useCallback(() => setProfileOpen(false), []);
  const closeBell = useCallback(() => setBellOpen(false), []);
  const profileRef = useDismiss(profileOpen, closeProfile);
  const bellRef = useDismiss(bellOpen, closeBell);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawer(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawer]);

  function toggleCollapsed() {
    setCollapsed((c) => {
      try { localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1"); } catch { /* ignore */ }
      return !c;
    });
  }

  async function logout() {
    if (getDemoUser()) {
      endDemoSession();
      router.replace("/login");
      return;
    }
    await authApi.logout().catch(() => {});
    router.replace("/login");
  }

  if (!checked) return <BrandLoader label="Loading the CMS…" />;
  if (!user) return null;

  // Hide what the user's roles can't open; the API enforces the same rules.
  const allowed = (l: NavLink) => hasRole(user.roles, l.roles) && canOpen(user.roles, l.href);
  const nav = NAV.filter((e) => (e.children ? hasRole(user.roles, e.roles) : allowed(e)))
    .map((e) => (e.children ? { ...e, children: e.children.filter(allowed) } : e))
    .filter((e) => !e.children || e.children.length > 0);

  const canEnquiries = hasRole(user.roles, ENQUIRY_ROLES);
  const canPledges = hasRole(user.roles, FINANCE_ROLES);
  const unread = canEnquiries ? counts?.unread ?? 0 : 0;
  const newPledges = canPledges ? counts?.pledges ?? 0 : 0;
  const pendingDonations = canPledges ? counts?.donations ?? 0 : 0;
  const alerts = unread + newPledges + pendingDonations;
  const badges: Record<string, number> = { "/contact": unread, "/pledges": newPledges, "/donations": pendingDonations };
  const roleLabel = user.roles.map((r) => r.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase())).join(", ");

  return (
    <AdminUserContext.Provider value={user}>
      <div className="min-h-screen bg-seda-off">
        <a href="#main" className="sr-only z-[60] rounded-md bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>

        {/* Desktop sidebar */}
        <aside className={`fixed inset-y-0 left-0 z-40 hidden transition-[width] duration-200 lg:block ${collapsed ? "w-20" : "w-72"}`}>
          <Sidebar nav={nav} pathname={pathname} compact={collapsed} onNavigate={() => {}} badges={badges} />
        </aside>

        {/* Mobile and tablet drawer */}
        {drawer && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
            <div className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">
              <Sidebar nav={nav} pathname={pathname} compact={false} onNavigate={() => setDrawer(false)} badges={badges} />
              <button
                onClick={() => setDrawer(false)}
                className="absolute right-3 top-3 rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </aside>
          </div>
        )}

        <div className={`transition-[padding] duration-200 ${collapsed ? "lg:pl-20" : "lg:pl-72"}`}>
          <header className="sticky top-0 z-30 flex h-[4.25rem] items-center gap-2 border-b border-seda-grey bg-white px-3 sm:gap-3 sm:px-6">
            <button
              className="rounded-lg p-2 text-seda-forest hover:bg-seda-off lg:hidden"
              onClick={() => setDrawer(true)}
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
            <button
              className="hidden rounded-lg p-2 text-seda-forest hover:bg-seda-off lg:inline-flex"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-pressed={collapsed}
            >
              {collapsed ? <PanelLeftOpen className="h-6 w-6" /> : <PanelLeftClose className="h-6 w-6" />}
            </button>

            <div className="flex-1" />

            <a
              href={SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-seda-forest/70 px-3 py-2 text-sm font-semibold text-seda-forest transition-colors hover:bg-seda-forest hover:text-white sm:px-4"
            >
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">View Website</span>
            </a>

            {/* Notifications */}
            <div ref={bellRef} className="relative">
              <button
                onClick={() => setBellOpen((o) => !o)}
                aria-expanded={bellOpen}
                aria-haspopup="true"
                aria-label={alerts > 0 ? `Notifications, ${alerts} new` : "Notifications"}
                className="relative rounded-xl p-2.5 text-seda-forest hover:bg-seda-off"
              >
                <Bell className="h-5 w-5" />
                {alerts > 0 && (
                  <span className="absolute right-0.5 top-0.5 min-w-[1.25rem] rounded-full bg-red-500 px-1 text-center text-[0.7rem] font-bold leading-5 text-white ring-2 ring-white">
                    {alerts > 99 ? "99+" : alerts}
                  </span>
                )}
              </button>
              {bellOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-seda-grey bg-white p-2 shadow-lg">
                  <p className="px-3 py-2 font-serif text-sm font-bold text-seda-forest">Notifications</p>
                  {counts === null && !getDemoUser() ? (
                    <p className="px-3 py-3 text-sm text-stone-500">Notifications are unavailable right now.</p>
                  ) : alerts === 0 ? (
                    <p className="px-3 py-3 text-sm text-stone-500">You&rsquo;re all caught up.</p>
                  ) : (
                    <ul>
                      {unread > 0 && (
                        <li>
                          <Link href="/contact" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-seda-off">
                            <Mail className="h-4 w-4 text-seda-green" />
                            {unread} unread {unread === 1 ? "enquiry" : "enquiries"}
                          </Link>
                        </li>
                      )}
                      {newPledges > 0 && (
                        <li>
                          <Link href="/pledges" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-seda-off">
                            <HandHeart className="h-4 w-4 text-seda-green" />
                            {newPledges} new {newPledges === 1 ? "pledge" : "pledges"}
                          </Link>
                        </li>
                      )}
                      {pendingDonations > 0 && (
                        <li>
                          <Link href="/donations" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-seda-off">
                            <HandCoins className="h-4 w-4 text-seda-green" />
                            {pendingDonations} new donation {pendingDonations === 1 ? "enquiry" : "enquiries"}
                          </Link>
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Profile */}
            <div ref={profileRef} className="relative border-l border-seda-grey pl-2 sm:pl-3">
              <button
                onClick={() => setProfileOpen((o) => !o)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="flex items-center gap-3 rounded-xl p-1 pr-2 hover:bg-seda-off"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-seda-forest text-sm font-bold text-white">
                  {initials(user.name)}
                </span>
                <span className="hidden text-left md:block">
                  <span className="block max-w-[12rem] truncate text-sm font-semibold text-seda-dark">{user.name}</span>
                  <span className="block max-w-[12rem] truncate text-xs text-stone-500">{roleLabel}</span>
                </span>
                <ChevronDown className={`hidden h-4 w-4 text-stone-500 transition-transform md:block ${profileOpen ? "rotate-180" : ""}`} />
              </button>
              {profileOpen && (
                <div role="menu" className="absolute right-0 mt-2 w-60 rounded-2xl border border-seda-grey bg-white p-2 shadow-lg">
                  <div className="border-b border-seda-grey px-3 pb-3 pt-2">
                    <p className="truncate text-sm font-semibold text-seda-dark">{user.name}</p>
                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                  </div>
                  <Link role="menuitem" href="/account" className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-stone-700 hover:bg-seda-off">
                    <UserRound className="h-4 w-4" /> My Profile
                  </Link>
                  <Link role="menuitem" href="/account#security" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-stone-700 hover:bg-seda-off">
                    <KeyRound className="h-4 w-4" /> Account Settings
                  </Link>
                  <button role="menuitem" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-700 hover:bg-red-50">
                    <LogOut className="h-4 w-4" /> Log out
                  </button>
                </div>
              )}
            </div>
          </header>
          <main id="main" className="p-4 sm:p-6 lg:p-8">
            {canOpen(user.roles, pathname) ? (
              <FeedbackProvider>{children}</FeedbackProvider>
            ) : (
              // A page outside the user's roles: say so, instead of a page full of failed requests.
              <div className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center">
                <h1 className="font-serif text-xl font-bold text-[#063B2B]">You don&rsquo;t have access to this section</h1>
                <p className="mt-2 text-sm text-stone-600">Ask an administrator if you need it for your work.</p>
                <Link href="/dashboard" className="mt-5 inline-flex rounded-lg bg-[#063B2B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B4935]">
                  Back to dashboard
                </Link>
              </div>
            )}
          </main>
        </div>
      </div>
    </AdminUserContext.Provider>
  );
}
