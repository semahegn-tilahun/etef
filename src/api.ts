const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/$/, "");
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
