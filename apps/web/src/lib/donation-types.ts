import type { DonationType, SupportArea } from "@dbc/types";

/**
 * Website copy and URL slugs for each donation type. The values sent to the
 * API (DonationType / SupportArea) are defined in @dbc/types.
 */
export interface DonationTypeOption {
  type: DonationType;
  slug: string;
  title: string;
  /** Short line shown on the selection card. */
  summary: string;
  /** Icon image in /public; null uses the built-in heart icon. */
  icon: string | null;
  /** What this kind of gift goes towards. */
  covers: string[];
}

export const DONATION_TYPE_OPTIONS: DonationTypeOption[] = [
  {
    type: "GENERAL",
    slug: "general",
    title: "Where it's needed most",
    summary: "Let us direct your gift to the children and families who need it most right now.",
    icon: null,
    covers: [
      "Education, child protection, health and empowerment programmes",
      "Urgent needs identified through our community assessments",
      "Running the programmes that keep support reaching children",
    ],
  },
  {
    type: "SPONSOR_CHILD",
    slug: "sponsor-child",
    title: "Sponsor an Individual Child",
    summary: "Support a child's education, healthcare, nutrition and protection.",
    icon: "/images/individual-support.png",
    covers: [
      "School fees, uniforms, books and learning materials",
      "Access to healthcare and proper nutrition",
      "A child's safety, protection and well-being",
    ],
  },
  {
    type: "SUPPORT_FAMILY",
    slug: "support-family",
    title: "Support a Family",
    summary: "Help a child's family improve their living conditions and livelihood.",
    icon: "/images/family-support.png",
    covers: [
      "Family support and improved living conditions",
      "Livelihood opportunities for parents and caregivers",
      "Skills development and other empowerment initiatives",
    ],
  },
  {
    type: "SPECIFIC_NEED",
    slug: "specific-need",
    title: "Support a Specific Need or Programme",
    summary: "Choose the area your gift goes to, from education to community development.",
    icon: "/images/programme-support.png",
    covers: [
      "Your gift is used only for the area you choose",
      "School fees, learning materials, healthcare and educational activities",
      "Other approved child-focused programmes",
    ],
  },
];

export interface SupportAreaOption {
  area: SupportArea;
  slug: string;
  title: string;
  icon: string;
}

export const SUPPORT_AREA_OPTIONS: SupportAreaOption[] = [
  { area: "EDUCATION", slug: "education", title: "Education", icon: "/images/Education.png" },
  { area: "HEALTH_NUTRITION", slug: "health-nutrition", title: "Health and Nutrition", icon: "/images/Health-Nutrition.png" },
  { area: "CHILD_PROTECTION", slug: "child-protection", title: "Child Protection", icon: "/images/child-protection.png" },
  { area: "FAMILY_EMPOWERMENT", slug: "family-empowerment", title: "Family Empowerment", icon: "/images/family-empowerment.png" },
  { area: "YOUTH_DEVELOPMENT", slug: "youth-development", title: "Youth Development", icon: "/images/youth-icon.png" },
  { area: "COMMUNITY_DEVELOPMENT", slug: "community-development", title: "Community Development", icon: "/images/community-development.png" },
];

/** Link to the Donate page with a donation type (and area) preselected. */
export function donateHref(type: DonationType, area?: SupportArea): string {
  const t = DONATION_TYPE_OPTIONS.find((o) => o.type === type);
  const a = area ? SUPPORT_AREA_OPTIONS.find((o) => o.area === area) : undefined;
  const params = new URLSearchParams();
  if (t && t.type !== "GENERAL") params.set("type", t.slug);
  if (a) params.set("area", a.slug);
  const qs = params.toString();
  return `/donate${qs ? `?${qs}` : ""}#give`;
}

export function typeFromSlug(slug?: string | null): DonationType {
  return DONATION_TYPE_OPTIONS.find((o) => o.slug === slug)?.type ?? "GENERAL";
}

export function areaFromSlug(slug?: string | null): SupportArea | null {
  return SUPPORT_AREA_OPTIONS.find((o) => o.slug === slug)?.area ?? null;
}
