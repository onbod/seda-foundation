import { apiFetch } from "./api";
import type { UserDto, Paginated, PledgeDto, AdminNewsCommentDto, NewsCommentStatus } from "@dbc/types";

export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<{ user: UserDto }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () => apiFetch<{ success: boolean }>("/auth/logout", { method: "POST", body: "{}" }),
  me: () => apiFetch<UserDto>("/auth/me"),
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
  list: (p?: { page?: number; pageSize?: number; status?: string; search?: string }) =>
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

export const donationsApi = {
  list: (p?: Record<string, string | number | undefined>) =>
    apiFetch<Paginated<any>>("/donations", { params: p as never }),
  get: (id: string) => apiFetch<any>(`/donations/${id}`),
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
  list: (p?: { page?: number; pageSize?: number; search?: string }) =>
    apiFetch<Paginated<UserDto>>("/users", { params: qs(p as never) }),
  get: (id: string) => apiFetch<UserDto>(`/users/${id}`),
  create: (data: any) => apiFetch<UserDto>("/users", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch<UserDto>(`/users/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<any>(`/users/${id}`, { method: "DELETE" }),
};

export const settingsApi = {
  get: () => apiFetch<any>("/settings"),
  update: (data: any) => apiFetch<any>("/settings", { method: "PUT", body: JSON.stringify(data) }),
};

export const auditApi = {
  list: (p?: { page?: number; pageSize?: number; resource?: string }) =>
    apiFetch<Paginated<any>>("/audit-logs", { params: qs(p as never) }),
};

export const commentsApi = {
  list: (p: { status?: NewsCommentStatus; page?: number; pageSize?: number } = {}) =>
    apiFetch<Paginated<AdminNewsCommentDto> & { pendingCount: number }>("/news/admin/comments", { params: qs(p as never) }),
  moderate: (id: string, status: NewsCommentStatus) =>
    apiFetch<{ id: string; status: NewsCommentStatus }>(`/news/admin/comments/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  remove: (id: string) => apiFetch<{ id: string; deleted: boolean }>(`/news/admin/comments/${id}`, { method: "DELETE" }),
};

export const contactApi = {
  list: (p?: { page?: number; pageSize?: number }) =>
    apiFetch<Paginated<any>>("/contact/messages", { params: qs(p as never) }),
  markRead: (id: string) => apiFetch<any>(`/contact/messages/${id}/read`, { method: "PATCH" }),
};

export const pledgesApi = {
  list: (p?: { page?: number; pageSize?: number; status?: string; search?: string }) =>
    apiFetch<Paginated<PledgeDto>>("/pledges", { params: qs(p as never) }),
  update: (id: string, data: { status?: string; adminNotes?: string | null }) =>
    apiFetch<PledgeDto>(`/pledges/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<{ success: boolean }>(`/pledges/${id}`, { method: "DELETE" }),
};

export const impactApi = {
  list: () => apiFetch<any[]>("/impact-metrics/admin/all"),
  create: (data: any) => apiFetch<any>("/impact-metrics", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiFetch<any>(`/impact-metrics/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string) => apiFetch<any>(`/impact-metrics/${id}`, { method: "DELETE" }),
};
