function getApiBase(): string {
  if (typeof window === "undefined") {
    return process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  }
  return process.env.NEXT_PUBLIC_API_URL ?? "";
}

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("pulsemail_token");
}

export function setAuthToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem("pulsemail_token", token);
  else localStorage.removeItem("pulsemail_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${getApiBase()}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    let errMsg = `Request failed (${res.status})`;
    if (data && typeof data === "object" && "detail" in data) {
      errMsg = String((data as { detail: unknown }).detail);
    }
    throw new Error(errMsg);
  }
  return data as T;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface Campaign {
  id: string;
  name: string;
  subject: string;
  from_email?: string | null;
  reply_to?: string | null;
  html_body: string;
  text_body?: string | null;
  template_id?: string | null;
  list_id?: string | null;
  status: string;
  scheduled_at?: string | null;
  started_at?: string | null;
  completed_at?: string | null;
  total_recipients: number;
  sent_count: number;
  delivered_count: number;
  failed_count: number;
  bounced_count: number;
  complained_count: number;
  opened_count: number;
  clicked_count: number;
  unsubscribed_count: number;
  created_at: string;
  updated_at: string;
}

export interface CampaignRecipient {
  id: string;
  email: string;
  status: string;
  resend_email_id?: string | null;
  error_message?: string | null;
  retry_count: number;
  sent_at?: string | null;
  delivered_at?: string | null;
  opened_at?: string | null;
  clicked_at?: string | null;
}

export interface Contact {
  id: string;
  email: string;
  first_name?: string | null;
  last_name?: string | null;
  company?: string | null;
  status: string;
  tags: string[];
  custom_fields: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface ContactList {
  id: string;
  name: string;
  description?: string | null;
  member_count: number;
  created_at: string;
  updated_at: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  html_body: string;
  text_body?: string | null;
  category: string;
  variables: string[];
  created_at: string;
  updated_at: string;
}

export interface WorkflowNode {
  id: string;
  type: "trigger" | "delay" | "email" | "condition" | "end";
  label: string;
  position: { x: number; y: number };
  config: Record<string, unknown>;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  label?: string | null;
}

export interface AutomationWorkflow {
  id: string;
  name: string;
  description?: string | null;
  trigger_type: string;
  trigger_config: Record<string, unknown>;
  status: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  enrolled_count: number;
  completed_count: number;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsResponse {
  summary: {
    total_campaigns: number;
    total_contacts: number;
    subscribed_contacts: number;
    unsubscribed_contacts: number;
    total_sent: number;
    total_delivered: number;
    total_failed: number;
    total_bounced: number;
    total_complained: number;
    total_opened: number;
    total_clicked: number;
    total_unsubscribed: number;
    open_rate: number;
    click_rate: number;
    bounce_rate: number;
    unsubscribe_rate: number;
  };
  timeline: Array<{
    date: string;
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    bounced: number;
  }>;
  campaigns: Array<{
    id: string;
    name: string;
    status: string;
    sent: number;
    delivered: number;
    failed: number;
    bounced: number;
    opened: number;
    clicked: number;
    unsubscribed: number;
  }>;
}

export interface WorkspaceSettings {
  id: string;
  workspace_name: string;
  from_name: string;
  from_email: string;
  reply_to_email?: string | null;
  daily_send_quota: number;
  rate_limit_per_sec: number;
  track_opens: boolean;
  track_clicks: boolean;
  webhook_url?: string | null;
  resend_configured: boolean;
  webhook_secret_configured: boolean;
  updated_at: string;
}

export const api = {
  auth: {
    register: (body: { email: string; full_name: string; password: string }) =>
      request<{ access_token: string; user: User }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    login: (body: { email: string; password: string }) =>
      request<{ access_token: string; user: User }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    me: () => request<User>("/api/auth/me"),
  },
  campaigns: {
    list: (status?: string) =>
      request<Campaign[]>(`/api/campaigns${status ? `?status=${encodeURIComponent(status)}` : ""}`),
    get: (id: string) => request<Campaign>(`/api/campaigns/${id}`),
    recipients: (id: string) => request<CampaignRecipient[]>(`/api/campaigns/${id}/recipients`),
    create: (body: Record<string, unknown>) =>
      request<Campaign>("/api/campaigns", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: Record<string, unknown>) =>
      request<Campaign>(`/api/campaigns/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    duplicate: (id: string) => request<Campaign>(`/api/campaigns/${id}/duplicate`, { method: "POST" }),
    delete: (id: string) => request<void>(`/api/campaigns/${id}`, { method: "DELETE" }),
    test: (id: string, body: { to_email: string; variables?: Record<string, unknown> }) =>
      request<{ status: string; resend_id?: string }>(`/api/campaigns/${id}/test`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    send: (id: string, body: { confirm: boolean; scheduled_at?: string | null }) =>
      request<Campaign>(`/api/campaigns/${id}/send`, { method: "POST", body: JSON.stringify(body) }),
  },
  contacts: {
    list: (params: { search?: string; status?: string; tag?: string; list_id?: string } = {}) => {
      const qs = new URLSearchParams();
      if (params.search) qs.set("search", params.search);
      if (params.status) qs.set("status", params.status);
      if (params.tag) qs.set("tag", params.tag);
      if (params.list_id) qs.set("list_id", params.list_id);
      const q = qs.toString();
      return request<{ items: Contact[]; total: number }>(`/api/contacts${q ? `?${q}` : ""}`);
    },
    create: (body: Record<string, unknown>) =>
      request<Contact>("/api/contacts", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: Record<string, unknown>) =>
      request<Contact>(`/api/contacts/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    delete: (id: string) => request<void>(`/api/contacts/${id}`, { method: "DELETE" }),
    importCsv: (file: File, listId?: string) => {
      const fd = new FormData();
      fd.append("file", file);
      const qs = listId ? `?list_id=${encodeURIComponent(listId)}` : "";
      return request<{ imported: number; updated: number; invalid_count: number }>(`/api/contacts/import${qs}`, {
        method: "POST",
        body: fd,
      });
    },
    exportCsvUrl: () => `${getApiBase()}/api/contacts/export`,
  },
  lists: {
    list: () => request<ContactList[]>("/api/lists"),
    create: (body: { name: string; description?: string }) =>
      request<ContactList>("/api/lists", { method: "POST", body: JSON.stringify(body) }),
    delete: (id: string) => request<void>(`/api/lists/${id}`, { method: "DELETE" }),
  },
  templates: {
    list: () => request<EmailTemplate[]>("/api/templates"),
    create: (body: Record<string, unknown>) =>
      request<EmailTemplate>("/api/templates", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: Record<string, unknown>) =>
      request<EmailTemplate>(`/api/templates/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    delete: (id: string) => request<void>(`/api/templates/${id}`, { method: "DELETE" }),
  },
  automations: {
    list: () => request<AutomationWorkflow[]>("/api/automations"),
    create: (body: Record<string, unknown>) =>
      request<AutomationWorkflow>("/api/automations", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: Record<string, unknown>) =>
      request<AutomationWorkflow>(`/api/automations/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    delete: (id: string) => request<void>(`/api/automations/${id}`, { method: "DELETE" }),
  },
  analytics: {
    get: () => request<AnalyticsResponse>("/api/analytics"),
  },
  logs: {
    events: () => request<Array<Record<string, unknown>>>("/api/logs/events"),
    audit: () => request<Array<Record<string, unknown>>>("/api/logs/audit"),
  },
  settings: {
    get: () => request<WorkspaceSettings>("/api/settings"),
    update: (body: Record<string, unknown>) =>
      request<WorkspaceSettings>("/api/settings", { method: "PUT", body: JSON.stringify(body) }),
    resendStatus: () => request<Record<string, unknown>>("/api/settings/resend-status"),
  },
};
