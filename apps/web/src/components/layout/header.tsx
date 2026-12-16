"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Menu, X, ChevronDown, ArrowRight } from "lucide-react";

interface NavLink {
  href: string;
  label: string;
}

interface NavColumn {
  heading: string;
  links: NavLink[];
}

interface NavItem {
  href: string;
  label: string;
  intro?: string;
  columns?: NavColumn[];
}

const nav: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  {
    href: "/our-work",
    label: "Focus Areas",
    intro: "SEDA's five focus areas and how we work.",
    columns: [
      {
        heading: "Focus areas",
        links: [
          { href: "/our-work/agriculture", label: "Agriculture" },
          { href: "/our-work/education", label: "Education" },
          { href: "/our-work/energy", label: "Energy" },
          { href: "/our-work/health", label: "Health" },
          { href: "/our-work/social-services", label: "Social Services" },
        ],
      },
      {
        heading: "More",
        links: [
          { href: "/impact", label: "Our Impact" },
          { href: "/stories", label: "Stories" },
          { href: "/donate", label: "Donate" },
        ],
      },
    ],
  },
  { href: "/our-work", label: "Our Approach" },
  { href: "/news", label: "News & Updates" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

/** Section paths that belong to a top-level item but don't share its prefix. */
const SECTION_ALIASES: Record<string, string[]> = {
  "/our-work": ["/impact", "/stories", "/donate"],
};

function inSection(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  const prefixes = [href, ...(SECTION_ALIASES[href] ?? [])];
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

import { ThemeToggle } from "./theme-toggle";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Where the menu panel starts: the header's bottom edge, which is lower
  // while the top contact bar is in view (lg and up, at the top of the page).
  const [menuTop, setMenuTop] = useState<number | undefined>(undefined);
  useLayoutEffect(() => {
    if (open && headerRef.current) setMenuTop(Math.round(headerRef.current.getBoundingClientRect().bottom));
  }, [open]);
  const [mobileOpen, setMobileOpen] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  // Set when Escape returns focus to a trigger, so that focus does not
  // immediately reopen the menu the user just dismissed.
  const suppressFocusOpen = useRef(false);

  // Any navigation closes every menu (covers logo clicks, back/forward, etc.).
  useEffect(() => {
    setOpen(false);
    setActiveMenu(null);
    setMobileOpen(null);
  }, [pathname]);

  // Desktop mega menu: Escape closes it and returns focus to its trigger.
  useEffect(() => {
    if (!activeMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const trigger = headerRef.current?.querySelector<HTMLElement>(`[data-menu-trigger="${activeMenu}"]`);
      setActiveMenu(null);
      suppressFocusOpen.current = true;
      trigger?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeMenu]);

  // Mobile menu: lock page scroll, keep keyboard focus inside the header,
  // close on Escape or when the viewport grows to desktop width.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !headerRef.current) return;
      const items = [...headerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (el) => el.offsetParent !== null,
      );
      if (items.length === 0) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 1280px)");
    const onResize = () => {
      if (mq.matches) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onResize);
    };
  }, [open]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 bg-[#ffffff] shadow-[0_10px_30px_-12px_rgba(6,59,43,0.18)] transition-colors dark:bg-seda-ink dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]"
      onMouseLeave={() => setActiveMenu(null)}
    >
      <div>
        <div className="mx-auto flex h-24 max-w-[90rem] items-center justify-between gap-3 px-4 sm:px-6 lg:px-12">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 sm:gap-3 lg:gap-2 xl:gap-3" aria-label="SEDA Foundation home">
            {/* Seal logo */}
            <Image
              src="/assets/brand/seda-icon-192.png"
              alt=""
              width={192}
              height={188}
              priority
              sizes="64px"
              className="h-12 w-auto sm:h-16 lg:h-12 xl:h-16"
            />
            {/* Wordmark: SEDA with a swoosh, FOUNDATION set small and tracked beneath. */}
            <span className="flex flex-col leading-none">
              <span className="relative inline-block font-serif text-4xl font-extrabold tracking-tight text-seda-deep dark:text-white sm:text-[2.6rem] lg:text-[2.1rem] xl:text-[2.6rem]">
                SED<span className="text-seda-lime [-webkit-text-stroke:1.5px_#063B2B] [paint-order:stroke_fill] dark:[-webkit-text-stroke:0]">A</span>
                <svg className="absolute -bottom-2 left-0 h-3 w-[86%] text-seda-lime" viewBox="0 0 120 14" fill="none" aria-hidden="true">
                  <path d="M2 10C30 14 70 12 118 2C80 8 40 9 2 10z" fill="currentColor" />
                </svg>
              </span>
              <span className="mt-3 flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.42em] text-seda-deep dark:text-seda-lime sm:text-[0.7rem]">
                Foundation
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-2 xl:flex" aria-label="Primary">
            {nav.map((item) => {
              const isActive = item.columns
                ? inSection(pathname, item.href) && pathname !== item.href
                : item.href === "/our-work"
                  ? pathname === "/our-work"
                  : inSection(pathname, item.href);
              const panelId = `mega-${item.href.slice(1)}`;
              return (
                // No `relative` here: the panel is positioned against the
                // header so it spans the full width, but it stays next to its
                // trigger in the DOM so the keyboard tab order is natural.
                <div
                  key={item.label}
                  onMouseEnter={() => setActiveMenu(item.label)}
                  onFocus={() => {
                    if (suppressFocusOpen.current) {
                      suppressFocusOpen.current = false;
                      return;
                    }
                    setActiveMenu(item.label);
                  }}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setActiveMenu((m) => (m === item.label ? null : m));
                    }
                  }}
                >
                  <Link
                    href={item.href}
                    data-menu-trigger={item.label}
                    aria-current={pathname === item.href ? "page" : undefined}
                    aria-controls={item.columns ? panelId : undefined}
                    aria-expanded={item.columns ? activeMenu === item.label : undefined}
                    className={`group/nav relative flex items-center gap-1.5 whitespace-nowrap px-2.5 py-2 text-base font-semibold transition-colors 2xl:px-4 2xl:text-lg ${
                      isActive
                        ? "text-seda-deep dark:text-seda-lime"
                        : "text-seda-deep/80 hover:text-seda-deep dark:text-white dark:hover:text-seda-lime"
                    }`}
                  >
                    {item.label}
                    {item.columns && (
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-4 w-4 transition-transform ${
                          activeMenu === item.label ? "rotate-180" : ""
                        }`}
                      />
                    )}
                    {/* Active page: full lime bar. Others: the bar grows in on hover/focus. */}
                    <span
                      className={`absolute inset-x-3 -bottom-1 h-1 origin-left rounded-full bg-seda-lime transition-transform duration-300 ease-out motion-reduce:transition-none xl:inset-x-4 ${
                        isActive ? "scale-x-100" : "scale-x-0 group-hover/nav:scale-x-100 group-focus-visible/nav:scale-x-100"
                      }`}
                      aria-hidden="true"
                    />
                  </Link>

                  {item.columns && activeMenu === item.label && (
                    <div
                      id={panelId}
                      className="absolute inset-x-0 top-full border-b border-stone-200 bg-[#ffffff] shadow-lg dark:border-white/10 dark:bg-seda-ink"
                    >
                      <div className="mx-auto grid max-w-7xl gap-10 px-8 py-8 lg:grid-cols-[280px_1fr]">
                        <div>
                          <p className="font-serif text-xl text-dbc-green-950 dark:text-white">{item.label}</p>
                          {item.intro && (
                            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-white/70">{item.intro}</p>
                          )}
                          <Link
                            href={item.href}
                            className="mt-4 inline-flex items-center gap-2 py-1 text-sm font-semibold text-seda-deep underline decoration-seda-lime decoration-2 underline-offset-4 hover:decoration-seda-deep dark:text-seda-lime dark:hover:text-white"
                          >
                            Learn more <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </div>

                        <div className={`grid gap-8 ${item.columns.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                          {item.columns.map((col) => (
                            <div key={col.heading}>
                              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-white/50">
                                {col.heading}
                              </p>
                              <ul className="mt-3 space-y-1">
                                {col.links.map((link) => (
                                  <li key={link.href}>
                                    <Link
                                      href={link.href}
                                      aria-current={pathname === link.href ? "page" : undefined}
                                      onClick={() => setActiveMenu(null)}
                                      className={`block rounded px-2 py-1.5 text-sm font-medium transition-colors hover:bg-dbc-green-50 hover:text-dbc-green-800 ${
                                        pathname === link.href ? "bg-dbc-green-50 text-dbc-green-800 dark:bg-white/10 dark:text-seda-lime" : "text-stone-700 dark:text-white/80"
                                      } dark:hover:bg-white/10 dark:hover:text-seda-lime`}
                                    >
                                      {link.label}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 lg:mr-[min(0px,calc(1.5rem_-_(100vw_-_90rem)_/_2))]">
            <ThemeToggle />
            <Link
              href="/donate"
              className="btn btn-primary btn-md hidden sm:inline-flex"
            >
              Donate
            </Link>
            <button
              ref={toggleRef}
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-stone-700 hover:bg-stone-100 dark:text-white dark:hover:bg-white/10 xl:hidden"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile and tablet menu */}
      {open && (
        <nav
          id="mobile-menu"
          style={menuTop !== undefined ? { top: menuTop } : undefined}
          className="fixed inset-x-0 bottom-0 top-24 z-50 flex flex-col overflow-y-auto overscroll-contain bg-[#ffffff] dark:bg-seda-ink px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 xl:hidden"
          aria-label="Mobile"
        >
          <ul className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-1">
            {nav.map((item) => (
              <li key={item.label}>
                {item.columns ? (
                  <>
                    <button
                      type="button"
                      className="flex min-h-[56px] w-full items-center justify-between border-b border-stone-100 px-3 py-3 text-left text-lg font-semibold text-stone-800 hover:bg-stone-50 dark:border-white/10 dark:text-white dark:hover:bg-white/5"
                      onClick={() => setMobileOpen(mobileOpen === item.href ? null : item.href)}
                      aria-expanded={mobileOpen === item.href}
                      aria-controls={`mobile-${item.href.slice(1)}`}
                    >
                      {item.label}
                      <ChevronDown aria-hidden="true" className={`h-5 w-5 text-stone-500 transition-transform ${mobileOpen === item.href ? "rotate-180" : ""}`} />
                    </button>
                    {mobileOpen === item.href && (
                      <div id={`mobile-${item.href.slice(1)}`} className="ml-3 border-l border-stone-200 pl-3">
                        {item.columns.map((col) => (
                          <div key={col.heading} className="py-2">
                            <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-stone-500">
                              {col.heading}
                            </p>
                            <ul>
                              {col.links.map((link) => (
                                <li key={link.href}>
                                  <Link
                                    href={link.href}
                                    aria-current={pathname === link.href ? "page" : undefined}
                                    className={`flex min-h-[44px] items-center rounded-md px-3 py-2 text-base hover:bg-stone-50 hover:text-dbc-green-800 ${
                                      pathname === link.href ? "font-semibold text-dbc-green-800 dark:text-seda-lime" : "text-stone-700 dark:text-white/80"
                                    }`}
                                    onClick={() => setOpen(false)}
                                  >
                                    {link.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    href={item.href}
                    className="block border-b border-stone-100 px-3 py-4 text-lg font-semibold text-stone-800 hover:bg-stone-50 dark:border-white/10 dark:text-white dark:hover:bg-white/5"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          {/* The header hides its Donate button on narrow phones, so offer it here. */}
          <div className="mx-auto mt-6 w-full max-w-2xl sm:hidden">
            <Link href="/donate" className="btn btn-primary btn-lg w-full" onClick={() => setOpen(false)}>
              Donate
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
