import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Hono } from 'hono';
import { isSubmissionAuthenticated } from '../lib/auth';
import { syncLibraryToVercelGit } from '../lib/cloudSync';
import { optimizeImageBufferForWeb } from '../lib/imageOptimizer';
import {
  createR2PresignedUpload,
  isR2Configured,
  MAX_AUDIO_BYTES,
  MAX_IMAGE_BYTES,
  uploadBufferToR2,
  validateMediaUpload
} from '../lib/r2';
import {
  deleteStudioEpisode,
  getLocalDbPath,
  getPublishSettings,
  ingestEpisodeBundle,
  updateIngestLogCloudSync,
  updateStudioBookCover,
  verifyStudioBookOwnership
} from '../lib/repository';
import { evaluatePublisherComplianceGate } from '../lib/publisherGate';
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
      'Badge/sticker đè lên mặt tranh bìa',
      'Giọng đọc ngoài cặp chuẩn CD_015 (female_quynh_anh, thien-minh...)',
      'Cờ Đỏ CD_014 (xâm phạm chủ quyền quốc gia, ngôn từ tục tĩu/khiêu dâm, xúi trẻ thử chất độc/tự hại, phản y học, TTS CC BY-NC, nguồn ảnh rác Pinterest/Freepik)'
    ],
    publisherGate: {
      directive: 'CD_014 (6 Trụ cột NXB — Deterministic < 15ms)',
      redBlock: 'HTTP 400 Bad Request — chặn cứng ngay lập tức',
      yellowReview: 'Tự động rẽ vào Hàng đợi /admin (draft / pendingRevisions) khi chạm từ nhạy cảm ngữ cảnh hoặc khớp < 98% bản duyệt .docx',
      cleanPass: 'Theo chế độ hiện hành của Thư viện (Demo: auto_publish | Public: review_draft)'
    },
    voiceKeys: [
      { key: 'female_my_duyen', label: 'Cô Mỹ Duyên', language: 'vi' },
      { key: 'male_thien_tam_duc', label: 'Chú Thiền Tâm Đức', language: 'vi' },
      { key: 'en_british_george', label: 'English · British Classic (George)', language: 'en' },
      { key: 'en_british_emma', label: 'English · British Storyteller (Emma)', language: 'en' },
      { key: 'en_american_bella', label: 'English · American Warm (Bella)', language: 'en' }
    ],
    endpoints: {
      rules: 'GET /api/submissions/rules',
      upload: 'POST /api/submissions/upload',
      submit: 'POST /api/submissions',
      deleteEpisode: 'DELETE /api/submissions/episodes (hoặc POST /api/submissions với action="delete_episode")'
    },
    studioSelfService: {
      scope: 'Chỉ áp dụng cho đúng bookSlug khớp X-Studio-Token hợp lệ; cấm tác động sang bộ sách khác và cấm đổi cờ tuyển chọn cấp Thư viện (isRecommended, recommendedOrder, recommendedNote).',
      allowedEpisodeFields: [
        'title',
        'titleEn',
        'summary',
        'contentMarkdown',
        'contentMarkdownEn',
        'bilingualPayload',
        'isBilingual',
        'partTitle',
        'sortOrder',
        'coverUrl',
        'bookCoverFile',
        'illustrations',
        'audioTracks',
        'isTextOnly',
        'replacesEpisodeCode',
        'replaceAudioTracks'
      ],
      actions: [
        'Tạo mới / cập nhật trực tiếp tập thuộc bookSlug sở hữu',
        'Cập nhật trực tiếp ảnh bìa bộ sách chuẩn Folio 6 Quy Luật Vàng (CD_005) qua POST /api/submissions (action="update_book_cover") hoặc ./guibai --book-slug "<slug>" --update-book-cover "<cover.jpg>"',
        'Đổi mã tập / gộp bản cũ sang bản mới không sinh bản trùng qua replacesEpisodeCode hoặc --replace-episode-code',
        'Xóa / gỡ bỏ tập trùng hoặc nháp cũ thuộc bookSlug sở hữu qua DELETE /api/submissions/episodes, POST /api/submissions (action="delete_episode"), hoặc ./guibai --book-slug "<slug>" --delete-episode "<episodeCode_hoặc_id>"'
      ]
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

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const magicCheck = verifyMediaMagicBytes(rawBuffer, kind);
    if (!magicCheck.valid) {
      return c.json({ error: magicCheck.error }, 400);
    }

    const rawExt = (file.name.split('.').pop() || (kind === 'audio' ? 'mp3' : 'jpg'))
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');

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

    // Khi đã cấu hình Cloudflare R2, đẩy thẳng lên R2 CDN ($0 phí băng thông egress, không làm phình Git)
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
        mimeType: finalMimeType,
        sha256: uploaded.sha256
      });
    }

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
      fileSizeBytes: buffer.byteLength,
      mimeType: finalMimeType,
      sha256
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Tải tệp thất bại.';
    return c.json({ error: message }, 500);
  }
});

async function handleStudioDeleteEpisode(params: {
  bookSlug: string;
  episodeCode?: string;
  episodeId?: string;
  studioToken: string;
  source?: 'api' | 'cli' | 'inbox';
  skipCloudSync?: boolean;
}) {
  const ownership = await verifyStudioBookOwnership({
    bookSlug: params.bookSlug,
    studioToken: params.studioToken,
    autoClaimIfUnbound: false,
    requireVerifiedToken: true
  });
  if (!ownership.allowed) {
    return { status: 403 as const, body: { ok: false, error: ownership.error } };
  }

  try {
    const result = await deleteStudioEpisode({
      bookSlug: params.bookSlug,
      episodeCode: params.episodeCode,
      episodeId: params.episodeId,
      source: params.source
    });

    const settings = await getPublishSettings();
    let cloudSync: Awaited<ReturnType<typeof syncLibraryToVercelGit>> | null = null;
    if (settings.autoCloudSync && !params.skipCloudSync) {
      cloudSync = await syncLibraryToVercelGit({
        message: `chore(${result.book.slug}): remove episode ${result.deletedEpisode.episodeCode} — ${result.deletedEpisode.title}`
      });
      await updateIngestLogCloudSync(result.logId, cloudSync.synced);
    }

    return {
      status: 200 as const,
      body: {
        ok: true,
        actionType: 'deleted' as const,
        ...result,
        cloudSync
      }
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể xóa tập truyện.';
    const statusCode = message.includes('Không tìm thấy') ? (404 as const) : (400 as const);
    return { status: statusCode, body: { ok: false, error: message } };
  }
}

submissionRoutes.delete('/episodes', async (c) => {
  if (!(await isSubmissionAuthenticated(c))) {
    return c.json({ error: 'Chưa xác thực khóa gửi thành phẩm (Submit-Only).' }, 401);
  }

  const integrity = verifyConstitutionIntegrity();
  if (!integrity.valid) {
    return c.json({ error: integrity.error }, 503);
  }

  let raw: Record<string, unknown> = {};
  try {
    const contentType = c.req.header('content-type') || '';
    if (contentType.includes('application/json')) {
      raw = (await c.req.json()) as Record<string, unknown>;
    }
  } catch {
    raw = {};
  }

  const studioToken = (c.req.header('x-studio-token') || '').trim();
  const bookSlug = String(raw.bookSlug || c.req.query('bookSlug') || '');
  const episodeCode = String(raw.episodeCode || c.req.query('episodeCode') || '');
  const episodeId = String(raw.episodeId || c.req.query('episodeId') || '');
  const skipCloudSync =
    Boolean(raw.skipCloudSync) || c.req.query('skipCloudSync') === 'true';
  const source = raw.source === 'inbox' ? 'inbox' : 'cli';

  const res = await handleStudioDeleteEpisode({
    bookSlug,
    episodeCode: episodeCode || undefined,
    episodeId: episodeId || undefined,
    studioToken,
    source,
    skipCloudSync
  });
  return c.json(res.body, res.status);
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

    if (raw.action === 'delete_episode') {
      const res = await handleStudioDeleteEpisode({
        bookSlug,
        episodeCode: typeof raw.episodeCode === 'string' ? raw.episodeCode : undefined,
        episodeId: typeof raw.episodeId === 'string' ? raw.episodeId : undefined,
        studioToken,
        source: raw.source === 'inbox' ? 'inbox' : 'cli',
        skipCloudSync: Boolean(raw.skipCloudSync)
      });
      return c.json(res.body, res.status);
    }

    if (raw.action === 'update_book_cover') {
      const ownership = await verifyStudioBookOwnership({
        bookSlug,
        studioToken,
        autoClaimIfUnbound: false,
        requireVerifiedToken: true
      });
      if (!ownership.allowed) {
        return c.json({ ok: false, error: ownership.error }, 403);
      }
      const coverUrl = typeof raw.coverUrl === 'string' ? raw.coverUrl.trim() : '';
      const updated = await updateStudioBookCover({
        bookSlug,
        coverUrl,
        source: raw.source === 'inbox' ? 'inbox' : 'cli'
      });
      const settings = await getPublishSettings();
      let cloudSync: Awaited<ReturnType<typeof syncLibraryToVercelGit>> | null = null;
      if (settings.autoCloudSync && !raw.skipCloudSync) {
        const extraSafe = Array.isArray(raw.uploadedRepoPaths)
          ? raw.uploadedRepoPaths.map(String)
          : [];
        if (updated.archivedOldCoverPath) {
          extraSafe.push(updated.archivedOldCoverPath);
        }
        cloudSync = await syncLibraryToVercelGit({
          message: `art(${updated.book.slug}): update Folio international book cover (CD_005)`,
          extraSafePaths: extraSafe
        });
        await updateIngestLogCloudSync(updated.logId, cloudSync.synced);
      }
      return c.json({
        ok: true,
        actionType: 'book_cover_updated',
        bookSlug: updated.book.slug,
        previousCoverUrl: updated.previousCoverUrl,
        newCoverUrl: updated.newCoverUrl,
        cloudSync
      });
    }

    const preOwnership = await verifyStudioBookOwnership({
      bookSlug,
      studioToken,
      autoClaimIfUnbound: false
    });
    if (!preOwnership.allowed) {
      return c.json({ error: preOwnership.error }, 403);
    }

    // Tầng Khử Trùng Thứ 7 — Cổng Kiểm Duyệt Xuất Bản 6 Trụ Cột & Đối Soát Bản Duyệt .docx (CD_014)
    const rawApprovalCheck =
      raw.approvalCheck && typeof raw.approvalCheck === 'object'
        ? (raw.approvalCheck as { approvedDocx?: string; similarity?: number; threshold?: number })
        : null;
    const rawMetadataStrings: string[] = [];
    if (raw.bookMeta && typeof raw.bookMeta === 'object') {
      rawMetadataStrings.push(JSON.stringify(raw.bookMeta));
    }
    if (Array.isArray(raw.audioTracks)) {
      rawMetadataStrings.push(JSON.stringify(raw.audioTracks));
    }
    if (Array.isArray(raw.illustrations)) {
      rawMetadataStrings.push(JSON.stringify(raw.illustrations));
    }
    if (typeof raw.studioMetadataRaw === 'string' && raw.studioMetadataRaw) {
      rawMetadataStrings.push(raw.studioMetadataRaw);
    }

    const publisherGate = evaluatePublisherComplianceGate({
      title: String(raw.title || ''),
      titleEn: typeof raw.titleEn === 'string' ? raw.titleEn : undefined,
      summary: typeof raw.summary === 'string' ? raw.summary : undefined,
      partTitle: typeof raw.partTitle === 'string' ? raw.partTitle : undefined,
      categoryTag: typeof raw.categoryTag === 'string' ? raw.categoryTag : undefined,
      contentMarkdown: typeof raw.contentMarkdown === 'string' ? raw.contentMarkdown : '',
      contentMarkdownEn: typeof raw.contentMarkdownEn === 'string' ? raw.contentMarkdownEn : undefined,
      rawMetadataStrings,
      approvalCheck: rawApprovalCheck
    });

    if (publisherGate.verdict === 'RED_BLOCK') {
      const firstReason =
        publisherGate.redFlags[0]?.reason ||
        'Vi phạm vùng cấm tuyệt đối của Cổng Kiểm Duyệt Xuất Bản 6 Trụ Cột (CD_014).';
      return c.json(
        {
          ok: false,
          error: `[CHẶN CỨNG CD_014 — CỜ ĐỎ] ${firstReason}`,
          publisherGate
        },
        400
      );
    }

    const ownership = await verifyStudioBookOwnership({
      bookSlug,
      studioToken,
      autoClaimIfUnbound: true
    });
    if (!ownership.allowed) {
      return c.json({ error: ownership.error }, 403);
    }

    const forceReviewQueue = publisherGate.verdict === 'YELLOW_REVIEW';

    // Allowlist strictly submission payload fields
    const result = await ingestEpisodeBundle({
      bookSlug,
      bookMeta:
        raw.bookMeta && typeof raw.bookMeta === 'object'
          ? (raw.bookMeta as Parameters<typeof ingestEpisodeBundle>[0]['bookMeta'])
          : undefined,
      partTitle: typeof raw.partTitle === 'string' ? raw.partTitle : undefined,
      episodeCode: String(raw.episodeCode || '01'),
      replacesEpisodeCode:
        typeof raw.replacesEpisodeCode === 'string' && raw.replacesEpisodeCode.trim()
          ? raw.replacesEpisodeCode.trim()
          : undefined,
      title: String(raw.title || ''),
      titleEn: typeof raw.titleEn === 'string' ? raw.titleEn : undefined,
      summary: typeof raw.summary === 'string' ? raw.summary : undefined,
      categoryTag: typeof raw.categoryTag === 'string' ? raw.categoryTag : undefined,
      coverUrl: typeof raw.coverUrl === 'string' ? raw.coverUrl : undefined,
      contentMarkdown: typeof raw.contentMarkdown === 'string' ? raw.contentMarkdown : '',
      isBilingual: raw.isBilingual !== undefined ? Boolean(raw.isBilingual) : undefined,
      contentMarkdownEn:
        typeof raw.contentMarkdownEn === 'string' ? raw.contentMarkdownEn : undefined,
      bilingualPayload: raw.bilingualPayload,
      isTextOnly: raw.isTextOnly !== undefined ? Boolean(raw.isTextOnly) : undefined,
      sortOrder: typeof raw.sortOrder === 'number' ? raw.sortOrder : undefined,
      knowledgeMeta:
        raw.knowledgeMeta && typeof raw.knowledgeMeta === 'object'
          ? (raw.knowledgeMeta as Parameters<typeof ingestEpisodeBundle>[0]['knowledgeMeta'])
          : undefined,
      audioTracks: Array.isArray(raw.audioTracks)
        ? (raw.audioTracks as Parameters<typeof ingestEpisodeBundle>[0]['audioTracks'])
        : undefined,
      replaceAudioTracks:
        raw.replaceAudioTracks !== undefined ? Boolean(raw.replaceAudioTracks) : undefined,
      illustrations: Array.isArray(raw.illustrations)
        ? (raw.illustrations as Parameters<typeof ingestEpisodeBundle>[0]['illustrations'])
        : undefined,
      illustrationUrlMap:
        raw.illustrationUrlMap && typeof raw.illustrationUrlMap === 'object'
          ? (raw.illustrationUrlMap as Record<string, string>)
          : undefined,
      source: raw.source === 'inbox' ? 'inbox' : 'cli',
      strictExternalSubmission: true,
      forceReviewQueue,
      moderationWarnings: publisherGate.formattedWarnings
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
      publisherGate,
      ...(ownership.issuedToken ? { issuedStudioToken: ownership.issuedToken } : {}),
      cloudSync
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể tiếp nhận gói thành phẩm.';
    return c.json({ error: message }, 400);
  }
});
