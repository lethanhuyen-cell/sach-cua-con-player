import { BookPreset, CoverFocalPoint, StoryLanguageCode, VoiceProfile } from './types';

export function detectVoiceLanguage(
  vp: Pick<VoiceProfile, 'voiceKey' | 'displayName' | 'narratorName' | 'notes'> | null | undefined
): StoryLanguageCode {
  if (!vp) return 'vi';
  const key = (vp.voiceKey || '').normalize('NFC').toLowerCase().replace(/-/g, '_');
  if (key.startsWith('en_')) return 'en';
  const disp = (vp.displayName || '').normalize('NFC').trim().toLowerCase();
  if (disp.startsWith('english')) return 'en';
  return 'vi';
}

function detectVoiceGender(
  vp: Pick<VoiceProfile, 'voiceKey' | 'displayName' | 'narratorName' | 'notes'>
): 'female' | 'male' | 'neutral' {
  const key = (vp.voiceKey || '').normalize('NFC').toLowerCase().replace(/-/g, '_');
  const text = `${vp.displayName || ''} ${vp.narratorName || ''} ${vp.notes || ''}`
    .normalize('NFC')
    .toLowerCase();

  if (
    key.startsWith('female') ||
    key === 'en_american_bella' ||
    key === 'en_british_emma' ||
    key.includes('_nu_') ||
    /\bnữ\b/.test(text) ||
    text.includes('giọng đọc nữ') ||
    text.includes('giọng nữ')
  ) {
    return 'female';
  }
  if (
    key.startsWith('male') ||
    key === 'en_british_george' ||
    key.includes('thien_minh') ||
    key.includes('_nam_') ||
    /\bnam\b/.test(text) ||
    text.includes('giọng đọc nam') ||
    text.includes('giọng nam') ||
    text.includes('trầm ấm') ||
    text.includes('giáo sư')
  ) {
    return 'male';
  }
  return 'neutral';
}

export function formatReaderVoiceLabel(
  vp: Pick<VoiceProfile, 'voiceKey' | 'displayName' | 'narratorName' | 'notes'> | null | undefined,
  allVoices?: Pick<VoiceProfile, 'voiceKey' | 'displayName' | 'narratorName' | 'notes'>[]
): string {
  if (!vp) return 'Giọng đọc';
  const key = (vp.voiceKey || '').normalize('NFC').toLowerCase().replace(/-/g, '_');
  const lang = detectVoiceLanguage(vp);
  if (lang === 'en') {
    if (key === 'en_british_george') return 'English · British Classic (George)';
    if (key === 'en_british_emma') return 'English · British Classic (Emma)';
    if (key === 'en_american_bella') return 'English · American Warm (Bella)';
    return (vp.displayName || '').trim() || 'English';
  }

  const hasEnglishSibling = Boolean(
    allVoices && allVoices.some((item) => detectVoiceLanguage(item) === 'en')
  );
  if (hasEnglishSibling) {
    if (key === 'male_thien_tam_duc') return 'Tiếng Việt · Chú Thiền Tâm Đức';
    if (key === 'female_my_duyen') return 'Tiếng Việt · Cô Mỹ Duyên';
    if (key === 'female_quynh_anh') return 'Tiếng Việt · Cô Quỳnh Anh';
    const narrator = (vp.narratorName || '').trim();
    if (narrator) return `Tiếng Việt · ${narrator}`;
  }

  const gender = detectVoiceGender(vp);
  const baseLabel =
    gender === 'female' ? 'Giọng Nữ' : gender === 'male' ? 'Giọng Nam' : 'Giọng đọc';

  let numberedLabel = baseLabel;
  if (allVoices && allVoices.length > 1) {
    const sameLangSameGender = allVoices.filter(
      (item) => detectVoiceLanguage(item) === 'vi' && detectVoiceGender(item) === gender
    );
    if (sameLangSameGender.length > 1) {
      const idx = sameLangSameGender.findIndex((item) => item.voiceKey === vp.voiceKey);
      if (idx >= 0) {
        numberedLabel = `${baseLabel} ${idx + 1}`;
      }
    }
  }
  return hasEnglishSibling ? `Tiếng Việt · ${numberedLabel}` : numberedLabel;
}

export interface PresetStyle {
  key: BookPreset;
  label: string;
  dayWash: string;
  nightWash: string;
  dayAccent: string;
  nightAccent: string;
}

export const BOOK_PRESETS: Record<BookPreset, PresetStyle> = {
  moss: {
    key: 'moss',
    label: 'Rêu Sồi',
    dayWash: '#EAEFE8',
    nightWash: '#17211B',
    dayAccent: '#354F3E',
    nightAccent: '#89A892'
  },
  ochre: {
    key: 'ochre',
    label: 'Hoàng Thổ Ấm',
    dayWash: '#F4ECDD',
    nightWash: '#241E15',
    dayAccent: '#8A632D',
    nightAccent: '#D6A14E'
  },
  rosewood: {
    key: 'rosewood',
    label: 'Gỗ Hồng',
    dayWash: '#F2E7E3',
    nightWash: '#261A18',
    dayAccent: '#914D41',
    nightAccent: '#CE7E6F'
  },
  lavender: {
    key: 'lavender',
    label: 'Hoa Chuông Tím',
    dayWash: '#ECEAF1',
    nightWash: '#1E1D27',
    dayAccent: '#585270',
    nightAccent: '#A69EC2'
  }
};

export function focalPointClass(focal: CoverFocalPoint): string {
  if (focal === 'top') return 'object-top';
  if (focal === 'bottom') return 'object-bottom';
  return 'object-center';
}

export function formatDurationShort(seconds: number): string {
  if (!seconds || seconds <= 0) return '0 phút';
  const mins = Math.max(1, Math.round(seconds / 60));
  return `${mins} phút`;
}

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function estimateReadingMinutes(wordCount: number): string {
  const mins = Math.max(1, Math.round((wordCount || 0) / 160));
  return `~${mins} phút đọc`;
}

export function isEpisodeReadingOnly(ep: {
  isTextOnly: boolean;
  audioTracks: unknown[];
}): boolean {
  return Boolean(ep.isTextOnly || !ep.audioTracks || ep.audioTracks.length === 0);
}

export function getEpisodeDurationLabel(
  ep: {
    isTextOnly: boolean;
    wordCount: number;
    audioTracks: { durationSeconds: number }[];
  },
  opts?: { prefixTextOnly?: boolean; preferredDurationSeconds?: number }
): string {
  if (isEpisodeReadingOnly(ep)) {
    const readingText = estimateReadingMinutes(ep.wordCount);
    return opts?.prefixTextOnly ? `Chỉ đọc chữ · ${readingText}` : readingText;
  }
  const sec = opts?.preferredDurationSeconds || ep.audioTracks[0]?.durationSeconds || 0;
  if (sec > 0) {
    return formatDurationShort(sec);
  }
  const readingText = estimateReadingMinutes(ep.wordCount);
  return opts?.prefixTextOnly ? `Chỉ đọc chữ · ${readingText}` : readingText;
}

export function formatRelativePublishDate(isoDate: string | null | undefined): string {
  if (!isoDate) return 'Mới cập nhật';
  const ts = Date.parse(isoDate);
  if (!Number.isFinite(ts)) return 'Mới cập nhật';

  const diffMs = Math.max(0, Date.now() - ts);
  const diffDays = Math.floor(diffMs / (24 * 3600 * 1000));
  if (diffDays === 0) return 'Hôm nay';
  if (diffDays === 1) return 'Hôm qua';
  if (diffDays < 7) return `${diffDays} ngày trước`;

  const d = new Date(ts);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}
