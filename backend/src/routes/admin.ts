import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Hono } from 'hono';
import { deleteCookie, setCookie } from 'hono/cookie';
import {
  ADMIN_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  checkLoginRateLimit,
  clearLoginFailures,
  createAdminToken,
  getConfiguredAdminPassword,
  isAdminAuthenticated,
  recordLoginFailure
} from '../lib/auth';
import { createR2PresignedUpload, isR2Configured, validateMediaUpload } from '../lib/r2';
import {
  CuratedRecommendationPatch,
  buildBackupExportPayload,
  bumpAdminSessionVersion,
  getAdminLibrary,
  getAdminSessionVersion,
  saveCuratedRecommendations,
  updateTrashState,
  upsertBook,
  upsertEpisode,
  upsertVoiceProfile
} from '../lib/repository';

export const adminRoutes = new Hono();

function getClientIp(req: { header: (name: string) => string | undefined }): string {
  return (
    req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.header('x-real-ip') ||
    'local-client'
  );
}

function getCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: (isProd ? 'None' : 'Lax') as 'None' | 'Lax',
    secure: isProd,
    path: '/',
    maxAge: SESSION_TTL_SECONDS
  };
}

function normalizePatchList(raw: unknown): CuratedRecommendationPatch[] {
  if (!Array.isArray(raw)) return [];
  const items: CuratedRecommendationPatch[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const id = typeof obj.id === 'string' ? obj.id.trim() : '';
    if (!id) continue;
    items.push({
      id,
      isRecommended: Boolean(obj.isRecommended),
      recommendedNote:
        typeof obj.recommendedNote === 'string' ? obj.recommendedNote : undefined,
      recommendedOrder:
        typeof obj.recommendedOrder === 'number' && Number.isInteger(obj.recommendedOrder)
          ? obj.recommendedOrder
          : undefined
    });
  }
  return items;
}

adminRoutes.get('/session', async (c) => {
  const authenticated = await isAdminAuthenticated(c);
  return c.json({ authenticated });
});

adminRoutes.post('/login', async (c) => {
  const ip = getClientIp(c.req);
  const limit = checkLoginRateLimit(ip);
  if (!limit.allowed) {
    const mins = Math.ceil(limit.retryAfterSeconds / 60);
    return c.json(
      {
        error: `Tạm khóa đăng nhập quản trị sau 5 lần nhập sai. Vui lòng thử lại sau ${mins} phút.`
      },
      429
    );
  }

  const body = await c.req.json().catch(() => ({}));
  const password = String(body.password || '');

  if (password !== getConfiguredAdminPassword()) {
    const fail = recordLoginFailure(ip);
    if (fail.locked) {
      return c.json(
        {
          error: 'Bạn đã nhập sai 5 lần liên tiếp. Hệ thống tạm khóa đăng nhập trong 15 phút.'
        },
        429
      );
    }
    return c.json(
      {
        error: `Mật khẩu quản trị chưa đúng (còn ${fail.remainingAttempts} lần thử).`
      },
      401
    );
  }

  clearLoginFailures(ip);
  const version = await getAdminSessionVersion();
  const token = createAdminToken(version);

  setCookie(c, ADMIN_COOKIE_NAME, token, getCookieOptions());
  return c.json({ ok: true, token, maxAge: SESSION_TTL_SECONDS });
});

adminRoutes.delete('/login', async (c) => {
  const allDevices = c.req.query('all') === '1';

  if (allDevices && (await isAdminAuthenticated(c))) {
    await bumpAdminSessionVersion();
  }

  deleteCookie(c, ADMIN_COOKIE_NAME, { path: '/' });
  return c.json({ ok: true });
});

adminRoutes.get('/books', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  const data = await getAdminLibrary();
  return c.json(data);
});

adminRoutes.post('/books', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  try {
    const body = await c.req.json();
    const book = await upsertBook(body);
    return c.json({ ok: true, book });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể lưu Bộ sách.';
    return c.json({ error: message }, 400);
  }
});

adminRoutes.post('/episodes', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  try {
    const body = await c.req.json();
    const episode = await upsertEpisode(body);
    return c.json({ ok: true, episode });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể lưu Tập truyện.';
    return c.json({ error: message }, 400);
  }
});

adminRoutes.post('/voices', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  try {
    const body = await c.req.json();
    const voiceProfile = await upsertVoiceProfile(body);
    return c.json({ ok: true, voiceProfile });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể lưu Hồ sơ Giọng đọc.';
    return c.json({ error: message }, 400);
  }
});

adminRoutes.post('/trash', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  try {
    const body = await c.req.json();
    await updateTrashState({
      entity: body.entity === 'book' ? 'book' : 'episode',
      id: String(body.id || ''),
      action: body.action
    });
    return c.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể cập nhật Thùng rác.';
    return c.json({ error: message }, 400);
  }
});

adminRoutes.post('/recommendations', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  try {
    const body = await c.req.json();
    const books = normalizePatchList(body?.books);
    const episodes = normalizePatchList(body?.episodes);

    const result = await saveCuratedRecommendations({ books, episodes });
    return c.json({ ok: true, ...result });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Không thể lưu thiết lập kệ gợi ý.';
    return c.json({ error: message }, 400);
  }
});

adminRoutes.post('/upload', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }

  const contentType = c.req.header('content-type') || '';

  // Mode 1: JSON request asking for Cloudflare R2 Presigned PUT URL (or local FormData mode)
  if (contentType.includes('application/json')) {
    const body = await c.req.json();
    const kind = body.kind === 'audio' ? 'audio' : 'image';
    const mimeType = String(body.mimeType || '');
    const fileSizeBytes = Number(body.fileSizeBytes || 0);
    const fileName = String(body.fileName || 'upload.bin');
    const bookSlug = String(body.bookSlug || 'general');

    const check = validateMediaUpload(kind, mimeType, fileSizeBytes);
    if (!check.valid) {
      return c.json({ error: check.error }, 400);
    }

    if (isR2Configured()) {
      const presigned = await createR2PresignedUpload({
        kind,
        bookSlug,
        fileName,
        mimeType
      });
      return c.json({ mode: 'r2', ...presigned });
    }

    return c.json({ mode: 'local' });
  }

  // Mode 2: Local multipart FormData upload -> writes to backend/storage/uploads/books/{bookSlug}/
  try {
    const form = await c.req.formData();
    const file = form.get('file');
    const kind = form.get('kind') === 'audio' ? 'audio' : 'image';
    const bookSlug = String(form.get('bookSlug') || 'general')
      .replace(/[^a-z0-9-]/gi, '-')
      .toLowerCase();

    if (!(file instanceof File)) {
      return c.json({ error: 'Không nhận được tệp tải lên.' }, 400);
    }

    const check = validateMediaUpload(kind, file.type, file.size);
    if (!check.valid) {
      return c.json({ error: check.error }, 400);
    }

    const ext = (file.name.split('.').pop() || (kind === 'audio' ? 'mp3' : 'jpg'))
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    const fileName = `${kind}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const relDir = path.join('uploads', 'books', bookSlug);
    const absDir = path.join(process.cwd(), 'storage', relDir);
    fs.mkdirSync(absDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(path.join(absDir, fileName), buffer);

    const publicBase = (
      process.env.PUBLIC_BACKEND_URL || `http://localhost:${process.env.PORT || 4000}`
    ).replace(/\/$/, '');
    const publicUrl = `${publicBase}/${relDir.replace(/\\/g, '/')}/${fileName}`;

    return c.json({
      ok: true,
      publicUrl,
      fileSizeBytes: file.size,
      mimeType: file.type
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Tải tệp thất bại.';
    return c.json({ error: message }, 500);
  }
});

adminRoutes.get('/backup', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }

  const payload = await buildBackupExportPayload();
  const dateTag = new Date().toISOString().slice(0, 10);
  c.header('Content-Type', 'application/json; charset=utf-8');
  c.header(
    'Content-Disposition',
    `attachment; filename="thu-vien-doi-mo-backup-${dateTag}.json"`
  );
  return c.body(JSON.stringify(payload, null, 2), 200);
});
