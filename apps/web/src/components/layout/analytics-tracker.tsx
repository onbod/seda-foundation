"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * SEDA's own privacy-friendly analytics: one small request per page view and
 * one when the visitor leaves the page (time it was visible). No cookies or
 * local storage, no IP address stored, no form contents. Visitors with Do Not
 * Track or Global Privacy Control switched on are not recorded at all.
 */

function endpoint(path: string) {
  const base = (process.env.NEXT_PUBLIC_API_URL ?? window.location.origin).replace(/\/+$/, "");
  return `${base}/api/v1/analytics/${path}`;
}

function send(path: string, body: object) {
  const data = JSON.stringify(body);
  // text/plain keeps this a simple request (no CORS preflight) and works with sendBeacon.
  const blob = new Blob([data], { type: "text/plain" });
  if (navigator.sendBeacon?.(endpoint(path), blob)) return;
  fetch(endpoint(path), { method: "POST", body: data, headers: { "Content-Type": "text/plain" }, keepalive: true, credentials: "include" }).catch(() => {});
}

function optedOut(): boolean {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  const w = window as Window & { doNotTrack?: string };
  return nav.globalPrivacyControl === true || nav.doNotTrack === "1" || w.doNotTrack === "1" || nav.msDoNotTrack === "1" || nav.webdriver === true;
}

/** A random UUID v4 for each page view (lets the server ignore a repeated send). */
function newId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const view = useRef<{ id: string; visibleMs: number; since: number | null } | null>(null);
  const firstView = useRef(true);

  // Report the visible time of the current page view (the server keeps the highest value).
  const flush = () => {
    const v = view.current;
    if (!v) return;
    const ms = v.visibleMs + (v.since !== null ? Date.now() - v.since : 0);
    if (ms >= 1000) send("engage", { id: v.id, ms: Math.round(ms) });
  };

  useEffect(() => {
    if (optedOut()) return;
    const onVisibility = () => {
      const v = view.current;
      if (!v) return;
      if (document.visibilityState === "hidden") {
        if (v.since !== null) v.visibleMs += Date.now() - v.since;
        v.since = null;
        flush();
      } else if (v.since === null) {
        v.since = Date.now();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
    };
  }, []);

  useEffect(() => {
    if (!pathname || optedOut()) return;
    flush();
    const id = newId();
    view.current = { id, visibleMs: 0, since: document.visibilityState === "visible" ? Date.now() : null };
    const body: Record<string, string> = { id, path: pathname };
    // Where the visit came from: only on the first page of this tab, and never this site itself.
    if (firstView.current) {
      firstView.current = false;
      try {
        if (document.referrer && new URL(document.referrer).host !== window.location.host) body.referrer = document.referrer;
      } catch {}
      const params = new URLSearchParams(window.location.search);
      const utmSource = params.get("utm_source");
      const utmMedium = params.get("utm_medium");
      if (utmSource) body.utmSource = utmSource.slice(0, 100);
      if (utmMedium) body.utmMedium = utmMedium.slice(0, 100);
    }
    send("collect", body);
  }, [pathname]);

  return null;
}
