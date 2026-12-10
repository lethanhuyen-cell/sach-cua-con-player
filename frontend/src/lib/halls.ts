import { Book, BookPreset, ClassicShelfKind, HydratedBook, LibraryLineKind } from './types';
import { AudienceFilterKey, getBookLineByCode, matchesAudienceFilter } from './knowledge';

export type ThematicHallSlug =
  | 'thien-nhien-vu-tru'
  | 'dong-chay-nhan-loai'
  | 'the-gioi-hom-nay'
  | 'hieu-minh-truong-thanh'
  | 'doi-song-thuc-hanh'
  | 'tu-duy-triet-hoc'
  | 'van-chuong-nghe-thuat'
  | 'giai-tri-ky-thu';

export const NEW_ARRIVALS_HALL_SLUG = 'moi-len-ke' as const;

export type LibraryHallSlug = typeof NEW_ARRIVALS_HALL_SLUG | ThematicHallSlug;

export interface LibraryHallDefinition {
  slug: LibraryHallSlug;
  title: string;
  shortTitle: string;
  epigraph: string;
  preset: BookPreset;
  dayHeroUrl: string;
  nightHeroUrl: string;
  kind: 'thematic' | 'new_arrivals';
}

export interface ThematicHallDefinition extends LibraryHallDefinition {
  slug: ThematicHallSlug;
  kind: 'thematic';
}

export const FOYER_HERO_ART = {
  day: '/images/home/foyer-day.jpg',
  night: '/images/home/foyer-night.jpg'
} as const;

export const THEMATIC_HALLS: ThematicHallDefinition[] = [
  {
    slug: 'thien-nhien-vu-tru',
    title: 'Kệ Thiên nhiên & Vũ trụ',
    shortTitle: 'Thiên nhiên & Vũ trụ',
    epigraph: 'Vũ trụ, Trái Đất, muôn loài, khám phá khoa học',
    preset: 'moss',
    dayHeroUrl: '/images/halls/thien-nhien-vu-tru-day.jpg?v=folio2',
    nightHeroUrl: '/images/halls/thien-nhien-vu-tru-night.jpg?v=folio2',
    kind: 'thematic'
  },
  {
    slug: 'dong-chay-nhan-loai',
    title: 'Kệ Dòng chảy Nhân loại',
    shortTitle: 'Dòng chảy Nhân loại',
    epigraph: 'Văn minh, lịch sử, Đất Việt, người mở đường',
    preset: 'ochre',
    dayHeroUrl: '/images/halls/dong-chay-nhan-loai-day.jpg?v=folio2',
    nightHeroUrl: '/images/halls/dong-chay-nhan-loai-night.jpg?v=folio2',
    kind: 'thematic'
  },
  {
    slug: 'the-gioi-hom-nay',
    title: 'Kệ Thế giới Hôm nay',
    shortTitle: 'Thế giới Hôm nay',
    epigraph: 'Thế giới số, kinh tế, luật lệ, nghề nghiệp',
    preset: 'ochre',
    dayHeroUrl: '/images/halls/the-gioi-hom-nay-day.jpg?v=folio2',
    nightHeroUrl: '/images/halls/the-gioi-hom-nay-night.jpg?v=folio2',
    kind: 'thematic'
  },
  {
    slug: 'hieu-minh-truong-thanh',
    title: 'Kệ Hiểu mình & Trưởng thành',
    shortTitle: 'Hiểu mình & Trưởng thành',
    epigraph: 'Cơ thể, nội tâm, tình bạn, nghệ thuật tự chủ',
    preset: 'rosewood',
    dayHeroUrl: '/images/halls/hieu-minh-truong-thanh-day.jpg?v=folio2',
    nightHeroUrl: '/images/halls/hieu-minh-truong-thanh-night.jpg?v=folio2',
    kind: 'thematic'
  },
  {
    slug: 'doi-song-thuc-hanh',
    title: 'Kệ Đời sống & Thực hành',
    shortTitle: 'Đời sống & Thực hành',
    epigraph: 'Ẩm thực, nếp nhà, sáng tạo thủ công, an toàn sống',
    preset: 'ochre',
    dayHeroUrl: '/images/halls/doi-song-thuc-hanh-day.jpg?v=folio2',
    nightHeroUrl: '/images/halls/doi-song-thuc-hanh-night.jpg?v=folio2',
    kind: 'thematic'
  },
  {
    slug: 'tu-duy-triet-hoc',
    title: 'Kệ Tư duy & Triết học',
    shortTitle: 'Tư duy & Triết học',
    epigraph: 'Câu hỏi lớn, tư duy phản biện, xác suất, nhân sinh',
    preset: 'lavender',
    dayHeroUrl: '/images/halls/tu-duy-triet-hoc-day.jpg?v=folio2',
    nightHeroUrl: '/images/halls/tu-duy-triet-hoc-night.jpg?v=folio2',
    kind: 'thematic'
  },
  {
    slug: 'van-chuong-nghe-thuat',
    title: 'Kệ Văn chương & Nghệ thuật',
    shortTitle: 'Văn chương & Nghệ thuật',
    epigraph: 'Thần thoại, kinh điển, tiếng Việt, âm nhạc, cái đẹp',
    preset: 'lavender',
    dayHeroUrl: '/images/halls/van-chuong-nghe-thuat-day.jpg?v=folio2',
    nightHeroUrl: '/images/halls/van-chuong-nghe-thuat-night.jpg?v=folio2',
    kind: 'thematic'
  },
  {
    slug: 'giai-tri-ky-thu',
    title: 'Kệ Giải trí & Kỳ thú',
    shortTitle: 'Giải trí & Kỳ thú',
    epigraph: 'Chuyện cười, trinh thám, chòm sao, chuyện lạ có thật',
    preset: 'rosewood',
    dayHeroUrl: '/images/halls/giai-tri-ky-thu-day.jpg?v=folio2',
    nightHeroUrl: '/images/halls/giai-tri-ky-thu-night.jpg?v=folio2',
    kind: 'thematic'
  }
];

export const NEW_ARRIVALS_HALL: LibraryHallDefinition = {
  slug: NEW_ARRIVALS_HALL_SLUG,
  title: 'Kệ Mới lên kệ',
  shortTitle: 'Mới lên kệ',
  epigraph: 'Sách và tập nghe vừa cập nhật',
  preset: 'ochre',
  dayHeroUrl: '/images/halls/moi-len-ke-day.jpg',
  nightHeroUrl: '/images/halls/moi-len-ke-night.jpg',
  kind: 'new_arrivals'
};

export const LIBRARY_HALLS: LibraryHallDefinition[] = [NEW_ARRIVALS_HALL, ...THEMATIC_HALLS];

export function isNewArrivalsHallSlug(slug: string): boolean {
  return slug === NEW_ARRIVALS_HALL_SLUG;
}

const LEGACY_SLUG_MAP: Record<string, LibraryHallSlug> = {
  'co-the-ban-se-thich': NEW_ARRIVALS_HALL_SLUG,
  'sach-moi-len-ke': NEW_ARRIVALS_HALL_SLUG,
  'thien-nhien-ky-thu': 'thien-nhien-vu-tru',
  'khoa-hoc-tu-nhien': 'thien-nhien-vu-tru',
  'chuyen-xua-va-the-gioi': 'dong-chay-nhan-loai',
  'lich-su-van-hoa': 'dong-chay-nhan-loai',
  'lon-len-moi-ngay': 'hieu-minh-truong-thanh',
  'ky-nang-lon-khon': 'hieu-minh-truong-thanh',
  'am-thuc-nep-nha': 'doi-song-thuc-hanh',
  'vuon-tri-tue': 'tu-duy-triet-hoc',
  'van-hoc-dong-thoai': 'van-chuong-nghe-thuat',
  'nghe-thuat-tho-nhac': 'van-chuong-nghe-thuat'
};

export function getHallBySlug(slug: string): LibraryHallDefinition | undefined {
  return LIBRARY_HALLS.find((h) => h.slug === slug);
}

export function getThematicHallBySlug(slug: string): ThematicHallDefinition | undefined {
  return THEMATIC_HALLS.find((h) => h.slug === slug);
}

export function resolveLegacyHallSlug(slug: string): LibraryHallSlug | undefined {
  return LEGACY_SLUG_MAP[slug];
}

const LEGACY_HALL_PREFIXES: Record<ThematicHallSlug, string[]> = {
  'thien-nhien-vu-tru': [
    'thiên nhiên & vũ trụ',
    'kệ thiên nhiên & vũ trụ',
    'thiên nhiên kỳ thú',
    'kệ thiên nhiên kỳ thú',
    'gian thiên nhiên kỳ thú',
    'khoa học & tự nhiên',
    'kệ khoa học & tự nhiên'
  ],
  'dong-chay-nhan-loai': [
    'dòng chảy nhân loại',
    'kệ dòng chảy nhân loại',
    'chuyện xưa và thế giới',
    'kệ chuyện xưa và thế giới',
    'gian chuyện xưa và thế giới',
    'lịch sử & văn hóa',
    'kệ lịch sử & văn hóa'
  ],
  'the-gioi-hom-nay': [
    'thế giới hôm nay',
    'kệ thế giới hôm nay',
    'gian thế giới hôm nay',
    'kinh tế & công nghệ',
    'phát minh & công nghệ'
  ],
  'hieu-minh-truong-thanh': [
    'hiểu mình & trưởng thành',
    'kệ hiểu mình & trưởng thành',
    'lớn lên mỗi ngày',
    'kệ lớn lên mỗi ngày',
    'gian lớn lên mỗi ngày',
    'kỹ năng sống',
    'kỹ năng & lớn khôn',
    'kệ kỹ năng sống'
  ],
  'doi-song-thuc-hanh': [
    'đời sống & thực hành',
    'kệ đời sống & thực hành',
    'đời sống & sáng tạo',
    'ẩm thực & nếp nhà',
    'gian ẩm thực & nếp nhà',
    'kệ ẩm thực & nếp nhà'
  ],
  'tu-duy-triet-hoc': [
    'tư duy & triết học',
    'kệ tư duy & triết học',
    'triết học & tư duy',
    'vườn trí tuệ',
    'kệ vườn trí tuệ'
  ],
  'van-chuong-nghe-thuat': [
    'văn chương & nghệ thuật',
    'kệ văn chương & nghệ thuật',
    'văn học',
    'văn học & đồng thoại',
    'gian văn học',
    'kệ văn học',
    'nghệ thuật',
    'nghệ thuật & thơ nhạc',
    'gian nghệ thuật',
    'kệ nghệ thuật'
  ],
  'giai-tri-ky-thu': [
    'giải trí & kỳ thú',
    'kệ giải trí & kỳ thú',
    'thư giãn & kỳ thú',
    'chuyện cười & kỳ thú'
  ]
};

function matchHallPrefix(raw: string): ThematicHallDefinition | undefined {
  const norm = raw.normalize('NFC').trim().toLowerCase();
  if (!norm) return undefined;
  for (const h of THEMATIC_HALLS) {
    const aliases = LEGACY_HALL_PREFIXES[h.slug] || [];
    if (
      norm === h.shortTitle.toLowerCase() ||
      norm === h.title.toLowerCase() ||
      aliases.includes(norm)
    ) {
      return h;
    }
  }
  return undefined;
}

/**
 * Tự động ánh xạ mỗi Bộ sách vào 1 trong 8 Kệ Toàn Diện.
 */
export function resolveBookHall(
  book: Pick<Book, 'genreTag' | 'title' | 'subtitle'> & Partial<Pick<Book, 'knowledgeMeta'>>
): ThematicHallDefinition {
  if (book.knowledgeMeta?.primaryLine) {
    const lineDef = getBookLineByCode(book.knowledgeMeta.primaryLine);
    const hallFromLine = lineDef
      ? THEMATIC_HALLS.find((h) => h.slug === lineDef.defaultHallSlug)
      : undefined;
    if (hallFromLine) return hallFromLine;
  }

  const genreNorm = (book.genreTag || '').normalize('NFC').trim();
  const mainSegment = genreNorm.split('·')[0].split('+')[0].trim();
  const matchedMain = matchHallPrefix(mainSegment);
  if (matchedMain) return matchedMain;

  const genreLower = genreNorm.toLowerCase();
  for (const h of THEMATIC_HALLS) {
    if (genreLower.startsWith(h.shortTitle.toLowerCase())) {
      return h;
    }
  }

  const hay = `${book.genreTag || ''} ${book.subtitle || ''} ${book.title || ''}`
    .normalize('NFC')
    .toLowerCase();

  if (
    hay.includes('hài hước') ||
    hay.includes('chuyện cười') ||
    hay.includes('trinh thám') ||
    hay.includes('chòm sao') ||
    hay.includes('hoàng đạo') ||
    hay.includes('cung mệnh') ||
    hay.includes('chuyện lạ') ||
    hay.includes('giải trí')
  ) {
    return THEMATIC_HALLS[7];
  }

  if (
    hay.includes('ẩm thực') ||
    hay.includes('bếp') ||
    hay.includes('nếp nhà') ||
    hay.includes('ăn vụng') ||
    hay.includes('món ăn') ||
    hay.includes('thực hành') ||
    hay.includes('thủ công') ||
    hay.includes('sinh tồn')
  ) {
    return THEMATIC_HALLS[4];
  }

  if (
    hay.includes('triết học') ||
    hay.includes('tư duy') ||
    hay.includes('phản biện') ||
    hay.includes('ngụy biện') ||
    hay.includes('xác suất') ||
    hay.includes('chuyện để nghĩ')
  ) {
    return THEMATIC_HALLS[5];
  }

  if (
    hay.includes('thiên nhiên') ||
    hay.includes('khoa học') ||
    hay.includes('tự nhiên') ||
    hay.includes('sinh học') ||
    hay.includes('vũ trụ') ||
    hay.includes('bầu trời') ||
    hay.includes('trái đất') ||
    hay.includes('muôn loài')
  ) {
    return THEMATIC_HALLS[0];
  }

  if (
    hay.includes('dòng chảy') ||
    hay.includes('chuyện xưa') ||
    hay.includes('lịch sử') ||
    hay.includes('văn minh') ||
    hay.includes('đất việt') ||
    hay.includes('việt nam') ||
    hay.includes('danh nhân') ||
    hay.includes('mở đường')
  ) {
    return THEMATIC_HALLS[1];
  }

  if (
    hay.includes('thế giới hôm nay') ||
    hay.includes('thông tin') ||
    hay.includes('thuật toán') ||
    hay.includes('kinh tế') ||
    hay.includes('xã hội') ||
    hay.includes('pháp luật') ||
    hay.includes('công nghệ')
  ) {
    return THEMATIC_HALLS[2];
  }

  if (
    hay.includes('hiểu mình') ||
    hay.includes('trưởng thành') ||
    hay.includes('lớn lên') ||
    hay.includes('cơ thể') ||
    hay.includes('dậy thì') ||
    hay.includes('cảm xúc') ||
    hay.includes('tình bạn') ||
    hay.includes('tự chủ')
  ) {
    return THEMATIC_HALLS[3];
  }

  return THEMATIC_HALLS[6];
}

export function parseAdminHallGenre(genreTag: string): {
  hallSlug: ThematicHallSlug;
  secondaryHallSlug: ThematicHallSlug | null;
  subTag: string;
} {
  const norm = (genreTag || '').normalize('NFC').trim();
  const sepIdx = norm.indexOf('·');
  const headPart = sepIdx !== -1 ? norm.slice(0, sepIdx).trim() : norm;
  const tailSubTag = sepIdx !== -1 ? norm.slice(sepIdx + 1).trim() : '';

  const plusSegments = headPart
    .split('+')
    .map((s) => s.trim())
    .filter(Boolean);

  const primaryHall = resolveBookHall({
    genreTag: plusSegments[0] || norm,
    title: '',
    subtitle: ''
  });

  let secondaryHall: ThematicHallDefinition | undefined;
  if (plusSegments.length > 1) {
    const candidate = matchHallPrefix(plusSegments[1]);
    if (candidate && candidate.slug !== primaryHall.slug) {
      secondaryHall = candidate;
    }
  }

  const matchedFirst = plusSegments[0] ? matchHallPrefix(plusSegments[0]) : undefined;
  const subTag = tailSubTag || (matchedFirst ? '' : norm);

  return {
    hallSlug: primaryHall.slug,
    secondaryHallSlug: secondaryHall ? secondaryHall.slug : null,
    subTag
  };
}

export function formatAdminHallGenre(
  hallSlug: LibraryHallSlug,
  subTag: string,
  secondaryHallSlug?: LibraryHallSlug | null
): string {
  const hall = THEMATIC_HALLS.find((h) => h.slug === hallSlug) || THEMATIC_HALLS[0];
  const secondary =
    secondaryHallSlug && secondaryHallSlug !== hall.slug
      ? THEMATIC_HALLS.find((h) => h.slug === secondaryHallSlug)
      : undefined;
  const baseLabel = secondary ? `${hall.shortTitle} + ${secondary.shortTitle}` : hall.shortTitle;

  const cleanSub = subTag.trim();
  const aliases = LEGACY_HALL_PREFIXES[hall.slug] || [hall.shortTitle.toLowerCase()];
  if (!cleanSub || aliases.includes(cleanSub.toLowerCase())) {
    return baseLabel;
  }
  return `${baseLabel} · ${cleanSub}`;
}

export function resolveBookHalls(
  book: Pick<Book, 'genreTag' | 'title' | 'subtitle'> & Partial<Pick<Book, 'knowledgeMeta'>>
): ThematicHallDefinition[] {
  const parsed = parseAdminHallGenre(book.genreTag || '');
  const primary = resolveBookHall(book);
  const halls: ThematicHallDefinition[] = [primary];

  if (parsed.secondaryHallSlug && parsed.secondaryHallSlug !== primary.slug) {
    const secondary = THEMATIC_HALLS.find((h) => h.slug === parsed.secondaryHallSlug);
    if (secondary) halls.push(secondary);
  } else if (book.knowledgeMeta?.secondaryLines && book.knowledgeMeta.secondaryLines.length > 0) {
    for (const secCode of book.knowledgeMeta.secondaryLines) {
      const lineDef = getBookLineByCode(secCode);
      const secHall = lineDef
        ? THEMATIC_HALLS.find((h) => h.slug === lineDef.defaultHallSlug)
        : undefined;
      if (secHall && !halls.some((h) => h.slug === secHall.slug)) {
        halls.push(secHall);
        break;
      }
    }
  }
  return halls;
}

export function formatBookDisplayGenre(
  book: Pick<Book, 'genreTag' | 'title' | 'subtitle'> & Partial<Pick<Book, 'knowledgeMeta'>>
): string {
  const halls = resolveBookHalls(book);
  if (book.knowledgeMeta?.primaryLine) {
    const primaryLine = getBookLineByCode(book.knowledgeMeta.primaryLine);
    if (primaryLine) {
      return `${halls[0].shortTitle} · ${primaryLine.title}`;
    }
  }
  if (halls.length >= 2) {
    return `${halls[0].shortTitle} · ${halls[1].shortTitle}`;
  }
  return halls[0].shortTitle;
}

export function bookHasPublishedAudio(book: Pick<HydratedBook, 'episodes'>): boolean {
  return book.episodes.some((ep) => !ep.isTextOnly && ep.audioTracks && ep.audioTracks.length > 0);
}

/**
 * Sắp xếp chuẩn Audio-first: ưu tiên bộ có Audio -> bộ đã có tập -> bộ đã có bìa -> bộ khung quy hoạch.
 */
export function sortBooksAudioFirst<
  T extends Pick<HydratedBook, 'episodes' | 'sortOrder'> & Partial<Pick<HydratedBook, 'coverUrl'>>
>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    const aAudio = bookHasPublishedAudio(a) ? 1 : 0;
    const bAudio = bookHasPublishedAudio(b) ? 1 : 0;
    if (bAudio !== aAudio) return bAudio - aAudio;
    const aEps = a.episodes.length > 0 ? 1 : 0;
    const bEps = b.episodes.length > 0 ? 1 : 0;
    if (bEps !== aEps) return bEps - aEps;
    const aCover = Boolean(a.coverUrl) ? 1 : 0;
    const bCover = Boolean(b.coverUrl) ? 1 : 0;
    if (bCover !== aCover) return bCover - aCover;
    return a.sortOrder - b.sortOrder;
  });
}

export function isBookPurelyPlanned(
  book: Pick<HydratedBook, 'episodes' | 'parts' | 'coverUrl'>
): boolean {
  return (
    book.episodes.length === 0 &&
    !book.coverUrl &&
    !book.parts.some((p) => (p.plannedEpisodes || []).length > 0)
  );
}

export function formatBookCompactEyebrow(
  book: Pick<Book, 'genreTag' | 'title' | 'subtitle' | 'ageRange'> &
    Partial<Pick<Book, 'knowledgeMeta'>>
): string {
  const halls = resolveBookHalls(book);
  const hallLabel = halls[0]?.shortTitle || 'Đồi Mơ';
  const age = (book.ageRange || '').trim();
  return age ? `${age} · ${hallLabel}` : hallLabel;
}

export function formatBookAvailabilityLabel(
  book: Pick<HydratedBook, 'episodes' | 'parts'>,
  completedAudioCount = 0
): string {
  if (bookHasPublishedAudio(book)) {
    const audioCount = book.episodes.filter(
      (ep) => !ep.isTextOnly && ep.audioTracks && ep.audioTracks.length > 0
    ).length;
    if (completedAudioCount > 0) {
      return `${completedAudioCount}/${audioCount} tập đã nghe`;
    }
    if (book.episodes.length > audioCount) {
      return `${audioCount} tập nghe · ${book.episodes.length} tập`;
    }
    return `${audioCount} tập nghe`;
  }
  if (book.episodes.length > 0) {
    return `${book.episodes.length} tập đọc`;
  }
  const plannedTotal = book.parts.reduce(
    (sum, p) => sum + (p.plannedEpisodes?.length || 0),
    0
  );
  if (plannedTotal > 0) {
    return `Đề cương ${plannedTotal} tập`;
  }
  return 'Dự kiến biên tập';
}

export function formatCompactBookStatus(
  book: Pick<HydratedBook, 'episodes'>,
  completedAudioCount = 0
): { label: string; isUpcoming: boolean } {
  if (bookHasPublishedAudio(book)) {
    const audioCount = book.episodes.filter(
      (ep) => !ep.isTextOnly && ep.audioTracks && ep.audioTracks.length > 0
    ).length;
    if (completedAudioCount > 0) {
      return {
        label: `Đã nghe ${completedAudioCount}/${audioCount} tập`,
        isUpcoming: false
      };
    }
    return {
      label: `${audioCount} tập nghe`,
      isUpcoming: false
    };
  }
  if (book.episodes.length > 0) {
    return {
      label: `${book.episodes.length} tập đọc`,
      isUpcoming: false
    };
  }
  return {
    label: 'Đang biên tập',
    isUpcoming: true
  };
}

export type LibraryLineFilterKey = 'ALL' | LibraryLineKind;

export const LIBRARY_LINE_FILTER_PILLS: {
  key: LibraryLineFilterKey;
  label: string;
  shortLabel: string;
}[] = [
  { key: 'ALL', label: 'Tất cả dòng sách', shortLabel: 'Tất cả' },
  { key: 'original', label: 'Sách Đồi Mơ', shortLabel: 'Sách Đồi Mơ' },
  { key: 'curated', label: 'Đồi Mơ Giới thiệu', shortLabel: 'Đồi Mơ giới thiệu' }
];

export interface HallLineSectionDefinition {
  key: LibraryLineKind;
  sectionId: string;
  orderLabel: string;
  title: string;
  shortTitle: string;
  subtitle: string;
}

export const HALL_LINE_SECTIONS: HallLineSectionDefinition[] = [
  {
    key: 'original',
    sectionId: 'ngan-sach-doi-mo',
    orderLabel: 'Ngăn I',
    title: 'Sách Đồi Mơ',
    shortTitle: 'Sách Đồi Mơ',
    subtitle: 'Tác phẩm sáng tác, khảo cứu và kể mới nguyên bản của đội ngũ Đồi Mơ'
  },
  {
    key: 'curated',
    sectionId: 'ngan-doi-mo-gioi-thieu',
    orderLabel: 'Ngăn II',
    title: 'Đồi Mơ Giới thiệu',
    shortTitle: 'Đồi Mơ giới thiệu',
    subtitle:
      'Tinh hoa văn chương & tri thức Việt Nam – Thế giới thuộc phạm vi công cộng do Đồi Mơ tuyển chọn, chuyển ngữ đọc đêm'
  }
];

export function resolveBookClassicShelf(
  book: Pick<Book, 'knowledgeMeta'>
): ClassicShelfKind {
  const raw = book.knowledgeMeta?.classicShelf;
  if (raw === 'curated' || raw === 'vietnam_classic' || raw === 'world_classic') {
    return raw;
  }
  return 'original';
}

export function resolveBookLibraryLine(
  book: Pick<Book, 'knowledgeMeta'>
): LibraryLineKind {
  return resolveBookClassicShelf(book) === 'original' ? 'original' : 'curated';
}

export function isCuratedLibraryBook(
  book: Pick<Book, 'knowledgeMeta'>
): boolean {
  return resolveBookLibraryLine(book) === 'curated';
}

export function matchesLibraryLineFilter(
  book: Pick<Book, 'knowledgeMeta'>,
  filter: LibraryLineFilterKey
): boolean {
  if (filter === 'ALL') return true;
  return resolveBookLibraryLine(book) === filter;
}

export function getClassicEditionBadge(
  book: Pick<Book, 'knowledgeMeta'>
): string | null {
  const shelf = resolveBookClassicShelf(book);
  const season = (book.knowledgeMeta?.readingSeason || '').trim();
  if (shelf === 'vietnam_classic') {
    return season
      ? `Đồi Mơ giới thiệu · Kinh điển Việt Nam · ${season}`
      : 'Đồi Mơ giới thiệu · Kinh điển Việt Nam';
  }
  if (shelf === 'world_classic') {
    if (book.knowledgeMeta?.isBilingual) {
      return season
        ? `Đồi Mơ giới thiệu · Kinh điển Song ngữ · ${season}`
        : 'Đồi Mơ giới thiệu · Kinh điển Song ngữ';
    }
    return season
      ? `Đồi Mơ giới thiệu · Kinh điển Thế giới · ${season}`
      : 'Đồi Mơ giới thiệu · Kinh điển Thế giới';
  }
  if (shelf === 'curated') {
    return season
      ? `Đồi Mơ giới thiệu · Tuyển chọn đọc đêm · ${season}`
      : 'Đồi Mơ giới thiệu · Tuyển chọn đọc đêm';
  }
  if (season) {
    return `Sách Đồi Mơ · ${season}`;
  }
  return null;
}

export function getCuratedCompactLabel(
  book: Pick<Book, 'knowledgeMeta'>
): string | null {
  const shelf = resolveBookClassicShelf(book);
  if (shelf === 'vietnam_classic') return 'Đồi Mơ giới thiệu · Kinh điển VN';
  if (shelf === 'world_classic') return 'Đồi Mơ giới thiệu · Kinh điển TG';
  if (shelf === 'curated') return 'Đồi Mơ giới thiệu';
  return null;
}

/**
 * Quy tụ xuyên kệ các tác phẩm đang mở của chuyên mục "Những Đêm Đọc Sách Cùng Đồi Mơ"
 * (bao gồm Kinh điển Văn chương ở Kệ VII, Sử học kinh điển ở Kệ II, Minh triết ở Kệ VI...).
 * Tự động trả về mảng rỗng khi chưa nạp/gắn sách cụ thể để Sảnh chính ẩn gọn 100%.
 */
export function buildSeasonalReadingShowcase(
  books: HydratedBook[],
  audienceFilter: AudienceFilterKey
): {
  seasonLabel: string;
  books: HydratedBook[];
} {
  const candidates = books.filter((book) => {
    if (!matchesAudienceFilter(book, audienceFilter)) return false;
    const season = (book.knowledgeMeta?.readingSeason || '').trim();
    if (season) return true;
    const shelf = resolveBookClassicShelf(book);
    if (shelf === 'vietnam_classic' || shelf === 'world_classic') {
      return (
        book.episodes.length > 0 ||
        Boolean(book.coverUrl) ||
        book.parts.some((p) => (p.plannedEpisodes || []).length > 0)
      );
    }
    return false;
  });

  const sorted = sortBooksAudioFirst(candidates);
  const firstSeason =
    sorted.map((b) => (b.knowledgeMeta?.readingSeason || '').trim()).find(Boolean) || 'Mùa I';

  return {
    seasonLabel: firstSeason,
    books: sorted
  };
}
