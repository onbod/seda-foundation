"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, Phone } from "lucide-react";
import { api } from "@/lib/api";

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    try {
      await api.newsletter.subscribe({ email, consent: true, source: "footer" });
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <footer className="bg-dbc-green-950 text-dbc-earth-100">
      <div className="mx-auto max-w-7xl px-4 pt-16 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
          <nav aria-label="Footer">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-dbc-gold-300">
              Explore
            </h2>
            <ul className="mt-3 space-y-0.5 text-sm">
              {(
                [
                  ["What We Do", "/our-work"],
                  ["Who We Are", "/about"],
                  ["Our Impact", "/impact"],
                  ["Stories", "/stories"],
                  ["News", "/news"],
                  ["Get Involved", "/get-involved"],
                  ["Contact", "/contact"],
                ] as [string, string][]
              ).map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="inline-block py-1.5 text-dbc-earth-200 transition-colors hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-dbc-gold-300">
              Contact
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-dbc-earth-200">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-dbc-gold-400" aria-hidden="true" />
                <a href="tel:+23276762965" className="break-all py-1 hover:text-white">+232 76 762965</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-dbc-gold-400" aria-hidden="true" />
                <a href="mailto:dreambigforchildren@gmail.com" className="break-all py-1 hover:text-white">
                  dreambigforchildren@gmail.com
                </a>
              </li>
            </ul>
            <Link
              href="/donate"
              className="mt-6 inline-flex items-center rounded-md bg-dbc-gold-500 px-5 py-2.5 text-sm font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400"
            >
              Donation
            </Link>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-dbc-gold-300">
              Stay Connected
            </h2>
            <p className="mt-4 text-sm text-dbc-earth-200">
              Stories and updates from the children and communities we serve.
            </p>
            <form onSubmit={subscribe} className="mt-4 flex gap-2">
              <label htmlFor="footer-email" className="sr-only">Email address</label>
              <input
                id="footer-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                autoComplete="email"
                className="min-w-0 flex-1 rounded-md border border-dbc-green-700 bg-dbc-green-900 px-3 py-2.5 text-base text-white placeholder:text-dbc-earth-300 focus:border-dbc-gold-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="min-h-[44px] shrink-0 rounded-md bg-dbc-gold-500 px-5 text-sm font-semibold text-dbc-green-950 hover:bg-dbc-gold-400 disabled:opacity-60"
              >
                {status === "done" ? "Done" : "Join"}
              </button>
            </form>
            {status === "done" && (
              <p role="status" className="mt-2 text-sm text-dbc-green-200">Thank you for subscribing.</p>
            )}
            {status === "error" && (
              <p role="alert" className="mt-2 text-sm text-red-300">Something went wrong. Please try again.</p>
            )}
          </div>
        </div>

        <div className="mt-12 border-t border-dbc-green-800 pt-8 text-center text-sm text-dbc-earth-300">
          <p>© {new Date().getFullYear()} Dream Big for Children. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
