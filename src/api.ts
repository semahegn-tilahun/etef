export function resolveClientApiBase(): string {
  const configured = (import.meta.env.VITE_API_BASE_URL || "/api/v1").trim().replace(/\/$/, "");
  if (
    typeof window !== "undefined" &&
    /^https:\/\/etef(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(window.location.origin) &&
    /^https?:\/\//i.test(configured)
  ) {
    // Route Vercel deployments through the same-origin /api/v1 rewrite in vercel.json
    // to prevent cross-origin CORS preflight failures and keep cookies first-party.
    return "/api/v1";
  }
  return configured;
}

export const API_BASE = resolveClientApiBase();
export const API_ORIGIN = /^https?:\/\//i.test(API_BASE)
  ? new URL(API_BASE).origin
  : typeof window !== "undefined"
    ? window.location.origin
    : "";

let csrfToken = sessionStorage.getItem("etef_csrf") || "";

export function setCsrfToken(token: string) {
  csrfToken = token || "";
  if (csrfToken) sessionStorage.setItem("etef_csrf", csrfToken);
  else sessionStorage.removeItem("etef_csrf");
}
export function getCsrfToken() {
  return csrfToken;
}

export interface ApiClient {
  <T = any>(path: string, options?: RequestInit): Promise<T>;
  get<T = any>(path: string, options?: RequestInit): Promise<{ data: T } & any>;
  post<T = any>(path: string, body?: any, options?: RequestInit): Promise<{ data: T } & any>;
  put<T = any>(path: string, body?: any, options?: RequestInit): Promise<{ data: T } & any>;
  patch<T = any>(path: string, body?: any, options?: RequestInit): Promise<{ data: T } & any>;
  delete<T = any>(path: string, options?: RequestInit): Promise<{ data: T } & any>;
}

async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  if (options.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (csrfToken) {
    headers.set("X-CSRF-Token", csrfToken);
  }
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers, credentials: "include" });
  const text = await response.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }
  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    (error as any).status = response.status;
    throw error;
  }
  return data as T;
}

export const api: ApiClient = Object.assign(request, {
  get: async function<T = any>(path: string, options: RequestInit = {}) {
    const data = await request<T>(path, { ...options, method: "GET" });
    return (data && typeof data === "object" && "data" in (data as any)) ? (data as any) : { data };
  },
  post: async function<T = any>(path: string, body?: any, options: RequestInit = {}) {
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    const reqBody = isFormData || typeof body === "string" || body === undefined ? body : JSON.stringify(body);
    const data = await request<T>(path, { ...options, method: "POST", body: reqBody });
    return (data && typeof data === "object" && "data" in (data as any)) ? (data as any) : { data };
  },
  put: async function<T = any>(path: string, body?: any, options: RequestInit = {}) {
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    const reqBody = isFormData || typeof body === "string" || body === undefined ? body : JSON.stringify(body);
    const data = await request<T>(path, { ...options, method: "PUT", body: reqBody });
    return (data && typeof data === "object" && "data" in (data as any)) ? (data as any) : { data };
  },
  patch: async function<T = any>(path: string, body?: any, options: RequestInit = {}) {
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    const reqBody = isFormData || typeof body === "string" || body === undefined ? body : JSON.stringify(body);
    const data = await request<T>(path, { ...options, method: "PATCH", body: reqBody });
    return (data && typeof data === "object" && "data" in (data as any)) ? (data as any) : { data };
  },
  delete: async function<T = any>(path: string, options: RequestInit = {}) {
    const data = await request<T>(path, { ...options, method: "DELETE" });
    return (data && typeof data === "object" && "data" in (data as any)) ? (data as any) : { data };
  }
});

export default api;
