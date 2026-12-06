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
  hasExternalSubmitHeaderOnly,
  isAdminAuthenticated,
  recordLoginFailure
} from '../lib/auth';
import { getCloudSyncStatus, syncLibraryToVercelGit } from '../lib/cloudSync';
import { optimizeImageBufferForWeb } from '../lib/imageOptimizer';
import {
  createR2PresignedUpload,
  isR2Configured,
  uploadBufferToR2,
  validateMediaUpload
} from '../lib/r2';
import {
  CuratedRecommendationPatch,
  approveDraftEpisodes,
  buildBackupExportPayload,
  bumpAdminSessionVersion,
  getAdminLibrary,
  getAdminSessionVersion,
  getLocalDbPath,
  getPublishSettings,
  ingestEpisodeBundle,
  issueStudioToken,
  rejectPendingRevision,
  revokeStudioToken,
  saveCuratedRecommendations,
  savePublishSettings,
  updateIngestLogCloudSync,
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

// Strict Admin-Only Guard: block any external submit-only key from calling /api/admin/*
adminRoutes.use('*', async (c, next) => {
  if (c.req.path.endsWith('/session') || c.req.path.endsWith('/login')) {
    return next();
  }
  if (await isAdminAuthenticated(c)) {
    return next();
  }
  if (hasExternalSubmitHeaderOnly(c)) {
    return c.json(
      {
        error:
          'Dự án bên ngoài chỉ có quyền nộp thành phẩm qua cổng kiểm dịch /api/submissions, không có quyền điều hành Thư viện.'
      },
      403
    );
  }
  return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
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

  // Mode 2: Local multipart FormData upload
  try {
    const form = await c.req.formData();
    const file = form.get('file');
    const kind = form.get('kind') === 'audio' ? 'audio' : 'image';
    const target = String(form.get('target') || '');
    const bookSlug = String(form.get('bookSlug') || 'general')
      .replace(/[^a-z0-9-]/gi, '-')
      .toLowerCase();
    const episodeCode = String(form.get('episodeCode') || '01')
      .replace(/[^a-z0-9_-]/gi, '')
      .toLowerCase() || '01';
    const role = String(form.get('role') || '');

    if (!(file instanceof File)) {
      return c.json({ error: 'Không nhận được tệp tải lên.' }, 400);
    }

    const check = validateMediaUpload(kind, file.type, file.size);
    if (!check.valid) {
      return c.json({ error: check.error }, 400);
    }

    const rawExt = (file.name.split('.').pop() || (kind === 'audio' ? 'mp3' : 'jpg'))
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    const rawBuffer = Buffer.from(await file.arrayBuffer());

    let buffer: Buffer = rawBuffer;
    let ext = rawExt;
    let finalMimeType = file.type;

    if (kind === 'image') {
      const optimized = optimizeImageBufferForWeb(rawBuffer, rawExt, file.type);
      buffer = optimized.buffer;
      ext = optimized.ext;
      finalMimeType = optimized.mimeType;
    }

    const baseNameNoExt =
      path
        .basename(file.name, path.extname(file.name))
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .replace(/[^a-zA-Z0-9._-]+/g, '_')
        .replace(/^_+|_+$/g, '') || `${kind}_${Date.now()}`;

    if (isR2Configured() && !process.env.LOCAL_DB_PATH) {
      const uploaded = await uploadBufferToR2({
        buffer,
        mimeType: finalMimeType,
        kind,
        bookSlug,
        episodeCode,
        role,
        fileName: `${baseNameNoExt}.${ext}`
      });
      return c.json({
        ok: true,
        mode: 'r2',
        publicUrl: uploaded.publicUrl,
        repoRelativePath: null,
        fileSizeBytes: buffer.byteLength,
        mimeType: finalMimeType
      });
    }

    // Repo public/ target for Vercel Git-based static CDN deployment
    if (target === 'public_repo') {
      let relSubPath: string;
      if (kind === 'audio') {
        relSubPath = path.posix.join('audio', bookSlug, `${baseNameNoExt}.${ext}`);
      } else if (role === 'book_cover') {
        relSubPath = path.posix.join('images', 'books', `${bookSlug}-cover.${ext}`);
      } else {
        relSubPath = path.posix.join(
          'images',
          'episodes',
          bookSlug,
          episodeCode,
          `${baseNameNoExt}.${ext}`
        );
      }

      const publicRoot = process.env.LOCAL_DB_PATH
        ? path.join(path.dirname(getLocalDbPath()), '_test_public')
        : path.resolve(path.dirname(getLocalDbPath()), '..', 'public');

      const destPath = path.join(publicRoot, relSubPath);
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.writeFileSync(destPath, buffer);

      return c.json({
        ok: true,
        publicUrl: `/${relSubPath}`,
        repoRelativePath: path.posix.join('public', relSubPath),
        fileSizeBytes: buffer.byteLength,
        mimeType: finalMimeType
      });
    }

    const fileName = `${kind}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const relDir = path.join('uploads', 'books', bookSlug);
    const absDir = path.join(process.cwd(), 'storage', relDir);
    fs.mkdirSync(absDir, { recursive: true });

    fs.writeFileSync(path.join(absDir, fileName), buffer);

    const publicBase = (
      process.env.PUBLIC_BACKEND_URL || `http://localhost:${process.env.PORT || 4000}`
    ).replace(/\/$/, '');
    const publicUrl = `${publicBase}/${relDir.replace(/\\/g, '/')}/${fileName}`;

    return c.json({
      ok: true,
      publicUrl,
      fileSizeBytes: buffer.byteLength,
      mimeType: finalMimeType
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Tải tệp thất bại.';
    return c.json({ error: message }, 500);
  }
});

adminRoutes.get('/ingest-settings', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  const settings = await getPublishSettings();
  const cloudStatus = await getCloudSyncStatus();
  return c.json({ settings, cloudStatus });
});

adminRoutes.post('/ingest-settings', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  try {
    const body = await c.req.json();
    const settings = await savePublishSettings({
      ingestPublishMode: body.ingestPublishMode,
      autoCloudSync: body.autoCloudSync
    });
    return c.json({ ok: true, settings });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể lưu cấu hình xuất bản.';
    return c.json({ error: message }, 400);
  }
});

adminRoutes.post('/ingest', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  try {
    const body = await c.req.json();
    const isAdmin = await isAdminAuthenticated(c);
    const result = await ingestEpisodeBundle({
      ...body,
      allowOverrideMode: Boolean(isAdmin && body.allowOverrideMode)
    });

    const settings = await getPublishSettings();
    let cloudSync: Awaited<ReturnType<typeof syncLibraryToVercelGit>> | null = null;
    if (
      result.finalStatus === 'published' &&
      settings.autoCloudSync &&
      !body.skipCloudSync
    ) {
      cloudSync = await syncLibraryToVercelGit({
        message: `feat(${result.book.slug}): auto-publish ${result.episode.episodeCode} — ${result.episode.title}`,
        extraSafePaths: Array.isArray(body.uploadedRepoPaths) ? body.uploadedRepoPaths : []
      });
      await updateIngestLogCloudSync(result.logId, cloudSync.synced);
    }

    return c.json({
      ok: true,
      ...result,
      cloudSync
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể tiếp nhận gói thành phẩm.';
    return c.json({ error: message }, 400);
  }
});

adminRoutes.post('/episodes/approve', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  try {
    const body = await c.req.json();
    const episodeIds: string[] = Array.isArray(body.episodeIds)
      ? body.episodeIds.map(String)
      : body.episodeId
        ? [String(body.episodeId)]
        : [];
    const result = await approveDraftEpisodes(episodeIds);

    let cloudSync: Awaited<ReturnType<typeof syncLibraryToVercelGit>> | null = null;
    const settings = await getPublishSettings();
    if (
      result.approvedIds.length > 0 &&
      (body.syncCloud ?? settings.autoCloudSync)
    ) {
      cloudSync = await syncLibraryToVercelGit({
        message: `feat(library): approve and publish ${result.approvedIds.length} episode(s)`
      });
    }

    return c.json({ ok: true, ...result, cloudSync });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể duyệt tập truyện.';
    return c.json({ error: message }, 400);
  }
});

adminRoutes.post('/revisions/reject', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  try {
    const body = await c.req.json();
    const episodeId = String(body.episodeId || '').trim();
    const rejected = await rejectPendingRevision(episodeId);
    return c.json({ ok: true, rejected });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể hủy bản cập nhật chờ duyệt.';
    return c.json({ error: message }, 400);
  }
});

adminRoutes.post('/studio-tokens', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  try {
    const body = await c.req.json();
    const action = body.action === 'revoke' ? 'revoke' : 'issue';
    const bookSlug = String(body.bookSlug || '').trim();
    if (!bookSlug) {
      return c.json({ error: 'Thiếu mã bộ sách (bookSlug).' }, 400);
    }
    if (action === 'revoke') {
      await revokeStudioToken(bookSlug);
      return c.json({ ok: true, revoked: true });
    }
    const studioName = typeof body.studioName === 'string' ? body.studioName : undefined;
    const issued = await issueStudioToken({ bookSlug, studioName });
    return c.json({ ok: true, ...issued });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể quản lý mã dự án.';
    return c.json({ error: message }, 400);
  }
});

adminRoutes.get('/cloud-sync', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  const status = await getCloudSyncStatus();
  return c.json(status);
});

adminRoutes.post('/cloud-sync', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực quyền quản trị.' }, 401);
  }
  try {
    const body = await c.req.json().catch(() => ({}));
    const result = await syncLibraryToVercelGit({
      message: typeof body?.message === 'string' ? body.message : undefined
    });
    return c.json({ ok: result.synced, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Đồng bộ Cloud thất bại.';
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
