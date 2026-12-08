"use client";

import { useEffect, useState } from "react";
import { Link2, Mail, Share2 } from "lucide-react";

/**
 * Sharing controls: the device's native share sheet where available, a
 * copy-link button, and plain links to common networks (which work without
 * JavaScript and need no third-party scripts).
 */
export function ShareLinks({ url, title }: { url: string; title: string }) {
  const [status, setStatus] = useState("");
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("Link copied");
    } catch {
      setStatus("Copy failed. Select the address bar to copy the link.");
    }
    window.setTimeout(() => setStatus(""), 4000);
  }

  async function nativeShare() {
    try {
      await navigator.share({ title, url });
    } catch {
      /* The user cancelled the share sheet. */
    }
  }

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const networks = [
    { label: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { label: "X", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  ];
  const button =
    "inline-flex min-h-[44px] items-center gap-2 border border-stone-300 px-4 text-sm font-semibold text-stone-800 transition-colors hover:border-dbc-green-700 hover:text-dbc-green-800";

  return (
    <div>
      <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-stone-600">Share</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {canNativeShare && (
          <li>
            <button type="button" onClick={nativeShare} className={button}>
              <Share2 className="h-4 w-4" aria-hidden="true" /> Share
            </button>
          </li>
        )}
        <li>
          <button type="button" onClick={copy} className={button}>
            <Link2 className="h-4 w-4" aria-hidden="true" /> Copy link
          </button>
        </li>
        {networks.map((n) => (
          <li key={n.label}>
            <a href={n.href} target="_blank" rel="noopener noreferrer" className={button}>
              {n.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
        <li>
          <a href={`mailto:?subject=${t}&body=${u}`} className={button}>
            <Mail className="h-4 w-4" aria-hidden="true" /> Email
          </a>
        </li>
      </ul>
      <p role="status" aria-live="polite" className="mt-2 min-h-[1.25rem] text-sm text-dbc-green-800">
        {status}
      </p>
    </div>
  );
}
