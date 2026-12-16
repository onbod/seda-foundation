import {
  pgTable,
  uuid,
  text,
  varchar,
  timestamp,
  boolean,
  integer,
  jsonb,
  pgEnum,
  index,
  uniqueIndex,
  numeric,
  primaryKey,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { users } from "./auth";
import { media } from "./media";

export const contentStatusEnum = pgEnum("content_status", [
  "DRAFT",
  "REVIEW",
  "PUBLISHED",
  "ARCHIVED",
]);

export const newsStatusEnum = pgEnum("news_status", [
  "DRAFT",
  "REVIEW",
  "PUBLISHED",
  "SCHEDULED",
  "ARCHIVED",
]);

export const partnerTypeEnum = pgEnum("partner_type", [
  "NGO",
  "CLINIC",
  "SCHOOL",
  "COMMUNITY",
  "CORPORATE",
  "OTHER",
]);

// ─── Categories & tags ───────────────────────────────────────────────────────

export const storyCategories = pgTable("story_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 220 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const storyTags = pgTable("story_tags", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
});

export const newsCategories = pgTable("news_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 220 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const storyTagAssignments = pgTable(
  "story_tag_assignments",
  {
    storyId: uuid("story_id")
      .notNull()
      .references(() => stories.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => storyTags.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.storyId, t.tagId] })],
);

// ─── Stories ─────────────────────────────────────────────────────────────────

export const stories = pgTable(
  "stories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 300 }).notNull(),
    slug: varchar("slug", { length: 320 }).notNull().unique(),
    summary: text("summary"),
    body: text("body").notNull(),
    featuredImageId: uuid("featured_image_id").references(() => media.id, { onDelete: "set null" }),
    authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    categoryId: uuid("category_id").references(() => storyCategories.id, { onDelete: "set null" }),
    status: contentStatusEnum("status").notNull().default("DRAFT"),
    isFeatured: boolean("is_featured").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    seoTitle: varchar("seo_title", { length: 200 }),
    seoDescription: varchar("seo_description", { length: 500 }),
    socialImageId: uuid("social_image_id").references(() => media.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("stories_status_idx").on(t.status),
    index("stories_slug_idx").on(t.slug),
    index("stories_published_idx").on(t.publishedAt),
    index("stories_category_idx").on(t.categoryId),
    index("stories_featured_idx").on(t.isFeatured),
  ],
);

// ─── News ────────────────────────────────────────────────────────────────────

export const news = pgTable(
  "news",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 300 }).notNull(),
    slug: varchar("slug", { length: 320 }).notNull().unique(),
    summary: text("summary"),
    body: text("body").notNull(),
    featuredImageId: uuid("featured_image_id").references(() => media.id, { onDelete: "set null" }),
    authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    categoryId: uuid("category_id").references(() => newsCategories.id, { onDelete: "set null" }),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    /** Extra photos (media ids, in display order) shown beside the featured image. */
    galleryImageIds: jsonb("gallery_image_ids").$type<string[]>().notNull().default([]),
    status: newsStatusEnum("status").notNull().default("DRAFT"),
    isFeatured: boolean("is_featured").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    seoTitle: varchar("seo_title", { length: 200 }),
    seoDescription: varchar("seo_description", { length: 500 }),
    socialImageId: uuid("social_image_id").references(() => media.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("news_status_idx").on(t.status),
    index("news_slug_idx").on(t.slug),
    index("news_published_idx").on(t.publishedAt),
    index("news_category_idx").on(t.categoryId),
    index("news_featured_idx").on(t.isFeatured),
  ],
);

// ─── News comments & likes ──────────────────────────────────────────────────

export const newsCommentStatusEnum = pgEnum("news_comment_status", [
  "PENDING",
  "APPROVED",
  "REJECTED",
]);

/** Visitor comments on news articles. Shown publicly only once APPROVED in the CMS. */
export const newsComments = pgTable(
  "news_comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    newsId: uuid("news_id")
      .notNull()
      .references(() => news.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    /** Optional, for moderators only; never shown on the website. */
    email: varchar("email", { length: 320 }),
    body: text("body").notNull(),
    status: newsCommentStatusEnum("status").notNull().default("PENDING"),
    moderatedAt: timestamp("moderated_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("news_comments_news_status_idx").on(t.newsId, t.status, t.createdAt),
    index("news_comments_status_created_idx").on(t.status, t.createdAt),
  ],
);

/** One like per article per browser (an anonymous random id kept in the visitor's browser). */
export const newsLikes = pgTable(
  "news_likes",
  {
    newsId: uuid("news_id")
      .notNull()
      .references(() => news.id, { onDelete: "cascade" }),
    visitorId: uuid("visitor_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.newsId, t.visitorId] })],
);

// ─── Programs ────────────────────────────────────────────────────────────────

export const programs = pgTable(
  "programs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 200 }).notNull(),
    slug: varchar("slug", { length: 220 }).notNull().unique(),
    shortDescription: varchar("short_description", { length: 500 }),
    description: text("description"),
    imageId: uuid("image_id").references(() => media.id, { onDelete: "set null" }),
    category: varchar("category", { length: 100 }),
    isActive: boolean("is_active").notNull().default(true),
    displayOrder: integer("display_order").notNull().default(0),
    seoTitle: varchar("seo_title", { length: 200 }),
    seoDescription: varchar("seo_description", { length: 500 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("programs_active_idx").on(t.isActive)],
);

// ─── Communities ─────────────────────────────────────────────────────────────

export const communities = pgTable(
  "communities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 200 }).notNull(),
    district: varchar("district", { length: 200 }).notNull(),
    description: text("description"),
    imageId: uuid("image_id").references(() => media.id, { onDelete: "set null" }),
    latitude: numeric("latitude", { precision: 10, scale: 7 }),
    longitude: numeric("longitude", { precision: 10, scale: 7 }),
    isActive: boolean("is_active").notNull().default(true),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("communities_district_idx").on(t.district)],
);

export const communityPrograms = pgTable(
  "community_programs",
  {
    communityId: uuid("community_id")
      .notNull()
      .references(() => communities.id, { onDelete: "cascade" }),
    programId: uuid("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.communityId, t.programId] })],
);

// ─── Partners ────────────────────────────────────────────────────────────────

export const partners = pgTable(
  "partners",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 200 }).notNull(),
    logoId: uuid("logo_id").references(() => media.id, { onDelete: "set null" }),
    website: varchar("website", { length: 500 }),
    description: text("description"),
    partnershipType: partnerTypeEnum("partnership_type"),
    isActive: boolean("is_active").notNull().default(true),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("partners_active_idx").on(t.isActive)],
);

// ─── Campaigns ───────────────────────────────────────────────────────────────

export const campaignStatusEnum = pgEnum("campaign_status", [
  "DRAFT",
  "ACTIVE",
  "PAUSED",
  "COMPLETED",
  "ARCHIVED",
]);

export const campaigns = pgTable(
  "campaigns",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 200 }).notNull(),
    slug: varchar("slug", { length: 220 }).notNull().unique(),
    shortDescription: varchar("short_description", { length: 500 }),
    description: text("description"),
    featuredImageId: uuid("featured_image_id").references(() => media.id, { onDelete: "set null" }),
    goalAmount: varchar("goal_amount", { length: 30 }).notNull().default("0"), // decimal as string
    currency: varchar("currency", { length: 3 }).notNull().default("SLE"),
    suggestedAmounts: jsonb("suggested_amounts").$type<number[]>().notNull().default([]),
    status: campaignStatusEnum("status").notNull().default("DRAFT"),
    isFeatured: boolean("is_featured").notNull().default(false),
    startDate: timestamp("start_date", { withTimezone: true }),
    endDate: timestamp("end_date", { withTimezone: true }),
    seoTitle: varchar("seo_title", { length: 200 }),
    seoDescription: varchar("seo_description", { length: 500 }),
    socialImageId: uuid("social_image_id").references(() => media.id, { onDelete: "set null" }),
    createdById: uuid("created_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("campaigns_status_idx").on(t.status),
    index("campaigns_slug_idx").on(t.slug),
    index("campaigns_featured_idx").on(t.isFeatured),
  ],
);

export const campaignUpdates = pgTable(
  "campaign_updates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 300 }).notNull(),
    body: text("body").notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("campaign_updates_campaign_idx").on(t.campaignId)],
);

// ─── Donations & payments ────────────────────────────────────────────────────

export const donationStatusEnum = pgEnum("donation_status", [
  "PENDING",
  "PROCESSING",
  "SUCCESSFUL",
  "FAILED",
  "CANCELLED",
  "REFUNDED",
]);

export const donations = pgTable(
  "donations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** DON-YYYY-0001 for gifts recorded in the CMS; online gifts set their own. */
    reference: varchar("reference", { length: 64 })
      .notNull()
      .unique()
      .default(sql`('DON-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('donation_reference_seq')::text, 4, '0'))`),
    campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "set null" }),
    donorName: varchar("donor_name", { length: 200 }),
    donorEmail: varchar("donor_email", { length: 320 }),
    donorPhone: varchar("donor_phone", { length: 50 }),
    isAnonymous: boolean("is_anonymous").notNull().default(false),
    amount: varchar("amount", { length: 30 }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().default("SLE"),
    status: donationStatusEnum("status").notNull().default("PENDING"),
    /** GENERAL | SPONSOR_CHILD | SUPPORT_FAMILY | SPECIFIC_NEED (see @dbc/types DonationType). */
    donationType: varchar("donation_type", { length: 40 }).notNull().default("GENERAL"),
    /** Programme area for SPECIFIC_NEED donations (see @dbc/types SupportArea). */
    supportArea: varchar("support_area", { length: 40 }),
    message: text("message"),
    receiptSentAt: timestamp("receipt_sent_at", { withTimezone: true }),
    /** ONLINE (from a payment provider) or MANUAL (recorded by staff in the CMS). */
    source: varchar("source", { length: 20 }).notNull().default("ONLINE"),
    /** How the gift was paid, e.g. Orange Money, Afrimoney, Bank transfer, Cash. */
    paymentMethod: varchar("payment_method", { length: 40 }),
    /** The bank or mobile money transaction ID, for matching statements. */
    paymentReference: varchar("payment_reference", { length: 100 }),
    /** When the money arrived (manual records); online gifts use createdAt. */
    receivedAt: timestamp("received_at", { withTimezone: true }),
    adminNotes: text("admin_notes"),
    recordedBy: uuid("recorded_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("donations_received_idx").on(t.receivedAt),
    index("donations_status_idx").on(t.status),
    index("donations_campaign_idx").on(t.campaignId),
    index("donations_created_idx").on(t.createdAt),
    index("donations_email_idx").on(t.donorEmail),
    uniqueIndex("donations_reference_idx").on(t.reference),
  ],
);

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    donationId: uuid("donation_id")
      .notNull()
      .references(() => donations.id, { onDelete: "cascade" }),
    provider: varchar("provider", { length: 50 }).notNull().default("monime"),
    providerReference: varchar("provider_reference", { length: 200 }),
    checkoutId: varchar("checkout_id", { length: 200 }),
    amount: varchar("amount", { length: 30 }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().default("SLE"),
    status: donationStatusEnum("status").notNull().default("PENDING"),
    method: varchar("method", { length: 50 }),
    failureReason: text("failure_reason"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("payments_donation_idx").on(t.donationId),
    index("payments_provider_ref_idx").on(t.provider, t.providerReference),
    index("payments_status_idx").on(t.status),
  ],
);

export const paymentEvents = pgTable(
  "payment_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    paymentId: uuid("payment_id")
      .notNull()
      .references(() => payments.id, { onDelete: "cascade" }),
    eventType: varchar("event_type", { length: 100 }).notNull(),
    payload: jsonb("payload"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("payment_events_payment_idx").on(t.paymentId)],
);

export const paymentWebhooks = pgTable(
  "payment_webhooks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    provider: varchar("provider", { length: 50 }).notNull().default("monime"),
    eventId: varchar("event_id", { length: 200 }).notNull(),
    eventType: varchar("event_type", { length: 100 }),
    payload: jsonb("payload").notNull(),
    signature: text("signature"),
    processedAt: timestamp("processed_at", { withTimezone: true }),
    processingError: text("processing_error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("payment_webhooks_event_idx").on(t.provider, t.eventId),
    index("payment_webhooks_created_idx").on(t.createdAt),
  ],
);

// ─── Contact, newsletter, misc ───────────────────────────────────────────────

export const contactMessages = pgTable(
  "contact_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 200 }).notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    phone: varchar("phone", { length: 50 }),
    subject: varchar("subject", { length: 300 }).notNull(),
    message: text("message").notNull(),
    isRead: boolean("is_read").notNull().default(false),
    /** NEW | IN_REVIEW | REPLIED | CLOSED. */
    status: varchar("status", { length: 20 }).notNull().default("NEW"),
    adminNotes: text("admin_notes"),
    repliedAt: timestamp("replied_at", { withTimezone: true }),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("contact_messages_created_idx").on(t.createdAt), index("contact_messages_status_idx").on(t.status)],
);

/** Email replies sent from the CMS, with their delivery result. */
export const contactReplies = pgTable(
  "contact_replies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    messageId: uuid("message_id")
      .notNull()
      .references(() => contactMessages.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    subject: varchar("subject", { length: 300 }).notNull(),
    body: text("body").notNull(),
    /** SENT | FAILED | NOT_CONFIGURED (email service not set up). */
    deliveryStatus: varchar("delivery_status", { length: 20 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("contact_replies_message_idx").on(t.messageId)],
);

export const pledgeStatusEnum = pgEnum("pledge_status", [
  "NEW",
  "CONTACTED",
  "FULFILLED",
  "CANCELLED",
  "CONFIRMED",
  "PARTIALLY_FULFILLED",
  "EXPIRED",
]);

/** A promise to give later, made through the website's pledge form. No payment is taken online. */
export const pledges = pgTable(
  "pledges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 200 }).notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    phone: varchar("phone", { length: 50 }),
    /** Human-friendly reference, e.g. PLG-2026-0007 (from pledge_reference_seq). */
    reference: varchar("reference", { length: 20 })
      .notNull()
      .unique()
      .default(sql`'PLG-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('pledge_reference_seq')::text, 4, '0')`),
    /** Company or organisation making the pledge, if any. */
    organisation: varchar("organisation", { length: 200 }),
    /** FINANCIAL (amount) or IN_KIND (goods or services, described below). */
    pledgeType: varchar("pledge_type", { length: 20 }).notNull().default("FINANCIAL"),
    inKindDescription: text("in_kind_description"),
    /** Slug of a SEDA focus area, e.g. "education". */
    focusArea: varchar("focus_area", { length: 40 }),
    /** Null for in-kind pledges. A pledge is a promise: this is not money received. */
    amount: numeric("amount", { precision: 14, scale: 2 }),
    /** Value recorded as fulfilled so far (by staff, after confirming receipt). */
    fulfilledAmount: numeric("fulfilled_amount", { precision: 14, scale: 2 }).notNull().default("0"),
    currency: varchar("currency", { length: 3 }).notNull().default("SLE"),
    frequency: varchar("frequency", { length: 30 }).notNull(),
    paymentMethod: varchar("payment_method", { length: 50 }),
    expectedDate: varchar("expected_date", { length: 10 }),
    message: text("message"),
    status: pledgeStatusEnum("status").notNull().default("NEW"),
    adminNotes: text("admin_notes"),
    followUpDate: varchar("follow_up_date", { length: 10 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("pledges_created_idx").on(t.createdAt), index("pledges_status_idx").on(t.status)],
);

export const newsletterSubscribers = pgTable(
  "newsletter_subscribers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", { length: 320 }).notNull().unique(),
    name: varchar("name", { length: 200 }),
    source: varchar("source", { length: 100 }),
    consentAt: timestamp("consent_at", { withTimezone: true }),
    unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
);

export const impactMetrics = pgTable("impact_metrics", {
  id: uuid("id").primaryKey().defaultRandom(),
  label: varchar("label", { length: 200 }).notNull(),
  value: varchar("value", { length: 100 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 100 }),
  displayOrder: integer("display_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const siteSettings = pgTable("site_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  organisationName: varchar("organisation_name", { length: 200 }).notNull().default("Dream Big for Children"),
  tagline: varchar("tagline", { length: 300 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  address: varchar("address", { length: 500 }),
  logoMediaId: uuid("logo_media_id").references(() => media.id, { onDelete: "set null" }),
  faviconMediaId: uuid("favicon_media_id").references(() => media.id, { onDelete: "set null" }),
  socialLinks: jsonb("social_links").$type<Record<string, string>>().notNull().default({}),
  seoTitle: varchar("seo_title", { length: 200 }),
  seoDescription: varchar("seo_description", { length: 500 }),
  shortName: varchar("short_name", { length: 100 }),
  description: text("description"),
  about: text("about"),
  vision: text("vision"),
  mission: text("mission"),
  focusAreas: jsonb("focus_areas").$type<string[]>().notNull().default([]),
  workingHours: varchar("working_hours", { length: 200 }),
  seoKeywords: varchar("seo_keywords", { length: 500 }),
  allowIndexing: boolean("allow_indexing").notNull().default(true),
  /** Image URLs (an uploaded media URL or a path bundled with the website). */
  logoUrl: varchar("logo_url", { length: 1000 }),
  faviconUrl: varchar("favicon_url", { length: 1000 }),
  socialImageUrl: varchar("social_image_url", { length: 1000 }),
  notificationPrefs: jsonb("notification_prefs")
    .$type<{ contactForm?: boolean; pledges?: boolean; donationEnquiries?: boolean }>()
    .notNull()
    .default({}),
  /** Mobile Money and bank details shown on the Donate page. */
  donationDetails: jsonb("donation_details")
    .$type<{
      mobileMoney?: { provider: string; number: string; accountName?: string }[];
      banks?: { bankName: string; accountName: string; accountNumber: string; branch?: string }[];
      instructions?: string | null;
      confirmed?: boolean;
    }>()
    .notNull()
    .default({}),
  donationSuggestedAmounts: jsonb("donation_suggested_amounts")
    .$type<number[]>()
    .notNull()
    .default([]),
  donationCurrencies: jsonb("donation_currencies")
    .$type<string[]>()
    .notNull()
    .default(["SLE"]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    action: varchar("action", { length: 100 }).notNull(),
    resource: varchar("resource", { length: 100 }).notNull(),
    resourceId: varchar("resource_id", { length: 100 }),
    oldValue: jsonb("old_value"),
    newValue: jsonb("new_value"),
    ipAddress: varchar("ip_address", { length: 100 }),
    userAgent: varchar("user_agent", { length: 500 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("audit_logs_user_idx").on(t.userId),
    index("audit_logs_resource_idx").on(t.resource, t.resourceId),
    index("audit_logs_created_idx").on(t.createdAt),
  ],
);

// ─── Relations ───────────────────────────────────────────────────────────────

export const storiesRelations = relations(stories, ({ one, many }) => ({
  author: one(users, { fields: [stories.authorId], references: [users.id] }),
  category: one(storyCategories, { fields: [stories.categoryId], references: [storyCategories.id] }),
  featuredImage: one(media, { fields: [stories.featuredImageId], references: [media.id] }),
  tags: many(storyTagAssignments),
}));

export const storyTagAssignmentsRelations = relations(storyTagAssignments, ({ one }) => ({
  story: one(stories, { fields: [storyTagAssignments.storyId], references: [stories.id] }),
  tag: one(storyTags, { fields: [storyTagAssignments.tagId], references: [storyTags.id] }),
}));

export const newsRelations = relations(news, ({ one }) => ({
  author: one(users, { fields: [news.authorId], references: [users.id] }),
  category: one(newsCategories, { fields: [news.categoryId], references: [newsCategories.id] }),
  featuredImage: one(media, { fields: [news.featuredImageId], references: [media.id] }),
}));

export const programsRelations = relations(programs, ({ many }) => ({
  communities: many(communityPrograms),
}));

export const communitiesRelations = relations(communities, ({ many, one }) => ({
  image: one(media, { fields: [communities.imageId], references: [media.id] }),
  programs: many(communityPrograms),
}));

export const communityProgramsRelations = relations(communityPrograms, ({ one }) => ({
  community: one(communities, { fields: [communityPrograms.communityId], references: [communities.id] }),
  program: one(programs, { fields: [communityPrograms.programId], references: [programs.id] }),
}));

export const campaignsRelations = relations(campaigns, ({ one, many }) => ({
  featuredImage: one(media, { fields: [campaigns.featuredImageId], references: [media.id] }),
  updates: many(campaignUpdates),
  donations: many(donations),
}));

export const campaignUpdatesRelations = relations(campaignUpdates, ({ one }) => ({
  campaign: one(campaigns, { fields: [campaignUpdates.campaignId], references: [campaigns.id] }),
}));

export const donationsRelations = relations(donations, ({ one, many }) => ({
  campaign: one(campaigns, { fields: [donations.campaignId], references: [campaigns.id] }),
  payments: many(payments),
}));

export const paymentsRelations = relations(payments, ({ one, many }) => ({
  donation: one(donations, { fields: [payments.donationId], references: [donations.id] }),
  events: many(paymentEvents),
}));

export const paymentEventsRelations = relations(paymentEvents, ({ one }) => ({
  payment: one(payments, { fields: [paymentEvents.paymentId], references: [payments.id] }),
}));

// ─── Website content managed in the CMS ──────────────────────────────────────
// Image fields hold a URL: either an uploaded media item's URL or a path to a
// photo bundled with the website (e.g. /images/members/name.jpg).

/** Board members shown on the About and Home pages. */
export const boardMembers = pgTable(
  "board_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: varchar("name", { length: 200 }).notNull(),
    role: varchar("role", { length: 200 }).notNull(),
    photoUrl: varchar("photo_url", { length: 1000 }),
    bio: text("bio"),
    tagline: text("tagline"),
    /** Full profile: [{ kicker?, title?, paragraphs: string[], quote? }]. */
    profileSections: jsonb("profile_sections").$type<
      { kicker?: string; title?: string; paragraphs: string[]; quote?: boolean }[]
    >(),
    isActive: boolean("is_active").notNull().default(true),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("board_members_order_idx").on(t.isActive, t.displayOrder)],
);

/** Albums on the Gallery page; a photo's `category` holds its album's name. */
export const galleryAlbums = pgTable("gallery_albums", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  description: text("description"),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Photos on the website's Gallery page. */
export const galleryPhotos = pgTable(
  "gallery_photos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    imageUrl: varchar("image_url", { length: 1000 }).notNull(),
    width: integer("width"),
    height: integer("height"),
    alt: varchar("alt", { length: 500 }).notNull(),
    caption: text("caption"),
    category: varchar("category", { length: 50 }).notNull(),
    isActive: boolean("is_active").notNull().default(true),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("gallery_photos_order_idx").on(t.isActive, t.displayOrder)],
);

/** Slides in the Home page hero carousel (after the fixed first slide). */
export const heroSlides = pgTable(
  "hero_slides",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    imageUrl: varchar("image_url", { length: 1000 }).notNull(),
    /** CSS object-position, e.g. "50% 40%". */
    imagePosition: varchar("image_position", { length: 50 }),
    alt: varchar("alt", { length: 500 }).notNull(),
    eyebrow: varchar("eyebrow", { length: 100 }),
    title: varchar("title", { length: 200 }).notNull(),
    highlight: varchar("highlight", { length: 200 }),
    body: text("body"),
    primaryLabel: varchar("primary_label", { length: 100 }),
    primaryHref: varchar("primary_href", { length: 500 }),
    secondaryLabel: varchar("secondary_label", { length: 100 }),
    secondaryHref: varchar("secondary_href", { length: 500 }),
    isActive: boolean("is_active").notNull().default(true),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("hero_slides_order_idx").on(t.isActive, t.displayOrder)],
);
