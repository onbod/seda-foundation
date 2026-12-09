import { z } from "zod";

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(200).optional(),
  sort: z.string().trim().max(50).optional(),
  order: z.enum(["asc", "desc"]).default("desc"),
});
export type PaginationInput = z.infer<typeof paginationSchema>;

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case");

const seoFields = {
  seoTitle: z.string().trim().max(200).optional().nullable(),
  seoDescription: z.string().trim().max(500).optional().nullable(),
  socialImageId: z.string().uuid().optional().nullable(),
};

// ─── Auth ────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).max(200),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(200),
});

// ─── Users ───────────────────────────────────────────────────────────────────

export const createUserSchema = z.object({
  email: z.string().trim().email(),
  name: z.string().trim().min(1).max(200),
  password: z.string().min(8).max(200),
  roles: z.array(z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR", "FINANCE", "AUTHOR", "VIEWER"])).min(1),
  isActive: z.boolean().default(true),
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = createUserSchema.partial().omit({ password: true });
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

// ─── Stories ─────────────────────────────────────────────────────────────────

export const storySchema = z.object({
  title: z.string().trim().min(1).max(300),
  slug: slugSchema,
  summary: z.string().trim().max(1000).optional().nullable(),
  body: z.string().min(1),
  featuredImageId: z.string().uuid().optional().nullable(),
  authorId: z.string().uuid().optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  status: z.enum(["DRAFT", "REVIEW", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
  publishedAt: z.string().datetime({ offset: true }).optional().nullable(),
  ...seoFields,
});
export type StoryInput = z.infer<typeof storySchema>;

// ─── News ────────────────────────────────────────────────────────────────────

export const newsSchema = z.object({
  title: z.string().trim().min(1).max(300),
  slug: slugSchema,
  summary: z.string().trim().max(1000).optional().nullable(),
  body: z.string().min(1),
  featuredImageId: z.string().uuid().optional().nullable(),
  authorId: z.string().uuid().optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
  tags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  galleryImageIds: z.array(z.string().uuid()).max(20).default([]),
  status: z.enum(["DRAFT", "REVIEW", "PUBLISHED", "SCHEDULED", "ARCHIVED"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
  publishedAt: z.string().datetime({ offset: true }).optional().nullable(),
  scheduledAt: z.string().datetime({ offset: true }).optional().nullable(),
  ...seoFields,
});
export type NewsInput = z.infer<typeof newsSchema>;

// ─── Programs ────────────────────────────────────────────────────────────────

export const programSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: slugSchema,
  shortDescription: z.string().trim().max(500).optional().nullable(),
  description: z.string().optional().nullable(),
  imageId: z.string().uuid().optional().nullable(),
  category: z.string().trim().max(100).optional().nullable(),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
  ...seoFields,
});
export type ProgramInput = z.infer<typeof programSchema>;

// ─── Communities ─────────────────────────────────────────────────────────────

export const communitySchema = z.object({
  name: z.string().trim().min(1).max(200),
  district: z.string().trim().min(1).max(200),
  description: z.string().optional().nullable(),
  imageId: z.string().uuid().optional().nullable(),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  programIds: z.array(z.string().uuid()).default([]),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
});
export type CommunityInput = z.infer<typeof communitySchema>;

// ─── Partners ────────────────────────────────────────────────────────────────

export const partnerSchema = z.object({
  name: z.string().trim().min(1).max(200),
  logoId: z.string().uuid().optional().nullable(),
  website: z.string().trim().url().optional().nullable().or(z.literal("")),
  description: z.string().optional().nullable(),
  partnershipType: z
    .enum(["NGO", "CLINIC", "SCHOOL", "COMMUNITY", "CORPORATE", "OTHER"])
    .optional()
    .nullable(),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
});
export type PartnerInput = z.infer<typeof partnerSchema>;

// ─── Campaigns ───────────────────────────────────────────────────────────────

export const campaignSchema = z.object({
  name: z.string().trim().min(1).max(200),
  slug: slugSchema,
  shortDescription: z.string().trim().max(500).optional().nullable(),
  description: z.string().optional().nullable(),
  featuredImageId: z.string().uuid().optional().nullable(),
  goalAmount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount"),
  currency: z.string().trim().length(3).default("SLE"),
  suggestedAmounts: z.array(z.number().positive()).max(10).default([]),
  status: z.enum(["DRAFT", "ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
  startDate: z.string().datetime({ offset: true }).optional().nullable(),
  endDate: z.string().datetime({ offset: true }).optional().nullable(),
  ...seoFields,
});
export type CampaignInput = z.infer<typeof campaignSchema>;

export const campaignUpdateSchema = z.object({
  title: z.string().trim().min(1).max(300),
  body: z.string().min(1),
  publishedAt: z.string().datetime({ offset: true }).optional(),
});
export type CampaignUpdateInput = z.infer<typeof campaignUpdateSchema>;

// ─── Donations ────────────────────────────────────────────────────────────────

export const donationTypeSchema = z.enum([
  "GENERAL",
  "SPONSOR_CHILD",
  "SUPPORT_FAMILY",
  "SPECIFIC_NEED",
]);
export const supportAreaSchema = z.enum([
  "EDUCATION",
  "HEALTH_NUTRITION",
  "CHILD_PROTECTION",
  "FAMILY_EMPOWERMENT",
  "YOUTH_DEVELOPMENT",
  "COMMUNITY_DEVELOPMENT",
]);

export const donationQuerySchema = paginationSchema.extend({
  status: z
    .enum(["PENDING", "PROCESSING", "SUCCESSFUL", "FAILED", "CANCELLED", "REFUNDED"])
    .optional(),
  campaignId: z.string().uuid().optional(),
  currency: z.string().length(3).optional(),
  from: z.string().datetime({ offset: true }).optional(),
  to: z.string().datetime({ offset: true }).optional(),
});
export type DonationQueryInput = z.infer<typeof donationQuerySchema>;

// ─── News comments & likes ───────────────────────────────────────────────────

export const newsCommentSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  /** Optional, seen only by moderators. */
  email: z
    .union([z.string().trim().email("Please enter a valid email address.").max(320), z.literal("")])
    .optional()
    .nullable(),
  body: z.string().trim().min(2, "Please write a comment.").max(2000, "Comments can be up to 2,000 characters."),
  /** Honeypot: hidden from people, so anything here means a bot. */
  website: z.string().max(500).optional(),
});
export type NewsCommentInput = z.infer<typeof newsCommentSchema>;

export const newsLikeSchema = z.object({ visitorId: z.string().uuid() });
export type NewsLikeInput = z.infer<typeof newsLikeSchema>;

export const newsCommentModerationSchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]),
});
export type NewsCommentModerationInput = z.infer<typeof newsCommentModerationSchema>;

// ─── Contact & Newsletter ────────────────────────────────────────────────────

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email(),
  phone: z.string().trim().max(50).optional().nullable(),
  subject: z.string().trim().min(1).max(300),
  message: z.string().trim().min(1).max(10_000),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const PLEDGE_FREQUENCIES = ["One-time", "Monthly", "Quarterly", "Annually"] as const;
export const PLEDGE_METHODS = ["Orange Money", "Afrimoney", "Bank transfer", "Not sure yet"] as const;
export const PLEDGE_STATUSES = ["NEW", "CONTACTED", "FULFILLED", "CANCELLED"] as const;

export const pledgeSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email(),
  phone: z.string().trim().max(50).optional().nullable(),
  amount: z.number().positive().max(100_000_000),
  currency: z.enum(["SLE", "USD"]).default("SLE"),
  frequency: z.enum(PLEDGE_FREQUENCIES),
  paymentMethod: z.enum(PLEDGE_METHODS).optional().nullable(),
  expectedDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable(),
  message: z.string().trim().max(2000).optional().nullable(),
});
export type PledgeInput = z.infer<typeof pledgeSchema>;

export const pledgeUpdateSchema = z.object({
  status: z.enum(PLEDGE_STATUSES).optional(),
  adminNotes: z.string().trim().max(5000).optional().nullable(),
});
export type PledgeUpdateInput = z.infer<typeof pledgeUpdateSchema>;

export const pledgeQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(PLEDGE_STATUSES).optional(),
  search: z.string().trim().max(200).optional(),
});
export type PledgeQueryInput = z.infer<typeof pledgeQuerySchema>;

export const newsletterSchema = z.object({
  email: z.string().trim().email(),
  name: z.string().trim().max(200).optional().nullable(),
  source: z.string().trim().max(100).optional().nullable(),
  consent: z.literal(true),
});
export type NewsletterInput = z.infer<typeof newsletterSchema>;

// ─── Media ────────────────────────────────────────────────────────────────────

export const mediaSchema = z.object({
  folderId: z.string().uuid().optional().nullable(),
  altText: z.string().trim().max(300).optional().nullable(),
  caption: z.string().trim().max(500).optional().nullable(),
});
export type MediaInput = z.infer<typeof mediaSchema>;

// ─── Impact metrics ──────────────────────────────────────────────────────────

export const impactMetricSchema = z.object({
  label: z.string().trim().min(1).max(200),
  value: z.string().trim().min(1).max(100),
  description: z.string().trim().max(1000).optional().nullable(),
  icon: z.string().trim().max(100).optional().nullable(),
  displayOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});
export type ImpactMetricInput = z.infer<typeof impactMetricSchema>;

// ─── Site settings ───────────────────────────────────────────────────────────

export const siteSettingsSchema = z.object({
  organisationName: z.string().trim().min(1).max(200),
  tagline: z.string().trim().max(300).optional().nullable(),
  email: z.string().trim().email().optional().nullable().or(z.literal("")),
  phone: z.string().trim().max(50).optional().nullable(),
  address: z.string().trim().max(500).optional().nullable(),
  logoMediaId: z.string().uuid().optional().nullable(),
  faviconMediaId: z.string().uuid().optional().nullable(),
  socialLinks: z.record(z.string(), z.string().url()).default({}),
  seoTitle: z.string().trim().max(200).optional().nullable(),
  seoDescription: z.string().trim().max(500).optional().nullable(),
  donationSuggestedAmounts: z.array(z.number().positive()).max(20).default([]),
  donationCurrencies: z.array(z.string().length(3)).max(10).default(["SLE"]),
});
export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
