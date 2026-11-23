"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Mail, MapPin, Phone } from "lucide-react";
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
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-dbc-gold-500/20 text-dbc-gold-300">
                <Heart className="h-4 w-4" fill="currentColor" />
              </span>
              <span className="font-serif text-lg font-bold text-white">
                Dream Big <span className="text-dbc-green-300">for Children</span>
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-dbc-earth-200">
              A community-based nonprofit protecting, educating and empowering children
              and communities in Bo District, Sierra Leone.
            </p>
          </div>

          <nav aria-label="Footer">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-dbc-gold-300">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {(
                [
                  ["What We Do", "/our-work"],
                  ["Who We Are", "/about"],
                  ["Our Impact", "/impact"],
                  ["Where We Work", "/where-we-work"],
                  ["Stories", "/stories"],
                  ["News", "/news"],
                  ["Partners", "/partners"],
                  ["Get Involved", "/get-involved"],
                  ["Contact", "/contact"],
                ] as [string, string][]
              ).map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-dbc-earth-200 transition-colors hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-dbc-gold-300">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-dbc-earth-200">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-dbc-gold-400" />
                <span>Simbaru-2, Hanci Road<br />Bo, Sierra Leone</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-dbc-gold-400" />
                <a href="tel:+23276762965" className="hover:text-white">+232 76 762965</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-dbc-gold-400" />
                <a href="mailto:dreambigforchildren@gmail.com" className="hover:text-white">
                  dreambigforchildren@gmail.com
                </a>
              </li>
            </ul>
            <Link
              href="/donate"
              className="mt-6 inline-flex items-center rounded-md bg-dbc-gold-500 px-5 py-2.5 text-sm font-semibold text-dbc-green-950 transition-colors hover:bg-dbc-gold-400"
            >
              Give Today
            </Link>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-dbc-gold-300">
              Stay Connected
            </h3>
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
                className="w-full rounded-md border border-dbc-green-700 bg-dbc-green-900 px-3 py-2 text-sm text-white placeholder:text-dbc-earth-300 focus:border-dbc-gold-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="shrink-0 rounded-md bg-dbc-gold-500 px-4 py-2 text-sm font-semibold text-dbc-green-950 hover:bg-dbc-gold-400 disabled:opacity-60"
              >
                {status === "done" ? "Done" : "Join"}
              </button>
            </form>
            {status === "done" && (
              <p className="mt-2 text-xs text-dbc-green-300">Thank you for subscribing.</p>
            )}
            {status === "error" && (
              <p className="mt-2 text-xs text-red-300">Something went wrong. Please try again.</p>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-dbc-green-800 pt-8 text-xs text-dbc-earth-300 sm:flex-row">
          <p>© {new Date().getFullYear()} Dream Big for Children. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
