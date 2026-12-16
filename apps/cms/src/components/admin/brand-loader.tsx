"use client";

import { useEffect, useState } from "react";
import { BASE_PATH } from "@/lib/api";

/** Set at sign-in so the dashboard keeps the loader up until its figures arrive. */
export const SIGNED_IN_FLAG = "seda-cms-just-signed-in";

/**
 * Full-screen loader: the website's green ring around the SEDA logo.
 * When `done` turns true it fades out, then unmounts.
 */
export function BrandLoader({ label = "Loading…", done = false }: { label?: string; done?: boolean }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setGone(true), 400);
    return () => clearTimeout(t);
  }, [done]);
  if (gone) return null;

  return (
    <div className="brand-loader" data-done={done ? "" : undefined} role="status" aria-live="polite">
      <div className="brand-loader__spinner">
        <span className="brand-loader__ring" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${BASE_PATH}/brand/seda-icon-512.png`} alt="" width={512} height={501} className="brand-loader__logo" />
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
