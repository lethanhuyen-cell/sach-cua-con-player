import fs from 'fs';
import path from 'path';
import { countWords } from './markdown';

export interface AutoInterleaveIllustration {
  imageUrl: string;
  altText?: string;
  anchorText?: string;
}

export interface SanitizeEpisodeOptions {
  episodeTitle?: string;
  illustrationUrlMap?: Record<string, string>;
  autoInterleaveIllustrations?: AutoInterleaveIllustration[];
}

const FORBIDDEN_SECTION_PATTERNS: RegExp[] = [
  /k[yỷ]\s*v[ậa]t\s*(?:trong\s*)?t[úu]i\s*da/i,
  /k[yỷ]\s*v[ậa]t\s*[đd][êe]m\s*nay/i,
  /ghi\s*ch[úu]\s*cu[ốo]i\s*t[ậa]p/i,
  /b[àa]i\s*h[ọo]c\s*cu[ốo]i\s*t[ậa]p/i,
  /b[àa]i\s*h[ọo]c\s*r[úu]t\s*ra/i,
  /th[ôo]ng\s*[đd]i[ệe]p\s*cu[ốo]i\s*t[ậa]p/i,
  /\bendnote(?:box)?\b/i
];

const FORBIDDEN_LINE_START_RE =
  /^(?:#{1,6}\s*|>\s*|\*{1,2}|_{1,2}|\[)?\s*(?:k[yỷ]\s*v[ậa]t\s*(?:trong\s*)?t[úu]i\s*da|k[yỷ]\s*v[ậa]t\s*[đd][êe]m\s*nay|ghi\s*ch[úu]\s*cu[ốo]i\s*t[ậa]p|b[àa]i\s*h[ọo]c\s*cu[ốo]i\s*t[ậa]p|b[àa]i\s*h[ọo]c\s*r[úu]t\s*ra|th[ôo]ng\s*[đd]i[ệe]p\s*cu[ốo]i\s*t[ậa]p|endnote(?:box)?)\b/i;

const CAPTION_LINE_RE =
  /^(?:[*_]\s*(?:h[ìi]nh(?:\s*\d+)?|minh\s*h[ọo]a|tranh(?:\s*minh\s*h[ọo]a)?|ch[úu]\s*th[íi]ch)\s*[:.\-–—].*[*_]|(?:h[ìi]nh|minh\s*h[ọo]a|ch[úu]\s*th[íi]ch)\s*\d*\s*[:.\-–—].*)$/i;

const MC_OUTRO_FLUFF_RE =
  /^(?:ch[àa]o\s+t[ạa]m\s+bi[ệe]t\s+(?:c[áa]c\s+b[éa]|qu[ýy]\s+v[ịi]|kh[áa]n\s+gi[ảa])|h[ẹe]n\s+g[ặa]p\s+l[ạa]i\s+(?:c[áa]c\s+b[éa]|qu[ýy]\s+v[ịi]|c[áa]c\s+b[ạa]n)\s+(?:trong|ở)\s+(?:s[ốo]|t[ậa]p)\s+(?:sau|ti[ếe]p\s+theo)|c[ảa]m\s+[ơo]n\s+(?:c[áa]c\s+b[éa]|qu[ýy]\s+th[íi]nh\s+gi[ảa])\s+[đd][ãa]\s+(?:ch[úu]\s+[ýy]\s+)?l[ắa]ng\s+nghe)/i;

// Keep ❦ (\u2766) floral literary divider, strip OS pictographic emojis & variation selectors
const OS_EMOJI_RE = /[\p{Extended_Pictographic}\uFE0F\u200D]/gu;

export function stripOsEmojis(input: string): { text: string; removedCount: number } {
  if (!input) return { text: '', removedCount: 0 };
  let removedCount = 0;
  const cleaned = input.replace(OS_EMOJI_RE, (ch) => {
    if (ch === '\u2766') return ch;
    removedCount++;
    return '';
  });
  return {
    text: cleaned.replace(/[ \t]{2,}/g, ' ').trim(),
    removedCount
  };
}

export function sanitizeSubmissionTextFields(fields: {
  title: string;
  summary?: string;
  categoryTag?: string;
  partTitle?: string;
}): {
  title: string;
  summary: string;
  categoryTag: string;
  partTitle: string;
  warnings: string[];
} {
  const warnings: string[] = [];
  let totalEmojis = 0;

  const cleanField = (val: string | undefined) => {
    const res = stripOsEmojis((val || '').normalize('NFC'));
    totalEmojis += res.removedCount;
    return res.text;
  };

  const title = cleanField(fields.title);
  const summary = cleanField(fields.summary);
  const categoryTag = cleanField(fields.categoryTag);
  const partTitle = cleanField(fields.partTitle);

  if (totalEmojis > 0) {
    warnings.push(
      `Đã tự động khử trùng ${totalEmojis} biểu tượng emoji hệ điều hành ở tiêu đề/tóm tắt theo Điều 3.2 GEMINI.md.`
    );
  }

  return { title, summary, categoryTag, partTitle, warnings };
}

export function verifyConstitutionIntegrity(repoRoot?: string): {
  valid: boolean;
  error?: string;
} {
  const candidates = [
    repoRoot ? path.join(repoRoot, 'GEMINI.md') : '',
    path.resolve(process.cwd(), 'GEMINI.md'),
    path.resolve(process.cwd(), '..', 'GEMINI.md')
  ].filter(Boolean);

  for (const cand of candidates) {
    const parent = path.dirname(cand);
    const looksLikeMonorepoRoot =
      fs.existsSync(path.join(parent, 'frontend')) &&
      fs.existsSync(path.join(parent, 'backend'));

    if (fs.existsSync(cand)) {
      const content = fs.readFileSync(cand, 'utf8');
      const hasAllArticles =
        content.includes('Điều 1') &&
        content.includes('Điều 2') &&
        content.includes('Điều 3') &&
        content.includes('Điều 4');
      if (!content.trim() || !hasAllArticles) {
        return {
          valid: false,
          error:
            'Hiến pháp GEMINI.md không còn nguyên vẹn (thiếu Điều 1–4). Hệ thống tạm ngưng tiếp nhận tự động để bảo vệ Thư viện.'
        };
      }
      return { valid: true };
    }

    if (looksLikeMonorepoRoot) {
      return {
        valid: false,
        error:
          'Không tìm thấy tệp Hiến pháp GEMINI.md tại gốc dự án. Hệ thống tạm ngưng tiếp nhận tự động.'
      };
    }
  }

  // Standalone serverless deployment where GEMINI.md is outside backend root
  return { valid: true };
}

export function verifyMediaMagicBytes(
  buffer: Buffer,
  kind: 'audio' | 'image'
): { valid: boolean; error?: string } {
  if (!buffer || buffer.length < 12) {
    return { valid: false, error: 'Tệp quá nhỏ hoặc bị hỏng cấu trúc nhị phân.' };
  }

  if (kind === 'image') {
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isPng =
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a;
    const isWebp =
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP';

    if (!isJpeg && !isPng && !isWebp) {
      return {
        valid: false,
        error:
          'Chữ ký nhị phân tệp ảnh không hợp lệ (chỉ chấp nhận JPG, PNG hoặc WebP thật).'
      };
    }
    return { valid: true };
  }

  const isId3Mp3 = buffer.subarray(0, 3).toString('ascii') === 'ID3';
  const isMpegFrame = buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0;
  const isAacAdts = buffer[0] === 0xff && (buffer[1] & 0xf0) === 0xf0;
  const isMp4Ftyp = buffer.subarray(4, 8).toString('ascii') === 'ftyp';
  const isWav =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WAVE';

  if (!isId3Mp3 && !isMpegFrame && !isAacAdts && !isMp4Ftyp && !isWav) {
    return {
      valid: false,
      error:
        'Chữ ký nhị phân tệp âm thanh không hợp lệ (từ chối tệp giả mạo định dạng MP3/M4A/AAC/WAV).'
    };
  }
  return { valid: true };
}

function isSectionHeadingOrBoundary(line: string): boolean {
  const t = line.trim();
  return /^#{1,6}\s+/.test(t) || t === '---' || t === '***' || t === '* * *' || t === '❦';
}

function matchesForbiddenBlockStart(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed) return null;
  if (FORBIDDEN_LINE_START_RE.test(trimmed)) {
    return trimmed.slice(0, 80);
  }
  const cleanHeading = trimmed.replace(/^[#>*_\s\-\[]+/, '').replace(/[*_\]]+$/, '').trim();
  if (/^#{1,6}\s+/.test(trimmed) || /^[>*_]{1,2}/.test(trimmed)) {
    for (const pat of FORBIDDEN_SECTION_PATTERNS) {
      if (pat.test(cleanHeading)) {
        return cleanHeading.slice(0, 80);
      }
    }
  }
  return null;
}

function rewriteImageUrl(rawUrl: string, map: Record<string, string>): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return trimmed;
  if (map[trimmed]) return map[trimmed];

  const cleaned = trimmed.replace(/^\.\//, '');
  if (map[cleaned]) return map[cleaned];

  const baseName = path.posix.basename(cleaned.replace(/\\/g, '/'));
  if (map[baseName]) return map[baseName];

  return trimmed;
}

function interleaveIllustrationsIntoMarkdown(
  markdown: string,
  illustrations: AutoInterleaveIllustration[],
  episodeTitle: string
): string {
  const paragraphs = markdown.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  if (paragraphs.length === 0 || illustrations.length === 0) return markdown;

  const insertions = new Map<number, string[]>();
  const usedIndices = new Set<number>();

  const addInsertion = (afterIdx: number, mdLine: string) => {
    const safeIdx = Math.max(0, Math.min(paragraphs.length - 1, afterIdx));
    const bucket = insertions.get(safeIdx) || [];
    bucket.push(mdLine);
    insertions.set(safeIdx, bucket);
    usedIndices.add(safeIdx);
  };

  const remaining: { ill: AutoInterleaveIllustration; originalIndex: number }[] = [];

  illustrations.forEach((ill, idx) => {
    const alt = (ill.altText || episodeTitle || `Minh họa ${idx + 1}`).replace(/[\[\]]/g, '').trim();
    const mdLine = `![${alt}](${ill.imageUrl})`;

    const anchor = (ill.anchorText || '').normalize('NFC').trim().toLowerCase();
    if (anchor.length >= 6) {
      const matchIdx = paragraphs.findIndex((p) => {
        if (p.startsWith('#') || p.startsWith('![')) return false;
        const normP = p.normalize('NFC').toLowerCase();
        return normP.includes(anchor) || normP.includes(anchor.slice(0, 28));
      });
      if (matchIdx !== -1) {
        addInsertion(matchIdx, mdLine);
        return;
      }
    }
    remaining.push({ ill, originalIndex: idx });
  });

  if (remaining.length > 0) {
    const proseIndices = paragraphs
      .map((p, idx) => ({ p, idx }))
      .filter(({ p }) => !p.startsWith('#') && p !== '---' && p !== '***' && p !== '❦')
      .map(({ idx }) => idx);

    const pool = proseIndices.length > 0 ? proseIndices : paragraphs.map((_, idx) => idx);
    const step = pool.length / (remaining.length + 1);

    remaining.forEach(({ ill, originalIndex }, i) => {
      const alt = (ill.altText || episodeTitle || `Minh họa ${originalIndex + 1}`)
        .replace(/[\[\]]/g, '')
        .trim();
      const mdLine = `![${alt}](${ill.imageUrl})`;
      let targetPos = Math.min(pool.length - 1, Math.max(0, Math.round(step * (i + 1)) - 1));
      while (usedIndices.has(pool[targetPos]) && targetPos < pool.length - 1) {
        targetPos++;
      }
      addInsertion(pool[targetPos], mdLine);
    });
  }

  const out: string[] = [];
  paragraphs.forEach((p, idx) => {
    out.push(p);
    const extra = insertions.get(idx);
    if (extra && extra.length > 0) {
      out.push(...extra);
    }
  });

  return out.join('\n\n');
}

function stripLeadingYamlFrontmatter(input: string): {
  text: string;
  stripped: boolean;
} {
  const cleaned = input.replace(/^\uFEFF/, '');
  const fmMatch = cleaned.match(/^---\s*\n([\s\S]*?)\n---\s*(?:\n|$)/);
  if (!fmMatch) {
    return { text: cleaned, stripped: false };
  }
  // Confirm block looks like YAML metadata (key: value lines) so we never strip a prose divider
  const bodyLines = fmMatch[1]
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));
  const looksLikeYaml =
    bodyLines.length > 0 &&
    bodyLines.every((l) => /^[a-zA-Z0-9_.-]+\s*:/.test(l) || /^-\s+/.test(l));
  if (!looksLikeYaml) {
    return { text: cleaned, stripped: false };
  }
  return {
    text: cleaned.slice(fmMatch[0].length).trimStart(),
    stripped: true
  };
}

/**
 * Buồng Khử Trùng Tự Động (Auto-Gatekeeper) theo Hiến pháp GEMINI.md:
 * - Chuẩn hóa NFC 134/134 dấu tiếng Việt
 * - Gỡ sạch YAML frontmatter / metadata nội bộ đầu bản thảo
 * - Tẩy sạch 100% OS Emoji (Điều 3.2)
 * - Loại bỏ 100% "Kỷ vật trong túi da", "Ghi chú cuối tập", "Bài học rút ra" (Điều 1.1)
 * - Loại bỏ caption thừa dưới tranh minh họa (Điều 1.4)
 * - Ánh xạ URL ảnh tương đối -> URL công khai
 * - Tự động đan tranh 3:4 nếu bản thảo chữ chưa chèn ảnh
 */
export function sanitizeEpisodeMarkdown(
  rawMarkdown: string,
  opts: SanitizeEpisodeOptions = {}
): { markdown: string; warnings: string[] } {
  const warnings: string[] = [];
  const rawNormalized = (rawMarkdown || '')
    .normalize('NFC')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim();

  if (!rawNormalized) {
    return { markdown: '', warnings };
  }

  const fmResult = stripLeadingYamlFrontmatter(rawNormalized);
  if (fmResult.stripped) {
    warnings.push(
      'Đã tự động gỡ bỏ khối YAML frontmatter / metadata nội bộ ở đầu bản thảo.'
    );
  }
  const normalized = fmResult.text.trim();
  if (!normalized) {
    return { markdown: '', warnings };
  }

  const lines = normalized.split('\n');
  const keptLines: string[] = [];
  let skippingForbiddenBlock = false;
  let strippedSectionCount = 0;
  let strippedCaptionCount = 0;
  let strippedEmojiCount = 0;
  let strippedMcOutroCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const emojiClean = stripOsEmojis(lines[i]);
    strippedEmojiCount += emojiClean.removedCount;
    const line = emojiClean.text;
    const trimmed = line.trim();

    if (skippingForbiddenBlock) {
      if (isSectionHeadingOrBoundary(line) && !matchesForbiddenBlockStart(line)) {
        skippingForbiddenBlock = false;
        if (trimmed === '---' || trimmed === '***' || trimmed === '❦') {
          continue;
        }
      } else {
        continue;
      }
    }

    const forbiddenHit = matchesForbiddenBlockStart(line);
    if (forbiddenHit) {
      strippedSectionCount++;
      while (keptLines.length > 0) {
        const last = keptLines[keptLines.length - 1].trim();
        if (!last || last === '---' || last === '***' || last === '* * *' || last === '❦') {
          keptLines.pop();
        } else {
          break;
        }
      }
      skippingForbiddenBlock = true;
      continue;
    }

    // Strip MC outro fluff in the trailing half of the story
    if (
      i >= Math.floor(lines.length / 2) &&
      trimmed &&
      trimmed.length <= 160 &&
      MC_OUTRO_FLUFF_RE.test(trimmed)
    ) {
      strippedMcOutroCount++;
      continue;
    }

    const prevNonEmpty = [...keptLines].reverse().find((l) => l.trim().length > 0)?.trim() || '';
    if (
      /^!\[[^\]]*\]\([^)]+\)$/.test(prevNonEmpty) &&
      trimmed &&
      CAPTION_LINE_RE.test(trimmed)
    ) {
      strippedCaptionCount++;
      continue;
    }

    keptLines.push(line);
  }

  if (strippedEmojiCount > 0) {
    warnings.push(
      `Đã tự động khử trùng ${strippedEmojiCount} biểu tượng emoji hệ điều hành trong văn bản theo Điều 3.2 GEMINI.md.`
    );
  }
  if (strippedSectionCount > 0) {
    warnings.push(
      `Đã tự động loại bỏ ${strippedSectionCount} khối nội dung cuối tập không hợp lệ theo Điều 1.1 GEMINI.md (Kỷ vật túi da / Ghi chú cuối tập).`
    );
  }
  if (strippedMcOutroCount > 0) {
    warnings.push(
      `Đã tự động lược bỏ ${strippedMcOutroCount} câu chào kết kiểu phát thanh viên sáo rỗng.`
    );
  }
  if (strippedCaptionCount > 0) {
    warnings.push(
      `Đã tự động xóa ${strippedCaptionCount} dòng chú thích ảnh (caption) theo Điều 1.4 GEMINI.md.`
    );
  }

  let cleaned = keptLines.join('\n').replace(/\n{3,}/g, '\n\n').trim();

  const urlMap = opts.illustrationUrlMap || {};
  if (Object.keys(urlMap).length > 0) {
    cleaned = cleaned.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_m, alt, rawUrl) => {
      const nextUrl = rewriteImageUrl(String(rawUrl), urlMap);
      return `![${String(alt).trim()}](${nextUrl})`;
    });
  }

  const hasInlineImage = /!\[[^\]]*\]\([^)]+\)/.test(cleaned);
  const autoIlls = (opts.autoInterleaveIllustrations || []).filter((ill) => ill.imageUrl.trim());
  if (!hasInlineImage && autoIlls.length > 0 && countWords(cleaned) >= 120) {
    cleaned = interleaveIllustrationsIntoMarkdown(
      cleaned,
      autoIlls,
      opts.episodeTitle || 'Tranh minh họa'
    );
    warnings.push(
      `Đã tự động đan ${autoIlls.length} tranh minh họa 3:4 vào mạch đọc theo nhịp truyện.`
    );
  }

  return { markdown: cleaned, warnings };
}
