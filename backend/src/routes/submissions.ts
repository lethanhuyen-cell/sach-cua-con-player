import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Hono } from 'hono';
import { isSubmissionAuthenticated } from '../lib/auth';
import { syncLibraryToVercelGit } from '../lib/cloudSync';
import {
  createR2PresignedUpload,
  isR2Configured,
  MAX_AUDIO_BYTES,
  MAX_IMAGE_BYTES,
  validateMediaUpload
} from '../lib/r2';
import {
  getLocalDbPath,
  getPublishSettings,
  ingestEpisodeBundle,
  updateIngestLogCloudSync,
  verifyStudioBookOwnership
} from '../lib/repository';
import { verifyConstitutionIntegrity, verifyMediaMagicBytes } from '../lib/sanitizer';

export const submissionRoutes = new Hono();

/**
 * Public read-only endpoint returning machine-readable rules and rulebook markdown
 * so external agents and pipelines immediately understand library boundaries.
 */
submissionRoutes.get('/rules', async (c) => {
  const settings = await getPublishSettings();
  const repoRoot = path.resolve(path.dirname(getLocalDbPath()), '..');
  const rulebookPath = path.join(repoRoot, 'BANG_QUY_DINH_THU_VIEN.md');
  let rulebookMarkdown = '';
  try {
    if (fs.existsSync(rulebookPath)) {
      rulebookMarkdown = fs.readFileSync(rulebookPath, 'utf-8');
    }
  } catch {
    rulebookMarkdown = '';
  }

  return c.json({
    library: 'Thư viện Đồi Mơ',
    role: 'submit-only',
    publishMode: settings.ingestPublishMode,
    autoCloudSync: settings.autoCloudSync,
    requiredHeaders: ['X-Submit-Key', 'X-Studio-Token'],
    forbiddenPaths: [
      'GEMINI.md',
      'data/library_db.json',
      'frontend/**',
      'backend/**',
      'public/** (ghi trực tiếp)',
      '/api/admin/*',
      '/api/auth/*'
    ],
    limits: {
      maxWordsPerEpisode: 30000,
      maxAudioTracksPerEpisode: 5,
      maxIllustrationsPerEpisode: 20,
      maxAudioBytes: MAX_AUDIO_BYTES,
      maxImageBytes: MAX_IMAGE_BYTES,
      allowedAudioTypes: ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/wav'],
      allowedImageTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
      imageAspectRatio: '3:4',
      unicodeNormalization: 'NFC'
    },
    forbiddenElements: [
      'Kỷ vật trong túi da',
      'Ghi chú cuối tập',
      'EndNoteBox',
      'Hộp bài học / câu chào kết MC',
      'Chú thích ảnh (caption)',
      'Emoji hệ điều hành',
      'Badge/sticker đè lên mặt tranh bìa'
    ],
    voiceKeys: [
      { key: 'female_my_duyen', label: 'Cô Mỹ Duyên' },
      { key: 'female_quynh_anh', label: 'Cô Quỳnh Anh' },
      { key: 'male_thien_tam_duc', label: 'Chú Thiên Tâm Đức' },
      { key: 'thien-minh', label: 'Bạn Thiên Minh' }
    ],
    endpoints: {
      rules: 'GET /api/submissions/rules',
      upload: 'POST /api/submissions/upload',
      submit: 'POST /api/submissions'
    },
    rulebookFile: 'BANG_QUY_DINH_THU_VIEN.md',
    rulebookMarkdown
  });
});

submissionRoutes.post('/upload', async (c) => {
  if (!(await isSubmissionAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực khóa gửi thành phẩm (Submit-Only).' }, 401);
  }

  const studioToken = (c.req.header('x-studio-token') || '').trim();
  const contentType = c.req.header('content-type') || '';

  // Mode 1: JSON negotiation for R2 Presigned PUT or Local FormData
  if (contentType.includes('application/json')) {
    const body = await c.req.json();
    const kind = body.kind === 'audio' ? 'audio' : 'image';
    const mimeType = String(body.mimeType || '');
    const fileSizeBytes = Number(body.fileSizeBytes || 0);
    const fileName = String(body.fileName || 'upload.bin');
    const bookSlug = String(body.bookSlug || 'general');

    const ownership = await verifyStudioBookOwnership({
      bookSlug,
      studioToken,
      autoClaimIfUnbound: false
    });
    if (!ownership.allowed) {
      return c.json({ error: ownership.error }, 403);
    }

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

  // Mode 2: Multipart FormData upload with Ownership check + Magic Bytes + Path Jail + SHA-8 Shield
  try {
    const form = await c.req.formData();
    const file = form.get('file');
    const kind = form.get('kind') === 'audio' ? 'audio' : 'image';
    const bookSlug = String(form.get('bookSlug') || 'general')
      .replace(/[^a-z0-9-]/gi, '-')
      .toLowerCase();
    const episodeCode =
      String(form.get('episodeCode') || '01')
        .replace(/[^a-z0-9_-]/gi, '')
        .toLowerCase() || '01';
    const role = String(form.get('role') || '');

    const ownership = await verifyStudioBookOwnership({
      bookSlug,
      studioToken,
      autoClaimIfUnbound: false
    });
    if (!ownership.allowed) {
      return c.json({ error: ownership.error }, 403);
    }

    if (!(file instanceof File)) {
      return c.json({ error: 'Không nhận được tệp tải lên.' }, 400);
    }

    const check = validateMediaUpload(kind, file.type, file.size);
    if (!check.valid) {
      return c.json({ error: check.error }, 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const magicCheck = verifyMediaMagicBytes(buffer, kind);
    if (!magicCheck.valid) {
      return c.json({ error: magicCheck.error }, 400);
    }

    const ext = (file.name.split('.').pop() || (kind === 'audio' ? 'mp3' : 'jpg'))
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');

    const baseNameNoExt =
      path
        .basename(file.name, path.extname(file.name))
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .replace(/[^a-zA-Z0-9._-]+/g, '_')
        .replace(/^_+|_+$/g, '') || `${kind}_${Date.now()}`;

    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

    const publicRoot = process.env.LOCAL_DB_PATH
      ? path.join(path.dirname(getLocalDbPath()), '_test_public')
      : path.resolve(path.dirname(getLocalDbPath()), '..', 'public');

    const buildRelPath = (nameStem: string): string => {
      if (kind === 'audio') {
        return path.posix.join('audio', bookSlug, `${nameStem}.${ext}`);
      }
      if (role === 'book_cover') {
        return path.posix.join('images', 'books', `${bookSlug}-cover.${ext}`);
      }
      return path.posix.join('images', 'episodes', bookSlug, episodeCode, `${nameStem}.${ext}`);
    };

    let relSubPath = buildRelPath(baseNameNoExt);
    let destPath = path.resolve(publicRoot, relSubPath);

    // Strict Path Jail: never escape publicRoot or overwrite existing book covers
    const allowedPrefixes = [
      path.resolve(publicRoot, 'audio', bookSlug) + path.sep,
      path.resolve(publicRoot, 'images', 'episodes', bookSlug) + path.sep,
      path.resolve(publicRoot, 'images', 'books') + path.sep
    ];
    if (!allowedPrefixes.some((prefix) => destPath.startsWith(prefix))) {
      return c.json({ error: 'Đường dẫn tệp vượt quá phạm vi bộ sách cho phép.' }, 403);
    }

    // Never overwrite an existing media file with different binary content (busts CDN cache & protects live episodes)
    if (fs.existsSync(destPath)) {
      const existingHash = crypto
        .createHash('sha256')
        .update(fs.readFileSync(destPath))
        .digest('hex');
      if (existingHash !== sha256) {
        const suffixName =
          role === 'book_cover'
            ? `${bookSlug}-cover-${sha256.slice(0, 8)}`
            : `${baseNameNoExt}_${sha256.slice(0, 8)}`;
        relSubPath =
          role === 'book_cover'
            ? path.posix.join('images', 'books', `${suffixName}.${ext}`)
            : buildRelPath(suffixName);
        destPath = path.resolve(publicRoot, relSubPath);
      }
    }

    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    if (!fs.existsSync(destPath)) {
      fs.writeFileSync(destPath, buffer);
    }

    return c.json({
      ok: true,
      publicUrl: `/${relSubPath}`,
      repoRelativePath: path.posix.join('public', relSubPath),
      fileSizeBytes: file.size,
      mimeType: file.type,
      sha256
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Tải tệp thất bại.';
    return c.json({ error: message }, 500);
  }
});

submissionRoutes.post('/', async (c) => {
  if (!(await isSubmissionAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực khóa gửi thành phẩm (Submit-Only).' }, 401);
  }

  const integrity = verifyConstitutionIntegrity();
  if (!integrity.valid) {
    return c.json({ error: integrity.error }, 503);
  }

  try {
    const raw = (await c.req.json()) as Record<string, unknown>;
    const studioToken = (c.req.header('x-studio-token') || '').trim();
    const bookSlug = String(raw.bookSlug || '');

    const ownership = await verifyStudioBookOwnership({
      bookSlug,
      studioToken,
      autoClaimIfUnbound: true
    });
    if (!ownership.allowed) {
      return c.json({ error: ownership.error }, 403);
    }

    // Allowlist strictly submission payload fields
    const result = await ingestEpisodeBundle({
      bookSlug,
      bookMeta:
        raw.bookMeta && typeof raw.bookMeta === 'object'
          ? (raw.bookMeta as Parameters<typeof ingestEpisodeBundle>[0]['bookMeta'])
          : undefined,
      partTitle: typeof raw.partTitle === 'string' ? raw.partTitle : undefined,
      episodeCode: String(raw.episodeCode || '01'),
      title: String(raw.title || ''),
      summary: typeof raw.summary === 'string' ? raw.summary : undefined,
      categoryTag: typeof raw.categoryTag === 'string' ? raw.categoryTag : undefined,
      coverUrl: typeof raw.coverUrl === 'string' ? raw.coverUrl : undefined,
      contentMarkdown: typeof raw.contentMarkdown === 'string' ? raw.contentMarkdown : '',
      isTextOnly: raw.isTextOnly !== undefined ? Boolean(raw.isTextOnly) : undefined,
      sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : undefined,
      knowledgeMeta:
        raw.knowledgeMeta && typeof raw.knowledgeMeta === 'object'
          ? (raw.knowledgeMeta as Parameters<typeof ingestEpisodeBundle>[0]['knowledgeMeta'])
          : undefined,
      audioTracks: Array.isArray(raw.audioTracks)
        ? (raw.audioTracks as Parameters<typeof ingestEpisodeBundle>[0]['audioTracks'])
        : undefined,
      illustrations: Array.isArray(raw.illustrations)
        ? (raw.illustrations as Parameters<typeof ingestEpisodeBundle>[0]['illustrations'])
        : undefined,
      illustrationUrlMap:
        raw.illustrationUrlMap && typeof raw.illustrationUrlMap === 'object'
          ? (raw.illustrationUrlMap as Record<string, string>)
          : undefined,
      source: raw.source === 'inbox' ? 'inbox' : 'cli',
      strictExternalSubmission: true
    });

    const settings = await getPublishSettings();
    let cloudSync: Awaited<ReturnType<typeof syncLibraryToVercelGit>> | null = null;
    if (result.finalStatus === 'published' && settings.autoCloudSync && !raw.skipCloudSync) {
      const verb = result.actionType === 'updated' ? 'update' : 'publish';
      cloudSync = await syncLibraryToVercelGit({
        message: `feat(${result.book.slug}): ${verb} ${result.episode.episodeCode} — ${result.episode.title}`,
        extraSafePaths: Array.isArray(raw.uploadedRepoPaths)
          ? raw.uploadedRepoPaths.map(String)
          : []
      });
      await updateIngestLogCloudSync(result.logId, cloudSync.synced);
    }

    return c.json({
      ok: true,
      ...result,
      ...(ownership.issuedToken ? { issuedStudioToken: ownership.issuedToken } : {}),
      cloudSync
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể tiếp nhận gói thành phẩm.';
    return c.json({ error: message }, 400);
  }
});
