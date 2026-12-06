import { resolveBookHalls } from './halls';
import {
  AudienceFilterKey,
  getBookLineByCode,
  getConceptBySlug,
  inferBookAudienceBand,
  matchesAudienceFilter
} from './knowledge';
import { isEpisodeReadingOnly } from './presets';
import {
  BookLineCode,
  HydratedBook,
  HydratedEpisode,
  LocalEpisodeProgress,
  LocalReadingProgress
} from './types';

export interface RecommendationContext {
  books: HydratedBook[];
  progressMap: Record<string, LocalEpisodeProgress>;
  readingProgressMap: Record<string, LocalReadingProgress>;
  favorites: string[];
  openedEpisodeIds: string[];
  audienceFilter: AudienceFilterKey;
  isNight: boolean;
}

export interface RecommendedBookItem {
  book: HydratedBook;
  score: number;
  reason: string;
}

export interface RecommendedEpisodeItem {
  book: HydratedBook;
  episode: HydratedEpisode;
  score: number;
  reason: string;
}

export interface LibraryRecommendationsResult {
  books: RecommendedBookItem[];
  episodes: RecommendedEpisodeItem[];
  hasUserActivity: boolean;
}

export interface NewArrivalsBookItem {
  book: HydratedBook;
  latestEpisode: HydratedEpisode | null;
  latestPushIso: string | null;
  latestPushMs: number;
  statusNote: string;
}

export interface NewArrivalsEpisodeItem {
  book: HydratedBook;
  episode: HydratedEpisode;
  pushedIso: string | null;
  pushedMs: number;
  isUnread: boolean;
}

export interface NewArrivalsShelfResult {
  books: NewArrivalsBookItem[];
  episodes: NewArrivalsEpisodeItem[];
  totalMatchingBooks: number;
  totalMatchingEpisodes: number;
}

const MAX_REASON_LEN = 58;
const MAX_BOOKS = 5;
const MAX_EPISODES = 5;
const MAX_NEW_ARRIVAL_BOOKS = 6;
const MAX_NEW_ARRIVAL_EPISODES = 12;

const VIETNAMESE_STOPWORDS = new Set([
  'lời',
  'mở',
  'đầu',
  'chương',
  'hành',
  'trình',
  'khám',
  'phá',
  'câu',
  'chuyện',
  'những',
  'trong',
  'ngoài',
  'của',
  'với',
  'cho',
  'khi',
  'làm',
  'sao',
  'một',
  'hai',
  'các',
  'thế',
  'nào',
  'tập',
  'sách',
  'thư',
  'viện',
  'đồi',
  'mơ',
  'bài',
  'học',
  'về',
  'và',
  'hay',
  'như',
  'được',
  'từ',
  'trên',
  'dưới',
  'giữa',
  'cùng',
  'bạn',
  'mình',
  'con',
  'em',
  'chị',
  'anh',
  'bác',
  'cô',
  'chú',
  'ông',
  'bà',
  'để',
  'không',
  'có',
  'là',
  'ở',
  'đó',
  'này',
  'kia',
  'đây',
  'rằng',
  'thì',
  'mà',
  'nhưng',
  'nếu',
  'tại',
  'vì',
  'đã',
  'đang',
  'sẽ',
  'vẫn',
  'cũng',
  'rất',
  'hơn',
  'nhất',
  'mọi',
  'người',
  'giải',
  'mã',
  'kể',
  'tập'
]);

function truncateReason(raw: string, maxLen = MAX_REASON_LEN): string {
  const clean = raw.normalize('NFC').trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > Math.floor(maxLen * 0.55) ? slice.slice(0, lastSpace) : slice;
  return `${cut.trimEnd()}…`;
}

function normalizeTokenText(raw: string): string {
  return raw
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractContentTokens(text: string): string[] {
  const normalized = normalizeTokenText(text);
  if (!normalized) return [];
  const words = normalized
    .split(' ')
    .filter((w) => w.length >= 2 && !VIETNAMESE_STOPWORDS.has(w) && !/^\d+$/.test(w));

  const tokens = new Set<string>();
  for (const w of words) {
    if (w.length >= 3) {
      tokens.add(w);
    }
  }
  for (let i = 0; i < words.length - 1; i++) {
    const bigram = `${words[i]} ${words[i + 1]}`;
    if (bigram.length >= 6) {
      tokens.add(bigram);
    }
  }
  return Array.from(tokens);
}

function collectBookAndEpisodeLines(
  book: HydratedBook,
  ep?: HydratedEpisode
): BookLineCode[] {
  const lines: BookLineCode[] = [];
  if (ep?.knowledgeMeta?.primaryLine) lines.push(ep.knowledgeMeta.primaryLine);
  if (ep?.knowledgeMeta?.secondaryLines) lines.push(...ep.knowledgeMeta.secondaryLines);
  if (book.knowledgeMeta?.primaryLine) lines.push(book.knowledgeMeta.primaryLine);
  if (book.knowledgeMeta?.secondaryLines) lines.push(...book.knowledgeMeta.secondaryLines);
  return Array.from(new Set(lines));
}

function collectConcepts(book: HydratedBook, ep?: HydratedEpisode): string[] {
  return Array.from(
    new Set([
      ...(ep?.knowledgeMeta?.crossCuttingConcepts || []),
      ...(book.knowledgeMeta?.crossCuttingConcepts || [])
    ])
  );
}

function collectKeywords(ep?: HydratedEpisode): string[] {
  if (!ep?.knowledgeMeta?.topicKeywords) return [];
  return ep.knowledgeMeta.topicKeywords
    .map((kw) => kw.normalize('NFC').trim())
    .filter((kw) => kw.length >= 2);
}

interface EngagedEpisodeSignal {
  book: HydratedBook;
  episode: HydratedEpisode;
  weight: number;
  recencyMs: number;
  tokens: Set<string>;
  keywords: { raw: string; norm: string }[];
  concepts: Set<string>;
  lines: Set<BookLineCode>;
  hallSlugs: Set<string>;
}

/**
 * Động cơ gợi ý Nội dung tương tự theo Hành vi người dùng (Hybrid):
 * Phân tích lịch sử nghe/đọc/lưu trên thiết bị để tìm các tập có nội dung gần gũi (tối đa 5 tập).
 */
export function buildLibraryRecommendations(
  ctx: RecommendationContext
): LibraryRecommendationsResult {
  const visibleBooks = ctx.books.filter((b) =>
    matchesAudienceFilter(b, ctx.audienceFilter)
  );
  if (visibleBooks.length === 0) {
    return { books: [], episodes: [], hasUserActivity: false };
  }

  const favoriteSet = new Set(ctx.favorites);
  const openedSet = new Set(ctx.openedEpisodeIds);
  const interactedEpIds = new Set<string>();
  const completedEpIds = new Set<string>();
  const interactionRecency = new Map<string, number>();

  for (const book of ctx.books) {
    for (const ep of book.episodes) {
      const audioProg = ctx.progressMap[ep.id];
      const readProg = ctx.readingProgressMap[ep.id];
      const isFav = favoriteSet.has(ep.id);
      const isOpened = openedSet.has(ep.id);

      const audioActive = Boolean(
        audioProg && (audioProg.positionSeconds > 0 || audioProg.completed)
      );
      const readActive = Boolean(
        readProg && (readProg.scrollPercent > 0 || readProg.completed)
      );

      if (audioProg?.completed || readProg?.completed) {
        completedEpIds.add(ep.id);
      }
      if (audioActive || readActive || isFav || isOpened) {
        interactedEpIds.add(ep.id);
        const ts = Math.max(
          audioProg?.updatedAt || 0,
          readProg?.updatedAt || 0,
          isFav ? 2 : isOpened ? 1 : 0
        );
        interactionRecency.set(ep.id, ts);
      }
    }
  }

  const hasUserActivity = interactedEpIds.size > 0;
  const engagedLineCodes = new Set<BookLineCode>();
  const engagedConcepts = new Set<string>();
  const engagedHallSlugs = new Set<string>();
  const engagedSignals: EngagedEpisodeSignal[] = [];
  const activeUnfinishedBookIds = new Set<string>();
  const nextUpEpIds = new Set<string>();
  const curiosityTargets = new Map<
    string,
    { sourceEpisode: HydratedEpisode; bridgeQuestion: string; priority: number }
  >();

  for (const book of ctx.books) {
    let latestInteractedIdx = -1;
    let latestRecency = -1;
    const bookHalls = resolveBookHalls(book);

    book.episodes.forEach((ep, idx) => {
      if (!interactedEpIds.has(ep.id)) return;

      const audioProg = ctx.progressMap[ep.id];
      const readProg = ctx.readingProgressMap[ep.id];
      const isFav = favoriteSet.has(ep.id);
      const audioRatio =
        audioProg && audioProg.durationSeconds > 0
          ? audioProg.positionSeconds / audioProg.durationSeconds
          : 0;
      const readRatio = readProg ? readProg.scrollPercent / 100 : 0;
      const isSubstantial =
        Boolean(audioProg?.completed || readProg?.completed) ||
        audioRatio >= 0.15 ||
        readRatio >= 0.15;

      const weight = isFav ? 3.0 : isSubstantial ? 2.2 : 1.2;
      const recencyMs = interactionRecency.get(ep.id) || 0;

      const lines = collectBookAndEpisodeLines(book, ep);
      const concepts = collectConcepts(book, ep);
      const keywords = collectKeywords(ep).map((raw) => ({
        raw,
        norm: normalizeTokenText(raw)
      }));
      const tokens = new Set(
        extractContentTokens(`${ep.title} ${ep.summary || ''} ${ep.categoryTag || ''}`)
      );
      const hallSlugs = new Set(bookHalls.map((h) => h.slug));

      lines.forEach((c) => engagedLineCodes.add(c));
      concepts.forEach((c) => engagedConcepts.add(c));
      hallSlugs.forEach((s) => engagedHallSlugs.add(s));

      engagedSignals.push({
        book,
        episode: ep,
        weight,
        recencyMs,
        tokens,
        keywords,
        concepts: new Set(concepts),
        lines: new Set(lines),
        hallSlugs
      });

      const priority = recencyMs + (isFav ? 1e12 : 0);
      if (recencyMs >= latestRecency) {
        latestRecency = recencyMs;
        latestInteractedIdx = idx;
      }

      for (const trail of ep.knowledgeMeta?.curiosityTrails || []) {
        const existing = curiosityTargets.get(trail.targetEpisodeId);
        if (!existing || priority > existing.priority) {
          curiosityTargets.set(trail.targetEpisodeId, {
            sourceEpisode: ep,
            bridgeQuestion: trail.bridgeQuestion,
            priority
          });
        }
      }
    });

    if (latestInteractedIdx >= 0) {
      const hasUnfinished = book.episodes.some((ep) => !completedEpIds.has(ep.id));
      if (hasUnfinished) {
        activeUnfinishedBookIds.add(book.id);
      }

      const forwardNext = book.episodes
        .slice(latestInteractedIdx + 1)
        .find((ep) => !completedEpIds.has(ep.id) && !interactedEpIds.has(ep.id));
      const fallbackNext =
        forwardNext ||
        book.episodes.find((ep) => !completedEpIds.has(ep.id) && !interactedEpIds.has(ep.id));
      if (fallbackNext) {
        nextUpEpIds.add(fallbackNext.id);
      }
    }
  }

  engagedSignals.sort((a, b) => {
    if (b.weight !== a.weight) return b.weight - a.weight;
    return b.recencyMs - a.recencyMs;
  });
  const mostRecentSignal = engagedSignals.reduce<EngagedEpisodeSignal | null>(
    (best, cur) => (!best || cur.recencyMs > best.recencyMs ? cur : best),
    null
  );

  // 1. Score Books (giữ tương thích đầy đủ với RecommendationResult)
  const scoredBooks: RecommendedBookItem[] = visibleBooks.map((book) => {
    const meta = book.knowledgeMeta;
    const adminBookCurated = meta?.isRecommended === true;
    const hasCuratedChildEp = book.episodes.some(
      (ep) => ep.knowledgeMeta?.isRecommended === true
    );

    let score = 0;
    if (book.episodes.length > 0) score += 20;
    if (adminBookCurated) score += 45;
    if (hasCuratedChildEp) score += 15;

    const isActiveUnfinished = activeUnfinishedBookIds.has(book.id);
    const primaryLineMatch = Boolean(
      meta?.primaryLine && engagedLineCodes.has(meta.primaryLine)
    );
    const secondaryLineMatch = Boolean(
      meta?.secondaryLines?.some((code) => engagedLineCodes.has(code))
    );
    const matchedConceptSlug = (meta?.crossCuttingConcepts || []).find((c) =>
      engagedConcepts.has(c)
    );
    const containsTrailTarget = book.episodes.some((ep) =>
      curiosityTargets.has(ep.id)
    );

    if (hasUserActivity) {
      if (isActiveUnfinished) score += 35;
      if (primaryLineMatch) score += 25;
      else if (secondaryLineMatch) score += 18;
      if (matchedConceptSlug) score += 18;
      if (containsTrailTarget) score += 28;
    }

    if (ctx.isNight && meta?.listeningRhythm === 'wind_down') score += 12;
    if (!ctx.isNight && meta?.listeningRhythm === 'curious_evening') score += 10;

    let reason = '';
    if (hasUserActivity && (isActiveUnfinished || containsTrailTarget || primaryLineMatch || matchedConceptSlug)) {
      if (containsTrailTarget && !isActiveUnfinished) {
        reason = 'Nối mạch khám phá từ truyện bạn đã nghe';
      } else if (isActiveUnfinished) {
        reason = 'Tiếp nối bộ sách bạn đang mở';
      } else if (primaryLineMatch && meta?.primaryLine) {
        const lineTitle = getBookLineByCode(meta.primaryLine)?.title;
        reason = lineTitle ? `Cùng mạch ${lineTitle}` : 'Cùng dòng sách bạn đang nghe';
      } else if (matchedConceptSlug) {
        const cLabel = getConceptBySlug(matchedConceptSlug)?.label;
        reason = cLabel ? `Cùng chủ đề ${cLabel}` : 'Cùng khái niệm bạn quan tâm';
      }
    }

    if (!reason && meta?.recommendedNote) {
      reason = meta.recommendedNote;
    }
    if (!reason && adminBookCurated) {
      reason = 'Thư viện chọn lọc';
    }
    if (!reason) {
      reason = ctx.isNight
        ? 'Nhịp kể êm dịu trước giờ ngủ'
        : 'Gợi ý mở đầu từ Thư viện';
    }

    return {
      book,
      score,
      reason: truncateReason(reason)
    };
  });

  scoredBooks.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const orderA = a.book.knowledgeMeta?.recommendedOrder ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.book.knowledgeMeta?.recommendedOrder ?? Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) return orderA - orderB;
    return a.book.sortOrder - b.book.sortOrder;
  });

  // 2. Score Episodes (tập trung tối đa vào gợi ý các tập có nội dung tương tự)
  const freshUncompleted: RecommendedEpisodeItem[] = [];
  const interactedUncompleted: RecommendedEpisodeItem[] = [];
  const completedFallback: RecommendedEpisodeItem[] = [];

  const hasMatureEngagement = engagedSignals.some(
    (sig) => inferBookAudienceBand(sig.book) === 'mature_12_18'
  );

  for (const book of visibleBooks) {
    const bookHalls = resolveBookHalls(book);
    const bookHallSlugs = new Set(bookHalls.map((h) => h.slug));
    const bookBand = inferBookAudienceBand(book);

    for (const ep of book.episodes) {
      // Khóa chuẩn Audio-first buổi tối: chỉ đề xuất các tập đã có Audio sẵn sàng phát
      if (isEpisodeReadingOnly(ep)) continue;

      const epMeta = ep.knowledgeMeta;
      const trailMatch = curiosityTargets.get(ep.id);
      const epCurated = epMeta?.isRecommended === true;
      const isNextUp = nextUpEpIds.has(ep.id);
      const isCompleted = completedEpIds.has(ep.id);
      const isAlreadyInteracted = interactedEpIds.has(ep.id);

      const epConcepts = collectConcepts(book, ep);
      const epKeywords = collectKeywords(ep).map((raw) => ({
        raw,
        norm: normalizeTokenText(raw)
      }));
      const epTokens = extractContentTokens(
        `${ep.title} ${ep.summary || ''} ${ep.categoryTag || ''}`
      );
      const epLines = collectBookAndEpisodeLines(book, ep);

      let score = 0;
      let hasContentSimilarity = false;
      let similarityReason = '';

      // (1) Curiosity Trails
      if (trailMatch) {
        score += 65;
        hasContentSimilarity = true;
        similarityReason = `Gợi mở từ Tập ${trailMatch.sourceEpisode.episodeCode}: ${trailMatch.sourceEpisode.title}`;
      }

      // (2) Topic Keywords overlap with engaged episodes
      let bestKwScore = 0;
      let bestKwLabel = '';
      let bestKwSource: HydratedEpisode | null = null;

      // (3) Semantic tokens overlap (works even for newly added books without topicKeywords)
      let bestTokenCount = 0;
      let bestBigramCount = 0;
      let bestTokenSource: HydratedEpisode | null = null;

      // (4) Concept & Line & Hall match with source episode
      let matchedConceptSlug: string | undefined;
      let matchedLineCode: BookLineCode | undefined;
      let matchedHallTitle = '';

      if (hasUserActivity) {
        for (const sig of engagedSignals) {
          if (sig.episode.id === ep.id) continue;

          // Keywords comparison
          const matchedKws: string[] = [];
          for (const kw of epKeywords) {
            if (
              sig.keywords.some(
                (sk) =>
                  sk.norm === kw.norm ||
                  (kw.norm.length >= 4 && sk.norm.includes(kw.norm)) ||
                  (sk.norm.length >= 4 && kw.norm.includes(sk.norm))
              )
            ) {
              matchedKws.push(kw.raw);
            }
          }
          if (matchedKws.length > 0) {
            const kwPoints =
              (matchedKws.length >= 2 ? 54 : 40) * Math.min(1.2, sig.weight / 2);
            if (kwPoints > bestKwScore) {
              bestKwScore = kwPoints;
              bestKwLabel = matchedKws[0];
              bestKwSource = sig.episode;
            }
          }

          // Tokens comparison
          let tokenOverlap = 0;
          let bigramOverlap = 0;
          for (const tok of epTokens) {
            if (sig.tokens.has(tok)) {
              tokenOverlap += 1;
              if (tok.includes(' ')) bigramOverlap += 1;
            }
          }
          if (
            bigramOverlap >= 1 ||
            tokenOverlap >= 2
          ) {
            if (
              bigramOverlap > bestBigramCount ||
              (bigramOverlap === bestBigramCount && tokenOverlap > bestTokenCount)
            ) {
              bestBigramCount = bigramOverlap;
              bestTokenCount = tokenOverlap;
              bestTokenSource = sig.episode;
            }
          }

          if (!matchedConceptSlug) {
            matchedConceptSlug = epConcepts.find((c) => sig.concepts.has(c));
          }
          if (!matchedLineCode) {
            matchedLineCode = epLines.find((l) => sig.lines.has(l));
          }
          if (!matchedHallTitle) {
            const sharedHall = bookHalls.find((h) => sig.hallSlugs.has(h.slug));
            if (sharedHall) matchedHallTitle = sharedHall.shortTitle;
          }
        }
      }

      if (bestKwScore > 0 && bestKwSource) {
        score += Math.round(bestKwScore);
        hasContentSimilarity = true;
        if (!similarityReason) {
          similarityReason = `Cùng mạch "${bestKwLabel}" · từ Tập ${bestKwSource.episodeCode}`;
        }
      }

      if (matchedConceptSlug) {
        score += 32;
        hasContentSimilarity = true;
        if (!similarityReason) {
          const cLabel = getConceptBySlug(matchedConceptSlug)?.label;
          similarityReason = cLabel
            ? `Cùng chủ đề ${cLabel}`
            : 'Cùng mạch khám phá bạn đã đọc';
        }
      }

      if (bestTokenSource && (bestBigramCount >= 1 || bestTokenCount >= 2)) {
        score += Math.min(34, 20 + bestTokenCount * 4 + bestBigramCount * 6);
        hasContentSimilarity = true;
        if (!similarityReason) {
          similarityReason = `Nội dung gần với Tập ${bestTokenSource.episodeCode}: ${bestTokenSource.title}`;
        }
      }

      const primaryLineMatch = Boolean(
        epMeta?.primaryLine && engagedLineCodes.has(epMeta.primaryLine)
      );
      const bookLineMatch = Boolean(
        book.knowledgeMeta?.primaryLine && engagedLineCodes.has(book.knowledgeMeta.primaryLine)
      );
      const secondaryLineMatch = Boolean(
        epMeta?.secondaryLines?.some((c) => engagedLineCodes.has(c)) ||
          book.knowledgeMeta?.secondaryLines?.some((c) => engagedLineCodes.has(c))
      );

      if (hasUserActivity) {
        if (primaryLineMatch || bookLineMatch) {
          score += 24;
          hasContentSimilarity = true;
        } else if (secondaryLineMatch) {
          score += 16;
          hasContentSimilarity = true;
        } else if (
          Array.from(bookHallSlugs).some((slug) => engagedHallSlugs.has(slug))
        ) {
          score += 18;
          hasContentSimilarity = true;
        }

        if (!similarityReason && matchedLineCode) {
          const lineTitle = getBookLineByCode(matchedLineCode)?.title;
          if (lineTitle) similarityReason = `Cùng mạch ${lineTitle}`;
        }
        if (!similarityReason && matchedHallTitle) {
          similarityReason = `Cùng kệ ${matchedHallTitle} bạn đã nghe`;
        }
      }

      if (isNextUp) {
        score += 22;
        if (!similarityReason) {
          similarityReason = `Tiếp nối bộ ${book.title}`;
        }
      }

      // Cross-book discovery bonus when content is similar to what user recently explored
      if (
        hasUserActivity &&
        hasContentSimilarity &&
        mostRecentSignal &&
        book.id !== mostRecentSignal.book.id
      ) {
        score += 10;
      }

      // Tránh gợi ý lùi từ sách suy tưởng 12–18 về sách khởi mở nhỏ tuổi 6–10
      if (hasMatureEngagement && bookBand === 'foundation_8_11') {
        score -= 32;
      }

      // Editorial curation & circadian rhythm
      if (epCurated) score += hasUserActivity ? 18 : 48;
      const epRhythm = epMeta?.listeningRhythm || book.knowledgeMeta?.listeningRhythm;
      const hasAudio = !isEpisodeReadingOnly(ep);
      if (
        (ctx.isNight && (epRhythm === 'wind_down' || hasAudio)) ||
        (!ctx.isNight && epRhythm === 'curious_evening')
      ) {
        score += 12;
      }
      if (hasAudio) score += 4;
      if (book.knowledgeMeta?.isRecommended) score += 3;
      if (!hasUserActivity) {
        // Cold-Start ưu tiên tập nội dung trọn vẹn (tránh lời mở đầu quá ngắn) và trọng tâm 9–15 / 12–18
        if (ep.episodeCode !== '00' && ep.wordCount >= 1000) score += 14;
        else if (ep.sortOrder <= 1) score += 6;
        if (ctx.audienceFilter !== 'FOUNDATION' && bookBand !== 'foundation_8_11') {
          score += 10;
        }
      }

      let reason = similarityReason;
      if (!reason && epCurated) {
        reason = epMeta?.recommendedNote || 'Thư viện đề cử';
      }
      if (!reason) {
        reason = ctx.isNight
          ? 'Hợp nhịp nghe êm trước giờ ngủ'
          : 'Gợi ý khám phá hôm nay';
      }

      const item: RecommendedEpisodeItem = {
        book,
        episode: ep,
        score,
        reason: truncateReason(reason)
      };

      if (isCompleted) {
        completedFallback.push(item);
      } else if (!isAlreadyInteracted) {
        freshUncompleted.push(item);
      } else {
        interactedUncompleted.push(item);
      }
    }
  }

  const compareEpisodes = (a: RecommendedEpisodeItem, b: RecommendedEpisodeItem) => {
    if (b.score !== a.score) return b.score - a.score;
    const orderA = a.episode.knowledgeMeta?.recommendedOrder ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.episode.knowledgeMeta?.recommendedOrder ?? Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) return orderA - orderB;
    if (a.episode.sortOrder !== b.episode.sortOrder) {
      return a.episode.sortOrder - b.episode.sortOrder;
    }
    return a.book.sortOrder - b.book.sortOrder;
  };

  freshUncompleted.sort(compareEpisodes);
  interactedUncompleted.sort(compareEpisodes);
  completedFallback.sort(compareEpisodes);

  const candidatePool = [
    ...freshUncompleted,
    ...interactedUncompleted,
    ...completedFallback
  ];

  const selectedEpisodes: RecommendedEpisodeItem[] = [];
  const bookPickCounts = new Map<string, number>();
  const remaining = [...candidatePool];

  const pickWithCap = (capPerBook: number) => {
    while (selectedEpisodes.length < MAX_EPISODES && remaining.length > 0) {
      const lastBookId =
        selectedEpisodes.length > 0
          ? selectedEpisodes[selectedEpisodes.length - 1].book.id
          : null;

      let pickIdx = remaining.findIndex(
        (item) =>
          (bookPickCounts.get(item.book.id) || 0) < capPerBook &&
          item.book.id !== lastBookId
      );
      if (pickIdx === -1) {
        pickIdx = remaining.findIndex(
          (item) => (bookPickCounts.get(item.book.id) || 0) < capPerBook
        );
      }
      if (pickIdx === -1) break;

      const [chosen] = remaining.splice(pickIdx, 1);
      selectedEpisodes.push(chosen);
      bookPickCounts.set(chosen.book.id, (bookPickCounts.get(chosen.book.id) || 0) + 1);
    }
  };

  if (!hasUserActivity) {
    // Cold-Start: 5 tập mở đầu / đề cử từ 5 bộ sách khác nhau trước
    pickWithCap(1);
    if (selectedEpisodes.length < MAX_EPISODES && remaining.length > 0) {
      pickWithCap(2);
    }
  } else {
    const maxPerBook = visibleBooks.length >= 3 ? 2 : MAX_EPISODES;
    pickWithCap(maxPerBook);
    if (selectedEpisodes.length < MAX_EPISODES && remaining.length > 0) {
      pickWithCap(MAX_EPISODES);
    }
  }

  return {
    books: scoredBooks.slice(0, MAX_BOOKS),
    episodes: selectedEpisodes,
    hasUserActivity
  };
}

function getEpisodePushIso(ep: HydratedEpisode): string | null {
  return ep.publishedAt || ep.createdAt || ep.updatedAt || null;
}

function getEpisodePushMs(ep: HydratedEpisode): number {
  const primary = ep.publishedAt || ep.createdAt || '';
  const primaryMs = primary ? Date.parse(primary) : NaN;
  if (Number.isFinite(primaryMs) && primaryMs > 0) return primaryMs;

  const fallback = ep.updatedAt || '';
  const fallbackMs = fallback ? Date.parse(fallback) : NaN;
  return Number.isFinite(fallbackMs) && fallbackMs > 0 ? fallbackMs : 0;
}

/**
 * Kệ số 1 "Mới lên kệ":
 * Luôn gom và sắp xếp theo thời gian đẩy thực tế mới nhất (không bị rỗng sau 14 ngày).
 */
export function buildNewArrivalsShelfData({
  books,
  audienceFilter,
  openedEpisodeIds = [],
  progressMap = {},
  readingProgressMap = {}
}: {
  books: HydratedBook[];
  audienceFilter: AudienceFilterKey;
  openedEpisodeIds?: string[];
  progressMap?: Record<string, LocalEpisodeProgress>;
  readingProgressMap?: Record<string, LocalReadingProgress>;
}): NewArrivalsShelfResult {
  const visibleBooks = books.filter((b) =>
    matchesAudienceFilter(b, audienceFilter)
  );
  if (visibleBooks.length === 0) {
    return {
      books: [],
      episodes: [],
      totalMatchingBooks: 0,
      totalMatchingEpisodes: 0
    };
  }

  const openedSet = new Set(openedEpisodeIds);
  const allEpisodeItems: NewArrivalsEpisodeItem[] = [];

  const bookItems: NewArrivalsBookItem[] = visibleBooks.map((book) => {
    const bookCreatedMs = Date.parse(book.createdAt || '') || 0;
    let latestEpisode: HydratedEpisode | null = null;
    let latestEpMs = 0;

    for (const ep of book.episodes) {
      const pushMs = getEpisodePushMs(ep);
      const pushIso = getEpisodePushIso(ep);
      const audioProg = progressMap[ep.id];
      const readProg = readingProgressMap[ep.id];
      const isUnread = !(
        openedSet.has(ep.id) ||
        Boolean(audioProg && (audioProg.positionSeconds > 0 || audioProg.completed)) ||
        Boolean(readProg && (readProg.scrollPercent > 0 || readProg.completed))
      );

      allEpisodeItems.push({
        book,
        episode: ep,
        pushedIso: pushIso,
        pushedMs: pushMs,
        isUnread
      });

      if (
        !latestEpisode ||
        pushMs > latestEpMs ||
        (pushMs === latestEpMs && ep.sortOrder > latestEpisode.sortOrder)
      ) {
        latestEpisode = ep;
        latestEpMs = pushMs;
      }
    }

    const latestPushMs = Math.max(bookCreatedMs, latestEpMs);
    const latestPushIso =
      latestEpMs >= bookCreatedMs && latestEpisode
        ? getEpisodePushIso(latestEpisode)
        : book.createdAt || (latestEpisode ? getEpisodePushIso(latestEpisode) : null);

    let statusNote = 'Bộ sách mới';
    if (latestEpisode) {
      const isBrandNewBook =
        bookCreatedMs > 0 &&
        Math.abs(latestPushMs - bookCreatedMs) <= 2 * 24 * 3600 * 1000 &&
        book.episodes.length <= 2;
      statusNote = isBrandNewBook
        ? 'Bộ sách mới'
        : `Mới đẩy Tập ${latestEpisode.episodeCode}`;
    }

    return {
      book,
      latestEpisode,
      latestPushIso,
      latestPushMs,
      statusNote
    };
  });

  bookItems.sort((a, b) => {
    const aLive = a.book.episodes.length > 0 ? 1 : 0;
    const bLive = b.book.episodes.length > 0 ? 1 : 0;
    if (bLive !== aLive) return bLive - aLive;
    const aCover = Boolean(a.book.coverUrl) ? 1 : 0;
    const bCover = Boolean(b.book.coverUrl) ? 1 : 0;
    if (bCover !== aCover) return bCover - aCover;
    if (b.latestPushMs !== a.latestPushMs) return b.latestPushMs - a.latestPushMs;
    return a.book.sortOrder - b.book.sortOrder;
  });

  allEpisodeItems.sort((a, b) => {
    if (b.pushedMs !== a.pushedMs) return b.pushedMs - a.pushedMs;
    return b.episode.sortOrder - a.episode.sortOrder;
  });

  const topBooks = bookItems.slice(0, MAX_NEW_ARRIVAL_BOOKS);
  const topEpisodes = allEpisodeItems.slice(0, MAX_NEW_ARRIVAL_EPISODES);

  return {
    books: topBooks,
    episodes: topEpisodes,
    totalMatchingBooks: bookItems.length,
    totalMatchingEpisodes: allEpisodeItems.length
  };
}

/**
 * Chọn 1 tập mở đầu chuẩn Audio-first cho "Thẻ Nghe Tối Nay" (Cold-Start 1 chạm trên Sảnh)
 */
export function pickTonightStarterEpisode(
  books: HydratedBook[],
  audienceFilter: AudienceFilterKey
): { book: HydratedBook; episode: HydratedEpisode } | null {
  const matching = books.filter((b) => matchesAudienceFilter(b, audienceFilter));
  const pool = matching.length > 0 ? matching : books;

  // Ưu tiên sách trọng tâm 9–15 / 12–18 khi ở chế độ ALL hoặc MATURE
  const orderedBooks = [...pool].sort((a, b) => {
    if (audienceFilter !== 'FOUNDATION') {
      const aFound = inferBookAudienceBand(a) === 'foundation_8_11' ? 1 : 0;
      const bFound = inferBookAudienceBand(b) === 'foundation_8_11' ? 1 : 0;
      if (aFound !== bFound) return aFound - bFound;
    }
    return a.sortOrder - b.sortOrder;
  });

  for (const book of orderedBooks) {
    const audioEps = book.episodes.filter((ep) => !isEpisodeReadingOnly(ep));
    if (audioEps.length === 0) continue;
    const fullStory =
      audioEps.find((ep) => ep.episodeCode !== '00' && ep.wordCount >= 1000) || audioEps[0];
    if (fullStory) {
      return { book, episode: fullStory };
    }
  }
  return null;
}
