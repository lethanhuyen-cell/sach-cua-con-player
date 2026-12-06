import {
  HeadBucketCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import crypto from 'crypto';
import path from 'path';

export const MAX_AUDIO_BYTES = 60 * 1024 * 1024; // 60 MB
export const MAX_IMAGE_BYTES = 25 * 1024 * 1024; // 25 MB (chấp nhận ảnh gốc chuẩn in từ xưởng trước khi Thư viện tự thu gọn cho Web)

const ALLOWED_AUDIO_TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/aac',
  'audio/wav'
]);

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp'
]);

export function validateMediaUpload(
  kind: 'audio' | 'image',
  mimeType: string,
  fileSizeBytes: number
): { valid: boolean; error?: string } {
  if (kind === 'audio') {
    if (!ALLOWED_AUDIO_TYPES.has(mimeType.toLowerCase())) {
      return {
        valid: false,
        error: 'Định dạng âm thanh không hợp lệ. Chỉ hỗ trợ tệp MP3 hoặc M4A/AAC.'
      };
    }
    if (fileSizeBytes > MAX_AUDIO_BYTES) {
      return {
        valid: false,
        error: 'Tệp âm thanh vượt quá giới hạn tối đa 60MB/tệp.'
      };
    }
    return { valid: true };
  }

  if (!ALLOWED_IMAGE_TYPES.has(mimeType.toLowerCase())) {
    return {
      valid: false,
      error: 'Định dạng hình ảnh không hợp lệ. Chỉ hỗ trợ JPG, PNG hoặc WebP.'
    };
  }
  if (fileSizeBytes > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: 'Hình ảnh nguồn vượt quá giới hạn tối đa 25MB/tệp.'
    };
  }
  return { valid: true };
}

export function getR2PublicUrl(): string | undefined {
  const val = (process.env.R2_PUBLIC_URL || process.env.NEXT_PUBLIC_R2_PUBLIC_URL || '').trim();
  return val ? val.replace(/\/$/, '') : undefined;
}

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID?.trim() &&
      process.env.R2_ACCESS_KEY_ID?.trim() &&
      process.env.R2_SECRET_ACCESS_KEY?.trim() &&
      process.env.R2_BUCKET_NAME?.trim() &&
      getR2PublicUrl()
  );
}

export function createR2Client(): S3Client {
  return new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID!.trim()}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!.trim(),
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!.trim()
    }
  });
}

function sanitizeStem(fileName: string, fallbackPrefix: string): string {
  const ext = path.extname(fileName);
  const raw = path.basename(fileName, ext);
  return (
    raw
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .replace(/[^a-zA-Z0-9._-]+/g, '_')
      .replace(/^_+|_+$/g, '') || `${fallbackPrefix}_${Date.now()}`
  );
}

export function buildR2ObjectKey(params: {
  kind: 'audio' | 'image';
  bookSlug: string;
  episodeCode?: string;
  role?: string;
  fileName: string;
  sha256?: string;
}): string {
  const ext = (params.fileName.split('.').pop() || (params.kind === 'audio' ? 'mp3' : 'jpg'))
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const safeBook = (params.bookSlug || 'general').replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  const safeEp =
    (params.episodeCode || '01').replace(/[^a-z0-9_-]/gi, '').toLowerCase() || '01';
  const hash8 = params.sha256
    ? params.sha256.slice(0, 8)
    : crypto.randomBytes(4).toString('hex');

  if (params.kind === 'audio') {
    const stem = sanitizeStem(params.fileName, 'audio');
    return `audio/${safeBook}/${stem}-${hash8}.${ext}`;
  }
  if (params.role === 'book_cover') {
    return `images/books/${safeBook}-cover-${hash8}.${ext}`;
  }
  const stem = sanitizeStem(params.fileName, 'image');
  return `images/episodes/${safeBook}/${safeEp}/${stem}-${hash8}.${ext}`;
}

export async function createR2PresignedUpload(params: {
  kind: 'audio' | 'image';
  bookSlug: string;
  episodeCode?: string;
  role?: string;
  fileName: string;
  mimeType: string;
}): Promise<{ uploadUrl: string; publicUrl: string; key: string }> {
  const key = buildR2ObjectKey({
    kind: params.kind,
    bookSlug: params.bookSlug,
    episodeCode: params.episodeCode,
    role: params.role,
    fileName: params.fileName
  });

  const client = createR2Client();
  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME!.trim(),
    Key: key,
    ContentType: params.mimeType,
    CacheControl: 'public, max-age=31536000, immutable'
  });

  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 900 });
  const basePublic = getR2PublicUrl()!;
  return {
    uploadUrl,
    publicUrl: `${basePublic}/${key}`,
    key
  };
}

export async function uploadBufferToR2(params: {
  buffer: Buffer;
  mimeType: string;
  kind: 'audio' | 'image';
  bookSlug: string;
  episodeCode?: string;
  role?: string;
  fileName: string;
  explicitKey?: string;
}): Promise<{ publicUrl: string; key: string; sha256: string; skippedExisting: boolean }> {
  const sha256 = crypto.createHash('sha256').update(params.buffer).digest('hex');
  const key =
    params.explicitKey ||
    buildR2ObjectKey({
      kind: params.kind,
      bookSlug: params.bookSlug,
      episodeCode: params.episodeCode,
      role: params.role,
      fileName: params.fileName,
      sha256
    });

  const bucket = process.env.R2_BUCKET_NAME!.trim();
  const client = createR2Client();
  let skippedExisting = false;

  try {
    const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    if (head.ContentLength === params.buffer.byteLength) {
      skippedExisting = true;
    }
  } catch {
    // Object does not exist yet — proceed to upload
  }

  if (!skippedExisting) {
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: params.buffer,
        ContentType: params.mimeType,
        CacheControl: 'public, max-age=31536000, immutable'
      })
    );
  }

  return {
    publicUrl: `${getR2PublicUrl()!}/${key}`,
    key,
    sha256,
    skippedExisting
  };
}

export async function probeR2BucketHealth(): Promise<{ ok: boolean; error?: string }> {
  if (!isR2Configured()) {
    return { ok: false, error: 'Chưa khai báo đủ 5 biến môi trường R2_* trong backend/.env.' };
  }
  try {
    const client = createR2Client();
    await client.send(new HeadBucketCommand({ Bucket: process.env.R2_BUCKET_NAME!.trim() }));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err)
    };
  }
}
