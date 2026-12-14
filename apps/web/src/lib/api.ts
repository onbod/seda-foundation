const API_PREFIX = "/api/v1";

/**
 * Where the API lives. On the server, use the private Vercel service binding
 * (BACKEND_URL, injected at runtime). In the browser, the API is served from
 * this same origin under /api, unless NEXT_PUBLIC_API_URL points elsewhere.
 */
function apiBase(): string {
  if (typeof window === "undefined") {
    return process.env.BACKEND_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
  }
  return process.env.NEXT_PUBLIC_API_URL ?? window.location.origin;
}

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

/** Query options shared by the public stories and news lists. */
export type EditorialListParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  /** Category slug. */
  category?: string;
  categoryId?: string;
  featured?: boolean;
  sort?: "newest" | "oldest";
};

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined | null>;
}

export async function apiFetch<T>(
  path: string,
  options: FetchOptions = {},
): Promise<T> {
  const { params, ...init } = options;
  const url = new URL(`${apiBase().replace(/\/+$/, "")}${API_PREFIX}${path}`);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
  }

  const onServer = typeof window === "undefined";
  const cacheableRead = onServer && (init.method ?? "GET").toUpperCase() === "GET" && init.cache === undefined;
  const res = await fetch(url.toString(), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
    // Server-side reads of public content are cached for 60 s, so pages can be
    // pre-rendered and served instantly instead of rendered on every visit;
    // new CMS content appears within a minute. Writes and browser calls are never cached.
    ...(cacheableRead
      ? { next: init.next ?? { revalidate: 60 } }
      : { cache: init.cache ?? "no-store" }),
    // On the server, give up after 5 s so a slow or missing backend can't hold
    // a page render: callers fall back (e.g. news to content/news.json).
    signal: init.signal ?? (onServer ? AbortSignal.timeout(5000) : undefined),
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

/**
 * A message that is safe to show a visitor. Server-side validation messages
 * are passed through; network failures ("Failed to fetch") become plain
 * language.
 */
export function friendlyError(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err instanceof ApiError) return err.status >= 500 ? fallback : err.message;
  if (err instanceof TypeError) {
    return "We couldn't reach our server. Please check your internet connection and try again.";
  }
  return fallback;
}

// ─── Typed helpers ───────────────────────────────────────────────────────────

import type {
  CampaignDto,
  CategoryDto,
  NewsEngagementDto,
  CommunityDto,
  ContactMessageDto,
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
    list: (params?: EditorialListParams) => apiFetch<Paginated<StoryDto>>("/stories", { params }),
    bySlug: (slug: string) => apiFetch<StoryDto>(`/stories/by-slug/${encodeURIComponent(slug)}`),
    categories: () => apiFetch<CategoryDto[]>("/stories/categories"),
  },
  news: {
    list: (params?: EditorialListParams) => apiFetch<Paginated<NewsDto>>("/news", { params }),
    bySlug: (slug: string) => apiFetch<NewsDto>(`/news/by-slug/${encodeURIComponent(slug)}`),
    categories: () => apiFetch<CategoryDto[]>("/news/categories"),
    /** Like count, whether this visitor liked it, and approved comments. */
    engagement: (slug: string, visitorId?: string) =>
      apiFetch<NewsEngagementDto>(`/news/by-slug/${encodeURIComponent(slug)}/engagement`, { params: { visitorId } }),
    like: (slug: string, visitorId: string) =>
      apiFetch<{ likes: number; liked: boolean }>(`/news/by-slug/${encodeURIComponent(slug)}/likes`, {
        method: "POST",
        body: JSON.stringify({ visitorId }),
      }),
    unlike: (slug: string, visitorId: string) =>
      apiFetch<{ likes: number; liked: boolean }>(
        `/news/by-slug/${encodeURIComponent(slug)}/likes/${encodeURIComponent(visitorId)}`,
        { method: "DELETE" },
      ),
    /** Comments are held for moderation; the response never includes the comment. */
    comment: (slug: string, input: { name: string; email?: string; body: string; website?: string }) =>
      apiFetch<{ status: "PENDING" }>(`/news/by-slug/${encodeURIComponent(slug)}/comments`, {
        method: "POST",
        body: JSON.stringify(input),
      }),
  },
  campaigns: {
    list: () => apiFetch<Paginated<CampaignDto>>("/campaigns", { params: { pageSize: 12 } }),
    bySlug: (slug: string) => apiFetch<CampaignDto>(`/campaigns/by-slug/${slug}`),
  },
  pledges: {
    create: (data: {
      name: string;
      email: string;
      phone?: string | null;
      amount: number;
      currency: "SLE" | "USD";
      frequency: "One-time" | "Monthly" | "Quarterly" | "Annually";
      paymentMethod?: "Orange Money" | "Afrimoney" | "Bank transfer" | "Not sure yet" | null;
      expectedDate?: string | null;
      message?: string | null;
    }) => apiFetch<{ id: string; received: boolean }>("/pledges", { method: "POST", body: JSON.stringify(data) }),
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
