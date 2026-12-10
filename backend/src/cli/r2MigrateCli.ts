import dotenv from 'dotenv';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  getR2PublicUrl,
  isR2Configured,
  probeR2BucketHealth,
  uploadBufferToR2
} from '../lib/r2';
import type { LibraryDatabase } from '../lib/types';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const REPO_ROOT = path.resolve(__dirname, '../../..');
const PUBLIC_DIR = path.join(REPO_ROOT, 'public');
const DB_PATH = path.join(REPO_ROOT, 'data/library_db.json');
const BACKUPS_DIR = path.join(REPO_ROOT, 'data/backups');
const ARCHIVE_MIGRATED_DIR = path.join(REPO_ROOT, '_archive/migrated-to-r2');

const MIME_BY_EXT: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.wav': 'audio/wav',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp'
};

function fmtSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

function parseFlags(argv: string[]): Set<string> {
  return new Set(argv.filter((a) => a.startsWith('--')));
}

interface LocalAssetTask {
  localUrl: string;
  absPath: string;
  kind: 'audio' | 'image';
  sizeBytes: number;
  r2Key: string;
}

function resolveLocalPublicFile(urlPath: string): string | null {
  if (!urlPath || !urlPath.startsWith('/')) return null;
  const cleanRel = decodeURIComponent(urlPath.split('?')[0]).replace(/^\/+/, '');
  const candidate = path.resolve(PUBLIC_DIR, cleanRel);
  if (!candidate.startsWith(PUBLIC_DIR + path.sep)) return null;
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }
  // Backward compatibility rewrite for legacy /audio/XX_Tap_... paths
  if (/^audio\/\d{2}_Tap_[^/]+$/.test(cleanRel)) {
    const fallback = path.resolve(PUBLIC_DIR, 'audio/lim-va-me-vacci', path.basename(cleanRel));
    if (fs.existsSync(fallback) && fs.statSync(fallback).isFile()) {
      return fallback;
    }
  }
  return null;
}

function buildDeterministicMigrationKey(absPath: string): string {
  const relFromPublic = path.relative(PUBLIC_DIR, absPath).split(path.sep).join('/');
  const buf = fs.readFileSync(absPath);
  const sha8 = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
  const ext = path.extname(relFromPublic).toLowerCase();
  const withoutExt = relFromPublic.slice(0, relFromPublic.length - ext.length);
  if (withoutExt.endsWith(`-${sha8}`) || withoutExt.endsWith(`_${sha8}`)) {
    return `${withoutExt}${ext}`;
  }
  return `${withoutExt}-${sha8}${ext}`;
}

function collectMigrationTasks(db: LibraryDatabase, includeImages: boolean): Map<string, LocalAssetTask> {
  const tasks = new Map<string, LocalAssetTask>();

  const registerUrl = (rawUrl: string | undefined | null, kind: 'audio' | 'image') => {
    if (!rawUrl || !rawUrl.startsWith('/')) return;
    if (kind === 'image' && !includeImages) return;
    if (tasks.has(rawUrl)) return;
    const absPath = resolveLocalPublicFile(rawUrl);
    if (!absPath) return;
    const stat = fs.statSync(absPath);
    tasks.set(rawUrl, {
      localUrl: rawUrl,
      absPath,
      kind,
      sizeBytes: stat.size,
      r2Key: buildDeterministicMigrationKey(absPath)
    });
  };

  for (const book of db.books || []) {
    registerUrl(book.coverUrl, 'image');
  }
  for (const part of db.parts || []) {
    registerUrl(part.coverUrl, 'image');
  }
  for (const track of db.audioTracks || []) {
    registerUrl(track.audioUrl, 'audio');
  }
  for (const ill of db.illustrations || []) {
    registerUrl(ill.imageUrl, 'image');
  }
  for (const ep of db.episodes || []) {
    registerUrl(ep.coverUrl, 'image');
    if (includeImages && ep.contentMarkdown) {
      const matches = ep.contentMarkdown.match(/\/images\/[^\s"')]+/g) || [];
      for (const m of matches) {
        registerUrl(m, 'image');
      }
    }
    if (includeImages && ep.contentMarkdownEn) {
      const matchesEn = ep.contentMarkdownEn.match(/\/images\/[^\s"')]+/g) || [];
      for (const m of matchesEn) {
        registerUrl(m, 'image');
      }
    }
  }

  return tasks;
}

async function runStatus(): Promise<number> {
  const db: LibraryDatabase = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  const allTasks = collectMigrationTasks(db, true);
  const audioTasks = Array.from(allTasks.values()).filter((t) => t.kind === 'audio');
  const imageTasks = Array.from(allTasks.values()).filter((t) => t.kind === 'image');

  let r2AudioCount = 0;
  let r2ImageCount = 0;
  for (const track of db.audioTracks || []) {
    if (track.audioUrl?.startsWith('http')) r2AudioCount++;
  }
  for (const ill of db.illustrations || []) {
    if (ill.imageUrl?.startsWith('http')) r2ImageCount++;
  }

  console.log('======================================================================');
  console.log(' TRẠNG THÁI KẾT NỐI CLOUDFLARE R2 CDN — THƯ VIỆN ĐỒI MƠ');
  console.log('======================================================================');
  console.log(`- Đã cấu hình đủ biến môi trường R2_* : ${isR2Configured() ? 'ĐÃ SẴN SÀNG' : 'CHƯA CẤU HÌNH (đang chạy Local public/)'}`);
  console.log(`- Bucket                              : ${process.env.R2_BUCKET_NAME || '(chưa đặt)'}`);
  console.log(`- Tên miền CDN công khai              : ${getR2PublicUrl() || '(chưa đặt)'}`);

  if (isR2Configured()) {
    const probe = await probeR2BucketHealth();
    console.log(`- Kiểm tra kết nối trực tiếp tới R2   : ${probe.ok ? 'THÀNH CÔNG (HTTP 200)' : `LỖI (${probe.error})`}`);
  } else {
    console.log('- Hướng dẫn kích hoạt                 : Điền 5 biến R2_* vào backend/.env (xem docs/handbook/DAU_NOI_CLOUDFLARE_R2_CDN.md)');
  }

  console.log('\nTHỐNG KÊ KHO MEDIA HIỆN TẠI:');
  console.log(
    `- Audio 48kHz tại Local public/audio/ : ${audioTasks.length} tệp (${fmtSize(audioTasks.reduce((s, x) => s + x.sizeBytes, 0))})`
  );
  console.log(`- Audio đang phát từ R2 CDN           : ${r2AudioCount} bản thu`);
  console.log(
    `- Tranh sách/tập tại Local public/    : ${imageTasks.length} tệp (${fmtSize(imageTasks.reduce((s, x) => s + x.sizeBytes, 0))})`
  );
  console.log(`- Tranh tập đang phát từ R2 CDN       : ${r2ImageCount} tranh`);
  console.log('======================================================================');
  return 0;
}

async function runMigrate(flags: Set<string>): Promise<number> {
  const apply = flags.has('--apply');
  const includeImages = flags.has('--include-images') || flags.has('--all-media');
  const archiveLocal = flags.has('--archive-local');

  const db: LibraryDatabase = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  const tasksMap = collectMigrationTasks(db, includeImages);
  const tasks = Array.from(tasksMap.values());
  const totalBytes = tasks.reduce((s, x) => s + x.sizeBytes, 0);

  console.log('======================================================================');
  console.log(
    apply
      ? ' DI TRÚ KHO MEDIA LÊN CLOUDFLARE R2 (CHẾ ĐỘ THỰC THI --apply)'
      : ' DI TRÚ KHO MEDIA LÊN CLOUDFLARE R2 (CHẾ ĐỘ XEM TRƯỚC --dry-run)'
  );
  console.log('======================================================================');
  console.log(`- Phạm vi di trú      : ${includeImages ? 'Audio 48kHz + Tranh sách/tập' : 'Audio 48kHz (giữ tranh tại local)'}`);
  console.log(`- Tổng số tệp cần đẩy : ${tasks.length} tệp (${fmtSize(totalBytes)})`);
  console.log(`- Rút tệp khỏi public/: ${archiveLocal ? 'CÓ (chuyển an toàn vào _archive/migrated-to-r2/)' : 'KHÔNG (giữ bản local song song)'}`);

  if (tasks.length === 0) {
    console.log('\nKhông còn tệp local nào trong phạm vi cần di trú.');
    return 0;
  }

  if (!apply) {
    const previewUrl = getR2PublicUrl() || 'https://<ten-mien-r2-cdn>';
    console.log('\nXem trước 10 tệp đầu tiên:');
    for (const t of tasks.slice(0, 10)) {
      console.log(`  [${t.kind.toUpperCase()}] ${t.localUrl} (${fmtSize(t.sizeBytes)})`);
      console.log(`       -> ${previewUrl}/${t.r2Key}`);
    }
    if (tasks.length > 10) {
      console.log(`  ... và ${tasks.length - 10} tệp khác.`);
    }
    console.log('\nKhi đã cấu hình R2_* trong backend/.env, chạy lệnh sau để thực thi:');
    console.log('  ./xuatban r2-migrate --apply --archive-local');
    return 0;
  }

  if (!isR2Configured()) {
    console.error(
      '\n[CHẶN AN TOÀN] Chưa điền đủ 5 biến R2_* (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL) trong backend/.env.'
    );
    console.error('Xem hướng dẫn chi tiết tại: docs/handbook/DAU_NOI_CLOUDFLARE_R2_CDN.md');
    return 1;
  }

  const probe = await probeR2BucketHealth();
  if (!probe.ok) {
    console.error(`\n[LỖI KẾT NỐI R2] Không thể truy cập Bucket: ${probe.error}`);
    return 1;
  }

  // 1. Backup DB before rewriting URLs
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
  const tag = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 15);
  const backupFile = path.join(BACKUPS_DIR, `library_db_backup_pre_r2_${tag}.json`);
  fs.copyFileSync(DB_PATH, backupFile);
  console.log(`\n[1/4] Đã tạo bản sao lưu an toàn: ${path.relative(REPO_ROOT, backupFile)}`);

  // 2. Upload unique physical files to R2
  const uploadedByAbsPath = new Map<string, string>();
  const urlRewriteMap = new Map<string, string>();
  let idx = 0;

  for (const t of tasks) {
    idx++;
    let publicUrl = uploadedByAbsPath.get(t.absPath);
    if (!publicUrl) {
      const ext = path.extname(t.absPath).toLowerCase();
      const mimeType = MIME_BY_EXT[ext] || (t.kind === 'audio' ? 'audio/mpeg' : 'image/jpeg');
      const buf = fs.readFileSync(t.absPath);
      const res = await uploadBufferToR2({
        buffer: buf,
        mimeType,
        kind: t.kind,
        bookSlug: 'migrated',
        fileName: path.basename(t.absPath),
        explicitKey: t.r2Key
      });
      publicUrl = res.publicUrl;
      uploadedByAbsPath.set(t.absPath, publicUrl);
      console.log(
        `  [${idx}/${tasks.length}] ${res.skippedExisting ? 'ĐÃ CÓ TRÊN R2' : 'ĐÃ TẢI LÊN  '} ${t.r2Key} (${fmtSize(t.sizeBytes)})`
      );
    }
    urlRewriteMap.set(t.localUrl, publicUrl);
  }

  // 3. Rewrite URLs in library_db.json
  for (const book of db.books || []) {
    if (book.coverUrl && urlRewriteMap.has(book.coverUrl)) {
      book.coverUrl = urlRewriteMap.get(book.coverUrl)!;
    }
  }
  for (const part of db.parts || []) {
    if (part.coverUrl && urlRewriteMap.has(part.coverUrl)) {
      part.coverUrl = urlRewriteMap.get(part.coverUrl)!;
    }
  }
  for (const track of db.audioTracks || []) {
    if (track.audioUrl && urlRewriteMap.has(track.audioUrl)) {
      track.audioUrl = urlRewriteMap.get(track.audioUrl)!;
    }
  }
  for (const ill of db.illustrations || []) {
    if (ill.imageUrl && urlRewriteMap.has(ill.imageUrl)) {
      ill.imageUrl = urlRewriteMap.get(ill.imageUrl)!;
    }
  }
  for (const ep of db.episodes || []) {
    if (ep.coverUrl && urlRewriteMap.has(ep.coverUrl)) {
      ep.coverUrl = urlRewriteMap.get(ep.coverUrl)!;
    }
    if (includeImages && ep.contentMarkdown) {
      for (const [oldUrl, newUrl] of urlRewriteMap.entries()) {
        if (oldUrl.startsWith('/images/') && ep.contentMarkdown.includes(oldUrl)) {
          ep.contentMarkdown = ep.contentMarkdown.split(oldUrl).join(newUrl);
        }
      }
    }
    if (includeImages && ep.contentMarkdownEn) {
      for (const [oldUrl, newUrl] of urlRewriteMap.entries()) {
        if (oldUrl.startsWith('/images/') && ep.contentMarkdownEn.includes(oldUrl)) {
          ep.contentMarkdownEn = ep.contentMarkdownEn.split(oldUrl).join(newUrl);
        }
      }
    }
  }

  const serializedDb = JSON.stringify(db, null, 2) + '\n';
  fs.writeFileSync(DB_PATH, serializedDb, 'utf8');
  for (const mirrorDir of [
    path.join(REPO_ROOT, 'frontend', 'data'),
    path.join(REPO_ROOT, 'backend', 'data')
  ]) {
    if (fs.existsSync(mirrorDir)) {
      const mirrorPath = path.join(mirrorDir, 'library_db.json');
      const mirrorTmp = `${mirrorPath}.tmp`;
      fs.writeFileSync(mirrorTmp, serializedDb, 'utf8');
      fs.renameSync(mirrorTmp, mirrorPath);
    }
  }
  console.log(`[3/4] Đã cập nhật ${urlRewriteMap.size} đường dẫn CDN trong data/library_db.json`);

  // 4. Optional local archival out of public/
  if (archiveLocal) {
    let movedCount = 0;
    let movedBytes = 0;
    for (const absPath of uploadedByAbsPath.keys()) {
      if (!fs.existsSync(absPath)) continue;
      const rel = path.relative(PUBLIC_DIR, absPath);
      const dest = path.join(ARCHIVE_MIGRATED_DIR, rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      movedBytes += fs.statSync(absPath).size;
      fs.renameSync(absPath, dest);
      movedCount++;
    }
    console.log(
      `[4/4] Đã rút ${movedCount} tệp (${fmtSize(movedBytes)}) khỏi public/ sang _archive/migrated-to-r2/`
    );
  } else {
    console.log('[4/4] Giữ nguyên tệp local trong public/ (thêm --archive-local khi muốn rút hẳn khỏi Git).');
  }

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
  console.error('[LỖI R2 CLI]', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
