const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const API_PREFIX = "/api/v1";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: Record<string, unknown>,
  ) {
    super(message);
  }
}

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>;
}

export async function apiFetch<T>(
  path: string,
  options: FetchOptions = {},
): Promise<T> {
  const { params, ...init } = options;
  const url = new URL(`${API_URL}${API_PREFIX}${path}`);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
  }

  const res = await fetch(url.toString(), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
    cache: init.cache ?? "no-store",
  });

  const body = (await res.json().catch(() => null)) as
    | { success: true; data: T }
    | { success: false; message: string; code: string; details?: Record<string, unknown> }
    | null;

  if (!res.ok) {
    throw new ApiError(
      res.status,
      body && !body.success ? body.code : "HTTP_ERROR",
      body && !body.success ? body.message : `Request failed (${res.status})`,
      body && !body.success ? body.details : undefined,
    );
  }

  if (body && typeof body === "object" && "success" in body && body.success) {
    return body.data;
  }
  return body as T;
}

// ─── Typed helpers ───────────────────────────────────────────────────────────

import type {
  CampaignDto,
  CommunityDto,
  ContactMessageDto,
  DonationCheckoutResponse,
  DonationDto,
  ImpactMetricDto,
  NewsDto,
  Paginated,
  PartnerDto,
  PaymentDto,
  ProgramDto,
  SiteSettingsDto,
  StoryDto,
} from "@dbc/types";

export const api = {
  settings: {
    public: () => apiFetch<SiteSettingsDto>("/settings/public"),
  },
  programs: {
    list: () => apiFetch<Paginated<ProgramDto>>("/programs", { params: { pageSize: 50 } }),
    bySlug: (slug: string) => apiFetch<ProgramDto>(`/programs/by-slug/${slug}`),
  },
  communities: {
    list: (district?: string) =>
      apiFetch<{ items: CommunityDto[] }>("/communities", { params: { district } }),
  },
  partners: {
    list: () => apiFetch<Paginated<PartnerDto>>("/partners", { params: { pageSize: 100 } }),
  },
  stories: {
    list: (params?: { page?: number; pageSize?: number; search?: string; featured?: boolean }) =>
      apiFetch<Paginated<StoryDto>>("/stories", { params }),
    bySlug: (slug: string) => apiFetch<StoryDto>(`/stories/by-slug/${slug}`),
  },
  news: {
    list: (params?: { page?: number; pageSize?: number; search?: string; categoryId?: string }) =>
      apiFetch<Paginated<NewsDto>>("/news", { params }),
    bySlug: (slug: string) => apiFetch<NewsDto>(`/news/by-slug/${slug}`),
  },
  campaigns: {
    list: () => apiFetch<Paginated<CampaignDto>>("/campaigns", { params: { pageSize: 12 } }),
    bySlug: (slug: string) => apiFetch<CampaignDto>(`/campaigns/by-slug/${slug}`),
  },
  donations: {
    checkout: (data: {
      amount: number;
      currency?: string;
      campaignId?: string | null;
      donorName: string;
      donorEmail: string;
      donorPhone?: string | null;
      isAnonymous?: boolean;
      message?: string | null;
      returnUrl?: string;
    }) => apiFetch<DonationCheckoutResponse>("/donations", { method: "POST", body: JSON.stringify(data) }),
    status: (reference: string) =>
      apiFetch<{
        reference: string;
        status: DonationDto["status"];
        amount: string;
        currency: string;
        campaignName: string | null;
        createdAt: string;
      }>(`/donations/status/${encodeURIComponent(reference)}`),
  },
  contact: {
    submit: (data: { name: string; email: string; phone?: string; subject: string; message: string }) =>
      apiFetch<{ id: string; received: boolean }>("/contact", { method: "POST", body: JSON.stringify(data) }),
  },
  newsletter: {
    subscribe: (data: { email: string; name?: string; source?: string; consent: true }) =>
      apiFetch<{ subscribed: boolean }>("/newsletter/subscribe", { method: "POST", body: JSON.stringify(data) }),
  },
  impact: {
    list: () => apiFetch<ImpactMetricDto[]>("/impact-metrics"),
  },
};

export type { PaymentDto };
