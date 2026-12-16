/** The public website, for "View website" and preview links. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

/** Roles that may manage users, settings and the audit log. */
export const ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN"] as const;
/** Roles that may see donations and pledges. */
export const FINANCE_ROLES = ["SUPER_ADMIN", "ADMIN", "FINANCE"] as const;
/** Roles that may read enquiries (contact messages). */
export const ENQUIRY_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR", "FINANCE"] as const;

export function hasRole(roles: readonly string[] | undefined, allowed: readonly string[] | undefined): boolean {
  if (!allowed) return true;
  return (roles ?? []).some((r) => allowed.includes(r));
}

/** Roles that may write news, stories and media (authors included). */
export const AUTHOR_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR", "AUTHOR"] as const;
/** Roles that may manage the rest of the website content. */
export const EDITOR_ROLES = ["SUPER_ADMIN", "ADMIN", "EDITOR"] as const;

/**
 * Which roles may open each CMS section, matching the API's own checks
 * (an API call outside these roles is refused with 403).
 */
const ROUTE_ROLES: [prefix: string, roles: readonly string[]][] = [
  ["/analytics", ["SUPER_ADMIN", "ADMIN", "EDITOR", "FINANCE"]],
  ["/news", AUTHOR_ROLES],
  ["/stories", AUTHOR_ROLES],
  ["/media", AUTHOR_ROLES],
  ["/pages", EDITOR_ROLES],
  ["/hero-slides", EDITOR_ROLES],
  ["/gallery", EDITOR_ROLES],
  ["/comments", EDITOR_ROLES],
  ["/programs", EDITOR_ROLES],
  ["/communities", EDITOR_ROLES],
  ["/partners", EDITOR_ROLES],
  ["/impact-metrics", EDITOR_ROLES],
  ["/focus-areas", EDITOR_ROLES],
  ["/board-members", EDITOR_ROLES],
  ["/contact", ENQUIRY_ROLES],
  ["/donations", FINANCE_ROLES],
  ["/pledges", FINANCE_ROLES],
  ["/reports", FINANCE_ROLES],
  ["/campaigns", EDITOR_ROLES],
  ["/users", ADMIN_ROLES],
  ["/settings", ADMIN_ROLES],
  ["/audit-logs", ADMIN_ROLES],
];

/** Roles allowed to open a CMS path; undefined means every signed-in user. */
export function rolesFor(path: string): readonly string[] | undefined {
  return ROUTE_ROLES.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`))?.[1];
}

export function canOpen(roles: readonly string[] | undefined, path: string): boolean {
  return hasRole(roles, rolesFor(path));
}

/** The four official SEDA focus areas shown in the CMS, with their public pages. */
export const FOCUS_AREAS = [
  {
    slug: "agriculture",
    title: "Agriculture",
    summary: "Strengthening agricultural livelihoods, food production and rural enterprise.",
    image: "/cms/focus/agriculture.jpg",
    alt: "SEDA team meeting with a farming community",
  },
  {
    slug: "education",
    title: "Education",
    summary: "Supporting learners, teachers and skills development so communities can build capacity.",
    image: "/cms/focus/education.jpg",
    alt: "Pupils with SEDA staff during a school visit",
  },
  {
    slug: "energy",
    title: "Energy",
    summary:
      "Advocating for inclusive energy access and supporting community-led renewable energy initiatives to improve livelihoods and advance sustainable development.",
    image: "/cms/focus/energy.jpg",
    alt: "SEDA team on a site assessment",
  },
  {
    slug: "social-services",
    title: "Social Services",
    summary:
      "Promoting inclusive, community-led development by supporting vulnerable and disadvantaged populations, strengthening social protection initiatives and advancing equal opportunities, social inclusion and community participation.",
    image: "/cms/focus/social-services.jpg",
    alt: "A community member addressing a SEDA meeting",
  },
] as const;
