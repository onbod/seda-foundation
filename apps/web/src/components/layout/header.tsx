"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, Heart } from "lucide-react";

const nav = [
  { href: "/our-work", label: "What We Do" },
  { href: "/about", label: "Who We Are" },
  { href: "/impact", label: "Our Impact" },
  { href: "/stories", label: "Stories" },
  { href: "/get-involved", label: "Get Involved" },
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-dbc-earth-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2" aria-label="Dream Big for Children home">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-dbc-green-800 text-dbc-gold-300">
            <Heart className="h-4 w-4" fill="currentColor" />
          </span>
          <span className="font-serif text-lg font-bold text-dbc-green-950">
            Dream Big <span className="text-dbc-green-600">for Children</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-stone-700 transition-colors hover:text-dbc-green-800"
            >
              {item.label}
            </Link>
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
        <nav className="border-t border-stone-100 bg-white px-4 py-4 lg:hidden" aria-label="Mobile">
          <ul className="flex flex-col gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-md px-3 py-2.5 text-base font-medium text-stone-800 hover:bg-stone-50"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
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
