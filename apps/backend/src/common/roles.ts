import type { UserRole } from "@dbc/types";

/**
 * The CMS has three roles: SUPER_ADMIN, ADMIN and STAFF. Accounts created
 * before that may still hold an earlier role (EDITOR, FINANCE, AUTHOR,
 * VIEWER) in the database; those count as STAFF everywhere.
 */
export function normalizeRoles(names: readonly string[]): UserRole[] {
  const out: UserRole[] = [];
  for (const n of names) {
    const r: UserRole = n === "SUPER_ADMIN" || n === "ADMIN" ? n : "STAFF";
    if (!out.includes(r)) out.push(r);
  }
  return out;
}

/** Earlier role names that now mean STAFF (for filtering stored rows). */
export const LEGACY_STAFF_ROLES = ["EDITOR", "FINANCE", "AUTHOR", "VIEWER"] as const;
