/// <reference types="vite/client" />

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

async function request<T = unknown>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const token = localStorage.getItem('token');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const config: RequestInit = {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  };

  const res = await fetch(`${API_BASE}${endpoint}`, config);

  // Handle 204 No Content
  if (res.status === 204) return {} as T;

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed: ${res.status}`);
  }

  return data as T;
}

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  register: (payload: { name: string; email: string; password: string; role?: string }) =>
    request<{ success: boolean; token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: payload,
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ success: boolean; token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: payload,
    }),

  getMe: () => request<{ success: boolean; data: User }>('/auth/me'),

  updateProfile: (payload: { name: string; phone: string }) =>
    request<{ success: boolean; data: User }>('/auth/profile', { method: 'PUT', body: payload }),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    request<{ success: boolean; message: string }>('/auth/password', {
      method: 'PUT',
      body: payload,
    }),
};

// ── Leads ─────────────────────────────────────────────────────
export const leadsApi = {
  getAll: (params?: Record<string, string>) => {
    const qs = params ? `?${new URLSearchParams(params).toString()}` : '';
    return request<LeadsResponse>(`/leads${qs}`);
  },

  getOne: (id: string) => request<{ success: boolean; data: Lead }>(`/leads/${id}`),

  create: (payload: CreateLeadPayload) =>
    request<{ success: boolean; data: Lead }>('/leads', { method: 'POST', body: payload }),

  update: (id: string, payload: Partial<CreateLeadPayload>) =>
    request<{ success: boolean; data: Lead }>(`/leads/${id}`, { method: 'PUT', body: payload }),

  delete: (id: string) =>
    request<{ success: boolean; data: Record<string, never> }>(`/leads/${id}`, {
      method: 'DELETE',
    }),

  // BUG FIX: use the dedicated note endpoint instead of full lead update
  addNote: (id: string, text: string) =>
    request<{ success: boolean; data: Note[] }>(`/leads/${id}/notes`, {
      method: 'POST',
      body: { text },
    }),

  addFollowUp: (id: string, date: string, remark: string) =>
    request<{ success: boolean; data: FollowUp[] }>(`/leads/${id}/followups`, {
      method: 'POST',
      body: { date, remark },
    }),
};

// ── Dashboard ─────────────────────────────────────────────────
export const dashboardApi = {
  getStats: () => request<{ success: boolean; data: DashboardStats }>('/dashboard/stats'),
  getAnalytics: () =>
    request<{ success: boolean; data: AnalyticsData }>('/dashboard/analytics'),
};

// ── Types ─────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'agent';
  phone?: string;
}

export interface Note {
  _id?: string;
  text: string;
  date: string;
}

export interface FollowUp {
  _id?: string;
  date: string;
  remark: string;
}

export type LeadStatus = 'New' | 'Contacted' | 'Site Visit' | 'Converted' | 'Lost';
export type PropertyType = '1BHK' | '2BHK' | '3BHK' | 'Villa' | 'Plot';
export type LeadSource =
  | 'Website'
  | 'Instagram'
  | 'Call'
  | 'Referral'
  | 'Social Media'
  | 'Advertisement'
  | 'Walk-in';

export interface Lead {
  _id: string;
  name: string;
  phone: string;
  email: string;
  propertyType: PropertyType;
  budget: string;
  location: string;
  source: LeadSource;
  status: LeadStatus;
  notes: Note[];
  followUps: FollowUp[];
  assignedTo?: { _id: string; name: string; email: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLeadPayload {
  name: string;
  phone: string;
  email?: string;
  propertyType: PropertyType;
  budget: string;
  location: string;
  source?: LeadSource;
  status?: LeadStatus;
}

export interface LeadsResponse {
  success: boolean;
  count: number;
  total: number;
  pagination: { next?: { page: number; limit: number }; prev?: { page: number; limit: number } };
  data: Lead[];
}

export interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  convertedLeads: number;
  siteVisits: number;
  contactedLeads: number;
  lostLeads: number;
}

export interface AnalyticsData {
  leadsPerMonth: { _id: { month: number; year: number }; count: number }[];
  sourceDistribution: { name: string; value: number }[];
  propertyDistribution: { type: string; count: number }[];
  statusDistribution: { status: string; count: number }[];
  conversionRate: number;
  kpis: { totalLeads: number; activeLeads: number; convertedLeads: number };
}
