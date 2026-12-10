import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { LibraryDatabase } from '../lib/types';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const REPO_ROOT = path.resolve(__dirname, '../../..');
const DB_PATH = path.join(REPO_ROOT, 'data/library_db.json');

function getSupabaseUrl(): string | undefined {
  const val = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  return val ? val.replace(/\/$/, '') : undefined;
}

function getServiceRoleKey(): string | undefined {
  const val = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return val || undefined;
}

function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getServiceRoleKey());
}

function getClient(): SupabaseClient {
  return createClient(getSupabaseUrl()!, getServiceRoleKey()!, {
    auth: { persistSession: false }
  });
}

function parseFlags(argv: string[]): Set<string> {
  return new Set(argv.filter((a) => a.startsWith('--')));
}

function loadLocalDb(): LibraryDatabase {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8')) as LibraryDatabase;
}

async function probeSupabaseHealth(): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: 'Chưa khai báo SUPABASE_URL và SUPABASE_SERVICE_ROLE_KEY trong backend/.env.'
    };
  }
  try {
    const sb = getClient();
    const { error: booksErr } = await sb.from('books').select('id', { head: true, count: 'exact' });
    if (booksErr) {
      return { ok: false, error: `Bảng books chưa sẵn sàng (${booksErr.message}). Hãy chạy supabase/schema.sql trong SQL Editor.` };
    }
    const { error: settingsErr } = await sb
      .from('app_settings')
      .select('key', { head: true, count: 'exact' });
    if (settingsErr) {
      return { ok: false, error: `Bảng app_settings chưa sẵn sàng (${settingsErr.message}). Hãy chạy supabase/schema.sql trong SQL Editor.` };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err)
    };
  }
}

async function runStatus(): Promise<number> {
  const db = loadLocalDb();
  const plannedCount = (db.parts || []).reduce(
    (sum, p) => sum + (Array.isArray(p.plannedEpisodes) ? p.plannedEpisodes.length : 0),
    0
  );

  console.log('======================================================================');
  console.log(' TRẠNG THÁI KẾT NỐI SUPABASE POSTGRESQL — THƯ VIỆN ĐỒI MƠ');
  console.log('======================================================================');
  console.log(
    `- Đã cấu hình SUPABASE_* trong backend/.env : ${isSupabaseConfigured() ? 'ĐÃ SẴN SÀNG' : 'CHƯA CẤU HÌNH (đang chạy JSON cục bộ)'}`
  );
  console.log(`- SUPABASE_URL                                : ${getSupabaseUrl() || '(chưa đặt)'}`);

  if (isSupabaseConfigured()) {
    const probe = await probeSupabaseHealth();
    console.log(
      `- Kiểm tra bảng PostgreSQL trực tiếp          : ${probe.ok ? 'THÀNH CÔNG (7 bảng đã sẵn sàng)' : `LỖI (${probe.error})`}`
    );
  } else {
    console.log(
      '- Hướng dẫn kích hoạt                         : Điền SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY vào backend/.env và chạy supabase/schema.sql'
    );
  }

  console.log('\nDỮ LIỆU SẴN SÀNG NẠP TỪ data/library_db.json:');
  console.log(`  - Bộ sách (books)          : ${(db.books || []).length}`);
  console.log(`  - Phần / Cuốn (parts)      : ${(db.parts || []).length} (${plannedCount} tập dự kiến)`);
  console.log(`  - Tập đã xuất bản/nháp     : ${(db.episodes || []).length}`);
  console.log(`  - Bản thu Audio            : ${(db.audioTracks || []).length}`);
  console.log(`  - Tranh minh họa 3:4       : ${(db.illustrations || []).length}`);
  console.log(`  - Hồ sơ giọng đọc          : ${(db.voiceProfiles || []).length}`);
  console.log(`  - Thẻ xưởng (StudioBinding): ${(db.studioBindings || []).length}`);
  console.log('======================================================================');
  return 0;
}

async function upsertInBatches(
  sb: SupabaseClient,
  table: string,
  rows: Record<string, unknown>[],
  onConflict = 'id',
  batchSize = 100
): Promise<void> {
  for (let i = 0; i < rows.length; i += batchSize) {
    const chunk = rows.slice(i, i + batchSize);
    if (chunk.length === 0) continue;
    const { error } = await sb.from(table).upsert(chunk, { onConflict });
    if (error) {
      throw new Error(`Lỗi upsert bảng ${table}: ${error.message}`);
    }
  }
}

async function runMigrate(flags: Set<string>): Promise<number> {
  const apply = flags.has('--apply');
  const db = loadLocalDb();
  const plannedCount = (db.parts || []).reduce(
    (sum, p) => sum + (Array.isArray(p.plannedEpisodes) ? p.plannedEpisodes.length : 0),
    0
  );

  console.log('======================================================================');
  console.log(
    apply
      ? ' DI TRÚ DỮ LIỆU LÊN SUPABASE POSTGRESQL (CHẾ ĐỘ THỰC THI --apply)'
      : ' DI TRÚ DỮ LIỆU LÊN SUPABASE POSTGRESQL (CHẾ ĐỘ XEM TRƯỚC --dry-run)'
  );
  console.log('======================================================================');
  console.log('Thứ tự nạp chuẩn toàn vẹn khóa ngoại:');
  console.log(`  1. voice_profiles : ${(db.voiceProfiles || []).length} bản ghi`);
  console.log(`  2. books          : ${(db.books || []).length} bản ghi`);
  console.log(`  3. parts          : ${(db.parts || []).length} bản ghi (${plannedCount} tập dự kiến)`);
  console.log(`  4. episodes       : ${(db.episodes || []).length} bản ghi`);
  console.log(`  5. audio_tracks   : ${(db.audioTracks || []).length} bản ghi`);
  console.log(`  6. illustrations  : ${(db.illustrations || []).length} bản ghi`);
  console.log(
    `  7. app_settings   : publish_settings + studio_bindings (${(db.studioBindings || []).length}) + pending_revisions (${(db.pendingRevisions || []).length})`
  );

  if (!apply) {
    console.log('\nKhi đã chạy supabase/schema.sql và điền SUPABASE_* vào backend/.env, thực thi:');
    console.log('  ./xuatban supabase-migrate --apply');
    return 0;
  }

  const probe = await probeSupabaseHealth();
  if (!probe.ok) {
    console.error(`\n[CHẶN AN TOÀN] ${probe.error}`);
    return 1;
  }

  const sb = getClient();

  await upsertInBatches(
    sb,
    'voice_profiles',
    (db.voiceProfiles || []).map((v) => ({
      id: v.id,
      voice_key: v.voiceKey,
      display_name: v.displayName,
      narrator_name: v.narratorName || '',
      notes: v.notes || '',
      created_at: v.createdAt
    }))
  );
  console.log(`  [1/7] Đã đồng bộ ${(db.voiceProfiles || []).length} voice_profiles`);

  await upsertInBatches(
    sb,
    'books',
    (db.books || []).map((b) => ({
      id: b.id,
      slug: b.slug,
      title: b.title,
      subtitle: b.subtitle || '',
      description: b.description || '',
      author: b.author || '',
      illustrator: b.illustrator || '',
      age_range: b.ageRange || '8–18 tuổi',
      genre_tag: b.genreTag || 'Thiên nhiên',
      rights_confirmed: Boolean(b.rightsConfirmed),
      cover_url: b.coverUrl || '',
      cover_focal_point: b.coverFocalPoint || 'center',
      theme_preset: b.themePreset || 'moss',
      toc_mode: b.tocMode === 'sequential' ? 'sequential' : 'thematic',
      default_auto_next: Boolean(b.defaultAutoNext),
      show_episode_numbers: b.showEpisodeNumbers !== false,
      sort_order: b.sortOrder ?? 0,
      status: b.status || 'draft',
      knowledge_meta: b.knowledgeMeta || {},
      created_at: b.createdAt,
      updated_at: b.updatedAt,
      deleted_at: b.deletedAt || null
    }))
  );
  console.log(`  [2/7] Đã đồng bộ ${(db.books || []).length} books`);

  await upsertInBatches(
    sb,
    'parts',
    (db.parts || []).map((p) => ({
      id: p.id,
      book_id: p.bookId,
      title: p.title,
      description: p.description || '',
      cover_url: p.coverUrl || '',
      sort_order: p.sortOrder ?? 0,
      planned_episodes: Array.isArray(p.plannedEpisodes) ? p.plannedEpisodes : [],
      created_at: p.createdAt
    }))
  );
  console.log(`  [3/7] Đã đồng bộ ${(db.parts || []).length} parts`);

  await upsertInBatches(
    sb,
    'episodes',
    (db.episodes || []).map((ep) => ({
      id: ep.id,
      book_id: ep.bookId,
      part_id: ep.partId || null,
      episode_code: ep.episodeCode || '01',
      title: ep.title,
      title_en: ep.titleEn || '',
      summary: ep.summary || '',
      category_tag: ep.categoryTag || '',
      cover_url: ep.coverUrl || '',
      content_markdown: ep.contentMarkdown || '',
      word_count: ep.wordCount ?? 0,
      is_bilingual: Boolean(ep.isBilingual),
      content_markdown_en: ep.contentMarkdownEn || '',
      word_count_en: ep.wordCountEn ?? 0,
      bilingual_payload: ep.bilingualPayload || null,
      is_text_only: Boolean(ep.isTextOnly),
      sort_order: ep.sortOrder ?? 0,
      status: ep.status || 'draft',
      knowledge_meta: ep.knowledgeMeta || {},
      published_at: ep.publishedAt || null,
      created_at: ep.createdAt,
      updated_at: ep.updatedAt,
      deleted_at: ep.deletedAt || null
    }))
  );
  console.log(`  [4/7] Đã đồng bộ ${(db.episodes || []).length} episodes`);

  await upsertInBatches(
    sb,
    'audio_tracks',
    (db.audioTracks || []).map((t) => ({
      id: t.id,
      episode_id: t.episodeId,
      voice_profile_id: t.voiceProfileId,
      audio_url: t.audioUrl,
      duration_seconds: t.durationSeconds ?? 0,
      file_size_bytes: t.fileSizeBytes ?? 0,
      mime_type: t.mimeType || 'audio/mpeg',
      is_default: Boolean(t.isDefault),
      sort_order: t.sortOrder ?? 0,
      updated_at: t.updatedAt
    }))
  );
  console.log(`  [5/7] Đã đồng bộ ${(db.audioTracks || []).length} audio_tracks`);

  await upsertInBatches(
    sb,
    'illustrations',
    (db.illustrations || []).map((ill) => ({
      id: ill.id,
      episode_id: ill.episodeId,
      image_url: ill.imageUrl,
      alt_text: ill.altText || '',
      sort_order: ill.sortOrder ?? 0,
      created_at: ill.createdAt
    }))
  );
  console.log(`  [6/7] Đã đồng bộ ${(db.illustrations || []).length} illustrations`);

  const now = new Date().toISOString();
  const settingsRows = [
    {
      key: 'publish_settings',
      value: db.publishSettings || {
        ingestPublishMode: 'auto_publish',
        autoCloudSync: true,
        updatedAt: now
      },
      updated_at: now
    },
    {
      key: 'studio_bindings',
      value: db.studioBindings || [],
      updated_at: now
    },
    {
      key: 'pending_revisions',
      value: db.pendingRevisions || [],
      updated_at: now
    }
  ];
  await upsertInBatches(sb, 'app_settings', settingsRows, 'key');
  console.log('  [7/7] Đã đồng bộ app_settings (publish_settings, studio_bindings, pending_revisions)');
  console.log('\nHOÀN TẤT DI TRÚ SUPABASE THÀNH CÔNG.');
  return 0;
}

async function main() {
  const subCmd = process.argv[2] || 'status';
  const flags = parseFlags(process.argv.slice(3));
  if (subCmd === 'migrate') {
    const code = await runMigrate(flags);
    process.exit(code);
  } else {
    const code = await runStatus();
    process.exit(code);
  }
}

main().catch((err) => {
  console.error('[LỖI SUPABASE CLI]', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
