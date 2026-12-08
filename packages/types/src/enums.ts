// Shared enums used across the platform.

export const UserRole = {
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  EDITOR: "EDITOR",
  FINANCE: "FINANCE",
  AUTHOR: "AUTHOR",
  VIEWER: "VIEWER",
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const ContentStatus = {
  DRAFT: "DRAFT",
  REVIEW: "REVIEW",
  PUBLISHED: "PUBLISHED",
  ARCHIVED: "ARCHIVED",
} as const;
export type ContentStatus = (typeof ContentStatus)[keyof typeof ContentStatus];

export const NewsStatus = {
  DRAFT: "DRAFT",
  REVIEW: "REVIEW",
  PUBLISHED: "PUBLISHED",
  SCHEDULED: "SCHEDULED",
  ARCHIVED: "ARCHIVED",
} as const;
export type NewsStatus = (typeof NewsStatus)[keyof typeof NewsStatus];

export const CampaignStatus = {
  DRAFT: "DRAFT",
  ACTIVE: "ACTIVE",
  PAUSED: "PAUSED",
  COMPLETED: "COMPLETED",
  ARCHIVED: "ARCHIVED",
} as const;
export type CampaignStatus = (typeof CampaignStatus)[keyof typeof CampaignStatus];

export const DonationStatus = {
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  SUCCESSFUL: "SUCCESSFUL",
  FAILED: "FAILED",
  CANCELLED: "CANCELLED",
  REFUNDED: "REFUNDED",
} as const;
export type DonationStatus = (typeof DonationStatus)[keyof typeof DonationStatus];

export const PaymentStatus = DonationStatus; // payments share the lifecycle
export type PaymentStatus = DonationStatus;

export const PartnerType = {
  NGO: "NGO",
  CLINIC: "CLINIC",
  SCHOOL: "SCHOOL",
  COMMUNITY: "COMMUNITY",
  CORPORATE: "CORPORATE",
  OTHER: "OTHER",
} as const;
export type PartnerType = (typeof PartnerType)[keyof typeof PartnerType];

// Donation statuses that count toward campaign progress.
export const CAMPAIGN_COUNTED_STATUSES: readonly DonationStatus[] = [
  DonationStatus.SUCCESSFUL,
];

export const PUBLIC_CAMPAIGN_STATUSES: readonly CampaignStatus[] = [
  CampaignStatus.ACTIVE,
  CampaignStatus.COMPLETED,
];

/** What a general (non-campaign) donation is given towards. */
export const DonationType = {
  GENERAL: "GENERAL",
  SPONSOR_CHILD: "SPONSOR_CHILD",
  SUPPORT_FAMILY: "SUPPORT_FAMILY",
  SPECIFIC_NEED: "SPECIFIC_NEED",
} as const;
export type DonationType = (typeof DonationType)[keyof typeof DonationType];

export const DONATION_TYPE_LABELS: Record<DonationType, string> = {
  GENERAL: "Where it's needed most",
  SPONSOR_CHILD: "Sponsor an Individual Child",
  SUPPORT_FAMILY: "Support a Family",
  SPECIFIC_NEED: "Support a Specific Need or Programme",
};

/** Programme areas a SPECIFIC_NEED donation can be designated to. */
export const SupportArea = {
  EDUCATION: "EDUCATION",
  HEALTH_NUTRITION: "HEALTH_NUTRITION",
  CHILD_PROTECTION: "CHILD_PROTECTION",
  FAMILY_EMPOWERMENT: "FAMILY_EMPOWERMENT",
  YOUTH_DEVELOPMENT: "YOUTH_DEVELOPMENT",
  COMMUNITY_DEVELOPMENT: "COMMUNITY_DEVELOPMENT",
} as const;
export type SupportArea = (typeof SupportArea)[keyof typeof SupportArea];

export const SUPPORT_AREA_LABELS: Record<SupportArea, string> = {
  EDUCATION: "Education",
  HEALTH_NUTRITION: "Health and Nutrition",
  CHILD_PROTECTION: "Child Protection",
  FAMILY_EMPOWERMENT: "Family Empowerment",
  YOUTH_DEVELOPMENT: "Youth Development",
  COMMUNITY_DEVELOPMENT: "Community Development",
};

/** Human-readable "what this donation is for", e.g. "Support a Specific Need or Programme: Education". */
export function describeDonationType(
  type: string | null | undefined,
  area?: string | null,
): string {
  const label = DONATION_TYPE_LABELS[(type ?? "GENERAL") as DonationType] ?? DONATION_TYPE_LABELS.GENERAL;
  const areaLabel = area ? SUPPORT_AREA_LABELS[area as SupportArea] : null;
  return areaLabel ? `${label}: ${areaLabel}` : label;
}
