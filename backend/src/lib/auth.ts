import crypto from 'crypto';
import type { Context } from 'hono';
import { getCookie } from 'hono/cookie';
import { getAdminSessionVersion } from './repository';

export const ADMIN_COOKIE_NAME = 'litibook_admin_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days
const SESSION_TTL_MS = SESSION_TTL_SECONDS * 1000;

interface AttemptRecord {
  count: number;
  lockedUntil: number;
}
const loginAttempts = new Map<string, AttemptRecord>();

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || 'litibook-family-default-secret-2026';
}

export function getConfiguredAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || 'goc-cay-soi-2026';
}

export function checkLoginRateLimit(ipKey: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const rec = loginAttempts.get(ipKey);
  if (!rec) return { allowed: true, retryAfterSeconds: 0 };
  if (rec.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((rec.lockedUntil - now) / 1000)
    };
  }
  if (rec.lockedUntil !== 0 && rec.lockedUntil <= now) {
    loginAttempts.delete(ipKey);
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordLoginFailure(ipKey: string): { locked: boolean; remainingAttempts: number } {
  const now = Date.now();
  const rec = loginAttempts.get(ipKey) || { count: 0, lockedUntil: 0 };
  rec.count += 1;
  if (rec.count >= 5) {
    rec.lockedUntil = now + 15 * 60 * 1000;
    loginAttempts.set(ipKey, rec);
    return { locked: true, remainingAttempts: 0 };
  }
  loginAttempts.set(ipKey, rec);
  return { locked: false, remainingAttempts: Math.max(0, 5 - rec.count) };
}

export function clearLoginFailures(ipKey: string): void {
  loginAttempts.delete(ipKey);
}

export function createAdminToken(sessionVersion: number): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = `admin:${sessionVersion}:${exp}`;
  const sig = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
  return Buffer.from(`${payload}:${sig}`).toString('base64url');
}

export async function verifyAdminToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const [role, verStr, expStr, sig] = decoded.split(':');
    if (role !== 'admin' || !verStr || !expStr || !sig) return false;
    const exp = Number(expStr);
    if (!Number.isFinite(exp) || Date.now() > exp) return false;

    const payload = `${role}:${verStr}:${expStr}`;
    const expectedSig = crypto.createHmac('sha256', getSecret()).update(payload).digest('hex');
    if (sig.length !== expectedSig.length) return false;
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
      return false;
    }

    const currentVersion = await getAdminSessionVersion();
    return Number(verStr) === currentVersion;
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(c: Context): Promise<boolean> {
  const cookieToken = getCookie(c, ADMIN_COOKIE_NAME);
  if (cookieToken && (await verifyAdminToken(cookieToken))) {
    return true;
  }
  const authHeader = c.req.header('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    return verifyAdminToken(bearer);
  }
  return false;
}

function safeEqualSecret(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

function getConfiguredSubmitKeys(): string[] {
  return [
    (process.env.SUBMIT_API_KEY || '').trim(),
    (process.env.INGEST_API_KEY || '').trim()
  ].filter(Boolean);
}

export function hasExternalSubmitHeaderOnly(c: Context): boolean {
  const localSubmit = (c.req.header('x-local-submit') || '').trim();
  const localIngest = (c.req.header('x-local-ingest') || '').trim();
  if (localSubmit || localIngest) return true;

  const xSubmit = (c.req.header('x-submit-key') || '').trim();
  const xIngest = (c.req.header('x-ingest-key') || '').trim();
  if (xSubmit || xIngest) return true;

  const authHeader = c.req.header('authorization') || '';
  const bearerKey = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (bearerKey) {
    const keys = getConfiguredSubmitKeys();
    if (keys.some((k) => safeEqualSecret(bearerKey, k))) {
      return true;
    }
  }
  return false;
}

export async function isSubmissionAuthenticated(c: Context): Promise<boolean> {
  if (await isAdminAuthenticated(c)) {
    return true;
  }

  const configuredKeys = getConfiguredSubmitKeys();
  const submitKey = (c.req.header('x-submit-key') || '').trim();
  const ingestKey = (c.req.header('x-ingest-key') || '').trim();
  const authHeader = c.req.header('authorization') || '';
  const bearerKey = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (configuredKeys.length > 0) {
    for (const key of configuredKeys) {
      if (
        safeEqualSecret(submitKey, key) ||
        safeEqualSecret(ingestKey, key) ||
        safeEqualSecret(bearerKey, key)
      ) {
        return true;
      }
    }
    return false;
  }

  // Dev local loopback bridge without explicit env key
  if (process.env.NODE_ENV !== 'production') {
    const localSubmit = (c.req.header('x-local-submit') || '').trim();
    const localIngest = (c.req.header('x-local-ingest') || '').trim();
    if (localSubmit === 'doi-mo-submit-only' || localIngest === 'doi-mo-local-studio') {
      return true;
    }
  }

  return false;
}
