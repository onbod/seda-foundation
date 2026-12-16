// API contract types shared between web, cms and api.

export * from "./enums";

import type {
  CampaignStatus,
  ContentStatus,
  DonationStatus,
  DonationType,
  NewsStatus,
  PartnerType,
  UserRole,
} from "./enums";

export interface ApiError {
  success: false;
  message: string;
  code: string;
  details?: Record<string, unknown>;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  sort?: string;
  order?: "asc" | "desc";
}

// ─── Entities (DTO shapes returned by the API) ───────────────────────────────

export interface UserDto {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
  roles: UserRole[];
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
  /** Invited by email and hasn't accepted (set a password) yet. */
  invitePending?: boolean;
}

export interface GalleryImageDto {
  id: string;
  url: string;
  alt: string | null;
  caption: string | null;
  width: number | null;
  height: number | null;
}

/** Fields the public API adds to every story and news article it returns. */
export interface EditorialFields {
  featuredImageAlt?: string | null;
  featuredImageCaption?: string | null;
  featuredImageWidth?: number | null;
  featuredImageHeight?: number | null;
  socialImageUrl?: string | null;
  categoryName?: string | null;
  categorySlug?: string | null;
  /** Extra photos for the article, in display order (news only). */
  gallery?: GalleryImageDto[];
  /** Neighbouring published items, returned only by the public by-slug endpoint. */
  newer?: { title: string; slug: string } | null;
  older?: { title: string; slug: string } | null;
}

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  createdAt: string;
}

export interface StoryDto extends EditorialFields {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  body: string;
  featuredImageId: string | null;
  featuredImageUrl?: string | null;
  authorId: string | null;
  authorName?: string | null;
  categoryId: string | null;
  tags: string[];
  status: ContentStatus;
  isFeatured: boolean;
  publishedAt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  socialImageId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NewsDto extends EditorialFields {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  body: string;
  featuredImageId: string | null;
  featuredImageUrl?: string | null;
  authorId: string | null;
  authorName?: string | null;
  categoryId: string | null;
  tags: string[];
  galleryImageIds: string[];
  status: NewsStatus;
  isFeatured: boolean;
  publishedAt: string | null;
  scheduledAt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  socialImageId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProgramDto {
  id: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  imageId: string | null;
  imageUrl?: string | null;
  category: string | null;
  isActive: boolean;
  displayOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityDto {
  id: string;
  name: string;
  district: string;
  description: string | null;
  imageId: string | null;
  imageUrl?: string | null;
  latitude: number | null;
  longitude: number | null;
  programIds: string[];
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface PartnerDto {
  id: string;
  name: string;
  logoId: string | null;
  logoUrl?: string | null;
  website: string | null;
  description: string | null;
  partnershipType: PartnerType | null;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignUpdateDto {
  id: string;
  campaignId: string;
  title: string;
  body: string;
  publishedAt: string;
  createdAt: string;
}

export interface CampaignDto {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  featuredImageId: string | null;
  featuredImageUrl?: string | null;
  goalAmount: string;
  currency: string;
  raisedAmount: string;
  supporterCount: number;
  suggestedAmounts: number[];
  status: CampaignStatus;
  isFeatured: boolean;
  startDate: string | null;
  endDate: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  socialImageId: string | null;
  updates?: CampaignUpdateDto[];
  createdAt: string;
  updatedAt: string;
}

export interface DonationDto {
  id: string;
  reference: string;
  campaignId: string | null;
  campaignName?: string | null;
  donorName: string | null;
  donorEmail: string | null;
  donorPhone: string | null;
  isAnonymous: boolean;
  amount: string;
  currency: string;
  status: DonationStatus;
  donationType: DonationType;
  supportArea: string | null;
  message: string | null;
  /** ONLINE (payment provider) or MANUAL (recorded by staff). */
  source: "ONLINE" | "MANUAL" | string;
  paymentMethod: string | null;
  paymentReference: string | null;
  /** When the money arrived; falls back to createdAt for online gifts. */
  receivedAt: string;
  adminNotes: string | null;
  recordedByName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentDto {
  id: string;
  donationId: string;
  provider: string;
  providerReference: string | null;
  amount: string;
  currency: string;
  status: DonationStatus;
  method: string | null;
  failureReason: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface MediaDto {
  id: string;
  folderId: string | null;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  altText: string | null;
  caption: string | null;
  uploadedById: string | null;
  createdAt: string;
}

export type NewsCommentStatus = "PENDING" | "APPROVED" | "REJECTED";

/** An approved comment as shown on the website (no email). */
export interface NewsCommentDto {
  id: string;
  name: string;
  body: string;
  createdAt: string;
}

/** Likes and approved comments for one article, for one visitor. */
export interface NewsEngagementDto {
  likes: number;
  /** Whether this visitor (browser) has liked the article. */
  liked: boolean;
  comments: NewsCommentDto[];
}

/** A comment as moderators see it in the CMS. */
export interface AdminNewsCommentDto extends NewsCommentDto {
  email: string | null;
  status: NewsCommentStatus;
  moderatedAt: string | null;
  newsId: string;
  articleTitle: string;
  articleSlug: string;
}

export interface ContactMessageDto {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export type PledgeStatus =
  | "NEW"
  | "CONTACTED"
  | "CONFIRMED"
  | "PARTIALLY_FULFILLED"
  | "FULFILLED"
  | "CANCELLED"
  | "EXPIRED";

export interface PledgeDto {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  reference: string;
  organisation: string | null;
  pledgeType: "FINANCIAL" | "IN_KIND" | string;
  inKindDescription: string | null;
  focusArea: string | null;
  /** Null for in-kind pledges. A promise, not money received. */
  amount: string | null;
  /** Value staff have confirmed as received. */
  fulfilledAmount: string;
  currency: string;
  frequency: string;
  paymentMethod: string | null;
  expectedDate: string | null;
  followUpDate: string | null;
  message: string | null;
  status: PledgeStatus;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ImpactMetricDto {
  id: string;
  label: string;
  value: string;
  description: string | null;
  icon: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettingsDto {
  id: string;
  organisationName: string;
  tagline: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  logoMediaId: string | null;
  faviconMediaId: string | null;
  socialLinks: Record<string, string>;
  seoTitle: string | null;
  seoDescription: string | null;
  donationSuggestedAmounts: number[];
  donationCurrencies: string[];
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse {
  user: UserDto;
  tokens: AuthTokens;
}

// ─── Website content managed in the CMS ──────────────────────────────────────

export interface ProfileSectionDto {
  kicker?: string;
  title?: string;
  paragraphs: string[];
  quote?: boolean;
}

export interface BoardMemberDto {
  id: string;
  name: string;
  role: string;
  photoUrl: string | null;
  bio: string | null;
  tagline: string | null;
  profileSections: ProfileSectionDto[] | null;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryPhotoDto {
  id: string;
  imageUrl: string;
  width: number | null;
  height: number | null;
  alt: string;
  caption: string | null;
  category: string;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface HeroSlideDto {
  id: string;
  imageUrl: string;
  imagePosition: string | null;
  alt: string;
  eyebrow: string | null;
  title: string;
  highlight: string | null;
  body: string | null;
  primaryLabel: string | null;
  primaryHref: string | null;
  secondaryLabel: string | null;
  secondaryHref: string | null;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}
