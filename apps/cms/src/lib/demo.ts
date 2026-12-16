import type { UserDto } from "@dbc/types";

/**
 * Demo sign-in: one-click "Admin" and "Staff" buttons on the login page.
 *
 * This only lets someone look around the CMS screens. It sets a flag in the
 * browser and never talks to the API, so it grants no access to real data:
 * the API still requires a real login for every request.
 *
 * Off unless NEXT_PUBLIC_CMS_DEMO_LOGIN is "true" at build time.
 */
export const DEMO_LOGIN_ENABLED = process.env.NEXT_PUBLIC_CMS_DEMO_LOGIN === "true";

const KEY = "seda-cms-demo-user";

export type DemoRole = "admin" | "staff";

const NOW = new Date().toISOString();

export const DEMO_USERS: Record<DemoRole, UserDto> = {
  admin: {
    id: "demo-admin",
    email: "admin@demo.local",
    name: "Demo Admin",
    roles: ["ADMIN"] as UserDto["roles"],
    isActive: true,
    createdAt: NOW,
  },
  staff: {
    id: "demo-staff",
    email: "staff@demo.local",
    name: "Demo Staff",
    roles: ["EDITOR"] as UserDto["roles"],
    isActive: true,
    createdAt: NOW,
  },
};

export function startDemoSession(role: DemoRole): void {
  try {
    sessionStorage.setItem(KEY, role);
  } catch {
    /* storage blocked: demo sign-in simply won't stick */
  }
}

export function getDemoUser(): UserDto | null {
  if (!DEMO_LOGIN_ENABLED || typeof window === "undefined") return null;
  try {
    const role = sessionStorage.getItem(KEY) as DemoRole | null;
    return role && role in DEMO_USERS ? DEMO_USERS[role] : null;
  } catch {
    return null;
  }
}

export function endDemoSession(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/** Pages hidden from the Staff demo (admin-only areas). */
export const ADMIN_ONLY_PATHS = ["/users", "/settings", "/audit-logs"];
