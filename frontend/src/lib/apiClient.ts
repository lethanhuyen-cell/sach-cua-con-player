import type {
  Episode,
  HydratedBook,
  HydratedEpisode,
  IngestLogEntry,
  PendingEpisodeRevision,
  PublishSettings,
  StudioBinding,
  VoiceProfile
} from './types';

export function getPublicApiBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_VERCEL_ENV === 'preview') {
    return '';
  }
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '');
  }
  if (
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    return '';
  }
  return 'http://localhost:4000';
}

export function getServerApiBaseUrl(): string {
  if (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  if (process.env.INTERNAL_API_URL) {
    return process.env.INTERNAL_API_URL.replace(/\/$/, '');
  }
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '');
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return 'http://localhost:4000';
}

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${getPublicApiBaseUrl()}${normalized}`;
}

export const ADMIN_COOKIE_NAME = 'litibook_admin_session';
const ADMIN_TOKEN_STORAGE_KEY = 'litibook_admin_token';

export function setClientAdminSession(token: string, maxAgeSeconds = 60 * 60 * 24 * 14): void {
  if (typeof window === 'undefined' || !token) return;
  try {
    localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
  } catch {}
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`;
}

export function clearClientAdminSession(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch {}
  document.cookie = `${ADMIN_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function getClientAdminToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
    if (stored) return stored;
  } catch {}
  const match = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${ADMIN_COOKIE_NAME}=([^;]+)`)
  );
  return match ? decodeURIComponent(match[1]) : null;
}

export function getClientAdminHeaders(
  extra?: Record<string, string>
): Record<string, string> {
  const headers: Record<string, string> = { ...(extra || {}) };
  const token = getClientAdminToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export interface EpisodeContextResponse {
  book: HydratedBook;
  episode: HydratedEpisode;
  prevEpisode: HydratedEpisode | null;
  nextEpisode: HydratedEpisode | null;
  isPreview: boolean;
}

export interface AdminLibraryResponse {
  activeBooks: HydratedBook[];
  trashedBooks: HydratedBook[];
  trashedEpisodes: Array<Episode & { bookTitle: string }>;
  voiceProfiles: VoiceProfile[];
  publishSettings?: PublishSettings;
  ingestLogs?: IngestLogEntry[];
  pendingRevisions?: PendingEpisodeRevision[];
  studioBindings?: StudioBinding[];
}

const SERVER_FETCH_TIMEOUT_MS = 8000;

async function serverFetchJson<T>(
  path: string,
  cookieHeader?: string
): Promise<{ ok: boolean; status: number; data: T | null }> {
  const url = `${getServerApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;
  try {
    const headers: Record<string, string> = {
      Accept: 'application/json'
    };
    if (cookieHeader) {
      headers.cookie = cookieHeader;
    }

    const res = await fetch(url, {
      method: 'GET',
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(SERVER_FETCH_TIMEOUT_MS)
    });

    if (!res.ok) {
      return { ok: false, status: res.status, data: null };
    }
    const data = (await res.json()) as T;
    return { ok: true, status: res.status, data };
  } catch (err) {
    console.error(`[Frontend API Client] Backend unavailable for ${path}:`, err);
    return { ok: false, status: 503, data: null };
  }
}

export async function serverFetchPublishedLibrary(): Promise<HydratedBook[]> {
  const res = await serverFetchJson<{ books: HydratedBook[] }>('/api/library');
  if (!res.ok || !res.data || !Array.isArray(res.data.books)) {
    return [];
  }
  return res.data.books;
}

export async function serverFetchEpisodeWithContext(
  id: string,
  wantsPreview: boolean,
  cookieHeader?: string
): Promise<EpisodeContextResponse | null> {
  const qs = wantsPreview ? '?preview=1' : '';
  const res = await serverFetchJson<EpisodeContextResponse>(
    `/api/episodes/${encodeURIComponent(id)}${qs}`,
    cookieHeader
  );
  if (!res.ok || !res.data) {
    return null;
  }
  return res.data;
}

export async function serverCheckAdminSession(cookieHeader?: string): Promise<boolean> {
  if (!cookieHeader) return false;
  const res = await serverFetchJson<{ authenticated: boolean }>(
    '/api/admin/session',
    cookieHeader
  );
  return Boolean(res.ok && res.data?.authenticated);
}

export async function serverFetchAdminLibrary(
  cookieHeader?: string
): Promise<{ status: number; data: AdminLibraryResponse | null }> {
  const res = await serverFetchJson<AdminLibraryResponse>(
    '/api/admin/books',
    cookieHeader
  );
  return { status: res.status, data: res.data };
}
