"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

/** Copies `value` to the clipboard and briefly confirms it. */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Clipboard blocked: the number stays visible to copy by hand. */
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-seda-deep transition-colors hover:bg-[#EEF6F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-seda-sky dark:text-white dark:hover:bg-white/10"
    >
      {copied ? <Check className="h-5 w-5 text-[#19A65A] dark:text-seda-lime" /> : <Copy className="h-5 w-5" />}
      <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
    </button>
  );
}
