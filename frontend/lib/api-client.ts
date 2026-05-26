/* ================================================================
   Note2Mind — API Client
   Thin fetch wrapper with token management and auto-refresh
   ================================================================ */

import type { ApiErrorBody } from '@/types/api';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// ── Custom Error ──
export class ApiRequestError extends Error {
  code: string;
  statusCode: number;
  details?: unknown;

  constructor(code: string, message: string, statusCode: number, details?: unknown) {
    super(message);
    this.name = 'ApiRequestError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

// ── Auth Token Helpers ──
const AUTH_STORAGE_KEY = 'note2mind-auth';

function getStoredAuth(): { accessToken: string | null; refreshToken: string | null } {
  if (typeof window === 'undefined') return { accessToken: null, refreshToken: null };
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { accessToken: null, refreshToken: null };
    const parsed = JSON.parse(raw);
    return {
      accessToken: parsed?.state?.accessToken ?? null,
      refreshToken: parsed?.state?.refreshToken ?? null,
    };
  } catch {
    return { accessToken: null, refreshToken: null };
  }
}

function updateStoredTokens(accessToken: string, refreshToken: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    parsed.state.accessToken = accessToken;
    parsed.state.refreshToken = refreshToken;
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Silently fail
  }
}

function clearStoredAuth(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

// ── URL Builder ──
function getApiUrl(endpoint: string): string {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE}/api/v1${path}`;
}

// ── Token Refresh ──
let isRefreshing = false;
let refreshPromise: Promise<boolean> | null = null;

async function attemptTokenRefresh(): Promise<boolean> {
  if (isRefreshing && refreshPromise) return refreshPromise;

  isRefreshing = true;
  refreshPromise = (async () => {
    try {
      const { refreshToken } = getStoredAuth();
      if (!refreshToken) return false;

      const res = await fetch(getApiUrl('/auth/refresh'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) return false;

      const data = await res.json();
      updateStoredTokens(data.accessToken, data.refreshToken);
      return true;
    } catch {
      return false;
    } finally {
      isRefreshing = false;
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// ── Main Fetch Wrapper ──
export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const { accessToken } = getStoredAuth();

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  // Set Content-Type for JSON bodies (not FormData)
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(getApiUrl(endpoint), {
    ...options,
    headers,
  });

  // Handle 401 — attempt refresh once
  if (res.status === 401 && retry) {
    const refreshed = await attemptTokenRefresh();
    if (refreshed) {
      return apiFetch<T>(endpoint, options, false);
    }
    // Refresh failed — clear auth and redirect
    clearStoredAuth();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    throw new ApiRequestError('AUTH_REQUIRED', 'Session expired', 401);
  }

  // Handle 204 No Content
  if (res.status === 204) {
    return undefined as T;
  }

  const body = await res.json();

  if (!res.ok) {
    const err = body as ApiErrorBody;
    throw new ApiRequestError(
      err.error?.code || 'UNKNOWN_ERROR',
      err.error?.message || 'An error occurred',
      res.status,
      err.error?.details
    );
  }

  return body as T;
}

// ── File Upload Helper ──
export async function apiUpload<T>(
  endpoint: string,
  formData: FormData
): Promise<T> {
  const { accessToken } = getStoredAuth();

  const headers: Record<string, string> = {};
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }
  // Do NOT set Content-Type — let the browser set multipart boundary

  const res = await fetch(getApiUrl(endpoint), {
    method: 'POST',
    headers,
    body: formData,
  });

  if (res.status === 401) {
    const refreshed = await attemptTokenRefresh();
    if (refreshed) {
      return apiUpload<T>(endpoint, formData);
    }
    clearStoredAuth();
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
    throw new ApiRequestError('AUTH_REQUIRED', 'Session expired', 401);
  }

  const body = await res.json();

  if (!res.ok) {
    const err = body as ApiErrorBody;
    throw new ApiRequestError(
      err.error?.code || 'UNKNOWN_ERROR',
      err.error?.message || 'Upload failed',
      res.status,
      err.error?.details
    );
  }

  return body as T;
}
