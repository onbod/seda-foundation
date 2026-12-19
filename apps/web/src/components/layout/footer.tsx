"use client";

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { CONTACT_ADDRESS, CONTACT_EMAIL, CONTACT_PHONES, telHref } from "@/lib/site";
import { useState } from "react";
import { api } from "@/lib/api";


/** The CMS dashboard: /cms on the live site, the local CMS server in development. */
const CMS_DASHBOARD_URL = `${(
  process.env.NEXT_PUBLIC_CMS_URL ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:3001")
).replace(/\/+$/, "").replace(/\/cms$/, "")}/cms/dashboard`;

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
                  ["About", "/about"],
                  ["Our Board", "/about#board"],
                  ["Focus Areas", "/our-work"],
                  ["Our Impact", "/impact"],
                  ["News", "/news"],
                  ["Gallery", "/gallery"],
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
            <p className="mt-4 text-sm text-dbc-earth-200">
              Social and Economic Development for Africa Foundation (SEDA). Reach us through our{" "}
              <Link href="/contact" className="font-semibold text-white underline underline-offset-4">contact form</Link>.
            </p>
            <address className="mt-4 space-y-3 text-sm not-italic text-dbc-earth-200">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-dbc-gold-300" aria-hidden="true" />
                <span>
                  {CONTACT_ADDRESS.map((line) => (
                    <span key={line} className="block">{line}</span>
                  ))}
                </span>
              </p>
              {CONTACT_PHONES.length > 0 && (
                <p className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-dbc-gold-300" aria-hidden="true" />
                  <span>
                    {CONTACT_PHONES.map((phone) => (
                      <a key={phone} href={telHref(phone)} className="block hover:text-white hover:underline">
                        {phone}
                      </a>
                    ))}
                  </span>
                </p>
              )}
              {CONTACT_EMAIL && (
                <p className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-dbc-gold-300" aria-hidden="true" />
                  <a href={`mailto:${CONTACT_EMAIL}`} className="break-all hover:text-white hover:underline">
                    {CONTACT_EMAIL}
                  </a>
                </p>
              )}
            </address>
            <Link
              href="/donate"
              className="btn btn-primary btn-sm mt-6"
            >
              Donate
            </Link>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-dbc-gold-300">
              Stay Connected
            </h2>
            <p className="mt-4 text-sm text-dbc-earth-200">
              News and updates from SEDA and the communities we work with.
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
                className="btn btn-primary btn-sm shrink-0"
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
          <p>© {new Date().getFullYear()} Social and Economic Development for Africa Foundation (SEDA). All rights reserved.</p>
          <p className="mt-2">
            {/* The CMS is a separate app: a plain link, not next/link. */}
            <a href={CMS_DASHBOARD_URL} className="font-semibold text-dbc-earth-200 underline-offset-4 hover:text-white hover:underline">
              Staff dashboard
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
