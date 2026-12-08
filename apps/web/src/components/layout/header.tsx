"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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
  {
    href: "/our-work",
    label: "What We Do",
    intro: "Explore our programmes and impact.",
    columns: [
      {
        heading: "Our programmes",
        links: [
          { href: "/our-work/education", label: "Education" },
          { href: "/our-work/child-protection", label: "Child Protection" },
          { href: "/our-work/health", label: "Health & Well-being" },
          { href: "/our-work/empowerment", label: "Empowerment" },
          { href: "/our-work/faith", label: "Faith & Unity" },
        ],
      },
      {
        heading: "Our reach",
        links: [
          { href: "/impact", label: "Our Impact" },
        ],
      },
    ],
  },
  {
    href: "/about",
    label: "Who We Are",
  },
  {
    href: "/stories",
    label: "Stories & News",
    intro: "Read the latest stories and updates.",
    columns: [
      {
        heading: "Stories",
        links: [
          { href: "/stories", label: "All Stories" },
        ],
      },
      {
        heading: "News",
        links: [
          { href: "/news", label: "Latest News" },
        ],
      },
    ],
  },
  {
    href: "/get-involved",
    label: "Get Involved",
    intro: "Join our mission by taking action or giving.",
    columns: [
      {
        heading: "Ways to help",
        links: [
          { href: "/donate", label: "Donate" },
          { href: "/child-sponsorship", label: "Child Sponsorship" },
          { href: "/get-involved", label: "Partner With Us" },
          { href: "/contact", label: "Contact Us" },
        ],
      },
    ],
  },
];

/** Section paths that belong to a top-level item but don't share its prefix. */
const SECTION_ALIASES: Record<string, string[]> = {
  "/our-work": ["/impact"],
  "/stories": ["/news"],
  "/get-involved": ["/donate", "/child-sponsorship", "/contact"],
};

function inSection(pathname: string, href: string) {
  const prefixes = [href, ...(SECTION_ALIASES[href] ?? [])];
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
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
    const mq = window.matchMedia("(min-width: 1024px)");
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
      className="sticky top-0 z-50 bg-white"
      onMouseLeave={() => setActiveMenu(null)}
    >
      <div className="border-b border-dbc-earth-100">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Dream Big for Children home">
            <Image src="/images/logo.jpeg" alt="" width={56} height={56} priority className="h-12 w-12 sm:h-14 sm:w-14" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {nav.map((item) => {
              const isActive = inSection(pathname, item.href);
              const panelId = `mega-${item.href.slice(1)}`;
              return (
                // No `relative` here: the panel is positioned against the
                // header so it spans the full width, but it stays next to its
                // trigger in the DOM so the keyboard tab order is natural.
                <div
                  key={item.href}
                  onMouseEnter={() => setActiveMenu(item.href)}
                  onFocus={() => {
                    if (suppressFocusOpen.current) {
                      suppressFocusOpen.current = false;
                      return;
                    }
                    setActiveMenu(item.href);
                  }}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setActiveMenu((m) => (m === item.href ? null : m));
                    }
                  }}
                >
                  <Link
                    href={item.href}
                    data-menu-trigger={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    aria-controls={item.columns ? panelId : undefined}
                    aria-expanded={item.columns ? activeMenu === item.href : undefined}
                    className={`relative flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors xl:px-4 ${
                      activeMenu === item.href || isActive
                        ? "text-dbc-green-800"
                        : "text-stone-700 hover:text-dbc-green-800"
                    }`}
                  >
                    {item.label}
                    {item.columns && (
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-3.5 w-3.5 text-stone-500 transition-transform ${
                          activeMenu === item.href ? "rotate-180" : ""
                        }`}
                      />
                    )}
                    {isActive && (
                      <span className="absolute inset-x-3 -bottom-[13px] h-0.5 bg-dbc-green-700 xl:inset-x-4" aria-hidden="true" />
                    )}
                  </Link>

                  {item.columns && activeMenu === item.href && (
                    <div
                      id={panelId}
                      className="absolute inset-x-0 top-full border-b border-stone-200 bg-white shadow-lg"
                    >
                      <div className="mx-auto grid max-w-7xl gap-10 px-8 py-8 lg:grid-cols-[280px_1fr]">
                        <div>
                          <p className="font-serif text-xl text-dbc-green-950">{item.label}</p>
                          {item.intro && (
                            <p className="mt-2 text-sm leading-relaxed text-stone-600">{item.intro}</p>
                          )}
                          <Link
                            href={item.href}
                            className="mt-4 inline-flex items-center gap-2 py-1 text-sm font-semibold text-dbc-green-700 hover:text-dbc-green-900"
                          >
                            Learn more <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </div>

                        <div className={`grid gap-8 ${item.columns.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
                          {item.columns.map((col) => (
                            <div key={col.heading}>
                              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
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
                                        pathname === link.href ? "bg-dbc-green-50 text-dbc-green-800" : "text-stone-700"
                                      }`}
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

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/donate"
              className="inline-flex min-h-[44px] items-center rounded-md bg-dbc-green-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-dbc-green-800 sm:px-5"
            >
              Donation
            </Link>
            <button
              ref={toggleRef}
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md text-stone-700 hover:bg-stone-100 lg:hidden"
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
          className="fixed inset-x-0 bottom-0 top-16 z-50 flex flex-col overflow-y-auto overscroll-contain bg-white px-4 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 lg:hidden"
          aria-label="Mobile"
        >
          <ul className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                {item.columns ? (
                  <>
                    <button
                      type="button"
                      className="flex min-h-[56px] w-full items-center justify-between border-b border-stone-100 px-3 py-3 text-left text-lg font-semibold text-stone-800 hover:bg-stone-50"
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
                                      pathname === link.href ? "font-semibold text-dbc-green-800" : "text-stone-700"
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
                    className="block border-b border-stone-100 px-3 py-4 text-lg font-semibold text-stone-800 hover:bg-stone-50"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
