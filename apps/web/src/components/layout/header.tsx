"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, ChevronDown } from "lucide-react";

interface NavChild {
  href: string;
  label: string;
  description?: string;
}

interface NavItem {
  href: string;
  label: string;
  children?: NavChild[];
}

const nav: NavItem[] = [
  {
    href: "/our-work",
    label: "What We Do",
    children: [
      { href: "/our-work/education", label: "Education", description: "School materials, uniforms and keeping children enrolled." },
      { href: "/our-work/child-protection", label: "Child Protection", description: "Prevention, counselling and family strengthening." },
      { href: "/our-work/health", label: "Health & Well-being", description: "Nutrition, healthcare and hygiene education." },
      { href: "/our-work/empowerment", label: "Empowerment", description: "Skills training and livelihoods for families." },
      { href: "/impact", label: "Our Impact", description: "Verified figures from our work in Bo District." },
      { href: "/where-we-work", label: "Where We Work", description: "Communities across Bo District, Sierra Leone." },
    ],
  },
  {
    href: "/about",
    label: "Who We Are",
    children: [
      { href: "/about", label: "About Us", description: "Our story, mission and approach." },
      { href: "/about/mission", label: "Mission", description: "What drives us every day." },
      { href: "/about/vision", label: "Vision", description: "Where we're headed." },
      { href: "/about/values", label: "Values", description: "The principles behind our work." },
      { href: "/partners", label: "Partners", description: "Organisations we work alongside." },
    ],
  },
  {
    href: "/stories",
    label: "Stories & News",
    children: [
      { href: "/stories", label: "Stories", description: "Voices from the children and families we serve." },
      { href: "/news", label: "News", description: "Latest updates and announcements." },
    ],
  },
  {
    href: "/get-involved",
    label: "Get Involved",
    children: [
      { href: "/donate", label: "Donate", description: "Support our work with a gift." },
      { href: "/get-involved", label: "Ways to Help", description: "Partner, volunteer or spread the word." },
      { href: "/contact", label: "Contact Us", description: "Questions or partnership enquiries." },
    ],
  },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState<string | null>(null);

  return (
    <header className="sticky top-0 z-50 border-b border-dbc-earth-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2" aria-label="Dream Big for Children home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.jpeg" alt="Dream Big for Children" className="h-10 w-auto" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {nav.map((item) => (
            <div key={item.href} className="group relative">
              <Link
                href={item.href}
                className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:text-dbc-green-800"
              >
                {item.label}
                {item.children && <ChevronDown className="h-3.5 w-3.5 text-stone-400 transition-transform group-hover:rotate-180" />}
              </Link>

              {item.children && (
                <div className="invisible absolute left-0 top-full w-[34rem] translate-y-1 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                  <div className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-xl">
                    <div className="grid grid-cols-2 gap-1 p-3">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="group/item rounded-md px-4 py-3 transition-colors hover:bg-dbc-earth-50"
                        >
                          <span className="block text-sm font-semibold text-dbc-green-950 group-hover/item:text-dbc-green-700">
                            {child.label}
                          </span>
                          {child.description && (
                            <span className="mt-0.5 block text-xs leading-relaxed text-stone-500">
                              {child.description}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/donate"
            className="hidden items-center gap-2 rounded-md bg-dbc-green-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-dbc-green-800 sm:inline-flex"
          >
            Give Today
          </Link>
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-stone-700 lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-stone-100 bg-white px-4 py-4 lg:hidden" aria-label="Mobile">
          <ul className="flex flex-col gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                {item.children ? (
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
                      <ul className="ml-3 border-l border-stone-200 pl-3">
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              className="block rounded-md px-3 py-2 text-sm text-stone-600 hover:bg-stone-50 hover:text-dbc-green-800"
                              onClick={() => setOpen(false)}
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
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
                Give Today
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
