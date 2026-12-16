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
  // Optional: browsers send the refresh token as an httpOnly cookie instead.
  refreshToken: z.string().min(1).optional(),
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
  roles: z.array(z.enum(["SUPER_ADMIN", "ADMIN", "STAFF"])).min(1),
  isActive: z.boolean().default(true),
});
export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = createUserSchema.partial().omit({ password: true });
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

/** An administrator setting a new password for another account. */
export const setPasswordSchema = z.object({ password: z.string().min(8).max(200) });
export type SetPasswordInput = z.infer<typeof setPasswordSchema>;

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

/** A date (YYYY-MM-DD) or a full ISO date-time. */
const dateOrDateTime = z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.string().datetime({ offset: true })]);

export const donationQuerySchema = paginationSchema.extend({
  status: z
    .enum(["PENDING", "PROCESSING", "SUCCESSFUL", "FAILED", "CANCELLED", "REFUNDED"])
    .optional(),
  campaignId: z.string().uuid().optional(),
  currency: z.string().length(3).optional(),
  from: dateOrDateTime.optional(),
  to: dateOrDateTime.optional(),
  source: z.enum(["ONLINE", "MANUAL"]).optional(),
  paymentMethod: z.string().trim().max(40).optional(),
  focusArea: z.string().trim().max(40).optional(),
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

export const MESSAGE_STATUSES = ["NEW", "IN_REVIEW", "REPLIED", "CLOSED"] as const;

export const messageUpdateSchema = z.object({
  isRead: z.boolean().optional(),
  status: z.enum(MESSAGE_STATUSES).optional(),
  archived: z.boolean().optional(),
  adminNotes: z.string().trim().max(5000).optional().nullable(),
});
export type MessageUpdateInput = z.infer<typeof messageUpdateSchema>;

export const messageReplySchema = z.object({
  subject: z.string().trim().min(1).max(300),
  body: z.string().trim().min(1).max(20_000),
});
export type MessageReplyInput = z.infer<typeof messageReplySchema>;

export const PLEDGE_FREQUENCIES = ["One-time", "Monthly", "Quarterly", "Annually"] as const;
export const PLEDGE_METHODS = ["Orange Money", "Afrimoney", "Bank transfer", "Not sure yet"] as const;
/** NEW is shown as "Pending"; CONTACTED is kept for pledges recorded before the other states existed. */
export const PLEDGE_STATUSES = [
  "NEW",
  "CONTACTED",
  "CONFIRMED",
  "PARTIALLY_FULFILLED",
  "FULFILLED",
  "CANCELLED",
  "EXPIRED",
] as const;
export const PLEDGE_TYPES = ["FINANCIAL", "IN_KIND"] as const;
export const FOCUS_AREA_SLUGS = ["agriculture", "education", "energy", "health", "social-services"] as const;
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

/** How a gift recorded in the CMS was paid. */
export const DONATION_METHODS = ["Orange Money", "Afrimoney", "Bank transfer", "Cash", "Cheque", "Other"] as const;
/** Statuses staff can give a recorded gift: received, awaiting confirmation, returned or void. */
export const RECORDED_DONATION_STATUSES = ["SUCCESSFUL", "PENDING", "REFUNDED", "CANCELLED"] as const;

/** A donation received outside the website (mobile money, bank, cash), recorded by staff. */
const donationRecordFields = z.object({
    isAnonymous: z.boolean().default(false),
    donorName: z.string().trim().max(200).optional().nullable(),
    donorEmail: z.string().trim().email().optional().nullable().or(z.literal("")),
    donorPhone: z.string().trim().max(50).optional().nullable(),
    amount: z.number().positive().max(10_000_000_000),
    currency: z.enum(["SLE", "USD"]).default("SLE"),
    paymentMethod: z.enum(DONATION_METHODS),
    paymentReference: z.string().trim().max(100).optional().nullable(),
    receivedAt: isoDate,
    focusArea: z.enum(FOCUS_AREA_SLUGS).optional().nullable(),
    status: z.enum(RECORDED_DONATION_STATUSES).default("SUCCESSFUL"),
    message: z.string().trim().max(2000).optional().nullable(),
    adminNotes: z.string().trim().max(5000).optional().nullable(),
});
/** Allows a day's leeway for timezones. */
const notFuture = (d: string) => d <= new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);

export const donationRecordSchema = donationRecordFields
  .refine((d) => d.isAnonymous || !!d.donorName?.trim(), {
    message: "Enter the donor's name, or mark the gift as anonymous.",
    path: ["donorName"],
  })
  .refine((d) => notFuture(d.receivedAt), { message: "The date received can't be in the future.", path: ["receivedAt"] });
export type DonationRecordInput = z.infer<typeof donationRecordSchema>;

/** Editing a recorded gift: any of the same fields. */
export const donationUpdateSchema = donationRecordFields
  .partial()
  .refine((d) => d.receivedAt === undefined || notFuture(d.receivedAt), {
    message: "The date received can't be in the future.",
    path: ["receivedAt"],
  })
  .refine((d) => d.isAnonymous !== false || d.donorName === undefined || !!d.donorName?.trim(), {
    message: "Enter the donor's name, or mark the gift as anonymous.",
    path: ["donorName"],
  });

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

/** A pledge recorded by staff (e.g. from a partner), financial or in kind. */
export const pledgeAdminSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    organisation: z.string().trim().max(200).optional().nullable(),
    email: z.string().trim().email(),
    phone: z.string().trim().max(50).optional().nullable(),
    pledgeType: z.enum(PLEDGE_TYPES).default("FINANCIAL"),
    amount: z.number().positive().max(10_000_000_000).optional().nullable(),
    inKindDescription: z.string().trim().max(2000).optional().nullable(),
    currency: z.enum(["SLE", "USD"]).default("SLE"),
    frequency: z.enum(PLEDGE_FREQUENCIES).default("One-time"),
    focusArea: z.enum(FOCUS_AREA_SLUGS).optional().nullable(),
    expectedDate: isoDate.optional().nullable(),
    followUpDate: isoDate.optional().nullable(),
    status: z.enum(PLEDGE_STATUSES).default("NEW"),
    message: z.string().trim().max(2000).optional().nullable(),
    adminNotes: z.string().trim().max(5000).optional().nullable(),
  })
  .refine((p) => (p.pledgeType === "FINANCIAL" ? !!p.amount : !!p.inKindDescription?.trim()), {
    message: "Enter an amount for a financial pledge, or describe an in-kind pledge.",
    path: ["amount"],
  });
export type PledgeAdminInput = z.infer<typeof pledgeAdminSchema>;

export const pledgeUpdateSchema = z.object({
  status: z.enum(PLEDGE_STATUSES).optional(),
  adminNotes: z.string().trim().max(5000).optional().nullable(),
  name: z.string().trim().min(1).max(200).optional(),
  organisation: z.string().trim().max(200).optional().nullable(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().max(50).optional().nullable(),
  pledgeType: z.enum(PLEDGE_TYPES).optional(),
  amount: z.number().positive().max(10_000_000_000).optional().nullable(),
  inKindDescription: z.string().trim().max(2000).optional().nullable(),
  currency: z.enum(["SLE", "USD"]).optional(),
  frequency: z.enum(PLEDGE_FREQUENCIES).optional(),
  focusArea: z.enum(FOCUS_AREA_SLUGS).optional().nullable(),
  expectedDate: isoDate.optional().nullable(),
  followUpDate: isoDate.optional().nullable(),
  /** Value confirmed as received so far. */
  fulfilledAmount: z.number().min(0).max(10_000_000_000).optional(),
});
export type PledgeUpdateInput = z.infer<typeof pledgeUpdateSchema>;

export const pledgeQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(PLEDGE_STATUSES).optional(),
  search: z.string().trim().max(200).optional(),
  focusArea: z.enum(FOCUS_AREA_SLUGS).optional(),
  from: isoDate.optional(),
  to: isoDate.optional(),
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
  shortName: z.string().trim().max(100).optional().nullable(),
  description: z.string().trim().max(2000).optional().nullable(),
  about: z.string().trim().max(10_000).optional().nullable(),
  vision: z.string().trim().max(2000).optional().nullable(),
  mission: z.string().trim().max(2000).optional().nullable(),
  focusAreas: z.array(z.string().trim().min(1).max(100)).max(20).optional(),
  workingHours: z.string().trim().max(200).optional().nullable(),
  seoKeywords: z.string().trim().max(500).optional().nullable(),
  allowIndexing: z.boolean().optional(),
  logoUrl: z.string().trim().max(1000).optional().nullable(),
  faviconUrl: z.string().trim().max(1000).optional().nullable(),
  socialImageUrl: z.string().trim().max(1000).optional().nullable(),
  notificationPrefs: z
    .object({ contactForm: z.boolean().optional(), pledges: z.boolean().optional(), donationEnquiries: z.boolean().optional() })
    .optional(),
  donationDetails: z
    .object({
      mobileMoney: z
        .array(z.object({ provider: z.string().trim().min(1).max(60), number: z.string().trim().min(3).max(40), accountName: z.string().trim().max(200).optional() }))
        .max(10)
        .optional(),
      banks: z
        .array(
          z.object({
            bankName: z.string().trim().min(1).max(200),
            accountName: z.string().trim().min(1).max(200),
            accountNumber: z.string().trim().min(3).max(60),
            branch: z.string().trim().max(200).optional(),
          }),
        )
        .max(10)
        .optional(),
      instructions: z.string().trim().max(2000).optional().nullable(),
      /** Only confirmed details are shown on the public Donate page. */
      confirmed: z.boolean().optional(),
    })
    .optional(),
});
export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;

// ─── Website content managed in the CMS ──────────────────────────────────────

/** An uploaded media URL (https://…) or a site-relative path (/images/…). */
const imageUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v.startsWith("/") || /^https?:\/\//.test(v), "Must be a URL or a path starting with /");
const optionalText = (max: number) => z.string().trim().max(max).optional().nullable();
/** Link target: a site path (/donate) or a full URL. */
const href = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || v.startsWith("/") || /^https?:\/\//.test(v), "Must be a path starting with / or a URL")
  .optional()
  .nullable();

export const profileSectionSchema = z.object({
  kicker: optionalText(100).transform((v) => v || undefined),
  title: optionalText(200).transform((v) => v || undefined),
  paragraphs: z.array(z.string().trim().min(1).max(5000)).min(1).max(50),
  quote: z.boolean().optional(),
});

export const boardMemberSchema = z.object({
  name: z.string().trim().min(1).max(200),
  role: z.string().trim().min(1).max(200),
  photoUrl: imageUrl.optional().nullable().or(z.literal("")),
  bio: optionalText(2000),
  tagline: optionalText(1000),
  profileSections: z.array(profileSectionSchema).max(30).optional().nullable(),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
});
export type BoardMemberInput = z.infer<typeof boardMemberSchema>;

/** The website's original gallery albums; staff can add more (see galleryAlbumSchema). */
export const GALLERY_CATEGORIES = ["Education", "Health", "Community", "Team", "In the News"] as const;

export const galleryAlbumSchema = z.object({
  name: z.string().trim().min(1).max(50),
  description: optionalText(1000),
  displayOrder: z.number().int().min(0).default(0),
});
export type GalleryAlbumInput = z.infer<typeof galleryAlbumSchema>;

export const galleryPhotoSchema = z.object({
  imageUrl,
  width: z.number().int().positive().optional().nullable(),
  height: z.number().int().positive().optional().nullable(),
  alt: z.string().trim().min(1).max(500),
  caption: optionalText(1000),
  /** The album's name; the API checks that the album exists. */
  category: z.string().trim().min(1).max(50),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
});
export type GalleryPhotoInput = z.infer<typeof galleryPhotoSchema>;

export const heroSlideSchema = z.object({
  imageUrl,
  imagePosition: optionalText(50),
  alt: z.string().trim().min(1).max(500),
  eyebrow: optionalText(100),
  title: z.string().trim().min(1).max(200),
  highlight: optionalText(200),
  body: optionalText(2000),
  primaryLabel: optionalText(100),
  primaryHref: href,
  secondaryLabel: optionalText(100),
  secondaryHref: href,
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).default(0),
});
export type HeroSlideInput = z.infer<typeof heroSlideSchema>;
