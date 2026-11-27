"use client";

import Link from "next/link";
import { useState } from "react";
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
          { href: "/where-we-work", label: "Where We Work" },
          { href: "/partners", label: "Partners" },
        ],
      },
    ],
  },
  {
    href: "/about",
    label: "Who We Are",
    intro: "Learn more about our mission and story.",
    columns: [
      {
        heading: "About DBC",
        links: [
          { href: "/about", label: "About Us" },
          { href: "/about/mission", label: "Mission" },
          { href: "/about/vision", label: "Vision" },
          { href: "/about/values", label: "Values" },
        ],
      },
      {
        heading: "Connect",
        links: [
          { href: "/contact", label: "Contact Us" },
          { href: "/partners", label: "Partners" },
        ],
      },
    ],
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

export function Header() {
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  return (
    <header
      className="sticky top-0 z-50 bg-white"
      onMouseLeave={() => setActiveMenu(null)}
    >
      <div className="border-b border-dbc-earth-100">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2" aria-label="Dream Big for Children home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo.jpeg" alt="Dream Big for Children" className="h-14 w-auto" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {nav.map((item) => (
              <div
                key={item.href}
                className="relative"
                onMouseEnter={() => setActiveMenu(item.href)}
              >
                <Link
                  href={item.href}
                  className={`flex items-center gap-1 px-4 py-2 text-sm font-medium transition-colors ${
                    activeMenu === item.href
                      ? "text-dbc-green-800"
                      : "text-stone-700 hover:text-dbc-green-800"
                  }`}
                  onFocus={() => setActiveMenu(item.href)}
                >
                  {item.label}
                  {item.columns && (
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-stone-400 transition-transform ${
                        activeMenu === item.href ? "rotate-180" : ""
                      }`}
                    />
                  )}
                </Link>
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-stone-700 lg:hidden"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link
              href="/donate"
              className="hidden items-center gap-2 rounded-md bg-dbc-green-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-dbc-green-800 sm:inline-flex"
            >
              Donate Here!
            </Link>
          </div>
        </div>
      </div>

      {/* Mega menu dropdown — CARE style: full-width panel under the nav bar */}
      {activeMenu && (
        <div className="absolute inset-x-0 top-full hidden border-b border-stone-200 bg-white shadow-lg lg:block">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {nav
              .filter((item) => item.href === activeMenu)
              .map((item) => (
                <div key={item.href} className="grid gap-10 lg:grid-cols-[280px_1fr]">
                  {/* Left intro column */}
                  <div>
                    <h3 className="font-serif text-xl font-bold text-dbc-green-950">{item.label}</h3>
                    {item.intro && (
                      <p className="mt-2 text-sm leading-relaxed text-stone-600">{item.intro}</p>
                    )}
                    <Link
                      href={item.href}
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-dbc-green-700 hover:text-dbc-green-900"
                    >
                      Learn more <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>

                  {/* Link columns */}
                  <div className={`grid gap-8 ${item.columns && item.columns.length > 1 ? "sm:grid-cols-2" : "sm:grid-cols-1"}`}>
                    {item.columns?.map((col) => (
                      <div key={col.heading}>
                        <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                          {col.heading}
                        </p>
                        <ul className="mt-3 space-y-1">
                          {col.links.map((link) => (
                            <li key={link.href}>
                              <Link
                                href={link.href}
                                className="block rounded px-2 py-1.5 text-sm font-medium text-stone-700 transition-colors hover:bg-dbc-green-50 hover:text-dbc-green-800"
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
              ))}
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {open && (
        <nav className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-stone-100 bg-white px-4 py-4 lg:hidden" aria-label="Mobile">
          <ul className="flex flex-col gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                {item.columns ? (
                  <>
                    <button
                      className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-base font-medium text-stone-800 hover:bg-stone-50"
                      onClick={() => setMobileOpen(mobileOpen === item.href ? null : item.href)}
                      aria-expanded={mobileOpen === item.href}
                    >
                      {item.label}
                      <ChevronDown className={`h-4 w-4 text-stone-400 transition-transform ${mobileOpen === item.href ? "rotate-180" : ""}`} />
                    </button>
                    {mobileOpen === item.href && (
                      <div className="ml-3 border-l border-stone-200 pl-3">
                        {item.columns.map((col) => (
                          <div key={col.heading} className="py-2">
                            <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-stone-400">
                              {col.heading}
                            </p>
                            <ul>
                              {col.links.map((link) => (
                                <li key={link.href}>
                                  <Link
                                    href={link.href}
                                    className="block rounded-md px-3 py-2 text-sm text-stone-600 hover:bg-stone-50 hover:text-dbc-green-800"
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
                    className="block rounded-md px-3 py-2.5 text-base font-medium text-stone-800 hover:bg-stone-50"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
            <li>
              <Link
                href="/donate"
                className="mt-2 flex items-center justify-center gap-2 rounded-md bg-dbc-green-700 px-5 py-3 text-base font-semibold text-white"
                onClick={() => setOpen(false)}
              >
                Donate Here!
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
