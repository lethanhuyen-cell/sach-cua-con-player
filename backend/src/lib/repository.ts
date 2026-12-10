import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  AudioTrack,
  BilingualStoryPayload,
  Book,
  Episode,
  HydratedAudioTrack,
  HydratedBook,
  HydratedEpisode,
  Illustration,
  IngestLogEntry,
  IngestPublishMode,
  KnowledgeMetadata,
  LibraryDatabase,
  Part,
  PlannedEpisode,
  PendingEpisodeRevision,
  PublishSettings,
  PublishStatus,
  StudioBinding,
  VoiceProfile
} from './types';
import { countWords } from './markdown';
import { sanitizeKnowledgeMetadata } from './knowledge';
import {
  AutoInterleaveIllustration,
  sanitizeBilingualStoryPayload,
  sanitizeEnglishEpisodeMarkdown,
  sanitizeEpisodeMarkdown,
  sanitizeSubmissionTextFields,
  stripOsEmojis
} from './sanitizer';

const monorepoRootDb = path.resolve(process.cwd(), '..', 'data', 'library_db.json');
const isMonorepoBackend =
  fs.existsSync(monorepoRootDb) &&
  fs.existsSync(path.resolve(process.cwd(), '..', 'frontend'));

const LOCAL_DB_PATH = process.env.LOCAL_DB_PATH
  ? path.resolve(process.env.LOCAL_DB_PATH)
  : isMonorepoBackend
    ? monorepoRootDb
    : fs.existsSync(path.resolve(process.cwd(), 'data', 'library_db.json'))
      ? path.resolve(process.cwd(), 'data', 'library_db.json')
      : monorepoRootDb;

export function getLocalDbPath(): string {
  return LOCAL_DB_PATH;
}

let writeQueueTail: Promise<unknown> = Promise.resolve();

export function withWriteLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueueTail.then(fn, fn);
  writeQueueTail = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function getSupabaseUrl(): string | undefined {
  return process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function getSupabaseAdmin(): SupabaseClient {
  return createClient(
    getSupabaseUrl()!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}

function readLocalDb(): LibraryDatabase {
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const empty: LibraryDatabase = {
      schemaVersion: '1.3',
      exportedAt: new Date().toISOString(),
      adminSessionVersion: 1,
      voiceProfiles: [],
      books: [],
      parts: [],
      episodes: [],
      audioTracks: [],
      illustrations: [],
      orphanedMediaQueue: []
    };
    fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(empty, null, 2), 'utf8');
    return empty;
  }
  const raw = fs.readFileSync(LOCAL_DB_PATH, 'utf8');
  return JSON.parse(raw) as LibraryDatabase;
}

function writeLocalDb(db: LibraryDatabase): void {
  db.exportedAt = new Date().toISOString();
  const tmpPath = `${LOCAL_DB_PATH}.tmp`;
  fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, LOCAL_DB_PATH);

  // Keep frontend/data/library_db.json and backend/data/library_db.json in sync when running inside the monorepo
  if (!process.env.LOCAL_DB_PATH) {
    const repoRoot = path.resolve(path.dirname(LOCAL_DB_PATH), '..');
    const serialized = JSON.stringify(db, null, 2);
    for (const mirrorDir of [
      path.join(repoRoot, 'frontend', 'data'),
      path.join(repoRoot, 'backend', 'data')
    ]) {
      if (fs.existsSync(mirrorDir)) {
        const mirrorPath = path.join(mirrorDir, 'library_db.json');
        const mirrorTmp = `${mirrorPath}.tmp`;
        fs.writeFileSync(mirrorTmp, serialized, 'utf8');
        fs.renameSync(mirrorTmp, mirrorPath);
      }
    }
  }
}

export function sanitizePlannedEpisodes(raw: unknown): PlannedEpisode[] {
  if (!Array.isArray(raw)) return [];
  const out: PlannedEpisode[] = [];
  for (const item of raw.slice(0, 200)) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const code = String(r.code ?? '').normalize('NFC').trim().slice(0, 16);
    const title = stripOsEmojis(String(r.title ?? '').normalize('NFC')).text.trim().slice(0, 240);
    if (!code || !title) continue;
    const summary = stripOsEmojis(String(r.summary ?? '').normalize('NFC')).text.trim().slice(0, 400);
    out.push(summary ? { code, title, summary } : { code, title });
  }
  return out;
}

function createAutoBackupIfNeeded(): void {
  if (process.env.LOCAL_DB_PATH || !fs.existsSync(LOCAL_DB_PATH)) return;
  try {
    const dataDir = path.dirname(LOCAL_DB_PATH);
    const backupsDir = path.join(dataDir, 'backups');
    fs.mkdirSync(backupsDir, { recursive: true });

    const existing = fs
      .readdirSync(backupsDir)
      .filter((f) => /^library_db_backup_\d{8}_\d{6}\.json$/.test(f))
      .sort();

    if (existing.length > 0) {
      const latestStat = fs.statSync(path.join(backupsDir, existing[existing.length - 1]));
      if (Date.now() - latestStat.mtimeMs < 10 * 60 * 1000) {
        return;
      }
    }

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const tag = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const backupPath = path.join(backupsDir, `library_db_backup_${tag}.json`);
    fs.copyFileSync(LOCAL_DB_PATH, backupPath);

    // Van chống phình: chỉ giữ tối đa 5 bản sao lưu xoay vòng tự động trong data/backups/
    const updated = fs
      .readdirSync(backupsDir)
      .filter((f) => /^library_db_backup_\d{8}_\d{6}\.json$/.test(f))
      .sort();
    while (updated.length > 5) {
      const oldest = updated.shift();
      if (oldest) {
        fs.unlinkSync(path.join(backupsDir, oldest));
      }
    }
  } catch {
    // Non-fatal backup error
  }
}

export async function getAdminSessionVersion(): Promise<number> {
  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    return db.adminSessionVersion || 1;
  }
  return 1;
}

export async function bumpAdminSessionVersion(): Promise<number> {
  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    db.adminSessionVersion = (db.adminSessionVersion || 1) + 1;
    writeLocalDb(db);
    return db.adminSessionVersion;
  }
  return 1;
}

function hydrateLibrary(
  db: LibraryDatabase,
  options: { includeUnpublished: boolean; includeTrash: boolean }
): HydratedBook[] {
  const voiceMap = new Map<string, VoiceProfile>(
    db.voiceProfiles.map((v) => [v.id, v])
  );

  const filteredBooks = db.books
    .filter((b) => {
      if (!options.includeTrash && b.deletedAt) return false;
      if (!options.includeUnpublished && b.status !== 'published') return false;
      return true;
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return filteredBooks.map((book) => {
    const parts = db.parts
      .filter((p) => p.bookId === book.id)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const partMap = new Map(parts.map((p) => [p.id, p]));

    const episodes: HydratedEpisode[] = db.episodes
      .filter((ep) => {
        if (ep.bookId !== book.id) return false;
        if (!options.includeTrash && ep.deletedAt) return false;
        if (!options.includeUnpublished && ep.status !== 'published') return false;
        return true;
      })
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((ep) => {
        const tracks: HydratedAudioTrack[] = db.audioTracks
          .filter((t) => t.episodeId === ep.id)
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((t) => ({
            ...t,
            voiceProfile: voiceMap.get(t.voiceProfileId) || {
              id: t.voiceProfileId,
              voiceKey: 'default',
              displayName: 'Giọng đọc',
              narratorName: '',
              notes: '',
              createdAt: t.updatedAt
            }
          }));

        const illustrations = db.illustrations
          .filter((ill) => ill.episodeId === ep.id)
          .sort((a, b) => a.sortOrder - b.sortOrder);

        const ownEpisodeCover = (ep.coverUrl || '').trim();
        const firstIllustrationCover = (illustrations[0]?.imageUrl || '').trim();
        const partCover = (ep.partId ? partMap.get(ep.partId)?.coverUrl || '' : '').trim();
        const bookCover = (book.coverUrl || '').trim();
        const effectiveCoverUrl =
          ownEpisodeCover ||
          firstIllustrationCover ||
          partCover ||
          bookCover ||
          '/images/books/lim-vacci-cover.jpg';

        return {
          ...ep,
          audioTracks: tracks,
          illustrations,
          effectiveCoverUrl
        };
      });

    return {
      ...book,
      parts,
      episodes
    };
  });
}

async function fetchDatabaseFromSupabase(): Promise<LibraryDatabase> {
  const sb = getSupabaseAdmin();
  const [vpRes, bRes, pRes, eRes, atRes, illRes] = await Promise.all([
    sb.from('voice_profiles').select('*').order('created_at'),
    sb.from('books').select('*').order('sort_order'),
    sb.from('parts').select('*').order('sort_order'),
    sb.from('episodes').select('*').order('sort_order'),
    sb.from('audio_tracks').select('*').order('sort_order'),
    sb.from('illustrations').select('*').order('sort_order')
  ]);

  return {
    schemaVersion: '1.3',
    exportedAt: new Date().toISOString(),
    adminSessionVersion: 1,
    voiceProfiles: (vpRes.data || []).map((r) => ({
      id: r.id,
      voiceKey: r.voice_key,
      displayName: r.display_name,
      narratorName: r.narrator_name || '',
      notes: r.notes || '',
      createdAt: r.created_at
    })),
    books: (bRes.data || []).map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      subtitle: r.subtitle || '',
      description: r.description || '',
      author: r.author || '',
      illustrator: r.illustrator || '',
      ageRange: r.age_range || '3–9 tuổi',
      genreTag: r.genre_tag || 'Thiên nhiên',
      rightsConfirmed: Boolean(r.rights_confirmed),
      coverUrl: r.cover_url || '',
      coverFocalPoint: r.cover_focal_point || 'center',
      themePreset: r.theme_preset || 'moss',
      tocMode: r.toc_mode === 'sequential' ? 'sequential' : 'thematic',
      defaultAutoNext: Boolean(r.default_auto_next),
      showEpisodeNumbers: r.show_episode_numbers !== false,
      sortOrder: r.sort_order || 0,
      status: r.status || 'draft',
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      deletedAt: r.deleted_at || null,
      knowledgeMeta: sanitizeKnowledgeMetadata(r.knowledge_meta)
    })),
    parts: (pRes.data || []).map((r) => ({
      id: r.id,
      bookId: r.book_id,
      title: r.title,
      description: r.description || '',
      coverUrl: r.cover_url || '',
      sortOrder: r.sort_order || 0,
      createdAt: r.created_at,
      plannedEpisodes: sanitizePlannedEpisodes(r.planned_episodes)
    })),
    episodes: (eRes.data || []).map((r) => ({
      id: r.id,
      bookId: r.book_id,
      partId: r.part_id || null,
      episodeCode: r.episode_code || '01',
      title: r.title,
      ...(r.title_en ? { titleEn: String(r.title_en) } : {}),
      summary: r.summary || '',
      categoryTag: r.category_tag || '',
      coverUrl: r.cover_url || '',
      contentMarkdown: r.content_markdown || '',
      wordCount: r.word_count || 0,
      ...(r.is_bilingual ? { isBilingual: true } : {}),
      ...(r.content_markdown_en ? { contentMarkdownEn: String(r.content_markdown_en) } : {}),
      ...(r.word_count_en ? { wordCountEn: Number(r.word_count_en) } : {}),
      ...(r.bilingual_payload ? { bilingualPayload: r.bilingual_payload as BilingualStoryPayload } : {}),
      isTextOnly: Boolean(r.is_text_only),
      sortOrder: r.sort_order || 0,
      status: r.status || 'draft',
      publishedAt: r.published_at || null,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
      deletedAt: r.deleted_at || null,
      knowledgeMeta: sanitizeKnowledgeMetadata(r.knowledge_meta)
    })),
    audioTracks: (atRes.data || []).map((r) => ({
      id: r.id,
      episodeId: r.episode_id,
      voiceProfileId: r.voice_profile_id,
      audioUrl: r.audio_url,
      durationSeconds: r.duration_seconds || 0,
      fileSizeBytes: Number(r.file_size_bytes || 0),
      mimeType: r.mime_type || 'audio/mpeg',
      isDefault: Boolean(r.is_default),
      sortOrder: r.sort_order || 0,
      updatedAt: r.updated_at
    })),
    illustrations: (illRes.data || []).map((r) => ({
      id: r.id,
      episodeId: r.episode_id,
      imageUrl: r.image_url,
      altText: r.alt_text || '',
      sortOrder: r.sort_order || 0,
      createdAt: r.created_at
    }))
  };
}

export async function getRawDatabase(): Promise<LibraryDatabase> {
  if (isSupabaseConfigured()) {
    return fetchDatabaseFromSupabase();
  }
  return readLocalDb();
}

export async function getPublishedLibrary(): Promise<HydratedBook[]> {
  const db = await getRawDatabase();
  // Return published books that have >= 1 published episode, planned episodes, or planned shelf description
  return hydrateLibrary(db, { includeUnpublished: false, includeTrash: false }).filter(
    (b) =>
      b.episodes.length > 0 ||
      b.parts.some((p) => (p.plannedEpisodes || []).length > 0) ||
      Boolean(b.description?.trim())
  );
}

function getDefaultPublishSettings(): PublishSettings {
  const envMode = process.env.INGEST_PUBLISH_MODE === 'review_draft' ? 'review_draft' : 'auto_publish';
  return {
    ingestPublishMode: envMode,
    autoCloudSync: process.env.AUTO_CLOUD_SYNC !== 'false',
    updatedAt: new Date().toISOString()
  };
}

export async function getPublishSettings(): Promise<PublishSettings> {
  if (isSupabaseConfigured()) {
    try {
      const sb = getSupabaseAdmin();
      const { data, error } = await sb
        .from('app_settings')
        .select('value, updated_at')
        .eq('key', 'publish_settings')
        .maybeSingle();
      if (!error && data?.value && typeof data.value === 'object') {
        const val = data.value as Record<string, unknown>;
        return {
          ingestPublishMode:
            val.ingestPublishMode === 'review_draft' ? 'review_draft' : 'auto_publish',
          autoCloudSync: val.autoCloudSync !== false,
          updatedAt: String(data.updated_at || new Date().toISOString())
        };
      }
    } catch {
      // Fall back to default env settings if app_settings table is not yet migrated
    }
    return getDefaultPublishSettings();
  }

  const db = readLocalDb();
  if (db.publishSettings) {
    return {
      ingestPublishMode:
        db.publishSettings.ingestPublishMode === 'review_draft'
          ? 'review_draft'
          : 'auto_publish',
      autoCloudSync: db.publishSettings.autoCloudSync !== false,
      updatedAt: db.publishSettings.updatedAt || db.exportedAt
    };
  }
  return getDefaultPublishSettings();
}

export async function savePublishSettings(
  patch: Partial<Pick<PublishSettings, 'ingestPublishMode' | 'autoCloudSync'>>
): Promise<PublishSettings> {
  return withWriteLock(async () => {
    const current = await getPublishSettings();
    const next: PublishSettings = {
      ingestPublishMode:
        patch.ingestPublishMode === 'review_draft' || patch.ingestPublishMode === 'auto_publish'
          ? patch.ingestPublishMode
          : current.ingestPublishMode,
      autoCloudSync:
        typeof patch.autoCloudSync === 'boolean'
          ? patch.autoCloudSync
          : current.autoCloudSync,
      updatedAt: new Date().toISOString()
    };

    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdmin();
      const { error } = await sb.from('app_settings').upsert({
        key: 'publish_settings',
        value: next,
        updated_at: next.updatedAt
      });
      if (error) {
        throw new Error(
          `Chưa thể lưu cấu hình vào bảng app_settings trên Supabase (${error.message}). Hãy chạy bổ sung schema.sql.`
        );
      }
      return next;
    }

    const db = readLocalDb();
    db.publishSettings = next;
    writeLocalDb(db);
    return next;
  });
}

export async function getAdminLibrary(): Promise<{
  activeBooks: HydratedBook[];
  trashedBooks: Book[];
  trashedEpisodes: (Episode & { bookTitle: string })[];
  voiceProfiles: VoiceProfile[];
  publishSettings: PublishSettings;
  ingestLogs: IngestLogEntry[];
  pendingRevisions: PendingEpisodeRevision[];
  studioBindings: StudioBinding[];
}> {
  const db = await getRawDatabase();
  const activeBooks = hydrateLibrary(db, { includeUnpublished: true, includeTrash: false });
  const bookMap = new Map(db.books.map((b) => [b.id, b.title]));
  const trashedBooks = db.books.filter((b) => Boolean(b.deletedAt));
  const trashedEpisodes = db.episodes
    .filter((e) => Boolean(e.deletedAt))
    .map((e) => ({ ...e, bookTitle: bookMap.get(e.bookId) || 'Không rõ bộ sách' }));

  const publishSettings = await getPublishSettings();
  const ingestLogs = (db.ingestLogs || []).slice(0, 30);
  const pendingRevisions = await getPendingRevisions();
  const studioBindings = (await getStudioBindings()).map((b) => ({
    ...b,
    tokenHash: '***'
  }));

  return {
    activeBooks,
    trashedBooks,
    trashedEpisodes,
    voiceProfiles: db.voiceProfiles,
    publishSettings,
    ingestLogs,
    pendingRevisions,
    studioBindings
  };
}

export async function getEpisodeWithContext(
  episodeId: string,
  allowUnpublished = false
): Promise<{
  book: HydratedBook;
  episode: HydratedEpisode;
  prevEpisode: HydratedEpisode | null;
  nextEpisode: HydratedEpisode | null;
} | null> {
  const db = await getRawDatabase();
  const books = hydrateLibrary(db, {
    includeUnpublished: allowUnpublished,
    includeTrash: false
  });
  for (const book of books) {
    const idx = book.episodes.findIndex((e) => e.id === episodeId);
    if (idx !== -1) {
      return {
        book,
        episode: book.episodes[idx],
        prevEpisode: idx > 0 ? book.episodes[idx - 1] : null,
        nextEpisode: idx < book.episodes.length - 1 ? book.episodes[idx + 1] : null
      };
    }
  }
  return null;
}

// ============================================================================
// ADMIN CRUD OPERATIONS (Dual-Engine: Local JSON + Supabase)
// ============================================================================

function slugifyVietnamese(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function upsertVoiceProfile(input: {
  id?: string;
  voiceKey: string;
  displayName: string;
  narratorName?: string;
  notes?: string;
}): Promise<VoiceProfile> {
  const cleanKey = slugifyVietnamese(input.voiceKey).replace(/-/g, '_');
  if (!cleanKey || !input.displayName.trim()) {
    throw new Error('Vui lòng nhập đầy đủ mã giọng đọc và tên hiển thị.');
  }

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const payload = {
      ...(input.id ? { id: input.id } : {}),
      voice_key: cleanKey,
      display_name: input.displayName.trim(),
      narrator_name: (input.narratorName || '').trim(),
      notes: (input.notes || '').trim()
    };
    const { data, error } = await sb
      .from('voice_profiles')
      .upsert(payload)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return {
      id: data.id,
      voiceKey: data.voice_key,
      displayName: data.display_name,
      narratorName: data.narrator_name || '',
      notes: data.notes || '',
      createdAt: data.created_at
    };
  }

  const db = readLocalDb();
  const now = new Date().toISOString();
  if (input.id) {
    const idx = db.voiceProfiles.findIndex((v) => v.id === input.id);
    if (idx !== -1) {
      db.voiceProfiles[idx] = {
        ...db.voiceProfiles[idx],
        voiceKey: cleanKey,
        displayName: input.displayName.trim(),
        narratorName: (input.narratorName || '').trim(),
        notes: (input.notes || '').trim()
      };
      writeLocalDb(db);
      return db.voiceProfiles[idx];
    }
  }
  const created: VoiceProfile = {
    id: crypto.randomUUID(),
    voiceKey: cleanKey,
    displayName: input.displayName.trim(),
    narratorName: (input.narratorName || '').trim(),
    notes: (input.notes || '').trim(),
    createdAt: now
  };
  db.voiceProfiles.push(created);
  writeLocalDb(db);
  return created;
}

export async function upsertBook(input: {
  id?: string;
  slug?: string;
  title: string;
  subtitle?: string;
  description?: string;
  author?: string;
  illustrator?: string;
  ageRange?: string;
  genreTag?: string;
  rightsConfirmed: boolean;
  coverUrl?: string;
  coverFocalPoint?: Book['coverFocalPoint'];
  themePreset?: Book['themePreset'];
  tocMode?: Book['tocMode'];
  defaultAutoNext?: boolean;
  showEpisodeNumbers?: boolean;
  sortOrder?: number;
  status?: Book['status'];
  knowledgeMeta?: KnowledgeMetadata;
  parts?: {
    id?: string;
    title: string;
    sortOrder?: number;
    description?: string;
    coverUrl?: string;
    plannedEpisodes?: PlannedEpisode[];
  }[];
}): Promise<Book> {
  const title = (input.title || '').trim();
  if (!title) {
    throw new Error('Tên bộ sách không được để trống.');
  }

  const cleanedBookKnowledgeMeta = sanitizeKnowledgeMetadata(input.knowledgeMeta);

  const db = await getRawDatabase();
  const targetStatus = input.status || 'draft';

  if (targetStatus === 'published') {
    if (!input.rightsConfirmed) {
      throw new Error(
        'Không thể xuất bản Bộ sách khi chưa xác nhận quyền sở hữu / lưu hành nội dung hợp lệ.'
      );
    }
    const publishedEps = db.episodes.filter(
      (e) => e.bookId === input.id && e.status === 'published' && !e.deletedAt
    );
    const incomingPlanned = (input.parts || []).some(
      (pt) => sanitizePlannedEpisodes(pt.plannedEpisodes).length > 0
    );
    const existingPlanned = db.parts.some(
      (p) => p.bookId === input.id && (p.plannedEpisodes || []).length > 0
    );
    // Cho phép giới thiệu trước Bộ sách khi đã có Mục lục quy hoạch (Cuốn + Tập dự kiến)
    if (publishedEps.length === 0 && !incomingPlanned && !existingPlanned) {
      throw new Error(
        'Chưa thể xuất bản Bộ sách rỗng. Hãy lưu ở trạng thái Nháp, xuất bản ít nhất 1 Tập rồi bật Xuất bản Bộ sách.'
      );
    }
  }

  const baseSlug = slugifyVietnamese(input.slug || title) || `book-${Date.now()}`;
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const payload = {
      ...(input.id ? { id: input.id } : {}),
      slug: baseSlug,
      title,
      subtitle: (input.subtitle || '').trim(),
      description: (input.description || '').trim(),
      author: (input.author || '').trim(),
      illustrator: (input.illustrator || '').trim(),
      age_range: (input.ageRange || '3–9 tuổi').trim(),
      genre_tag: (input.genreTag || 'Thiên nhiên').trim(),
      rights_confirmed: Boolean(input.rightsConfirmed),
      cover_url: (input.coverUrl || '').trim(),
      cover_focal_point: input.coverFocalPoint || 'center',
      theme_preset: input.themePreset || 'moss',
      toc_mode: input.tocMode || 'thematic',
      default_auto_next: Boolean(input.defaultAutoNext),
      show_episode_numbers: input.showEpisodeNumbers !== false,
      sort_order: input.sortOrder ?? db.books.length,
      status: targetStatus,
      ...(input.knowledgeMeta !== undefined
        ? { knowledge_meta: cleanedBookKnowledgeMeta || {} }
        : {}),
      updated_at: now
    };
    const { data, error } = await sb.from('books').upsert(payload).select('*').single();
    if (error) throw new Error(error.message);

    if (input.parts) {
      const keepIds = new Set<string>();
      for (let i = 0; i < input.parts.length; i++) {
        const pt = input.parts[i];
        if (!pt.title.trim()) continue;
        const pRes = await sb
          .from('parts')
          .upsert({
            ...(pt.id ? { id: pt.id } : {}),
            book_id: data.id,
            title: pt.title.trim(),
            sort_order: pt.sortOrder ?? i,
            ...(pt.description !== undefined ? { description: pt.description.trim() } : {}),
            ...(pt.coverUrl !== undefined ? { cover_url: pt.coverUrl.trim() } : {}),
            ...(pt.plannedEpisodes !== undefined
              ? { planned_episodes: sanitizePlannedEpisodes(pt.plannedEpisodes) }
              : {})
          })
          .select('id')
          .single();
        if (pRes.data?.id) keepIds.add(pRes.data.id);
      }
      const existingParts = db.parts.filter((p) => p.bookId === data.id);
      for (const oldP of existingParts) {
        if (!keepIds.has(oldP.id)) {
          await sb.from('parts').delete().eq('id', oldP.id);
        }
      }
    }

    return {
      id: data.id,
      slug: data.slug,
      title: data.title,
      subtitle: data.subtitle || '',
      description: data.description || '',
      author: data.author || '',
      illustrator: data.illustrator || '',
      ageRange: data.age_range || '',
      genreTag: data.genre_tag || '',
      rightsConfirmed: Boolean(data.rights_confirmed),
      coverUrl: data.cover_url || '',
      coverFocalPoint: data.cover_focal_point || 'center',
      themePreset: data.theme_preset || 'moss',
      tocMode: data.toc_mode === 'sequential' ? 'sequential' : 'thematic',
      defaultAutoNext: Boolean(data.default_auto_next),
      showEpisodeNumbers: data.show_episode_numbers !== false,
      sortOrder: data.sort_order || 0,
      status: data.status,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      deletedAt: data.deleted_at || null,
      knowledgeMeta: sanitizeKnowledgeMetadata(data.knowledge_meta)
    };
  }

  // Local JSON storage
  const localDb = readLocalDb();
  let bookRecord: Book;
  if (input.id) {
    const idx = localDb.books.findIndex((b) => b.id === input.id);
    if (idx === -1) throw new Error('Không tìm thấy Bộ sách.');
    const nextKnowledgeMeta =
      input.knowledgeMeta !== undefined
        ? cleanedBookKnowledgeMeta
        : localDb.books[idx].knowledgeMeta;
    bookRecord = {
      ...localDb.books[idx],
      slug: baseSlug,
      title,
      subtitle: (input.subtitle || '').trim(),
      description: (input.description || '').trim(),
      author: (input.author || '').trim(),
      illustrator: (input.illustrator || '').trim(),
      ageRange: (input.ageRange || '3–9 tuổi').trim(),
      genreTag: (input.genreTag || 'Thiên nhiên').trim(),
      rightsConfirmed: Boolean(input.rightsConfirmed),
      coverUrl: (input.coverUrl ?? localDb.books[idx].coverUrl).trim(),
      coverFocalPoint: input.coverFocalPoint || localDb.books[idx].coverFocalPoint || 'center',
      themePreset: input.themePreset || localDb.books[idx].themePreset || 'moss',
      tocMode: input.tocMode || localDb.books[idx].tocMode || 'thematic',
      defaultAutoNext: input.defaultAutoNext ?? localDb.books[idx].defaultAutoNext,
      showEpisodeNumbers: input.showEpisodeNumbers ?? localDb.books[idx].showEpisodeNumbers,
      sortOrder: input.sortOrder ?? localDb.books[idx].sortOrder,
      status: targetStatus,
      updatedAt: now,
      knowledgeMeta: nextKnowledgeMeta
    };
    if (!bookRecord.knowledgeMeta) delete bookRecord.knowledgeMeta;
    localDb.books[idx] = bookRecord;
  } else {
    let uniqueSlug = baseSlug;
    let suffix = 2;
    while (localDb.books.some((b) => b.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${suffix++}`;
    }
    bookRecord = {
      id: crypto.randomUUID(),
      slug: uniqueSlug,
      title,
      subtitle: (input.subtitle || '').trim(),
      description: (input.description || '').trim(),
      author: (input.author || '').trim(),
      illustrator: (input.illustrator || '').trim(),
      ageRange: (input.ageRange || '3–9 tuổi').trim(),
      genreTag: (input.genreTag || 'Thiên nhiên').trim(),
      rightsConfirmed: Boolean(input.rightsConfirmed),
      coverUrl: (input.coverUrl || '').trim(),
      coverFocalPoint: input.coverFocalPoint || 'center',
      themePreset: input.themePreset || 'moss',
      tocMode: input.tocMode || 'thematic',
      defaultAutoNext: Boolean(input.defaultAutoNext),
      showEpisodeNumbers: input.showEpisodeNumbers !== false,
      sortOrder: input.sortOrder ?? localDb.books.length,
      status: targetStatus,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      ...(cleanedBookKnowledgeMeta ? { knowledgeMeta: cleanedBookKnowledgeMeta } : {})
    };
    localDb.books.push(bookRecord);
  }

  if (input.parts) {
    const keepIds = new Set<string>();
    const nextParts: Part[] = localDb.parts.filter((p) => p.bookId !== bookRecord.id);
    input.parts.forEach((pt, idx) => {
      if (!pt.title.trim()) return;
      const existing = localDb.parts.find((p) => p.id === pt.id && p.bookId === bookRecord.id);
      const id = existing ? existing.id : crypto.randomUUID();
      keepIds.add(id);
      const planned =
        pt.plannedEpisodes !== undefined
          ? sanitizePlannedEpisodes(pt.plannedEpisodes)
          : existing?.plannedEpisodes || [];
      nextParts.push({
        id,
        bookId: bookRecord.id,
        title: pt.title.trim(),
        description:
          pt.description !== undefined ? pt.description.trim() : existing?.description || '',
        coverUrl: pt.coverUrl !== undefined ? pt.coverUrl.trim() : existing?.coverUrl || '',
        sortOrder: pt.sortOrder ?? idx,
        createdAt: existing?.createdAt || now,
        ...(planned.length > 0 ? { plannedEpisodes: planned } : {})
      });
    });
    // Detach episodes cleanly without data loss if a Part was removed (AC-10)
    localDb.episodes = localDb.episodes.map((ep) =>
      ep.bookId === bookRecord.id && ep.partId && !keepIds.has(ep.partId)
        ? { ...ep, partId: null }
        : ep
    );
    localDb.parts = nextParts;
  }

  writeLocalDb(localDb);
  return bookRecord;
}

export async function upsertEpisode(input: {
  id?: string;
  bookId: string;
  partId?: string | null;
  episodeCode: string;
  title: string;
  summary?: string;
  categoryTag?: string;
  coverUrl?: string;
  contentMarkdown: string;
  isTextOnly: boolean;
  sortOrder?: number;
  status: Episode['status'];
  knowledgeMeta?: KnowledgeMetadata;
  audioTracks: {
    id?: string;
    voiceProfileId: string;
    audioUrl: string;
    durationSeconds: number;
    fileSizeBytes?: number;
    mimeType?: string;
    isDefault?: boolean;
  }[];
  illustrations: {
    id?: string;
    imageUrl: string;
    altText?: string;
  }[];
}): Promise<Episode> {
  const title = (input.title || '').trim();
  const contentMarkdown = (input.contentMarkdown || '').normalize('NFC');
  const wordCount = countWords(contentMarkdown);

  if (wordCount > 30000) {
    throw new Error(`Bản chữ vượt quá giới hạn 30.000 từ/tập (hiện tại: ${wordCount} từ).`);
  }
  if (input.audioTracks.length > 5) {
    throw new Error('Mỗi tập hỗ trợ tối đa 5 bản thu giọng đọc.');
  }
  if (input.illustrations.length > 20) {
    throw new Error('Mỗi tập hỗ trợ tối đa 20 tranh minh họa.');
  }

  const db = await getRawDatabase();
  const book = db.books.find((b) => b.id === input.bookId && !b.deletedAt);
  if (!book) {
    throw new Error('Bộ sách chứa tập này không tồn tại hoặc đang nằm trong Thùng rác.');
  }

  // Pre-publish validation (PUB-002, AC-05)
  if (input.status === 'published') {
    const missing: string[] = [];
    if (!title) missing.push('Tiêu đề tập');
    if (!book.rightsConfirmed) missing.push('Xác nhận bản quyền trên Bộ sách');
    if (!input.isTextOnly && input.audioTracks.filter((t) => t.audioUrl.trim()).length === 0) {
      missing.push('Ít nhất 1 tệp Audio hợp lệ (hoặc bật chế độ "Chỉ đọc chữ")');
    }
    if (missing.length > 0) {
      throw new Error(`Chưa đủ điều kiện Xuất bản — còn thiếu: ${missing.join('; ')}.`);
    }
  } else if (!title) {
    throw new Error('Vui lòng nhập Tiêu đề tập trước khi lưu nháp.');
  }

  const now = new Date().toISOString();
  const cleanedEpKnowledgeMeta = sanitizeKnowledgeMetadata(input.knowledgeMeta);
  const normalizedTracks = input.isTextOnly
    ? []
    : input.audioTracks
        .filter((t) => t.audioUrl.trim() && t.voiceProfileId)
        .map((t, i) => ({
          id: t.id || crypto.randomUUID(),
          voiceProfileId: t.voiceProfileId,
          audioUrl: t.audioUrl.trim(),
          durationSeconds: Math.max(0, Math.round(t.durationSeconds || 0)),
          fileSizeBytes: t.fileSizeBytes || 0,
          mimeType: t.mimeType || 'audio/mpeg',
          isDefault: i === 0 ? true : Boolean(t.isDefault),
          sortOrder: i,
          updatedAt: now
        }));

  if (normalizedTracks.length > 0 && !normalizedTracks.some((t) => t.isDefault)) {
    normalizedTracks[0].isDefault = true;
  }

  const normalizedIllustrations = input.illustrations
    .filter((ill) => ill.imageUrl.trim())
    .map((ill, i) => ({
      id: ill.id || crypto.randomUUID(),
      imageUrl: ill.imageUrl.trim(),
      altText: (ill.altText || title).trim(),
      sortOrder: i,
      createdAt: now
    }));

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const epPayload = {
      ...(input.id ? { id: input.id } : {}),
      book_id: input.bookId,
      part_id: input.partId || null,
      episode_code: (input.episodeCode || '01').trim(),
      title,
      summary: (input.summary || '').trim(),
      category_tag: (input.categoryTag || '').trim(),
      cover_url: (input.coverUrl || '').trim(),
      content_markdown: contentMarkdown,
      word_count: wordCount,
      is_text_only: Boolean(input.isTextOnly),
      sort_order:
        input.sortOrder ??
        db.episodes.filter((e) => e.bookId === input.bookId).length,
      status: input.status,
      ...(input.knowledgeMeta !== undefined
        ? { knowledge_meta: cleanedEpKnowledgeMeta || {} }
        : {}),
      published_at: input.status === 'published' ? now : null,
      updated_at: now
    };
    const { data, error } = await sb.from('episodes').upsert(epPayload).select('*').single();
    if (error) throw new Error(error.message);

    await sb.from('audio_tracks').delete().eq('episode_id', data.id);
    if (normalizedTracks.length > 0) {
      await sb.from('audio_tracks').insert(
        normalizedTracks.map((t) => ({
          id: t.id,
          episode_id: data.id,
          voice_profile_id: t.voiceProfileId,
          audio_url: t.audioUrl,
          duration_seconds: t.durationSeconds,
          file_size_bytes: t.fileSizeBytes,
          mime_type: t.mimeType,
          is_default: t.isDefault,
          sort_order: t.sortOrder,
          updated_at: now
        }))
      );
    }

    await sb.from('illustrations').delete().eq('episode_id', data.id);
    if (normalizedIllustrations.length > 0) {
      await sb.from('illustrations').insert(
        normalizedIllustrations.map((ill) => ({
          id: ill.id,
          episode_id: data.id,
          image_url: ill.imageUrl,
          alt_text: ill.altText,
          sort_order: ill.sortOrder
        }))
      );
    }

    return {
      id: data.id,
      bookId: data.book_id,
      partId: data.part_id || null,
      episodeCode: data.episode_code,
      title: data.title,
      summary: data.summary || '',
      categoryTag: data.category_tag || '',
      coverUrl: data.cover_url || '',
      contentMarkdown: data.content_markdown || '',
      wordCount: data.word_count || 0,
      isTextOnly: Boolean(data.is_text_only),
      sortOrder: data.sort_order || 0,
      status: data.status,
      publishedAt: data.published_at || null,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      deletedAt: data.deleted_at || null,
      knowledgeMeta: sanitizeKnowledgeMetadata(data.knowledge_meta)
    };
  }

  // Local JSON storage
  const localDb = readLocalDb();
  let epRecord: Episode;
  if (input.id) {
    const idx = localDb.episodes.findIndex((e) => e.id === input.id);
    if (idx === -1) throw new Error('Không tìm thấy Tập truyện.');
    const prev = localDb.episodes[idx];
    const nextEpKnowledgeMeta =
      input.knowledgeMeta !== undefined ? cleanedEpKnowledgeMeta : prev.knowledgeMeta;
    epRecord = {
      ...prev,
      bookId: input.bookId,
      partId: input.partId || null,
      episodeCode: (input.episodeCode || prev.episodeCode || '01').trim(),
      title,
      summary: (input.summary ?? prev.summary).trim(),
      categoryTag: (input.categoryTag ?? prev.categoryTag).trim(),
      coverUrl: (input.coverUrl ?? prev.coverUrl).trim(),
      contentMarkdown,
      wordCount,
      isTextOnly: Boolean(input.isTextOnly),
      sortOrder: input.sortOrder ?? prev.sortOrder,
      status: input.status,
      publishedAt:
        input.status === 'published' ? prev.publishedAt || now : prev.publishedAt,
      updatedAt: now,
      knowledgeMeta: nextEpKnowledgeMeta
    };
    if (!epRecord.knowledgeMeta) delete epRecord.knowledgeMeta;
    localDb.episodes[idx] = epRecord;
  } else {
    const bookEps = localDb.episodes.filter((e) => e.bookId === input.bookId);
    epRecord = {
      id: crypto.randomUUID(),
      bookId: input.bookId,
      partId: input.partId || null,
      episodeCode: (input.episodeCode || String(bookEps.length + 1).padStart(2, '0')).trim(),
      title,
      summary: (input.summary || '').trim(),
      categoryTag: (input.categoryTag || '').trim(),
      coverUrl: (input.coverUrl || '').trim(),
      contentMarkdown,
      wordCount,
      isTextOnly: Boolean(input.isTextOnly),
      sortOrder: input.sortOrder ?? bookEps.length,
      status: input.status,
      publishedAt: input.status === 'published' ? now : null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      ...(cleanedEpKnowledgeMeta ? { knowledgeMeta: cleanedEpKnowledgeMeta } : {})
    };
    localDb.episodes.push(epRecord);
  }

  // Queue replaced media for 48h orphan cleanup (ADM-006, ADM-007)
  const oldUrls = new Set<string>([
    ...localDb.audioTracks.filter((t) => t.episodeId === epRecord.id).map((t) => t.audioUrl),
    ...localDb.illustrations.filter((i) => i.episodeId === epRecord.id).map((i) => i.imageUrl)
  ]);
  const newUrls = new Set<string>([
    ...normalizedTracks.map((t) => t.audioUrl),
    ...normalizedIllustrations.map((i) => i.imageUrl)
  ]);
  const deleteAfter = new Date(Date.now() + 48 * 3600 * 1000).toISOString();
  localDb.orphanedMediaQueue = localDb.orphanedMediaQueue || [];
  oldUrls.forEach((u) => {
    if (u && !newUrls.has(u)) {
      localDb.orphanedMediaQueue!.push({ url: u, scheduledDeleteAfter: deleteAfter });
    }
  });

  localDb.audioTracks = [
    ...localDb.audioTracks.filter((t) => t.episodeId !== epRecord.id),
    ...normalizedTracks.map((t) => ({ ...t, episodeId: epRecord.id }))
  ];
  localDb.illustrations = [
    ...localDb.illustrations.filter((i) => i.episodeId !== epRecord.id),
    ...normalizedIllustrations.map((i) => ({ ...i, episodeId: epRecord.id }))
  ];

  writeLocalDb(localDb);
  return epRecord;
}

export async function updateTrashState(params: {
  entity: 'book' | 'episode';
  id: string;
  action: 'trash' | 'restore' | 'purge';
}): Promise<void> {
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    const table = params.entity === 'book' ? 'books' : 'episodes';
    if (params.action === 'trash') {
      await sb.from(table).update({ deleted_at: now }).eq('id', params.id);
    } else if (params.action === 'restore') {
      // Restoring from Trash returns item safely to Draft/Hidden state (PRD 6.2)
      await sb
        .from(table)
        .update({ deleted_at: null, status: 'draft' })
        .eq('id', params.id);
    } else {
      await sb.from(table).delete().eq('id', params.id);
    }
    return;
  }

  const db = readLocalDb();
  if (params.entity === 'book') {
    if (params.action === 'purge') {
      const epIds = new Set(
        db.episodes.filter((e) => e.bookId === params.id).map((e) => e.id)
      );
      db.books = db.books.filter((b) => b.id !== params.id);
      db.parts = db.parts.filter((p) => p.bookId !== params.id);
      db.episodes = db.episodes.filter((e) => e.bookId !== params.id);
      db.audioTracks = db.audioTracks.filter((t) => !epIds.has(t.episodeId));
      db.illustrations = db.illustrations.filter((i) => !epIds.has(i.episodeId));
    } else {
      db.books = db.books.map((b) =>
        b.id === params.id
          ? {
              ...b,
              deletedAt: params.action === 'trash' ? now : null,
              status: params.action === 'restore' ? 'draft' : b.status,
              updatedAt: now
            }
          : b
      );
    }
  } else {
    if (params.action === 'purge') {
      db.episodes = db.episodes.filter((e) => e.id !== params.id);
      db.audioTracks = db.audioTracks.filter((t) => t.episodeId !== params.id);
      db.illustrations = db.illustrations.filter((i) => i.episodeId !== params.id);
    } else {
      db.episodes = db.episodes.map((e) =>
        e.id === params.id
          ? {
              ...e,
              deletedAt: params.action === 'trash' ? now : null,
              status: params.action === 'restore' ? 'draft' : e.status,
              updatedAt: now
            }
          : e
      );
    }
  }
  writeLocalDb(db);
}

export interface CuratedRecommendationPatch {
  id: string;
  isRecommended: boolean;
  recommendedNote?: string;
  recommendedOrder?: number;
}

function mergeRecommendedKnowledgeMeta(
  existing: KnowledgeMetadata | undefined,
  patch: CuratedRecommendationPatch
): KnowledgeMetadata | undefined {
  const base: Partial<KnowledgeMetadata> = { ...(existing || {}) };
  if (patch.isRecommended) {
    base.isRecommended = true;
  } else {
    delete base.isRecommended;
  }

  if (patch.recommendedNote !== undefined) {
    const cleanNote = patch.recommendedNote.normalize('NFC').trim();
    if (cleanNote) {
      base.recommendedNote = cleanNote;
    } else {
      delete base.recommendedNote;
    }
  }

  if (patch.recommendedOrder !== undefined && Number.isInteger(patch.recommendedOrder)) {
    base.recommendedOrder = patch.recommendedOrder;
  } else {
    delete base.recommendedOrder;
  }

  return sanitizeKnowledgeMetadata(base);
}

export async function saveCuratedRecommendations(input: {
  books: CuratedRecommendationPatch[];
  episodes: CuratedRecommendationPatch[];
}): Promise<{ updatedBooks: number; updatedEpisodes: number }> {
  const now = new Date().toISOString();
  const bookPatches = new Map(input.books.map((item) => [item.id, item]));
  const episodePatches = new Map(input.episodes.map((item) => [item.id, item]));

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdmin();
    let updatedBooks = 0;
    let updatedEpisodes = 0;

    if (bookPatches.size > 0) {
      const bookIds = Array.from(bookPatches.keys());
      const { data: existingBooks, error: fetchBooksErr } = await sb
        .from('books')
        .select('id, knowledge_meta')
        .in('id', bookIds);
      if (fetchBooksErr) throw new Error(fetchBooksErr.message);

      for (const row of existingBooks || []) {
        const patch = bookPatches.get(row.id);
        if (!patch) continue;
        const currentMeta = sanitizeKnowledgeMetadata(row.knowledge_meta);
        const nextMeta = mergeRecommendedKnowledgeMeta(currentMeta, patch);
        const { error: updateErr } = await sb
          .from('books')
          .update({ knowledge_meta: nextMeta || {}, updated_at: now })
          .eq('id', row.id);
        if (updateErr) throw new Error(updateErr.message);
        updatedBooks++;
      }
    }

    if (episodePatches.size > 0) {
      const epIds = Array.from(episodePatches.keys());
      const { data: existingEps, error: fetchEpsErr } = await sb
        .from('episodes')
        .select('id, knowledge_meta')
        .in('id', epIds);
      if (fetchEpsErr) throw new Error(fetchEpsErr.message);

      for (const row of existingEps || []) {
        const patch = episodePatches.get(row.id);
        if (!patch) continue;
        const currentMeta = sanitizeKnowledgeMetadata(row.knowledge_meta);
        const nextMeta = mergeRecommendedKnowledgeMeta(currentMeta, patch);
        const { error: updateErr } = await sb
          .from('episodes')
          .update({ knowledge_meta: nextMeta || {}, updated_at: now })
          .eq('id', row.id);
        if (updateErr) throw new Error(updateErr.message);
        updatedEpisodes++;
      }
    }

    return { updatedBooks, updatedEpisodes };
  }

  const db = readLocalDb();
  let updatedBooks = 0;
  let updatedEpisodes = 0;

  db.books = db.books.map((book) => {
    const patch = bookPatches.get(book.id);
    if (!patch) return book;
    updatedBooks++;
    const nextMeta = mergeRecommendedKnowledgeMeta(book.knowledgeMeta, patch);
    const nextBook: Book = { ...book, updatedAt: now };
    if (nextMeta) {
      nextBook.knowledgeMeta = nextMeta;
    } else {
      delete nextBook.knowledgeMeta;
    }
    return nextBook;
  });

  db.episodes = db.episodes.map((ep) => {
    const patch = episodePatches.get(ep.id);
    if (!patch) return ep;
    updatedEpisodes++;
    const nextMeta = mergeRecommendedKnowledgeMeta(ep.knowledgeMeta, patch);
    const nextEp: Episode = { ...ep, updatedAt: now };
    if (nextMeta) {
      nextEp.knowledgeMeta = nextMeta;
    } else {
      delete nextEp.knowledgeMeta;
    }
    return nextEp;
  });

  writeLocalDb(db);
  return { updatedBooks, updatedEpisodes };
}

export async function buildBackupExportPayload(): Promise<Record<string, unknown>> {
  const db = await getRawDatabase();
  const mediaManifest: { type: string; ownerId: string; url: string }[] = [];

  db.books.forEach((b) => {
    if (b.coverUrl) mediaManifest.push({ type: 'book_cover', ownerId: b.id, url: b.coverUrl });
  });
  db.parts.forEach((p) => {
    if (p.coverUrl) mediaManifest.push({ type: 'part_cover', ownerId: p.id, url: p.coverUrl });
  });
  db.episodes.forEach((e) => {
    if (e.coverUrl) mediaManifest.push({ type: 'episode_cover', ownerId: e.id, url: e.coverUrl });
  });
  db.audioTracks.forEach((t) => {
    mediaManifest.push({ type: 'audio_track', ownerId: t.episodeId, url: t.audioUrl });
  });
  db.illustrations.forEach((ill) => {
    mediaManifest.push({ type: 'illustration_3x4', ownerId: ill.episodeId, url: ill.imageUrl });
  });

  return {
    product: 'Thư viện Đồi Mơ — Thư viện nghe và đọc trước giờ đi ngủ',
    copyright: 'Copyright © Nancy & Liti',
    schemaVersion: '1.3',
    exportedAt: new Date().toISOString(),
    summary: {
      totalBooks: db.books.length,
      totalParts: db.parts.length,
      totalEpisodes: db.episodes.length,
      totalVoiceProfiles: db.voiceProfiles.length,
      totalAudioTracks: db.audioTracks.length,
      totalIllustrations: db.illustrations.length
    },
    voiceProfiles: db.voiceProfiles,
    books: db.books,
    parts: db.parts,
    episodes: db.episodes,
    audioTracks: db.audioTracks,
    illustrations: db.illustrations,
    mediaManifest
  };
}

// ============================================================================
// AUTOMATED STUDIO INGESTION & ONE-CLICK DRAFT APPROVAL
// ============================================================================

export interface IngestAudioTrackInput {
  voiceKey: string;
  voiceDisplayName?: string;
  narratorName?: string;
  audioUrl: string;
  durationSeconds?: number;
  fileSizeBytes?: number;
  mimeType?: string;
  isDefault?: boolean;
}

export interface IngestIllustrationInput {
  imageUrl: string;
  altText?: string;
  anchorText?: string;
}

export interface IngestEpisodeBundleInput {
  bookSlug: string;
  bookMeta?: {
    title?: string;
    subtitle?: string;
    description?: string;
    author?: string;
    illustrator?: string;
    ageRange?: string;
    genreTag?: string;
    rightsConfirmed?: boolean;
    coverUrl?: string;
    coverFocalPoint?: Book['coverFocalPoint'];
    themePreset?: Book['themePreset'];
    tocMode?: Book['tocMode'];
    defaultAutoNext?: boolean;
    showEpisodeNumbers?: boolean;
    knowledgeMeta?: KnowledgeMetadata;
  };
  partTitle?: string;
  episodeCode: string;
  replacesEpisodeCode?: string;
  title: string;
  titleEn?: string;
  summary?: string;
  categoryTag?: string;
  coverUrl?: string;
  contentMarkdown?: string;
  isBilingual?: boolean;
  contentMarkdownEn?: string;
  bilingualPayload?: unknown;
  isTextOnly?: boolean;
  sortOrder?: number;
  knowledgeMeta?: KnowledgeMetadata;
  audioTracks?: IngestAudioTrackInput[];
  illustrations?: IngestIllustrationInput[];
  illustrationUrlMap?: Record<string, string>;
  source?: 'api' | 'cli' | 'inbox';
  requestedStatus?: 'auto' | 'published' | 'draft';
  allowOverrideMode?: boolean;
  replaceAudioTracks?: boolean;
  strictExternalSubmission?: boolean;
  forceReviewQueue?: boolean;
  moderationWarnings?: string[];
}

export interface IngestEpisodeBundleResult {
  book: Book;
  episode: Episode;
  createdBook: boolean;
  createdEpisode: boolean;
  finalStatus: PublishStatus;
  actionType: 'created' | 'updated' | 'staged_revision';
  stagedRevision?: boolean;
  publishMode: IngestPublishMode;
  warnings: string[];
  audioTrackCount: number;
  illustrationCount: number;
}

function sha256Hex(raw: string): string {
  return crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
}

async function readAppSettingJson<T>(key: string, fallback: T): Promise<T> {
  if (!isSupabaseConfigured()) return fallback;
  try {
    const sb = getSupabaseAdmin();
    const { data, error } = await sb
      .from('app_settings')
      .select('value')
      .eq('key', key)
      .maybeSingle();
    if (!error && data && data.value !== undefined) {
      return data.value as T;
    }
  } catch {
    // Non-fatal fallback
  }
  return fallback;
}

async function writeAppSettingJson(key: string, value: unknown): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const sb = getSupabaseAdmin();
  const { error } = await sb.from('app_settings').upsert({
    key,
    value,
    updated_at: new Date().toISOString()
  });
  if (error) {
    throw new Error(`Không thể lưu ${key} vào app_settings (${error.message}).`);
  }
}

export async function getStudioBindings(): Promise<StudioBinding[]> {
  if (isSupabaseConfigured()) {
    const val = await readAppSettingJson<StudioBinding[]>('studio_bindings', []);
    return Array.isArray(val) ? val : [];
  }
  const db = readLocalDb();
  return Array.isArray(db.studioBindings) ? db.studioBindings : [];
}

async function saveStudioBindings(bindings: StudioBinding[]): Promise<void> {
  if (isSupabaseConfigured()) {
    await writeAppSettingJson('studio_bindings', bindings);
    return;
  }
  const db = readLocalDb();
  db.studioBindings = bindings;
  writeLocalDb(db);
}

export async function getPendingRevisions(): Promise<PendingEpisodeRevision[]> {
  if (isSupabaseConfigured()) {
    const val = await readAppSettingJson<PendingEpisodeRevision[]>('pending_revisions', []);
    return Array.isArray(val) ? val : [];
  }
  const db = readLocalDb();
  return Array.isArray(db.pendingRevisions) ? db.pendingRevisions : [];
}

async function savePendingRevisions(revisions: PendingEpisodeRevision[]): Promise<void> {
  if (isSupabaseConfigured()) {
    await writeAppSettingJson('pending_revisions', revisions);
    return;
  }
  const db = readLocalDb();
  db.pendingRevisions = revisions;
  writeLocalDb(db);
}

export async function issueStudioToken(params: {
  bookSlug: string;
  studioName?: string;
}): Promise<{ rawToken: string; binding: StudioBinding }> {
  return withWriteLock(async () => {
    const cleanSlug = slugifyVietnamese(params.bookSlug || '');
    if (!cleanSlug) {
      throw new Error('Mã bộ sách (bookSlug) không hợp lệ.');
    }
    const rawToken = `dms_${cleanSlug.slice(0, 16)}_${crypto.randomBytes(16).toString('hex')}`;
    const tokenHash = sha256Hex(rawToken);
    const tokenPreview = `${rawToken.slice(0, 12)}...${rawToken.slice(-4)}`;
    const now = new Date().toISOString();
    const cleanStudioName = stripOsEmojis(
      (params.studioName || `Dự án ${cleanSlug}`).normalize('NFC')
    ).text;

    const bindings = await getStudioBindings();
    const existing = bindings.find((b) => b.bookSlug === cleanSlug);
    const nextBinding: StudioBinding = {
      id: existing?.id || crypto.randomUUID(),
      studioName: cleanStudioName,
      bookSlug: cleanSlug,
      tokenHash,
      tokenPreview,
      createdAt: now
    };
    const nextList = [
      ...bindings.filter((b) => b.bookSlug !== cleanSlug),
      nextBinding
    ];
    await saveStudioBindings(nextList);
    return {
      rawToken,
      binding: { ...nextBinding, tokenHash: '***' }
    };
  });
}

export async function revokeStudioToken(bookSlug: string): Promise<void> {
  return withWriteLock(async () => {
    const cleanSlug = slugifyVietnamese(bookSlug || '');
    if (!cleanSlug) return;
    const bindings = await getStudioBindings();
    await saveStudioBindings(bindings.filter((b) => b.bookSlug !== cleanSlug));
  });
}

export async function verifyStudioBookOwnership(params: {
  bookSlug: string;
  studioToken?: string;
  autoClaimIfUnbound?: boolean;
  requireVerifiedToken?: boolean;
}): Promise<{ allowed: boolean; error?: string; issuedToken?: string }> {
  return withWriteLock(async () => {
    const cleanSlug = slugifyVietnamese(params.bookSlug || '');
    if (!cleanSlug) {
      return { allowed: false, error: 'Thiếu mã bộ sách (bookSlug) hợp lệ.' };
    }
    const rawToken = (params.studioToken || '').trim();
    const tokenHash = rawToken ? sha256Hex(rawToken) : '';
    const bindings = await getStudioBindings();

    if (tokenHash) {
      const matchedOther = bindings.find(
        (b) => b.tokenHash === tokenHash && b.bookSlug !== cleanSlug
      );
      if (matchedOther) {
        return {
          allowed: false,
          error: `Thẻ dự án này chỉ có quyền trên bộ sách '${matchedOther.bookSlug}', không được phép tác động sang '${cleanSlug}'.`
        };
      }
    }

    const existing = bindings.find((b) => b.bookSlug === cleanSlug);
    if (existing) {
      if (!tokenHash || existing.tokenHash !== tokenHash) {
        return {
          allowed: false,
          error: `Bộ sách '${cleanSlug}' yêu cầu đúng mã định danh dự án (Studio Token) để cập nhật.`
        };
      }
      const updated = bindings.map((b) =>
        b.bookSlug === cleanSlug ? { ...b, lastUsedAt: new Date().toISOString() } : b
      );
      await saveStudioBindings(updated);
      return { allowed: true };
    }

    if (params.requireVerifiedToken) {
      return {
        allowed: false,
        error: `Bộ sách '${cleanSlug}' chưa có Thẻ dự án (Studio Token) hợp lệ để thực hiện thao tác tự quản.`
      };
    }

    if (params.autoClaimIfUnbound) {
      const issued = `dms_${cleanSlug.slice(0, 16)}_${crypto.randomBytes(16).toString('hex')}`;
      const newBinding: StudioBinding = {
        id: crypto.randomUUID(),
        studioName: `Dự án ${cleanSlug}`,
        bookSlug: cleanSlug,
        tokenHash: sha256Hex(issued),
        tokenPreview: `${issued.slice(0, 12)}...${issued.slice(-4)}`,
        createdAt: new Date().toISOString(),
        lastUsedAt: new Date().toISOString()
      };
      await saveStudioBindings([...bindings, newBinding]);
      return { allowed: true, issuedToken: issued };
    }

    return { allowed: true };
  });
}

function stripLibraryCurationFlags(
  meta: KnowledgeMetadata | undefined
): KnowledgeMetadata | undefined {
  if (!meta) return undefined;
  const copy: KnowledgeMetadata = { ...meta };
  delete copy.isRecommended;
  delete copy.recommendedNote;
  delete copy.recommendedOrder;
  return copy;
}

function mergeEpisodeKnowledgeMeta(
  existing: KnowledgeMetadata | undefined,
  incoming: KnowledgeMetadata | undefined,
  strictExternal = false
): KnowledgeMetadata | undefined {
  const safeIncoming = strictExternal ? stripLibraryCurationFlags(incoming) : incoming;
  if (!safeIncoming) return existing;
  const merged: KnowledgeMetadata = { ...safeIncoming };
  if (existing?.isRecommended !== undefined) merged.isRecommended = existing.isRecommended;
  if (existing?.recommendedNote !== undefined) merged.recommendedNote = existing.recommendedNote;
  if (existing?.recommendedOrder !== undefined) merged.recommendedOrder = existing.recommendedOrder;
  if (existing?.curiosityTrails !== undefined) merged.curiosityTrails = existing.curiosityTrails;
  return sanitizeKnowledgeMetadata(merged);
}

function queueReplacedMediaUrls(
  db: LibraryDatabase,
  episodeId: string,
  nextTracks: AudioTrack[],
  nextIlls: Illustration[]
): void {
  const oldUrls = new Set<string>([
    ...db.audioTracks.filter((t) => t.episodeId === episodeId).map((t) => t.audioUrl),
    ...db.illustrations.filter((i) => i.episodeId === episodeId).map((i) => i.imageUrl)
  ]);
  const newUrls = new Set<string>([
    ...nextTracks.map((t) => t.audioUrl),
    ...nextIlls.map((i) => i.imageUrl)
  ]);
  const deleteAfter = new Date(Date.now() + 48 * 3600 * 1000).toISOString();
  db.orphanedMediaQueue = db.orphanedMediaQueue || [];
  oldUrls.forEach((u) => {
    if (u && !newUrls.has(u)) {
      db.orphanedMediaQueue!.push({ url: u, scheduledDeleteAfter: deleteAfter });
    }
  });
}

const ALLOWED_SUBMISSION_VOICE_KEYS = new Set([
  'female_my_duyen',
  'male_thien_tam_duc',
  'en_british_george',
  'en_british_emma',
  'en_american_bella'
]);

function normalizeVoiceKeyToken(raw: string): string {
  return slugifyVietnamese(raw || 'default').replace(/-/g, '_');
}

function findMatchingVoiceProfile(
  profiles: VoiceProfile[],
  rawVoiceKey: string
): VoiceProfile | undefined {
  const norm = normalizeVoiceKeyToken(rawVoiceKey);
  return profiles.find((vp) => normalizeVoiceKeyToken(vp.voiceKey) === norm);
}

function computeNextIngestStatus(params: {
  publishMode: IngestPublishMode;
  requestedStatus?: 'auto' | 'published' | 'draft';
  allowOverrideMode?: boolean;
  title: string;
  rightsConfirmed: boolean;
  isTextOnly: boolean;
  validTrackCount: number;
  warnings: string[];
}): PublishStatus {
  const {
    publishMode,
    requestedStatus = 'auto',
    allowOverrideMode = false,
    title,
    rightsConfirmed,
    isTextOnly,
    validTrackCount,
    warnings
  } = params;

  if (requestedStatus === 'draft') {
    return 'draft';
  }

  if (publishMode === 'review_draft' && !(allowOverrideMode && requestedStatus === 'published')) {
    return 'draft';
  }

  const missing: string[] = [];
  if (!title.trim()) missing.push('Tiêu đề tập');
  if (!rightsConfirmed) missing.push('Xác nhận bản quyền trên Bộ sách');
  if (!isTextOnly && validTrackCount === 0) {
    missing.push('Ít nhất 1 tệp Audio hợp lệ hoặc bật isTextOnly');
  }

  if (missing.length > 0) {
    warnings.push(
      `Chưa đủ điều kiện tự xuất bản (${missing.join('; ')}) — đã lưu an toàn vào Bản nháp.`
    );
    return 'draft';
  }

  return 'published';
}

export async function updateIngestLogCloudSync(
  logId: string,
  cloudSynced: boolean
): Promise<void> {
  if (isSupabaseConfigured()) return;
  await withWriteLock(async () => {
    const db = readLocalDb();
    if (!db.ingestLogs) return;
    db.ingestLogs = db.ingestLogs.map((entry) =>
      entry.id === logId ? { ...entry, cloudSynced } : entry
    );
    writeLocalDb(db);
  });
}

export async function ingestEpisodeBundle(
  input: IngestEpisodeBundleInput
): Promise<IngestEpisodeBundleResult & { logId: string }> {
  return withWriteLock(async () => {
    const strictExternal = Boolean(input.strictExternalSubmission);
    const cleanBookSlug = slugifyVietnamese(input.bookSlug || input.bookMeta?.title || '');
    if (!cleanBookSlug) {
      throw new Error('Thiếu mã bộ sách (bookSlug) hợp lệ.');
    }
    const cleanEpisodeCode = (input.episodeCode || '01').normalize('NFC').trim();
    const cleanReplacesCode = (input.replacesEpisodeCode || '').normalize('NFC').trim();
    const cleanedFields = sanitizeSubmissionTextFields({
      title: input.title || '',
      summary: input.summary,
      categoryTag: input.categoryTag,
      partTitle: input.partTitle
    });
    const cleanTitle = cleanedFields.title;
    if (!cleanTitle) {
      throw new Error('Thiếu tiêu đề tập truyện (title).');
    }

    const settings = await getPublishSettings();
    const effectivePublishMode: IngestPublishMode = input.forceReviewQueue
      ? 'review_draft'
      : settings.ingestPublishMode;
    const preModerationWarnings = (input.moderationWarnings || []).filter(Boolean);
    const source: 'api' | 'cli' | 'inbox' =
      input.source === 'cli' || input.source === 'inbox' ? input.source : 'api';

    const rawIllustrations = (input.illustrations || []).filter((ill) => ill.imageUrl?.trim());
    const incomingTracks = (input.audioTracks || []).filter(
      (t) => t.audioUrl && t.audioUrl.trim() && t.voiceKey && t.voiceKey.trim()
    );
    if (strictExternal) {
      for (const trk of incomingTracks) {
        const normKey = normalizeVoiceKeyToken(trk.voiceKey);
        if (!ALLOWED_SUBMISSION_VOICE_KEYS.has(normKey)) {
          throw new Error(
            `Mã giọng đọc '${trk.voiceKey}' bị từ chối theo CD_015 — Tiếng Việt chỉ chấp nhận male_thien_tam_duc (Thiền Tâm Đức) và female_my_duyen (Mỹ Duyên); Tiếng Anh song ngữ chỉ chấp nhận en_british_george, en_british_emma, en_american_bella.`
          );
        }
      }
    }

    const cleanTitleEnInput = stripOsEmojis((input.titleEn || '').normalize('NFC')).text.trim();
    const sanitizedEn = sanitizeEnglishEpisodeMarkdown(input.contentMarkdownEn || '', {
      episodeTitleEn: cleanTitleEnInput,
      illustrationUrlMap: input.illustrationUrlMap
    });
    const sanitizedBilingual = sanitizeBilingualStoryPayload(input.bilingualPayload, {
      illustrationUrlMap: input.illustrationUrlMap
    });
    const cleanMarkdownEn = sanitizedEn.markdown;
    const cleanedBilingualPayload = sanitizedBilingual.payload;
    const cleanTitleEn = cleanTitleEnInput || cleanedBilingualPayload?.title_en || '';
    const wordCountEn = cleanMarkdownEn
      ? countWords(cleanMarkdownEn)
      : cleanedBilingualPayload?.words_en || 0;
    const hasIncomingBilingualData = Boolean(
      input.isBilingual === true || cleanMarkdownEn || cleanedBilingualPayload
    );

    const cleanedEpKnowledgeMeta = sanitizeKnowledgeMetadata(
      strictExternal ? stripLibraryCurationFlags(input.knowledgeMeta) : input.knowledgeMeta
    );
    const effectiveRequestedStatus = strictExternal ? 'auto' : input.requestedStatus;
    const effectiveAllowOverride = strictExternal ? false : input.allowOverrideMode;
    const explicitTextOnlyReset = input.isTextOnly === true && incomingTracks.length === 0;
    const effectiveReplaceAudio = Boolean(input.replaceAudioTracks) || explicitTextOnlyReset;
    const now = new Date().toISOString();

    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdmin();
      const db = await fetchDatabaseFromSupabase();

      let book = db.books.find((b) => b.slug === cleanBookSlug && !b.deletedAt);
      let createdBook = false;
      if (!book) {
        const meta = input.bookMeta || {};
        const bookTitle = stripOsEmojis((meta.title || cleanBookSlug).normalize('NFC')).text || cleanBookSlug;
        const rightsConfirmed = meta.rightsConfirmed !== false;
        const safeBookKnowledge = sanitizeKnowledgeMetadata(
          strictExternal ? stripLibraryCurationFlags(meta.knowledgeMeta) : meta.knowledgeMeta
        );
        const { data: bData, error: bErr } = await sb
          .from('books')
          .insert({
            slug: cleanBookSlug,
            title: bookTitle,
            subtitle: stripOsEmojis((meta.subtitle || '').normalize('NFC')).text,
            description: stripOsEmojis((meta.description || '').normalize('NFC')).text,
            author: stripOsEmojis((meta.author || '').normalize('NFC')).text,
            illustrator: stripOsEmojis((meta.illustrator || '').normalize('NFC')).text,
            age_range: stripOsEmojis((meta.ageRange || '4–10 tuổi').normalize('NFC')).text,
            genre_tag: stripOsEmojis((meta.genreTag || 'Thiên nhiên kỳ thú').normalize('NFC')).text,
            rights_confirmed: rightsConfirmed,
            cover_url: (meta.coverUrl || '').trim(),
            cover_focal_point: meta.coverFocalPoint || 'center',
            theme_preset: meta.themePreset || 'moss',
            toc_mode: meta.tocMode || 'thematic',
            default_auto_next: Boolean(meta.defaultAutoNext),
            show_episode_numbers: meta.showEpisodeNumbers !== false,
            sort_order: db.books.length,
            status: 'draft',
            knowledge_meta: safeBookKnowledge || {},
            updated_at: now
          })
          .select('*')
          .single();
        if (bErr) throw new Error(bErr.message);
        createdBook = true;
        book = {
          id: bData.id,
          slug: bData.slug,
          title: bData.title,
          subtitle: bData.subtitle || '',
          description: bData.description || '',
          author: bData.author || '',
          illustrator: bData.illustrator || '',
          ageRange: bData.age_range || '',
          genreTag: bData.genre_tag || '',
          rightsConfirmed: Boolean(bData.rights_confirmed),
          coverUrl: bData.cover_url || '',
          coverFocalPoint: bData.cover_focal_point || 'center',
          themePreset: bData.theme_preset || 'moss',
          tocMode: bData.toc_mode === 'sequential' ? 'sequential' : 'thematic',
          defaultAutoNext: Boolean(bData.default_auto_next),
          showEpisodeNumbers: bData.show_episode_numbers !== false,
          sortOrder: bData.sort_order || 0,
          status: bData.status,
          createdAt: bData.created_at,
          updatedAt: bData.updated_at,
          deletedAt: null,
          knowledgeMeta: sanitizeKnowledgeMetadata(bData.knowledge_meta)
        };
      } else if (input.bookMeta?.coverUrl?.trim() && input.bookMeta.coverUrl.trim() !== book.coverUrl) {
        const nextCover = input.bookMeta.coverUrl.trim();
        await sb.from('books').update({ cover_url: nextCover, updated_at: now }).eq('id', book.id);
        book = { ...book, coverUrl: nextCover, updatedAt: now };
      }

      const matchedByNewCode = db.episodes.find(
        (e) =>
          e.bookId === book!.id &&
          !e.deletedAt &&
          e.episodeCode.trim().toUpperCase() === cleanEpisodeCode.toUpperCase()
      );
      const replacedEp =
        cleanReplacesCode && cleanReplacesCode.toUpperCase() !== cleanEpisodeCode.toUpperCase()
          ? db.episodes.find(
              (e) =>
                e.bookId === book!.id &&
                !e.deletedAt &&
                e.episodeCode.trim().toUpperCase() === cleanReplacesCode.toUpperCase()
            )
          : undefined;
      const existingEp = matchedByNewCode || replacedEp;
      const duplicateReplacedEp =
        matchedByNewCode && replacedEp && matchedByNewCode.id !== replacedEp.id
          ? replacedEp
          : undefined;
      const replaceAudioForEpisode =
        effectiveReplaceAudio || (Boolean(replacedEp) && incomingTracks.length > 0);
      const existingIlls = existingEp
        ? db.illustrations
            .filter((i) => i.episodeId === existingEp.id)
            .sort((a, b) => a.sortOrder - b.sortOrder)
        : [];

      const autoInterleave: AutoInterleaveIllustration[] =
        rawIllustrations.length > 0
          ? rawIllustrations.map((ill, idx) => ({
              imageUrl: ill.imageUrl.trim(),
              altText: (ill.altText || `${cleanTitle} - minh họa ${idx + 1}`).normalize('NFC').trim(),
              anchorText: ill.anchorText
            }))
          : existingIlls.map((ill) => ({
              imageUrl: ill.imageUrl,
              altText: ill.altText || cleanTitle
            }));

      const sanitized = sanitizeEpisodeMarkdown(input.contentMarkdown || '', {
        episodeTitle: cleanTitle,
        illustrationUrlMap: input.illustrationUrlMap,
        autoInterleaveIllustrations: autoInterleave
      });

      const warnings = [
        ...preModerationWarnings,
        ...cleanedFields.warnings,
        ...sanitized.warnings,
        ...sanitizedEn.warnings,
        ...sanitizedBilingual.warnings
      ];
      const cleanMarkdown = sanitized.markdown;
      const wordCount = countWords(cleanMarkdown);
      if (wordCount > 30000) {
        throw new Error(`Bản chữ vượt quá giới hạn 30.000 từ/tập (hiện tại: ${wordCount} từ).`);
      }

      // Optional Part lookup/creation
      let partId: string | null = null;
      if (cleanedFields.partTitle) {
        const cleanPart = cleanedFields.partTitle;
        const existingPart = db.parts.find(
          (p) => p.bookId === book!.id && p.title.toLowerCase() === cleanPart.toLowerCase()
        );
        if (existingPart) {
          partId = existingPart.id;
        } else {
          const { data: pData, error: pErr } = await sb
            .from('parts')
            .insert({
              book_id: book.id,
              title: cleanPart,
              sort_order: db.parts.filter((p) => p.bookId === book!.id).length
            })
            .select('id')
            .single();
          if (pErr) throw new Error(pErr.message);
          partId = pData.id;
        }
      }

      // Resolve or create VoiceProfiles
      const voiceProfiles = [...db.voiceProfiles];
      const resolvedTracks: AudioTrack[] = [];
      for (let i = 0; i < incomingTracks.length; i++) {
        const t = incomingTracks[i];
        let vp = findMatchingVoiceProfile(voiceProfiles, t.voiceKey);
        if (!vp) {
          const cleanKey = normalizeVoiceKeyToken(t.voiceKey);
          const disp = stripOsEmojis(
            (t.voiceDisplayName || t.narratorName || t.voiceKey).normalize('NFC')
          ).text;
          const { data: vData, error: vErr } = await sb
            .from('voice_profiles')
            .insert({
              voice_key: cleanKey,
              display_name: disp,
              narrator_name: stripOsEmojis((t.narratorName || disp).normalize('NFC')).text,
              notes: 'Tự động tạo khi tiếp nhận từ xưởng sản xuất'
            })
            .select('*')
            .single();
          if (vErr) throw new Error(vErr.message);
          vp = {
            id: vData.id,
            voiceKey: vData.voice_key,
            displayName: vData.display_name,
            narratorName: vData.narrator_name || '',
            notes: vData.notes || '',
            createdAt: vData.created_at
          };
          voiceProfiles.push(vp);
        }
        resolvedTracks.push({
          id: crypto.randomUUID(),
          episodeId: existingEp?.id || '',
          voiceProfileId: vp.id,
          audioUrl: t.audioUrl.trim(),
          durationSeconds: Math.max(0, Math.round(t.durationSeconds || 0)),
          fileSizeBytes: Math.max(0, Math.round(t.fileSizeBytes || 0)),
          mimeType: t.mimeType || 'audio/mpeg',
          isDefault: Boolean(t.isDefault),
          sortOrder: i,
          updatedAt: now
        });
      }

      let finalTracks: AudioTrack[] = resolvedTracks;
      if (existingEp && !replaceAudioForEpisode) {
        const prevTracks = db.audioTracks.filter((t) => t.episodeId === existingEp.id);
        const byVoice = new Map<string, AudioTrack>();
        for (const pt of prevTracks) {
          byVoice.set(pt.voiceProfileId, pt);
        }
        for (const nt of resolvedTracks) {
          const prev = byVoice.get(nt.voiceProfileId);
          byVoice.set(nt.voiceProfileId, {
            ...nt,
            id: prev?.id || nt.id,
            episodeId: existingEp.id,
            isDefault: nt.isDefault || Boolean(prev?.isDefault)
          });
        }
        finalTracks = Array.from(byVoice.values()).map((t, idx) => ({
          ...t,
          sortOrder: idx
        }));
      }

      if (finalTracks.length > 5) {
        finalTracks = finalTracks.slice(0, 5);
        warnings.push('Giới hạn tối đa 5 giọng đọc/tập — đã giữ 5 bản thu đầu tiên.');
      }
      if (finalTracks.length > 0 && !finalTracks.some((t) => t.isDefault)) {
        finalTracks[0].isDefault = true;
      }

      const isTextOnly =
        finalTracks.length === 0 &&
        (input.isTextOnly !== undefined ? Boolean(input.isTextOnly) : existingEp?.isTextOnly ?? false);
      const baseExistingKnowledge = existingEp?.knowledgeMeta || duplicateReplacedEp?.knowledgeMeta;
      const mergedKnowledgeMeta = mergeEpisodeKnowledgeMeta(
        baseExistingKnowledge,
        cleanedEpKnowledgeMeta,
        strictExternal
      );

      const shouldStageRevision =
        effectivePublishMode === 'review_draft' &&
        Boolean(existingEp && existingEp.status === 'published') &&
        !(effectiveAllowOverride && effectiveRequestedStatus === 'published');

      if (shouldStageRevision && existingEp) {
        const stagedIlls: Illustration[] =
          rawIllustrations.length > 0
            ? rawIllustrations.slice(0, 20).map((ill, idx) => ({
                id: crypto.randomUUID(),
                episodeId: existingEp.id,
                imageUrl: ill.imageUrl.trim(),
                altText: stripOsEmojis((ill.altText || cleanTitle).normalize('NFC')).text,
                sortOrder: idx,
                createdAt: now
              }))
            : existingIlls;

        const nextMarkdown = cleanMarkdown || existingEp.contentMarkdown;
        const nextWordCount = cleanMarkdown ? wordCount : existingEp.wordCount;
        const nextTitleEn = cleanTitleEn || existingEp.titleEn || '';
        const nextMarkdownEn = cleanMarkdownEn || existingEp.contentMarkdownEn || '';
        const nextWordCountEn = cleanMarkdownEn
          ? wordCountEn
          : existingEp.wordCountEn || cleanedBilingualPayload?.words_en || 0;
        const nextBilingualPayload = cleanedBilingualPayload ?? existingEp.bilingualPayload;
        const nextIsBilingual =
          input.isBilingual !== undefined
            ? Boolean(input.isBilingual)
            : Boolean(hasIncomingBilingualData || existingEp.isBilingual);
        warnings.push(
          `Bản cập nhật thành phẩm cho Tập ${cleanEpisodeCode} đã qua khử trùng và chờ duyệt trong /admin (tập đang phát ngoài web vẫn giữ nguyên).`
        );

        const revision: PendingEpisodeRevision = {
          id: crypto.randomUUID(),
          episodeId: existingEp.id,
          bookId: book.id,
          bookSlug: book.slug,
          episodeCode: cleanEpisodeCode,
          title: cleanTitle,
          ...(nextTitleEn ? { titleEn: nextTitleEn } : {}),
          summary: (cleanedFields.summary || existingEp.summary).normalize('NFC').trim(),
          categoryTag: (cleanedFields.categoryTag || existingEp.categoryTag).normalize('NFC').trim(),
          partId: partId ?? existingEp.partId,
          coverUrl: (input.coverUrl?.trim() ? input.coverUrl : existingEp.coverUrl).trim(),
          contentMarkdown: nextMarkdown,
          wordCount: nextWordCount,
          ...(nextIsBilingual ? { isBilingual: true } : {}),
          ...(nextMarkdownEn ? { contentMarkdownEn: nextMarkdownEn } : {}),
          ...(nextWordCountEn > 0 ? { wordCountEn: nextWordCountEn } : {}),
          ...(nextBilingualPayload ? { bilingualPayload: nextBilingualPayload } : {}),
          isTextOnly,
          ...(mergedKnowledgeMeta ? { knowledgeMeta: mergedKnowledgeMeta } : {}),
          audioTracks: finalTracks,
          illustrations: stagedIlls,
          warnings,
          source,
          submittedAt: now
        };

        const revisions = await getPendingRevisions();
        await savePendingRevisions([
          ...revisions.filter((r) => r.episodeId !== existingEp.id),
          revision
        ]);

        return {
          logId: crypto.randomUUID(),
          book,
          episode: existingEp,
          createdBook,
          createdEpisode: false,
          finalStatus: 'draft',
          actionType: 'staged_revision',
          stagedRevision: true,
          publishMode: settings.ingestPublishMode,
          warnings,
          audioTrackCount: finalTracks.length,
          illustrationCount: stagedIlls.length
        };
      }

      const finalStatus = computeNextIngestStatus({
        publishMode: effectivePublishMode,
        requestedStatus: effectiveRequestedStatus,
        allowOverrideMode: effectiveAllowOverride,
        title: cleanTitle,
        rightsConfirmed: book.rightsConfirmed,
        isTextOnly,
        validTrackCount: finalTracks.length,
        warnings
      });

      const nextTitleEnSb = cleanTitleEn || existingEp?.titleEn || '';
      const nextMarkdownEnSb = cleanMarkdownEn || existingEp?.contentMarkdownEn || '';
      const nextWordCountEnSb = cleanMarkdownEn
        ? wordCountEn
        : existingEp?.wordCountEn || cleanedBilingualPayload?.words_en || 0;
      const nextBilingualPayloadSb = cleanedBilingualPayload ?? existingEp?.bilingualPayload;
      const nextIsBilingualSb =
        input.isBilingual !== undefined
          ? Boolean(input.isBilingual)
          : Boolean(hasIncomingBilingualData || existingEp?.isBilingual);

      const epPayload = {
        ...(existingEp ? { id: existingEp.id } : {}),
        book_id: book.id,
        part_id: partId ?? existingEp?.partId ?? null,
        episode_code: cleanEpisodeCode,
        title: cleanTitle,
        ...(nextTitleEnSb ? { title_en: nextTitleEnSb } : {}),
        summary: (cleanedFields.summary || existingEp?.summary || '').normalize('NFC').trim(),
        category_tag: (cleanedFields.categoryTag || existingEp?.categoryTag || '').normalize('NFC').trim(),
        cover_url: (input.coverUrl?.trim() ? input.coverUrl : existingEp?.coverUrl ?? '').trim(),
        content_markdown: cleanMarkdown || existingEp?.contentMarkdown || '',
        word_count: cleanMarkdown ? wordCount : existingEp?.wordCount || 0,
        ...(nextIsBilingualSb ? { is_bilingual: true } : {}),
        ...(nextMarkdownEnSb ? { content_markdown_en: nextMarkdownEnSb } : {}),
        ...(nextWordCountEnSb > 0 ? { word_count_en: nextWordCountEnSb } : {}),
        ...(nextBilingualPayloadSb ? { bilingual_payload: nextBilingualPayloadSb } : {}),
        is_text_only: isTextOnly,
        sort_order:
          input.sortOrder ??
          existingEp?.sortOrder ??
          db.episodes.filter((e) => e.bookId === book!.id).length,
        status: finalStatus,
        ...(mergedKnowledgeMeta ? { knowledge_meta: mergedKnowledgeMeta } : {}),
        published_at:
          finalStatus === 'published' ? existingEp?.publishedAt || now : existingEp?.publishedAt || null,
        updated_at: now
      };

      const { data: epData, error: epErr } = await sb
        .from('episodes')
        .upsert(epPayload)
        .select('*')
        .single();
      if (epErr) throw new Error(epErr.message);

      if (duplicateReplacedEp) {
        await sb.from('audio_tracks').delete().eq('episode_id', duplicateReplacedEp.id);
        await sb.from('illustrations').delete().eq('episode_id', duplicateReplacedEp.id);
        await sb.from('episodes').delete().eq('id', duplicateReplacedEp.id);
        warnings.push(
          `Đã gộp và gỡ bỏ bản tập cũ mã '${duplicateReplacedEp.episodeCode}' sang tập '${cleanEpisodeCode}'.`
        );
      } else if (replacedEp && existingEp?.id === replacedEp.id) {
        warnings.push(
          `Đã đổi mã tập trực tiếp từ '${replacedEp.episodeCode}' sang '${cleanEpisodeCode}' (không sinh bản trùng).`
        );
      }

      await sb.from('audio_tracks').delete().eq('episode_id', epData.id);
      if (finalTracks.length > 0) {
        await sb.from('audio_tracks').insert(
          finalTracks.map((t, idx) => ({
            id: t.id,
            episode_id: epData.id,
            voice_profile_id: t.voiceProfileId,
            audio_url: t.audioUrl,
            duration_seconds: t.durationSeconds,
            file_size_bytes: t.fileSizeBytes,
            mime_type: t.mimeType,
            is_default: t.isDefault,
            sort_order: idx,
            updated_at: now
          }))
        );
      }

      let finalIllCount = 0;
      if (rawIllustrations.length > 0) {
        const slicedIlls = rawIllustrations.slice(0, 20);
        await sb.from('illustrations').delete().eq('episode_id', epData.id);
        await sb.from('illustrations').insert(
          slicedIlls.map((ill, idx) => ({
            id: crypto.randomUUID(),
            episode_id: epData.id,
            image_url: ill.imageUrl.trim(),
            alt_text: stripOsEmojis((ill.altText || cleanTitle).normalize('NFC')).text,
            sort_order: idx
          }))
        );
        finalIllCount = slicedIlls.length;
      } else {
        finalIllCount = existingIlls.length;
      }

      if (existingEp) {
        const revisions = await getPendingRevisions();
        if (revisions.some((r) => r.episodeId === existingEp.id)) {
          await savePendingRevisions(revisions.filter((r) => r.episodeId !== existingEp.id));
        }
      }

      if (finalStatus === 'published' && book.status !== 'published' && book.rightsConfirmed) {
        await sb.from('books').update({ status: 'published', updated_at: now }).eq('id', book.id);
        book = { ...book, status: 'published', updatedAt: now };
      }

      const episode: Episode = {
        id: epData.id,
        bookId: epData.book_id,
        partId: epData.part_id || null,
        episodeCode: epData.episode_code,
        title: epData.title,
        ...(epData.title_en ? { titleEn: String(epData.title_en) } : {}),
        summary: epData.summary || '',
        categoryTag: epData.category_tag || '',
        coverUrl: epData.cover_url || '',
        contentMarkdown: epData.content_markdown || '',
        wordCount: epData.word_count || 0,
        ...(epData.is_bilingual ? { isBilingual: true } : {}),
        ...(epData.content_markdown_en ? { contentMarkdownEn: String(epData.content_markdown_en) } : {}),
        ...(epData.word_count_en ? { wordCountEn: Number(epData.word_count_en) } : {}),
        ...(epData.bilingual_payload
          ? { bilingualPayload: epData.bilingual_payload as BilingualStoryPayload }
          : {}),
        isTextOnly: Boolean(epData.is_text_only),
        sortOrder: epData.sort_order || 0,
        status: epData.status,
        publishedAt: epData.published_at || null,
        createdAt: epData.created_at,
        updatedAt: epData.updated_at,
        deletedAt: epData.deleted_at || null,
        knowledgeMeta: sanitizeKnowledgeMetadata(epData.knowledge_meta)
      };

      return {
        logId: crypto.randomUUID(),
        book,
        episode,
        createdBook,
        createdEpisode: !existingEp,
        finalStatus,
        actionType: existingEp ? 'updated' : 'created',
        publishMode: settings.ingestPublishMode,
        warnings,
        audioTrackCount: finalTracks.length,
        illustrationCount: finalIllCount
      };
    }

    // Local JSON storage mode
    createAutoBackupIfNeeded();
    const localDb = readLocalDb();

    let book = localDb.books.find((b) => b.slug === cleanBookSlug && !b.deletedAt);
    let createdBook = false;
    if (!book) {
      const meta = input.bookMeta || {};
      const bookTitle = stripOsEmojis((meta.title || cleanBookSlug).normalize('NFC')).text || cleanBookSlug;
      const cleanedBookMeta = sanitizeKnowledgeMetadata(
        strictExternal ? stripLibraryCurationFlags(meta.knowledgeMeta) : meta.knowledgeMeta
      );
      book = {
        id: crypto.randomUUID(),
        slug: cleanBookSlug,
        title: bookTitle,
        subtitle: stripOsEmojis((meta.subtitle || '').normalize('NFC')).text,
        description: stripOsEmojis((meta.description || '').normalize('NFC')).text,
        author: stripOsEmojis((meta.author || '').normalize('NFC')).text,
        illustrator: stripOsEmojis((meta.illustrator || '').normalize('NFC')).text,
        ageRange: stripOsEmojis((meta.ageRange || '4–10 tuổi').normalize('NFC')).text,
        genreTag: stripOsEmojis((meta.genreTag || 'Thiên nhiên kỳ thú').normalize('NFC')).text,
        rightsConfirmed: meta.rightsConfirmed !== false,
        coverUrl: (meta.coverUrl || '').trim(),
        coverFocalPoint: meta.coverFocalPoint || 'center',
        themePreset: meta.themePreset || 'moss',
        tocMode: meta.tocMode || 'thematic',
        defaultAutoNext: Boolean(meta.defaultAutoNext),
        showEpisodeNumbers: meta.showEpisodeNumbers !== false,
        sortOrder: localDb.books.length,
        status: 'draft',
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
        ...(cleanedBookMeta ? { knowledgeMeta: cleanedBookMeta } : {})
      };
      localDb.books.push(book);
      createdBook = true;
    } else if (input.bookMeta?.coverUrl?.trim() && input.bookMeta.coverUrl.trim() !== book.coverUrl) {
      book.coverUrl = input.bookMeta.coverUrl.trim();
      book.updatedAt = now;
    }

    const matchedByNewIdx = localDb.episodes.findIndex(
      (e) =>
        e.bookId === book!.id &&
        !e.deletedAt &&
        e.episodeCode.trim().toUpperCase() === cleanEpisodeCode.toUpperCase()
    );
    const replacedIdx =
      cleanReplacesCode && cleanReplacesCode.toUpperCase() !== cleanEpisodeCode.toUpperCase()
        ? localDb.episodes.findIndex(
            (e) =>
              e.bookId === book!.id &&
              !e.deletedAt &&
              e.episodeCode.trim().toUpperCase() === cleanReplacesCode.toUpperCase()
          )
        : -1;
    const existingIdx = matchedByNewIdx !== -1 ? matchedByNewIdx : replacedIdx;
    const existingEp = existingIdx !== -1 ? localDb.episodes[existingIdx] : undefined;
    const replacedEp = replacedIdx !== -1 ? localDb.episodes[replacedIdx] : undefined;
    const duplicateReplacedEp =
      matchedByNewIdx !== -1 && replacedIdx !== -1 && matchedByNewIdx !== replacedIdx
        ? localDb.episodes[replacedIdx]
        : undefined;
    const replaceAudioForEpisode =
      effectiveReplaceAudio || (Boolean(replacedEp) && incomingTracks.length > 0);
    const existingIlls = existingEp
      ? localDb.illustrations
          .filter((i) => i.episodeId === existingEp.id)
          .sort((a, b) => a.sortOrder - b.sortOrder)
      : [];

    const autoInterleave: AutoInterleaveIllustration[] =
      rawIllustrations.length > 0
        ? rawIllustrations.map((ill, idx) => ({
            imageUrl: ill.imageUrl.trim(),
            altText: (ill.altText || `${cleanTitle} - minh họa ${idx + 1}`).normalize('NFC').trim(),
            anchorText: ill.anchorText
          }))
        : existingIlls.map((ill) => ({
            imageUrl: ill.imageUrl,
            altText: ill.altText || cleanTitle
          }));

    const sanitized = sanitizeEpisodeMarkdown(input.contentMarkdown || '', {
      episodeTitle: cleanTitle,
      illustrationUrlMap: input.illustrationUrlMap,
      autoInterleaveIllustrations: autoInterleave
    });

    const warnings = [
      ...preModerationWarnings,
      ...cleanedFields.warnings,
      ...sanitized.warnings,
      ...sanitizedEn.warnings,
      ...sanitizedBilingual.warnings
    ];
    const cleanMarkdown = sanitized.markdown;
    const wordCount = countWords(cleanMarkdown);
    if (wordCount > 30000) {
      throw new Error(`Bản chữ vượt quá giới hạn 30.000 từ/tập (hiện tại: ${wordCount} từ).`);
    }

    // Optional Part lookup/creation
    let partId: string | null = null;
    if (cleanedFields.partTitle) {
      const cleanPart = cleanedFields.partTitle;
      let existingPart = localDb.parts.find(
        (p) => p.bookId === book!.id && p.title.toLowerCase() === cleanPart.toLowerCase()
      );
      if (!existingPart) {
        existingPart = {
          id: crypto.randomUUID(),
          bookId: book.id,
          title: cleanPart,
          description: '',
          coverUrl: '',
          sortOrder: localDb.parts.filter((p) => p.bookId === book!.id).length,
          createdAt: now
        };
        localDb.parts.push(existingPart);
      }
      partId = existingPart.id;
    }

    // Resolve or create VoiceProfiles
    const resolvedTracks: AudioTrack[] = [];
    for (let i = 0; i < incomingTracks.length; i++) {
      const t = incomingTracks[i];
      let vp = findMatchingVoiceProfile(localDb.voiceProfiles, t.voiceKey);
      if (!vp) {
        const cleanKey = normalizeVoiceKeyToken(t.voiceKey);
        const disp = stripOsEmojis(
          (t.voiceDisplayName || t.narratorName || t.voiceKey).normalize('NFC')
        ).text;
        vp = {
          id: crypto.randomUUID(),
          voiceKey: cleanKey,
          displayName: disp,
          narratorName: stripOsEmojis((t.narratorName || disp).normalize('NFC')).text,
          notes: 'Tự động tạo khi tiếp nhận từ xưởng sản xuất',
          createdAt: now
        };
        localDb.voiceProfiles.push(vp);
      }
      resolvedTracks.push({
        id: crypto.randomUUID(),
        episodeId: existingEp?.id || '',
        voiceProfileId: vp.id,
        audioUrl: t.audioUrl.trim(),
        durationSeconds: Math.max(0, Math.round(t.durationSeconds || 0)),
        fileSizeBytes: Math.max(0, Math.round(t.fileSizeBytes || 0)),
        mimeType: t.mimeType || 'audio/mpeg',
        isDefault: Boolean(t.isDefault),
        sortOrder: i,
        updatedAt: now
      });
    }

    let finalTracks: AudioTrack[] = resolvedTracks;
    if (existingEp && !replaceAudioForEpisode) {
      const prevTracks = localDb.audioTracks.filter((t) => t.episodeId === existingEp.id);
      const byVoice = new Map<string, AudioTrack>();
      for (const pt of prevTracks) {
        byVoice.set(pt.voiceProfileId, pt);
      }
      for (const nt of resolvedTracks) {
        const prev = byVoice.get(nt.voiceProfileId);
        byVoice.set(nt.voiceProfileId, {
          ...nt,
          id: prev?.id || nt.id,
          episodeId: existingEp.id,
          isDefault: nt.isDefault || Boolean(prev?.isDefault)
        });
      }
      finalTracks = Array.from(byVoice.values()).map((t, idx) => ({
        ...t,
        sortOrder: idx
      }));
    }

    if (finalTracks.length > 5) {
      finalTracks = finalTracks.slice(0, 5);
      warnings.push('Giới hạn tối đa 5 giọng đọc/tập — đã giữ 5 bản thu đầu tiên.');
    }
    if (finalTracks.length > 0 && !finalTracks.some((t) => t.isDefault)) {
      finalTracks[0].isDefault = true;
    }

    const isTextOnly =
      finalTracks.length === 0 &&
      (input.isTextOnly !== undefined ? Boolean(input.isTextOnly) : existingEp?.isTextOnly ?? false);
    const baseExistingKnowledge = existingEp?.knowledgeMeta || duplicateReplacedEp?.knowledgeMeta;
    const mergedKnowledgeMeta = mergeEpisodeKnowledgeMeta(
      baseExistingKnowledge,
      cleanedEpKnowledgeMeta,
      strictExternal
    );

    const shouldStageRevision =
      effectivePublishMode === 'review_draft' &&
      Boolean(existingEp && existingEp.status === 'published') &&
      !(effectiveAllowOverride && effectiveRequestedStatus === 'published');

    if (shouldStageRevision && existingEp) {
      const stagedIlls: Illustration[] =
        rawIllustrations.length > 0
          ? rawIllustrations.slice(0, 20).map((ill, idx) => ({
              id: crypto.randomUUID(),
              episodeId: existingEp.id,
              imageUrl: ill.imageUrl.trim(),
              altText: stripOsEmojis((ill.altText || cleanTitle).normalize('NFC')).text,
              sortOrder: idx,
              createdAt: now
            }))
          : existingIlls;

      const nextMarkdown = cleanMarkdown || existingEp.contentMarkdown;
      const nextWordCount = cleanMarkdown ? wordCount : existingEp.wordCount;
      const nextTitleEn = cleanTitleEn || existingEp.titleEn || '';
      const nextMarkdownEn = cleanMarkdownEn || existingEp.contentMarkdownEn || '';
      const nextWordCountEn = cleanMarkdownEn
        ? wordCountEn
        : existingEp.wordCountEn || cleanedBilingualPayload?.words_en || 0;
      const nextBilingualPayload = cleanedBilingualPayload ?? existingEp.bilingualPayload;
      const nextIsBilingual =
        input.isBilingual !== undefined
          ? Boolean(input.isBilingual)
          : Boolean(hasIncomingBilingualData || existingEp.isBilingual);
      warnings.push(
        `Bản cập nhật thành phẩm cho Tập ${cleanEpisodeCode} đã qua khử trùng và chờ duyệt trong /admin (tập đang phát ngoài web vẫn giữ nguyên).`
      );

      const revision: PendingEpisodeRevision = {
        id: crypto.randomUUID(),
        episodeId: existingEp.id,
        bookId: book.id,
        bookSlug: book.slug,
        episodeCode: cleanEpisodeCode,
        title: cleanTitle,
        ...(nextTitleEn ? { titleEn: nextTitleEn } : {}),
        summary: (cleanedFields.summary || existingEp.summary).normalize('NFC').trim(),
        categoryTag: (cleanedFields.categoryTag || existingEp.categoryTag).normalize('NFC').trim(),
        partId: partId ?? existingEp.partId,
        coverUrl: (input.coverUrl?.trim() ? input.coverUrl : existingEp.coverUrl).trim(),
        contentMarkdown: nextMarkdown,
        wordCount: nextWordCount,
        ...(nextIsBilingual ? { isBilingual: true } : {}),
        ...(nextMarkdownEn ? { contentMarkdownEn: nextMarkdownEn } : {}),
        ...(nextWordCountEn > 0 ? { wordCountEn: nextWordCountEn } : {}),
        ...(nextBilingualPayload ? { bilingualPayload: nextBilingualPayload } : {}),
        isTextOnly,
        ...(mergedKnowledgeMeta ? { knowledgeMeta: mergedKnowledgeMeta } : {}),
        audioTracks: finalTracks,
        illustrations: stagedIlls,
        warnings,
        source,
        submittedAt: now
      };

      localDb.pendingRevisions = [
        ...(localDb.pendingRevisions || []).filter((r) => r.episodeId !== existingEp.id),
        revision
      ];

      const logId = crypto.randomUUID();
      const stagedLog: IngestLogEntry = {
        id: logId,
        timestamp: now,
        source,
        bookSlug: book.slug,
        episodeCode: cleanEpisodeCode,
        episodeId: existingEp.id,
        title: cleanTitle,
        finalStatus: 'draft',
        actionType: 'staged_revision',
        warnings
      };
      localDb.ingestLogs = [stagedLog, ...(localDb.ingestLogs || [])].slice(0, 50);

      writeLocalDb(localDb);

      return {
        logId,
        book,
        episode: existingEp,
        createdBook,
        createdEpisode: false,
        finalStatus: 'draft',
        actionType: 'staged_revision',
        stagedRevision: true,
        publishMode: settings.ingestPublishMode,
        warnings,
        audioTrackCount: finalTracks.length,
        illustrationCount: stagedIlls.length
      };
    }

    const finalStatus = computeNextIngestStatus({
      publishMode: effectivePublishMode,
      requestedStatus: effectiveRequestedStatus,
      allowOverrideMode: effectiveAllowOverride,
      title: cleanTitle,
      rightsConfirmed: book.rightsConfirmed,
      isTextOnly,
      validTrackCount: finalTracks.length,
      warnings
    });

    let epRecord: Episode;
    if (existingEp && existingIdx !== -1) {
      const nextMarkdown = cleanMarkdown || existingEp.contentMarkdown;
      const nextWordCount = cleanMarkdown ? wordCount : existingEp.wordCount;
      const nextTitleEn = cleanTitleEn || existingEp.titleEn || '';
      const nextMarkdownEn = cleanMarkdownEn || existingEp.contentMarkdownEn || '';
      const nextWordCountEn = cleanMarkdownEn
        ? wordCountEn
        : existingEp.wordCountEn || cleanedBilingualPayload?.words_en || 0;
      const nextBilingualPayload = cleanedBilingualPayload ?? existingEp.bilingualPayload;
      const nextIsBilingual =
        input.isBilingual !== undefined
          ? Boolean(input.isBilingual)
          : Boolean(hasIncomingBilingualData || existingEp.isBilingual);
      epRecord = {
        ...existingEp,
        partId: partId ?? existingEp.partId,
        episodeCode: cleanEpisodeCode,
        title: cleanTitle,
        ...(nextTitleEn ? { titleEn: nextTitleEn } : {}),
        summary: (cleanedFields.summary || existingEp.summary).normalize('NFC').trim(),
        categoryTag: (cleanedFields.categoryTag || existingEp.categoryTag).normalize('NFC').trim(),
        coverUrl: (input.coverUrl?.trim() ? input.coverUrl : existingEp.coverUrl).trim(),
        contentMarkdown: nextMarkdown,
        wordCount: nextWordCount,
        ...(nextIsBilingual ? { isBilingual: true } : {}),
        ...(nextMarkdownEn ? { contentMarkdownEn: nextMarkdownEn } : {}),
        ...(nextWordCountEn > 0 ? { wordCountEn: nextWordCountEn } : {}),
        ...(nextBilingualPayload ? { bilingualPayload: nextBilingualPayload } : {}),
        isTextOnly,
        sortOrder: input.sortOrder ?? existingEp.sortOrder,
        status: finalStatus,
        publishedAt:
          finalStatus === 'published' ? existingEp.publishedAt || now : existingEp.publishedAt,
        updatedAt: now,
        knowledgeMeta: mergedKnowledgeMeta
      };
      if (!nextTitleEn) delete epRecord.titleEn;
      if (!nextIsBilingual) delete epRecord.isBilingual;
      if (!nextMarkdownEn) delete epRecord.contentMarkdownEn;
      if (!nextWordCountEn) delete epRecord.wordCountEn;
      if (!nextBilingualPayload) delete epRecord.bilingualPayload;
      if (!epRecord.knowledgeMeta) delete epRecord.knowledgeMeta;
      localDb.episodes[existingIdx] = epRecord;
    } else {
      const bookEps = localDb.episodes.filter((e) => e.bookId === book!.id);
      const nextIsBilingual =
        input.isBilingual !== undefined ? Boolean(input.isBilingual) : hasIncomingBilingualData;
      epRecord = {
        id: crypto.randomUUID(),
        bookId: book.id,
        partId,
        episodeCode: cleanEpisodeCode,
        title: cleanTitle,
        ...(cleanTitleEn ? { titleEn: cleanTitleEn } : {}),
        summary: cleanedFields.summary,
        categoryTag: cleanedFields.categoryTag,
        coverUrl: (input.coverUrl || '').trim(),
        contentMarkdown: cleanMarkdown,
        wordCount,
        ...(nextIsBilingual ? { isBilingual: true } : {}),
        ...(cleanMarkdownEn ? { contentMarkdownEn: cleanMarkdownEn } : {}),
        ...(wordCountEn > 0 ? { wordCountEn } : {}),
        ...(cleanedBilingualPayload ? { bilingualPayload: cleanedBilingualPayload } : {}),
        isTextOnly,
        sortOrder: input.sortOrder ?? bookEps.length,
        status: finalStatus,
        publishedAt: finalStatus === 'published' ? now : null,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
        ...(mergedKnowledgeMeta ? { knowledgeMeta: mergedKnowledgeMeta } : {})
      };
      localDb.episodes.push(epRecord);
    }

    const nextIlls: Illustration[] =
      rawIllustrations.length > 0
        ? rawIllustrations.slice(0, 20).map((ill, idx) => ({
            id: crypto.randomUUID(),
            episodeId: epRecord.id,
            imageUrl: ill.imageUrl.trim(),
            altText: stripOsEmojis((ill.altText || cleanTitle).normalize('NFC')).text,
            sortOrder: idx,
            createdAt: now
          }))
        : existingIlls;

    if (existingEp) {
      queueReplacedMediaUrls(localDb, epRecord.id, finalTracks, nextIlls);
      if (localDb.pendingRevisions) {
        localDb.pendingRevisions = localDb.pendingRevisions.filter(
          (r) => r.episodeId !== epRecord.id
        );
      }
    }

    localDb.audioTracks = [
      ...localDb.audioTracks.filter((t) => t.episodeId !== epRecord.id),
      ...finalTracks.map((t, idx) => ({ ...t, episodeId: epRecord.id, sortOrder: idx }))
    ];

    if (rawIllustrations.length > 0) {
      localDb.illustrations = [
        ...localDb.illustrations.filter((i) => i.episodeId !== epRecord.id),
        ...nextIlls
      ];
    }

    if (duplicateReplacedEp) {
      const dupMediaUrls = collectEpisodeMediaUrls(localDb, duplicateReplacedEp);
      localDb.episodes = localDb.episodes.filter((e) => e.id !== duplicateReplacedEp.id);
      localDb.audioTracks = localDb.audioTracks.filter((t) => t.episodeId !== duplicateReplacedEp.id);
      localDb.illustrations = localDb.illustrations.filter(
        (i) => i.episodeId !== duplicateReplacedEp.id
      );
      if (localDb.pendingRevisions) {
        localDb.pendingRevisions = localDb.pendingRevisions.filter(
          (r) => r.episodeId !== duplicateReplacedEp.id
        );
      }
      cleanupUnreferencedStudioMedia(localDb, book.slug, dupMediaUrls);
      warnings.push(
        `Đã gộp và gỡ bỏ bản tập cũ mã '${duplicateReplacedEp.episodeCode}' sang tập '${cleanEpisodeCode}'.`
      );
    } else if (replacedEp && existingEp?.id === replacedEp.id) {
      warnings.push(
        `Đã đổi mã tập trực tiếp từ '${replacedEp.episodeCode}' sang '${cleanEpisodeCode}' (không sinh bản trùng).`
      );
    }

    if (finalStatus === 'published' && book.status !== 'published' && book.rightsConfirmed) {
      book = { ...book, status: 'published', updatedAt: now };
      localDb.books = localDb.books.map((b) => (b.id === book!.id ? book! : b));
    }

    const actionType: 'created' | 'updated' = existingEp ? 'updated' : 'created';
    const logId = crypto.randomUUID();
    const logEntry: IngestLogEntry = {
      id: logId,
      timestamp: now,
      source,
      bookSlug: book.slug,
      episodeCode: epRecord.episodeCode,
      episodeId: epRecord.id,
      title: epRecord.title,
      finalStatus,
      actionType,
      warnings
    };
    localDb.ingestLogs = [logEntry, ...(localDb.ingestLogs || [])].slice(0, 50);

    writeLocalDb(localDb);

    return {
      logId,
      book,
      episode: epRecord,
      createdBook,
      createdEpisode: !existingEp,
      finalStatus,
      actionType,
      publishMode: settings.ingestPublishMode,
      warnings,
      audioTrackCount: finalTracks.length,
      illustrationCount: nextIlls.length
    };
  });
}

function collectEpisodeMediaUrls(db: LibraryDatabase, ep: Episode): string[] {
  const urls = new Set<string>();
  if (ep.coverUrl?.trim()) urls.add(ep.coverUrl.trim());
  for (const t of db.audioTracks) {
    if (t.episodeId === ep.id && t.audioUrl?.trim()) urls.add(t.audioUrl.trim());
  }
  for (const i of db.illustrations) {
    if (i.episodeId === ep.id && i.imageUrl?.trim()) urls.add(i.imageUrl.trim());
  }
  return Array.from(urls);
}

function isMediaUrlStillReferenced(db: LibraryDatabase, url: string): boolean {
  const clean = url.trim();
  if (!clean) return false;
  if (db.books.some((b) => b.coverUrl?.trim() === clean)) return true;
  if (db.parts.some((p) => p.coverUrl?.trim() === clean)) return true;
  if (db.audioTracks.some((t) => t.audioUrl?.trim() === clean)) return true;
  if (db.illustrations.some((i) => i.imageUrl?.trim() === clean)) return true;
  if (
    db.episodes.some(
      (e) =>
        e.coverUrl?.trim() === clean ||
        (e.contentMarkdown && e.contentMarkdown.includes(clean)) ||
        (e.contentMarkdownEn && e.contentMarkdownEn.includes(clean))
    )
  ) {
    return true;
  }
  if (
    (db.pendingRevisions || []).some(
      (r) =>
        r.coverUrl?.trim() === clean ||
        r.audioTracks.some((t) => t.audioUrl?.trim() === clean) ||
        r.illustrations.some((i) => i.imageUrl?.trim() === clean) ||
        (r.contentMarkdown && r.contentMarkdown.includes(clean)) ||
        (r.contentMarkdownEn && r.contentMarkdownEn.includes(clean))
    )
  ) {
    return true;
  }
  return false;
}

function cleanupUnreferencedStudioMedia(
  db: LibraryDatabase,
  bookSlug: string,
  candidateUrls: string[]
): string[] {
  const removedRepoPaths: string[] = [];
  const publicRoot = process.env.LOCAL_DB_PATH
    ? path.join(path.dirname(getLocalDbPath()), '_test_public')
    : path.resolve(path.dirname(getLocalDbPath()), '..', 'public');

  const allowedPrefixes = [
    path.resolve(publicRoot, 'audio', bookSlug) + path.sep,
    path.resolve(publicRoot, 'images', 'episodes', bookSlug) + path.sep
  ];

  for (const url of candidateUrls) {
    if (!url.startsWith('/')) continue;
    if (isMediaUrlStillReferenced(db, url)) continue;
    const relFromPublic = url.replace(/^\/+/, '');
    const absPath = path.resolve(publicRoot, relFromPublic);
    if (!allowedPrefixes.some((prefix) => absPath.startsWith(prefix))) continue;
    if (fs.existsSync(absPath) && fs.statSync(absPath).isFile()) {
      try {
        fs.unlinkSync(absPath);
        removedRepoPaths.push(path.posix.join('public', relFromPublic));
      } catch {
        // Ignore filesystem errors during best-effort cleanup
      }
    }
  }
  return removedRepoPaths;
}

export interface DeleteStudioEpisodeResult {
  logId: string;
  book: Book;
  deletedEpisode: Episode;
  removedAudioTrackCount: number;
  removedIllustrationCount: number;
  removedMediaPaths: string[];
}

export async function deleteStudioEpisode(params: {
  bookSlug: string;
  episodeCode?: string;
  episodeId?: string;
  source?: 'api' | 'cli' | 'inbox';
}): Promise<DeleteStudioEpisodeResult> {
  return withWriteLock(async () => {
    const cleanBookSlug = slugifyVietnamese(params.bookSlug || '');
    if (!cleanBookSlug) {
      throw new Error('Thiếu mã bộ sách (bookSlug) hợp lệ.');
    }
    const targetId = (params.episodeId || '').trim();
    const targetCode = (params.episodeCode || '').normalize('NFC').trim();
    if (!targetId && !targetCode) {
      throw new Error('Thiếu episodeCode hoặc episodeId của tập cần xóa.');
    }

    const source: 'api' | 'cli' | 'inbox' =
      params.source === 'cli' || params.source === 'inbox' ? params.source : 'api';
    const now = new Date().toISOString();

    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdmin();
      const db = await fetchDatabaseFromSupabase();
      const book = db.books.find((b) => b.slug === cleanBookSlug && !b.deletedAt);
      if (!book) {
        throw new Error(`Không tìm thấy bộ sách '${cleanBookSlug}'.`);
      }

      const targetEp = db.episodes.find(
        (e) =>
          e.bookId === book.id &&
          !e.deletedAt &&
          ((targetId && e.id === targetId) ||
            (targetCode &&
              (e.episodeCode.trim().toUpperCase() === targetCode.toUpperCase() ||
                e.id === targetCode)))
      );
      if (!targetEp) {
        throw new Error(
          `Không tìm thấy tập '${targetId || targetCode}' thuộc bộ sách '${cleanBookSlug}'.`
        );
      }

      const removedAudioTrackCount = db.audioTracks.filter((t) => t.episodeId === targetEp.id).length;
      const removedIllustrationCount = db.illustrations.filter(
        (i) => i.episodeId === targetEp.id
      ).length;

      await sb.from('audio_tracks').delete().eq('episode_id', targetEp.id);
      await sb.from('illustrations').delete().eq('episode_id', targetEp.id);
      const { error: delErr } = await sb.from('episodes').delete().eq('id', targetEp.id);
      if (delErr) throw new Error(delErr.message);

      const revisions = await getPendingRevisions();
      if (revisions.some((r) => r.episodeId === targetEp.id)) {
        await savePendingRevisions(revisions.filter((r) => r.episodeId !== targetEp.id));
      }

      return {
        logId: crypto.randomUUID(),
        book,
        deletedEpisode: targetEp,
        removedAudioTrackCount,
        removedIllustrationCount,
        removedMediaPaths: []
      };
    }

    createAutoBackupIfNeeded();
    const localDb = readLocalDb();
    const book = localDb.books.find((b) => b.slug === cleanBookSlug && !b.deletedAt);
    if (!book) {
      throw new Error(`Không tìm thấy bộ sách '${cleanBookSlug}'.`);
    }

    const targetEp = localDb.episodes.find(
      (e) =>
        e.bookId === book.id &&
        !e.deletedAt &&
        ((targetId && e.id === targetId) ||
          (targetCode &&
            (e.episodeCode.trim().toUpperCase() === targetCode.toUpperCase() ||
              e.id === targetCode)))
    );
    if (!targetEp) {
      throw new Error(
        `Không tìm thấy tập '${targetId || targetCode}' thuộc bộ sách '${cleanBookSlug}'.`
      );
    }

    const candidateMediaUrls = collectEpisodeMediaUrls(localDb, targetEp);
    const removedAudioTrackCount = localDb.audioTracks.filter(
      (t) => t.episodeId === targetEp.id
    ).length;
    const removedIllustrationCount = localDb.illustrations.filter(
      (i) => i.episodeId === targetEp.id
    ).length;

    localDb.episodes = localDb.episodes.filter((e) => e.id !== targetEp.id);
    localDb.audioTracks = localDb.audioTracks.filter((t) => t.episodeId !== targetEp.id);
    localDb.illustrations = localDb.illustrations.filter((i) => i.episodeId !== targetEp.id);
    if (localDb.pendingRevisions) {
      localDb.pendingRevisions = localDb.pendingRevisions.filter(
        (r) => r.episodeId !== targetEp.id
      );
    }

    const removedMediaPaths = cleanupUnreferencedStudioMedia(
      localDb,
      book.slug,
      candidateMediaUrls
    );

    const logId = crypto.randomUUID();
    const logEntry: IngestLogEntry = {
      id: logId,
      timestamp: now,
      source,
      bookSlug: book.slug,
      episodeCode: targetEp.episodeCode,
      episodeId: targetEp.id,
      title: targetEp.title,
      finalStatus: targetEp.status,
      actionType: 'deleted',
      warnings: []
    };
    localDb.ingestLogs = [logEntry, ...(localDb.ingestLogs || [])].slice(0, 50);

    writeLocalDb(localDb);

    return {
      logId,
      book,
      deletedEpisode: targetEp,
      removedAudioTrackCount,
      removedIllustrationCount,
      removedMediaPaths
    };
  });
}

export interface UpdateStudioBookCoverResult {
  logId: string;
  book: Book;
  previousCoverUrl: string;
  newCoverUrl: string;
  archivedOldCoverPath: string | null;
}

export async function updateStudioBookCover(params: {
  bookSlug: string;
  coverUrl: string;
  source?: 'api' | 'cli' | 'inbox';
}): Promise<UpdateStudioBookCoverResult> {
  return withWriteLock(async () => {
    const cleanBookSlug = slugifyVietnamese(params.bookSlug || '');
    if (!cleanBookSlug) {
      throw new Error('Thiếu mã bộ sách (bookSlug) hợp lệ.');
    }
    const cleanCoverUrl = (params.coverUrl || '').trim();
    if (!cleanCoverUrl || (!cleanCoverUrl.startsWith('/') && !cleanCoverUrl.startsWith('https://'))) {
      throw new Error('Đường dẫn ảnh bìa mới (coverUrl) không hợp lệ.');
    }
    const source: 'api' | 'cli' | 'inbox' =
      params.source === 'cli' || params.source === 'inbox' ? params.source : 'api';
    const now = new Date().toISOString();

    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdmin();
      const db = await fetchDatabaseFromSupabase();
      const book = db.books.find((b) => b.slug === cleanBookSlug && !b.deletedAt);
      if (!book) {
        throw new Error(`Không tìm thấy bộ sách '${cleanBookSlug}'.`);
      }
      const previousCoverUrl = book.coverUrl || '';
      const { error } = await sb
        .from('books')
        .update({ cover_url: cleanCoverUrl, updated_at: now })
        .eq('id', book.id);
      if (error) {
        throw new Error(`Không thể cập nhật ảnh bìa bộ sách trên Supabase: ${error.message}`);
      }
      book.coverUrl = cleanCoverUrl;
      book.updatedAt = now;
      return {
        logId: crypto.randomUUID(),
        book,
        previousCoverUrl,
        newCoverUrl: cleanCoverUrl,
        archivedOldCoverPath: null
      };
    }

    createAutoBackupIfNeeded();
    const localDb = readLocalDb();
    const book = localDb.books.find((b) => b.slug === cleanBookSlug && !b.deletedAt);
    if (!book) {
      throw new Error(`Không tìm thấy bộ sách '${cleanBookSlug}'.`);
    }

    const previousCoverUrl = book.coverUrl || '';
    book.coverUrl = cleanCoverUrl;
    book.updatedAt = now;

    // Safely move replaced unreferenced local book cover into _archive/replaced-covers-folio-v32/ so public/ stays 0-orphan
    let archivedOldCoverPath: string | null = null;
    if (
      previousCoverUrl &&
      previousCoverUrl !== cleanCoverUrl &&
      previousCoverUrl.startsWith('/images/books/') &&
      !isMediaUrlStillReferenced(localDb, previousCoverUrl)
    ) {
      const repoRoot = path.resolve(path.dirname(getLocalDbPath()), '..');
      const publicRoot = process.env.LOCAL_DB_PATH
        ? path.join(path.dirname(getLocalDbPath()), '_test_public')
        : path.join(repoRoot, 'public');
      const oldAbs = path.resolve(publicRoot, previousCoverUrl.replace(/^\/+/, ''));
      const booksDir = path.resolve(publicRoot, 'images', 'books') + path.sep;
      if (oldAbs.startsWith(booksDir) && fs.existsSync(oldAbs) && fs.statSync(oldAbs).isFile()) {
        try {
          const archDir = path.join(repoRoot, '_archive', 'replaced-covers-folio-v32');
          fs.mkdirSync(archDir, { recursive: true });
          const destArch = path.join(archDir, path.basename(oldAbs));
          fs.renameSync(oldAbs, destArch);
          archivedOldCoverPath = path.posix.join('public', previousCoverUrl.replace(/^\/+/, ''));
        } catch {
          // Best-effort archive move
        }
      }
    }

    const logId = crypto.randomUUID();
    const logEntry: IngestLogEntry = {
      id: logId,
      timestamp: now,
      source,
      bookSlug: book.slug,
      episodeCode: 'COVER',
      episodeId: book.id,
      title: `Cập nhật bìa chuẩn Folio (CD_005): ${book.title}`,
      finalStatus: book.status === 'published' ? 'published' : 'draft',
      actionType: 'updated',
      warnings: []
    };
    localDb.ingestLogs = [logEntry, ...(localDb.ingestLogs || [])].slice(0, 50);

    writeLocalDb(localDb);

    return {
      logId,
      book,
      previousCoverUrl,
      newCoverUrl: cleanCoverUrl,
      archivedOldCoverPath
    };
  });
}

export async function rejectPendingRevision(episodeId: string): Promise<boolean> {
  return withWriteLock(async () => {
    const cleanId = (episodeId || '').trim();
    if (!cleanId) return false;
    const revisions = await getPendingRevisions();
    const next = revisions.filter((r) => r.episodeId !== cleanId);
    if (next.length === revisions.length) return false;
    await savePendingRevisions(next);
    return true;
  });
}

export async function approveDraftEpisodes(episodeIds: string[]): Promise<{
  approvedIds: string[];
  skipped: { id: string; reason: string }[];
}> {
  return withWriteLock(async () => {
    const uniqueIds = Array.from(new Set(episodeIds.map((id) => id.trim()).filter(Boolean)));
    if (uniqueIds.length === 0) {
      return { approvedIds: [], skipped: [] };
    }

    const now = new Date().toISOString();
    const approvedIds: string[] = [];
    const skipped: { id: string; reason: string }[] = [];

    if (isSupabaseConfigured()) {
      const sb = getSupabaseAdmin();
      const db = await fetchDatabaseFromSupabase();
      const revisions = await getPendingRevisions();
      const revMap = new Map(revisions.map((r) => [r.episodeId, r]));
      const bookMap = new Map(db.books.map((b) => [b.id, b]));
      const bookIdsToPublish = new Set<string>();
      const appliedRevIds = new Set<string>();

      for (const epId of uniqueIds) {
        const ep = db.episodes.find((e) => e.id === epId && !e.deletedAt);
        if (!ep) {
          skipped.push({ id: epId, reason: 'Không tìm thấy tập truyện.' });
          continue;
        }
        const book = bookMap.get(ep.bookId);
        if (!book || book.deletedAt) {
          skipped.push({ id: epId, reason: 'Bộ sách mẹ không tồn tại.' });
          continue;
        }
        if (!book.rightsConfirmed) {
          skipped.push({ id: epId, reason: 'Bộ sách chưa xác nhận bản quyền.' });
          continue;
        }

        const rev = revMap.get(ep.id);
        if (rev) {
          if (!rev.isTextOnly && rev.audioTracks.length === 0) {
            skipped.push({
              id: epId,
              reason: 'Bản cập nhật thiếu Audio (hoặc chưa bật Chỉ đọc chữ).'
            });
            continue;
          }
          const { error } = await sb
            .from('episodes')
            .update({
              title: rev.title,
              ...(rev.titleEn !== undefined ? { title_en: rev.titleEn } : {}),
              summary: rev.summary,
              category_tag: rev.categoryTag,
              part_id: rev.partId,
              cover_url: rev.coverUrl,
              content_markdown: rev.contentMarkdown,
              word_count: rev.wordCount,
              ...(rev.isBilingual !== undefined ? { is_bilingual: rev.isBilingual } : {}),
              ...(rev.contentMarkdownEn !== undefined
                ? { content_markdown_en: rev.contentMarkdownEn }
                : {}),
              ...(rev.wordCountEn !== undefined ? { word_count_en: rev.wordCountEn } : {}),
              ...(rev.bilingualPayload !== undefined
                ? { bilingual_payload: rev.bilingualPayload }
                : {}),
              is_text_only: rev.isTextOnly,
              ...(rev.knowledgeMeta ? { knowledge_meta: rev.knowledgeMeta } : {}),
              status: 'published',
              published_at: ep.publishedAt || now,
              updated_at: now
            })
            .eq('id', ep.id);
          if (error) {
            skipped.push({ id: epId, reason: error.message });
            continue;
          }
          await sb.from('audio_tracks').delete().eq('episode_id', ep.id);
          if (rev.audioTracks.length > 0) {
            await sb.from('audio_tracks').insert(
              rev.audioTracks.map((t, idx) => ({
                id: t.id,
                episode_id: ep.id,
                voice_profile_id: t.voiceProfileId,
                audio_url: t.audioUrl,
                duration_seconds: t.durationSeconds,
                file_size_bytes: t.fileSizeBytes,
                mime_type: t.mimeType,
                is_default: t.isDefault,
                sort_order: idx,
                updated_at: now
              }))
            );
          }
          await sb.from('illustrations').delete().eq('episode_id', ep.id);
          if (rev.illustrations.length > 0) {
            await sb.from('illustrations').insert(
              rev.illustrations.map((ill, idx) => ({
                id: ill.id,
                episode_id: ep.id,
                image_url: ill.imageUrl,
                alt_text: ill.altText,
                sort_order: idx
              }))
            );
          }
          appliedRevIds.add(ep.id);
        } else {
          const tracks = db.audioTracks.filter((t) => t.episodeId === ep.id && t.audioUrl.trim());
          if (!ep.isTextOnly && tracks.length === 0) {
            skipped.push({
              id: epId,
              reason: 'Tập thiếu bản thu Audio (hoặc chưa bật Chỉ đọc chữ).'
            });
            continue;
          }
          const { error } = await sb
            .from('episodes')
            .update({
              status: 'published',
              published_at: ep.publishedAt || now,
              updated_at: now
            })
            .eq('id', ep.id);
          if (error) {
            skipped.push({ id: epId, reason: error.message });
            continue;
          }
        }

        approvedIds.push(ep.id);
        if (book.status !== 'published') {
          bookIdsToPublish.add(book.id);
        }
      }

      if (appliedRevIds.size > 0) {
        await savePendingRevisions(revisions.filter((r) => !appliedRevIds.has(r.episodeId)));
      }
      for (const bookId of bookIdsToPublish) {
        await sb
          .from('books')
          .update({ status: 'published', updated_at: now })
          .eq('id', bookId);
      }

      return { approvedIds, skipped };
    }

    const localDb = readLocalDb();
    const revMap = new Map((localDb.pendingRevisions || []).map((r) => [r.episodeId, r]));
    const bookMap = new Map(localDb.books.map((b) => [b.id, b]));
    const bookIdsToPublish = new Set<string>();
    const appliedRevIds = new Set<string>();

    for (const epId of uniqueIds) {
      const idx = localDb.episodes.findIndex((e) => e.id === epId && !e.deletedAt);
      if (idx === -1) {
        skipped.push({ id: epId, reason: 'Không tìm thấy tập truyện.' });
        continue;
      }
      const ep = localDb.episodes[idx];
      const book = bookMap.get(ep.bookId);
      if (!book || book.deletedAt) {
        skipped.push({ id: epId, reason: 'Bộ sách mẹ không tồn tại.' });
        continue;
      }
      if (!book.rightsConfirmed) {
        skipped.push({ id: epId, reason: 'Bộ sách chưa xác nhận bản quyền.' });
        continue;
      }

      const rev = revMap.get(ep.id);
      if (rev) {
        if (!rev.isTextOnly && rev.audioTracks.length === 0) {
          skipped.push({
            id: epId,
            reason: 'Bản cập nhật thiếu Audio (hoặc chưa bật Chỉ đọc chữ).'
          });
          continue;
        }
        queueReplacedMediaUrls(localDb, ep.id, rev.audioTracks, rev.illustrations);
        localDb.episodes[idx] = {
          ...ep,
          title: rev.title,
          ...(rev.titleEn ? { titleEn: rev.titleEn } : {}),
          summary: rev.summary,
          categoryTag: rev.categoryTag,
          partId: rev.partId,
          coverUrl: rev.coverUrl,
          contentMarkdown: rev.contentMarkdown,
          wordCount: rev.wordCount,
          ...(rev.isBilingual ? { isBilingual: true } : {}),
          ...(rev.contentMarkdownEn ? { contentMarkdownEn: rev.contentMarkdownEn } : {}),
          ...(rev.wordCountEn ? { wordCountEn: rev.wordCountEn } : {}),
          ...(rev.bilingualPayload ? { bilingualPayload: rev.bilingualPayload } : {}),
          isTextOnly: rev.isTextOnly,
          knowledgeMeta: rev.knowledgeMeta ?? ep.knowledgeMeta,
          status: 'published',
          publishedAt: ep.publishedAt || now,
          updatedAt: now
        };
        if (!localDb.episodes[idx].knowledgeMeta) {
          delete localDb.episodes[idx].knowledgeMeta;
        }
        localDb.audioTracks = [
          ...localDb.audioTracks.filter((t) => t.episodeId !== ep.id),
          ...rev.audioTracks.map((t, tIdx) => ({ ...t, episodeId: ep.id, sortOrder: tIdx }))
        ];
        localDb.illustrations = [
          ...localDb.illustrations.filter((i) => i.episodeId !== ep.id),
          ...rev.illustrations.map((ill, iIdx) => ({ ...ill, episodeId: ep.id, sortOrder: iIdx }))
        ];
        appliedRevIds.add(ep.id);
      } else {
        const tracks = localDb.audioTracks.filter((t) => t.episodeId === ep.id && t.audioUrl.trim());
        if (!ep.isTextOnly && tracks.length === 0) {
          skipped.push({
            id: epId,
            reason: 'Tập thiếu bản thu Audio (hoặc chưa bật Chỉ đọc chữ).'
          });
          continue;
        }

        localDb.episodes[idx] = {
          ...ep,
          status: 'published',
          publishedAt: ep.publishedAt || now,
          updatedAt: now
        };
      }

      approvedIds.push(ep.id);
      if (book.status !== 'published') {
        bookIdsToPublish.add(book.id);
      }
    }

    if (appliedRevIds.size > 0 && localDb.pendingRevisions) {
      localDb.pendingRevisions = localDb.pendingRevisions.filter(
        (r) => !appliedRevIds.has(r.episodeId)
      );
    }

    if (bookIdsToPublish.size > 0) {
      localDb.books = localDb.books.map((b) =>
        bookIdsToPublish.has(b.id) ? { ...b, status: 'published', updatedAt: now } : b
      );
    }

    if (approvedIds.length > 0) {
      writeLocalDb(localDb);
    }
    return { approvedIds, skipped };
  });
}
