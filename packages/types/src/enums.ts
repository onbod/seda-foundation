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
