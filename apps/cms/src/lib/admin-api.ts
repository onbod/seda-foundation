import { apiFetch } from "./api";
import type { UserDto, Paginated, PledgeDto, DonationDto, AdminNewsCommentDto, NewsCommentStatus } from "@dbc/types";

export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<{ user: UserDto }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () => apiFetch<{ success: boolean }>("/auth/logout", { method: "POST", body: "{}" }),
  me: () => apiFetch<UserDto>("/auth/me"),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiFetch<{ success: boolean }>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  forgotPassword: (email: string) =>
    apiFetch<{ success: boolean }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  resetPassword: (token: string, password: string) =>
    apiFetch<{ success: boolean }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    }),
};

// ─── Generic admin list/detail helpers ───────────────────────────────────────

function qs(params?: Record<string, string | number | undefined>): Record<string, string | number | undefined> {
  return params ?? {};
}

export const storiesApi = {
  list: (p?: { page?: number; pageSize?: number; status?: string; search?: string }) =>
    apiFetch<Paginated<any>>("/stories/admin/all", { params: qs(p as never) }),
  get: (id: string) => apiFetch<any>(`/stories/${id}`),
  create: (data: any) => apiFetch<any>("/stories", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch<any>(`/stories/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<any>(`/stories/${id}`, { method: "DELETE" }),
  duplicate: (id: string) => apiFetch<any>(`/stories/${id}/duplicate`, { method: "POST", body: "{}" }),
  categories: () => apiFetch<any[]>("/stories/admin/categories"),
  createCategory: (data: { name: string; slug?: string; description?: string }) =>
    apiFetch<any>("/stories/admin/categories", { method: "POST", body: JSON.stringify(data) }),
};

export const newsApi = {
  list: (p?: { page?: number; pageSize?: number; status?: string; search?: string; categoryId?: string; featured?: "true" | "false" }) =>
    apiFetch<Paginated<any>>("/news/admin/all", { params: qs(p as never) }),
  get: (id: string) => apiFetch<any>(`/news/${id}`),
  create: (data: any) => apiFetch<any>("/news", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch<any>(`/news/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<any>(`/news/${id}`, { method: "DELETE" }),
  categories: () => apiFetch<any[]>("/news/admin/categories"),
  createCategory: (data: { name: string; slug?: string }) =>
    apiFetch<any>("/news/admin/categories", { method: "POST", body: JSON.stringify(data) }),
};

export const programsApi = {
  list: (p?: { page?: number; pageSize?: number; search?: string }) =>
    apiFetch<Paginated<any>>("/programs/admin/all", { params: qs(p as never) }),
  get: (id: string) => apiFetch<any>(`/programs/${id}`),
  create: (data: any) => apiFetch<any>("/programs", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch<any>(`/programs/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<any>(`/programs/${id}`, { method: "DELETE" }),
};

export const communitiesApi = {
  list: () => apiFetch<{ items: any[] }>("/communities/admin/all", { params: { pageSize: 200 } }),
  get: (id: string) => apiFetch<any>(`/communities/${id}`),
  create: (data: any) => apiFetch<any>("/communities", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch<any>(`/communities/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<any>(`/communities/${id}`, { method: "DELETE" }),
};

export const partnersApi = {
  list: (p?: { page?: number; pageSize?: number; search?: string }) =>
    apiFetch<Paginated<any>>("/partners/admin/all", { params: qs(p as never) }),
  get: (id: string) => apiFetch<any>(`/partners/${id}`),
  create: (data: any) => apiFetch<any>("/partners", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch<any>(`/partners/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<any>(`/partners/${id}`, { method: "DELETE" }),
};

export const campaignsApi = {
  list: (p?: { page?: number; pageSize?: number; status?: string; search?: string }) =>
    apiFetch<Paginated<any>>("/campaigns/admin/all", { params: qs(p as never) }),
  get: (id: string) => apiFetch<any>(`/campaigns/${id}`),
  create: (data: any) => apiFetch<any>("/campaigns", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch<any>(`/campaigns/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  setStatus: (id: string, status: string) =>
    apiFetch<any>(`/campaigns/${id}/status`, { method: "POST", body: JSON.stringify({ status }) }),
  remove: (id: string) => apiFetch<any>(`/campaigns/${id}`, { method: "DELETE" }),
  addUpdate: (id: string, data: { title: string; body: string }) =>
    apiFetch<any>(`/campaigns/${id}/updates`, { method: "POST", body: JSON.stringify(data) }),
  deleteUpdate: (updateId: string) =>
    apiFetch<any>(`/campaigns/updates/${updateId}`, { method: "DELETE" }),
};

export interface DonationStats {
  received: { currency: string; total: string; count: number }[];
  thisMonth: { currency: string; total: string; count: number }[];
  byStatus: Record<string, number>;
  byMethod: { method: string; count: number }[];
  total: number;
}

export const donationsApi = {
  list: (p?: Record<string, string | number | undefined>) =>
    apiFetch<Paginated<DonationDto>>("/donations", { params: p as never }),
  get: (id: string) => apiFetch<DonationDto & { payments: any[] }>(`/donations/${id}`),
  stats: () => apiFetch<DonationStats>("/donations/stats"),
  /** Records a gift received by mobile money, bank transfer or cash. */
  record: (data: Record<string, unknown>) => apiFetch<DonationDto>("/donations", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: Record<string, unknown>) =>
    apiFetch<DonationDto>(`/donations/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<{ success: boolean }>(`/donations/${id}`, { method: "DELETE" }),
};

export const reportsApi = {
  summary: () => apiFetch<any>("/reports/donations/summary"),
  timeseries: (days = 30) => apiFetch<any[]>("/reports/donations/timeseries", { params: { days } }),
};

export const mediaApi = {
  list: (p?: { page?: number; pageSize?: number; search?: string; folderId?: string }) =>
    apiFetch<Paginated<any>>("/media", { params: qs(p as never) }),
  folders: () => apiFetch<any[]>("/media/folders"),
  upload: (file: File, meta: { altText?: string; caption?: string; folderId?: string } = {}) => {
    const form = new FormData();
    for (const [k, v] of Object.entries(meta)) if (v) form.append(k, v);
    form.append("file", file);
    return apiFetch<any>("/media/upload", { method: "POST", body: form });
  },
  createFolder: (name: string) => apiFetch<any>("/media/folders", { method: "POST", body: JSON.stringify({ name }) }),
  update: (id: string, data: any) => apiFetch<any>(`/media/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<any>(`/media/${id}`, { method: "DELETE" }),
};

export const usersApi = {
  list: (p?: { page?: number; pageSize?: number; search?: string; role?: string; status?: string }) =>
    apiFetch<Paginated<UserDto>>("/users", { params: qs(p as never) }),
  get: (id: string) => apiFetch<UserDto>(`/users/${id}`),
  create: (data: any) => apiFetch<UserDto>("/users", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch<UserDto>(`/users/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<any>(`/users/${id}`, { method: "DELETE" }),
  setPassword: (id: string, password: string) =>
    apiFetch<{ success: boolean }>(`/users/${id}/password`, { method: "POST", body: JSON.stringify({ password }) }),
};

export const settingsApi = {
  get: () => apiFetch<any>("/settings"),
  donationDetails: () => apiFetch<any>("/settings/donation-details"),
  update: (data: any) => apiFetch<any>("/settings", { method: "PUT", body: JSON.stringify(data) }),
};

export const auditApi = {
  list: (p?: { page?: number; pageSize?: number; resource?: string; userId?: string }) =>
    apiFetch<Paginated<any>>("/audit-logs", { params: qs(p as never) }),
};

export const commentsApi = {
  list: (p: { status?: NewsCommentStatus; page?: number; pageSize?: number } = {}) =>
    apiFetch<Paginated<AdminNewsCommentDto> & { pendingCount: number }>("/news/admin/comments", { params: qs(p as never) }),
  moderate: (id: string, status: NewsCommentStatus) =>
    apiFetch<{ id: string; status: NewsCommentStatus }>(`/news/admin/comments/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  remove: (id: string) => apiFetch<{ id: string; deleted: boolean }>(`/news/admin/comments/${id}`, { method: "DELETE" }),
};

export interface MessageCounts {
  all: number; unread: number; read: number; replied: number; archived: number;
  byStatus: Record<"NEW" | "IN_REVIEW" | "REPLIED" | "CLOSED", number>;
}

export const contactApi = {
  list: (p?: { page?: number; pageSize?: number; folder?: string; status?: string; type?: "donation"; search?: string; from?: string; to?: string }) =>
    apiFetch<Paginated<any>>("/contact/messages", { params: qs(p as never) }),
  counts: (type?: "donation") => apiFetch<MessageCounts>("/contact/messages/counts", { params: { type } }),
  get: (id: string) => apiFetch<any>(`/contact/messages/${id}`),
  update: (id: string, data: { isRead?: boolean; status?: string; archived?: boolean; adminNotes?: string | null }) =>
    apiFetch<any>(`/contact/messages/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  reply: (id: string, data: { subject: string; body: string }) =>
    apiFetch<{ deliveryStatus: "SENT" | "FAILED" | "NOT_CONFIGURED"; message: any }>(`/contact/messages/${id}/reply`, { method: "POST", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<any>(`/contact/messages/${id}`, { method: "DELETE" }),
  markRead: (id: string, isRead = true) =>
    apiFetch<any>(`/contact/messages/${id}/read`, { method: "PATCH", body: JSON.stringify({ isRead }) }),
};

export const pledgesApi = {
  list: (p?: { page?: number; pageSize?: number; status?: string; search?: string; focusArea?: string; from?: string; to?: string }) =>
    apiFetch<Paginated<PledgeDto>>("/pledges", { params: qs(p as never) }),
  stats: () =>
    apiFetch<{ total: number; byStatus: Record<string, number>; outstanding: { currency: string; value: string }[] }>("/pledges/stats"),
  create: (data: Record<string, unknown>) => apiFetch<PledgeDto>("/pledges/admin", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: Record<string, unknown>) =>
    apiFetch<PledgeDto>(`/pledges/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<{ success: boolean }>(`/pledges/${id}`, { method: "DELETE" }),
};

export const impactApi = {
  list: () => apiFetch<any[]>("/impact-metrics/admin/all"),
  create: (data: any) => apiFetch<any>("/impact-metrics", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch<any>(`/impact-metrics/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<any>(`/impact-metrics/${id}`, { method: "DELETE" }),
};

// ─── Website content: board members, gallery photos, hero slides ─────────────

function collectionApi(path: string) {
  return {
    list: (p?: { page?: number; pageSize?: number; search?: string }) =>
      apiFetch<Paginated<any>>(`/${path}/admin/all`, { params: qs(p as never) }),
    get: (id: string) => apiFetch<any>(`/${path}/${id}`),
    create: (data: any) => apiFetch<any>(`/${path}`, { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: any) => apiFetch<any>(`/${path}/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    remove: (id: string) => apiFetch<any>(`/${path}/${id}`, { method: "DELETE" }),
  };
}

export const boardMembersApi = collectionApi("board-members");
export const galleryPhotosApi = collectionApi("gallery-photos");
export const heroSlidesApi = collectionApi("hero-slides");

// ─── Dashboard ───────────────────────────────────────────────────────────────

export interface DashboardStats {
  news: { total: number; published: number; publishedThisMonth: number };
  board: { total: number; active: number; changedThisWeek: number };
  enquiries: { unread: number; thisWeek: number; newPledges: number };
  /** New donation enquiries (contact messages about donations, not yet handled). */
  donations: { pending: number };
  pageContent: { heroSlides: number; galleryPhotos: number; publishedStories: number; changedThisWeek: number };
}

export interface ActivityItem {
  id: string;
  kind: string;
  title: string;
  detail: string | null;
  actor: string | null;
  at: string;
}

export const dashboardApi = {
  /** `activity` is null for roles that may not read the audit log. */
  summary: () => apiFetch<{ stats: DashboardStats; activity: ActivityItem[] | null }>("/dashboard/summary"),
};

export const galleryAlbumsApi = {
  list: () => apiFetch<{ id: string; name: string; description: string | null; displayOrder: number; photoCount: number; coverUrl: string | null }[]>("/gallery-albums/admin/all"),
  create: (data: { name: string; description?: string | null; displayOrder?: number }) =>
    apiFetch<any>("/gallery-albums", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: { name?: string; description?: string | null; displayOrder?: number }) =>
    apiFetch<any>(`/gallery-albums/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string, moveTo?: string) =>
    apiFetch<any>(`/gallery-albums/${id}`, { method: "DELETE", params: { moveTo } }),
};

/** Send a new email from the organisation's address (Messages > Send email). */
export const emailApi = {
  send: (data: { to: string[]; subject: string; body: string }) =>
    apiFetch<{ deliveryStatus: "SENT" | "FAILED" | "NOT_CONFIGURED" }>("/contact/compose", { method: "POST", body: JSON.stringify(data) }),
};

/** Invitations: someone gets an email, accepts and chooses their own password. */
export const inviteApi = {
  invite: (data: { name: string; email: string; role: string }) =>
    apiFetch<{ user: UserDto; emailSent: boolean; inviteUrl?: string }>("/users/invite", { method: "POST", body: JSON.stringify(data) }),
  resend: (id: string) =>
    apiFetch<{ emailSent: boolean; inviteUrl?: string }>(`/users/${id}/resend-invite`, { method: "POST" }),
};
