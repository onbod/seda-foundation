import { createHash, randomBytes } from "crypto";

export function generateReference(prefix = "SEDA"): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = randomBytes(4).toString("hex").toUpperCase();
  return `${prefix}-${ts}-${rand}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 200);
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Escapes text for safe use inside HTML (e.g. visitor input in notification emails). */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** The CMS's public address (served under /cms), for links in emails. */
export function cmsBaseUrl(): string {
  let base = (
    process.env.NEXT_PUBLIC_CMS_URL ||
    (process.env.NODE_ENV === "production" ? "https://sedaafricafoundation.org" : "http://localhost:3001")
  ).replace(/\/+$/, "");
  if (!base.endsWith("/cms")) base += "/cms";
  return base;
}
