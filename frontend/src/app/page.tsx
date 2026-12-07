'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ContinueSuggestion, useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { BookCover } from '@/components/ui/BookCover';
import { LibraryWayfinder } from '@/components/layout/LibraryWayfinder';
import {
  BookmarkIcon,
  BookOpenIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CompassIcon,
  CuratedSparkIcon,
  FeatherIcon,
  HearthCupIcon,
  InventionSparkIcon,
  LanternIcon,
  LeafIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  SearchIcon,
  StarConstellationIcon,
  SunIcon,
  ThoughtScaleIcon
} from '@/components/ui/Icons';
import {
  bookHasPublishedAudio,
  buildSeasonalReadingShowcase,
  formatBookAvailabilityLabel,
  FOYER_HERO_ART,
  getClassicEditionBadge,
  isBookPurelyPlanned,
  LIBRARY_HALLS,
  LibraryHallSlug,
  NEW_ARRIVALS_HALL_SLUG,
  resolveBookHall,
  resolveBookHalls,
  sortBooksAudioFirst,
  THEMATIC_HALLS
} from '@/lib/halls';
import {
  buildLibraryRecommendations,
  buildNewArrivalsShelfData,
  pickTonightStarterEpisode
} from '@/lib/recommendations';
import {
  BOOK_PRESETS,
  formatClock,
  getEpisodeDurationLabel,
  isEpisodeReadingOnly
} from '@/lib/presets';
import {
  AUDIENCE_FILTER_PILLS,
  AudienceFilterKey,
  matchesAudienceFilter,
  parseSavedAudienceFilter
} from '@/lib/knowledge';

function getContinuePercent(item: ContinueSuggestion): number {
  if (item.mode === 'reading') {
    return Math.min(100, Math.max(0, item.scrollPercent));
  }
  if (item.durationSeconds > 0) {
    return Math.min(
      100,
      Math.round((item.progressSeconds / item.durationSeconds) * 100)
    );
  }
  return 0;
}

function HallIcon({ slug, size = 16 }: { slug: LibraryHallSlug; size?: number }) {
  switch (slug) {
    case 'thien-nhien-vu-tru':
      return <LeafIcon size={size} />;
    case 'dong-chay-nhan-loai':
      return <CompassIcon size={size} />;
    case 'the-gioi-hom-nay':
      return <InventionSparkIcon size={size} />;
    case 'hieu-minh-truong-thanh':
      return <LanternIcon size={size} />;
    case 'doi-song-thuc-hanh':
      return <HearthCupIcon size={size} />;
    case 'tu-duy-triet-hoc':
      return <ThoughtScaleIcon size={size} />;
    case 'van-chuong-nghe-thuat':
      return <FeatherIcon size={size} />;
    case 'giai-tri-ky-thu':
      return <StarConstellationIcon size={size} />;
    case 'moi-len-ke':
      return <CuratedSparkIcon size={size} />;
  }
}

export default function HomeLibraryPage() {
  const {
    books,
    isHydrated,
    isNight,
    toggleNight,
    favorites,
    progressMap,
    readingProgressMap,
    openedEpisodeIds,
    activeEpisode,
    isPlaying,
    playEpisode,
    continueItems,
    openUtilitySheet,
    hasPassedGate,
    enterLibraryFromGate
  } = useLibraryPlayer();

  const [isOpeningGate, setIsOpeningGate] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [isHeroZoomOpen, setIsHeroZoomOpen] = useState(false);
  const [audienceFilter, setAudienceFilter] = useState<AudienceFilterKey>('ALL');
  const [activeRecIdx, setActiveRecIdx] = useState(0);
  const [recScrollState, setRecScrollState] = useState({ canPrev: false, canNext: false });
  const [booksScrollState, setBooksScrollState] = useState({ canPrev: false, canNext: false });
  const heroZoomCloseRef = useRef<HTMLButtonElement | null>(null);
  const heroZoomOpenerRef = useRef<HTMLElement | null>(null);
  const recSlideRef = useRef<HTMLDivElement | null>(null);
  const booksStripRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('litibook_audience_filter_v1');
      if (saved) {
        setAudienceFilter(parseSavedAudienceFilter(saved));
      }
    } catch {}
  }, []);

  const handleAudienceChange = (next: AudienceFilterKey) => {
    setAudienceFilter(next);
    try {
      localStorage.setItem('litibook_audience_filter_v1', next);
    } catch {}
  };

  useEffect(() => {
    if (!isHeroZoomOpen) return;
    heroZoomOpenerRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      heroZoomCloseRef.current?.focus();
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsHeroZoomOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      heroZoomOpenerRef.current?.focus?.();
    };
  }, [isHeroZoomOpen]);

  const visibleBooks = useMemo(
    () => sortBooksAudioFirst(books.filter((b) => matchesAudienceFilter(b, audienceFilter))),
    [books, audienceFilter]
  );

  const foyerShowcaseBooks = useMemo(() => {
    const nonPlanned = visibleBooks.filter((b) => !isBookPurelyPlanned(b));
    return nonPlanned.length > 0 ? nonPlanned : visibleBooks.slice(0, 14);
  }, [visibleBooks]);

  const activeResumes = useMemo(() => continueItems.slice(0, 2), [continueItems]);

  const primaryAudioResume = useMemo(
    () =>
      continueItems.find(
        (item) =>
          item.mode === 'audio' &&
          !isEpisodeReadingOnly(item.episode) &&
          matchesAudienceFilter(item.book, audienceFilter)
      ) ||
      continueItems.find((item) => item.mode === 'audio' && !isEpisodeReadingOnly(item.episode)) ||
      null,
    [continueItems, audienceFilter]
  );

  const secondaryResumeItem = useMemo(
    () =>
      activeResumes.find(
        (item) =>
          !primaryAudioResume ||
          item.episode.id !== primaryAudioResume.episode.id ||
          item.mode !== primaryAudioResume.mode
      ) || null,
    [activeResumes, primaryAudioResume]
  );

  const tonightStarter = useMemo(
    () => pickTonightStarterEpisode(books, audienceFilter),
    [books, audienceFilter]
  );

  // Group visible published books into the 5 thematic Halls
  const booksByHall = useMemo(() => {
    const map = new Map<LibraryHallSlug, typeof books>();
    for (const h of LIBRARY_HALLS) {
      map.set(h.slug, []);
    }
    for (const b of visibleBooks) {
      for (const hall of resolveBookHalls(b)) {
        const list = map.get(hall.slug) || [];
        if (!list.some((existing) => existing.id === b.id)) {
          list.push(b);
          map.set(hall.slug, list);
        }
      }
    }
    return map;
  }, [visibleBooks]);

  const curatedShelfData = useMemo(
    () =>
      buildLibraryRecommendations({
        books,
        progressMap,
        readingProgressMap,
        favorites,
        openedEpisodeIds,
        audienceFilter,
        isNight
      }),
    [
      books,
      progressMap,
      readingProgressMap,
      favorites,
      openedEpisodeIds,
      audienceFilter,
      isNight
    ]
  );

  const recommendedEpisodes = useMemo(
    () => curatedShelfData.episodes.slice(0, 5),
    [curatedShelfData.episodes]
  );

  const newArrivalsShelfData = useMemo(
    () =>
      buildNewArrivalsShelfData({
        books,
        audienceFilter,
        openedEpisodeIds,
        progressMap,
        readingProgressMap
      }),
    [books, audienceFilter, openedEpisodeIds, progressMap, readingProgressMap]
  );

  const seasonalReadingShowcase = useMemo(
    () => buildSeasonalReadingShowcase(books, audienceFilter),
    [books, audienceFilter]
  );

  const syncRecScroll = useCallback(() => {
    const el = recSlideRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setRecScrollState({
      canPrev: el.scrollLeft > 8,
      canNext: el.scrollLeft < maxScroll - 8
    });

    const firstCard = el.firstElementChild as HTMLElement | null;
    if (firstCard && recommendedEpisodes.length > 0) {
      const cardStep = firstCard.offsetWidth + 12;
      const idx = Math.round(el.scrollLeft / Math.max(1, cardStep));
      setActiveRecIdx(Math.min(recommendedEpisodes.length - 1, Math.max(0, idx)));
    }
  }, [recommendedEpisodes.length]);

  const syncBooksScroll = useCallback(() => {
    const el = booksStripRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setBooksScrollState({
      canPrev: el.scrollLeft > 8,
      canNext: el.scrollLeft < maxScroll - 8
    });
  }, []);

  useEffect(() => {
    if (!hasPassedGate) return;
    const rafId = window.requestAnimationFrame(() => {
      syncRecScroll();
      syncBooksScroll();
    });
    const onResize = () => {
      syncRecScroll();
      syncBooksScroll();
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [hasPassedGate, recommendedEpisodes.length, visibleBooks.length, syncRecScroll, syncBooksScroll]);

  const scrollTrackBy = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: -1 | 1
  ) => {
    const el = ref.current;
    if (!el) return;
    const step = Math.max(240, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const scrollRecToIndex = (idx: number) => {
    const el = recSlideRef.current;
    if (!el) return;
    const target = el.children[idx] as HTMLElement | undefined;
    if (!target) return;
    el.scrollTo({ left: Math.max(0, target.offsetLeft - 14), behavior: 'smooth' });
  };

  const handleOpenGate = () => {
    if (isOpeningGate) return;
    setIsOpeningGate(true);
    setTimeout(() => {
      enterLibraryFromGate();
      setIsOpeningGate(false);
    }, 480);
  };

  // ============================================================================
  // LỚP 1: CỔNG ĐỒI MƠ (Full-bleed 100vw × 100dvh, chữ & nút "Mời vào!" đè lên đáy tranh)
  // ============================================================================
  if (!hasPassedGate) {
    const gateArtSrc = isNight ? '/images/home/doi-mo-night.jpg' : '/images/home/doi-mo-day.jpg';
    return (
      <div
        className={`relative w-full h-[100dvh] max-h-[100dvh] overflow-hidden select-none bg-[#101612] transition-all duration-500 ${
          isOpeningGate ? 'opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
        }`}
      >
        <img
          src={gateArtSrc}
          alt="Thư viện Đồi Mơ"
          className="w-full h-full object-cover object-center block select-none"
        />

        {/* Subtle Top Vignette for Day/Night Toggle Clarity */}
        <div
          aria-hidden="true"
          style={{
            background: 'linear-gradient(180deg, rgba(10,14,11,0.34) 0%, rgba(10,14,11,0) 100%)'
          }}
          className="absolute inset-x-0 top-0 h-24 pointer-events-none"
        />

        <button
          type="button"
          onClick={toggleNight}
          aria-label={isNight ? 'Giao diện ban ngày' : 'Giao diện ban đêm'}
          style={{
            backgroundColor: 'rgba(18, 24, 20, 0.52)',
            border: '1px solid rgba(248, 245, 238, 0.30)',
            color: '#F8F5EE'
          }}
          className="w-9 h-9 md:w-10 md:h-10 rounded-full backdrop-blur-md flex items-center justify-center absolute top-[max(14px,env(safe-area-inset-top))] right-4 md:top-5 md:right-6 z-20 shadow-sm transition hover:scale-105"
        >
          {isNight ? (
            <SunIcon size={18} strokeWidth={1.85} />
          ) : (
            <MoonIcon size={18} strokeWidth={1.85} />
          )}
        </button>

        {isNight && (
          <>
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(circle, rgba(212,172,110,0.42) 0%, rgba(212,172,110,0) 72%)'
              }}
              className="lantern-aura absolute top-[30%] left-[20%] w-20 h-20 rounded-full"
            />
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(circle, rgba(212,172,110,0.36) 0%, rgba(212,172,110,0) 72%)',
                animationDelay: '1.8s'
              }}
              className="lantern-aura absolute top-[28%] right-[18%] w-16 h-16 rounded-full"
            />
            <div
              aria-hidden="true"
              style={{ backgroundColor: '#F3D289' }}
              className="firefly-dot absolute bottom-[34%] left-[28%] w-1.5 h-1.5 rounded-full"
            />
            <div
              aria-hidden="true"
              style={{ backgroundColor: '#F3D289', animationDelay: '2.1s' }}
              className="firefly-dot absolute bottom-[40%] right-[26%] w-1.5 h-1.5 rounded-full"
            />
          </>
        )}

        {/* Bottom 1/3 Cinematic Scrim + Centered Title, Subtitle & "Mời vào!" CTA */}
        <div
          style={{
            background:
              'linear-gradient(180deg, rgba(10,14,11,0) 0%, rgba(10,14,11,0.58) 44%, rgba(9,13,10,0.90) 100%)'
          }}
          className="absolute inset-x-0 bottom-0 pt-16 md:pt-20 pb-[max(24px,calc(env(safe-area-inset-bottom)+16px))] md:pb-9 px-6 flex flex-col items-center text-center z-10"
        >
          <h1 className="text-[24px] sm:text-[28px] md:text-[34px] font-bold font-editorial text-[#F8F5EE] leading-snug tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
            Thư viện Đồi Mơ
          </h1>
          <p className="text-[13px] sm:text-[14px] md:text-[15.5px] mt-1 text-[#EFE9DC]/90 font-medium tracking-wide drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)]">
            Thư viện nghe và đọc trước giờ đi ngủ
          </p>

          <button
            type="button"
            onClick={handleOpenGate}
            style={{
              backgroundColor: '#354F3E',
              color: '#F8F5EE',
              border: '1px solid rgba(248, 245, 238, 0.32)'
            }}
            className="mt-4 md:mt-5 h-[40px] md:h-[44px] px-7 md:px-9 rounded-full text-[13.5px] md:text-[14.5px] font-semibold inline-flex items-center justify-center gap-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.36)] transition hover:brightness-110 active:scale-[0.98]"
          >
            <span>Mời vào!</span>
            <ChevronRightIcon size={17} strokeWidth={1.95} />
          </button>
        </div>
      </div>
    );
  }

  // ============================================================================
  // LỚP 2: KHÔNG GIAN CHUNG (Tạp chí Sách Tranh Giàu Hình Ảnh + Menu Ghim 2x)
  // ============================================================================
  const foyerArtSrc = isNight ? FOYER_HERO_ART.night : FOYER_HERO_ART.day;
  const foyerWashBg = isNight ? BOOK_PRESETS.moss.nightWash : BOOK_PRESETS.moss.dayWash;
  const totalPublishedEpisodes = visibleBooks.reduce((sum, b) => sum + b.episodes.length, 0);
  const oakShelfStyle: React.CSSProperties = isNight
    ? {
        background: 'linear-gradient(180deg, #3A2F24 0%, #261E16 100%)',
        border: '1px solid #4E3E30',
        boxShadow: '0 6px 14px rgba(0, 0, 0, 0.45)'
      }
    : {
        background: 'linear-gradient(180deg, #E2D2BA 0%, #CBB594 100%)',
        border: '1px solid #B79F7D',
        boxShadow: '0 6px 14px rgba(72, 54, 34, 0.14)'
      };

  const resumeSummaryLabel = (() => {
    if (activeResumes.length === 0) return '';
    const lead = activeResumes[0];
    const prefix =
      activeResumes.length > 1
        ? `Đang đọc & đang nghe (${activeResumes.length})`
        : lead.kind === 'next_up'
          ? 'Tập tiếp theo'
          : lead.mode === 'reading'
            ? 'Đang đọc'
            : 'Đang nghe';
    return `${prefix} · Tập ${lead.episode.episodeCode}: ${lead.episode.title}`;
  })();

  return (
    <div className="pb-6">
      {/* Compact Sticky Pinned Menu (48px Mobile / 54px Desktop) */}
      <header
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderBottom: '1.5px solid var(--border-hairline)'
        }}
        className="sticky top-0 z-20 h-[48px] md:h-[54px] px-2.5 sm:px-3.5 md:px-6 flex items-center justify-between gap-1.5"
      >
        <LibraryWayfinder currentStep="foyer" />

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => openUtilitySheet('search')}
            aria-label="Tìm kiếm"
            style={{ color: 'var(--text-primary)' }}
            className="w-[38px] h-[38px] rounded-[8px] hover:bg-[var(--bg-surface)] flex items-center justify-center transition"
          >
            <SearchIcon
              size={19}
              strokeWidth={1.85}
              className="w-[18px] h-[18px] md:w-[20px] md:h-[20px]"
            />
          </button>

          <button
            type="button"
            onClick={() => openUtilitySheet('saved')}
            aria-label="Đã lưu"
            style={{
              color: favorites.length > 0 ? 'var(--accent-berry)' : 'var(--text-primary)'
            }}
            className="w-[38px] h-[38px] rounded-[8px] hover:bg-[var(--bg-surface)] flex items-center justify-center relative transition"
          >
            <BookmarkIcon
              size={19}
              strokeWidth={1.85}
              filled={favorites.length > 0}
              className="w-[18px] h-[18px] md:w-[20px] md:h-[20px]"
            />
            {favorites.length > 0 && (
              <span
                aria-hidden="true"
                style={{ backgroundColor: 'var(--accent-warm)' }}
                className="w-1.5 h-1.5 rounded-full absolute top-1.5 right-1.5"
              />
            )}
          </button>

          <button
            type="button"
            onClick={toggleNight}
            aria-label={isNight ? 'Giao diện sáng' : 'Giao diện đêm'}
            style={{ color: 'var(--text-primary)' }}
            className="w-[38px] h-[38px] rounded-[8px] hover:bg-[var(--bg-surface)] flex items-center justify-center transition"
          >
            {isNight ? (
              <SunIcon
                size={19}
                strokeWidth={1.85}
                className="w-[18px] h-[18px] md:w-[20px] md:h-[20px]"
              />
            ) : (
              <MoonIcon
                size={19}
                strokeWidth={1.85}
                className="w-[18px] h-[18px] md:w-[20px] md:h-[20px]"
              />
            )}
          </button>
        </div>
      </header>

      {/* Scenic Hero Stage + Centered "Không gian chung" + Minimalist 1-Line Collapsible Resume */}
      <section aria-label="Không gian chung" className="md:px-6 md:pt-3.5">
        <button
          type="button"
          onClick={() => setIsHeroZoomOpen(true)}
          aria-label="Chạm để xem toàn màn hình tranh Không gian chung"
          style={{ backgroundColor: foyerWashBg }}
          className="block relative w-full h-[136px] sm:h-[156px] md:h-[180px] lg:h-[196px] md:rounded-[12px] md:border md:border-[var(--border-hairline)] overflow-hidden select-none transition active:scale-[0.995]"
        >
          <img
            src={foyerArtSrc}
            alt="Không gian chung Thư viện Đồi Mơ"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-center block select-none"
          />
          <div
            aria-hidden="true"
            style={{
              background: 'linear-gradient(180deg, rgba(0,0,0,0) 40%, var(--bg-canvas) 100%)'
            }}
            className="absolute inset-0 pointer-events-none"
          />
        </button>

        <div className="px-3.5 -mt-7 md:-mt-8 relative z-10 flex flex-col items-center text-center">
          <h1 className="text-[20px] md:text-[24px] font-bold font-editorial tracking-tight">
            Không gian chung
          </h1>
          <p
            className="text-[11.5px] mt-0.5 tabular-nums"
            style={{ color: 'var(--text-secondary)' }}
          >
            {visibleBooks.length} bộ sách · {THEMATIC_HALLS.length} kệ sách · {totalPublishedEpisodes} tập
          </p>

          {/* Thanh lọc chiều sâu tiếp nhận (Tất cả · Khởi mở 8–11 · Suy tưởng 12–18) */}
          <div
            role="group"
            aria-label="Lọc tủ sách theo chiều sâu tiếp nhận"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)'
            }}
            className="mt-2 p-0.5 rounded-full inline-flex items-center gap-0.5 max-w-full overflow-x-auto no-scrollbar"
          >
            {AUDIENCE_FILTER_PILLS.map((pill) => {
              const active = audienceFilter === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleAudienceChange(pill.key)}
                  style={{
                    backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                    color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    border: active ? '1px solid var(--border-hairline)' : '1px solid transparent'
                  }}
                  className={`h-[36px] px-3.5 rounded-full text-[11.5px] whitespace-nowrap transition ${
                    active ? 'font-semibold shadow-sm' : 'font-medium hover:opacity-85'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {/* THẺ NGHE TỐI NAY 1 CHẠM (Audio-first & Bedtime-first · Mặc định Hết tập dừng êm) */}
          {(() => {
            const activeResumeTarget = isHydrated ? primaryAudioResume : null;
            const cardBook = activeResumeTarget?.book || tonightStarter?.book || null;
            const cardEpisode = activeResumeTarget?.episode || tonightStarter?.episode || null;
            if (!cardBook || !cardEpisode) return null;

            const isCardPlaying = Boolean(activeEpisode?.id === cardEpisode.id && isPlaying);
            const resumePct = activeResumeTarget ? getContinuePercent(activeResumeTarget) : 0;
            const eyebrowLabel = activeResumeTarget
              ? activeResumeTarget.kind === 'next_up'
                ? 'Tập tiếp theo tối nay · Hết tập dừng êm'
                : `Đang nghe · ${resumePct}% · Hết tập dừng êm`
              : 'Gợi ý nghe tối nay · Hết tập dừng êm';

            const durationSubtitle =
              activeResumeTarget && activeResumeTarget.kind === 'in_progress'
                ? `${formatClock(activeResumeTarget.progressSeconds)} / ${formatClock(
                    activeResumeTarget.durationSeconds
                  )}`
                : getEpisodeDurationLabel(cardEpisode, {
                    preferredDurationSeconds: activeResumeTarget?.durationSeconds
                  });

            return (
              <div className="mt-2.5 w-full max-w-[560px] flex flex-col items-center">
                <div
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="w-full rounded-[11px] p-2.5 md:p-3 flex items-center gap-3 text-left shadow-sm"
                >
                  <Link
                    href={`/episodes/${cardEpisode.id}`}
                    className="w-[46px] sm:w-[50px] shrink-0 block transition active:scale-[0.98]"
                  >
                    <BookCover
                      src={cardEpisode.effectiveCoverUrl}
                      alt={cardEpisode.title}
                      focalPoint={cardBook.coverFocalPoint}
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <span
                      suppressHydrationWarning
                      className="text-[10px] font-bold uppercase tracking-wider block truncate tabular-nums"
                      style={{ color: 'var(--accent-warm-text)' }}
                    >
                      {eyebrowLabel}
                    </span>
                    <Link href={`/episodes/${cardEpisode.id}`}>
                      <h2 className="text-[13.5px] md:text-[14.5px] font-semibold font-editorial truncate mt-0.5">
                        Tập {cardEpisode.episodeCode}: {cardEpisode.title}
                      </h2>
                    </Link>
                    <p
                      suppressHydrationWarning
                      className="text-[11px] truncate tabular-nums"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {cardBook.title} · {durationSubtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label={
                      isCardPlaying
                        ? `Tạm dừng ${cardEpisode.title}`
                        : `Nghe ngay ${cardEpisode.title}`
                    }
                    onClick={() => playEpisode(cardBook, cardEpisode)}
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--accent-primary-fg)'
                    }}
                    className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 shadow-sm transition hover:opacity-90 active:scale-[0.96]"
                  >
                    {isCardPlaying ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
                  </button>
                </div>

                {isHydrated && secondaryResumeItem && (
                  <div className="mt-1.5 w-full flex justify-center">
                    <button
                      type="button"
                      aria-expanded={isResumeOpen}
                      onClick={() => setIsResumeOpen((prev) => !prev)}
                      style={{ color: 'var(--text-secondary)' }}
                      className="min-h-[36px] px-3 rounded-full text-[11px] font-medium inline-flex items-center gap-1 transition hover:opacity-85"
                    >
                      <span className="truncate max-w-[280px] sm:max-w-[380px]">
                        {secondaryResumeItem.mode === 'reading' ? 'Đang đọc dở' : 'Bộ đang mở khác'}: Tập{' '}
                        {secondaryResumeItem.episode.episodeCode} · {secondaryResumeItem.episode.title}
                      </span>
                      <ChevronDownIcon
                        size={12}
                        strokeWidth={1.85}
                        className={`shrink-0 transition-transform ${isResumeOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                  </div>
                )}

                {isHydrated && secondaryResumeItem && isResumeOpen && (
                  <div
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: '1px solid var(--border-hairline)'
                    }}
                    className="mt-1.5 w-full rounded-[10px] p-2.5 flex items-center gap-2.5 text-left shadow-sm"
                  >
                    <Link
                      href={`/episodes/${secondaryResumeItem.episode.id}`}
                      className="w-[40px] shrink-0 block"
                    >
                      <BookCover
                        src={secondaryResumeItem.episode.effectiveCoverUrl}
                        alt={secondaryResumeItem.episode.title}
                        focalPoint={secondaryResumeItem.book.coverFocalPoint}
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/episodes/${secondaryResumeItem.episode.id}`}>
                        <h3 className="text-[13px] font-semibold font-editorial truncate">
                          Tập {secondaryResumeItem.episode.episodeCode}: {secondaryResumeItem.episode.title}
                        </h3>
                      </Link>
                      <p
                        className="text-[11px] truncate tabular-nums"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {secondaryResumeItem.book.title} · {getContinuePercent(secondaryResumeItem)}%
                      </p>
                    </div>
                    {secondaryResumeItem.mode === 'audio' &&
                    !isEpisodeReadingOnly(secondaryResumeItem.episode) ? (
                      <button
                        type="button"
                        aria-label={`Nghe tiếp ${secondaryResumeItem.episode.title}`}
                        onClick={() =>
                          playEpisode(secondaryResumeItem.book, secondaryResumeItem.episode)
                        }
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: 'var(--accent-primary-fg)'
                        }}
                        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                      >
                        <PlayIcon size={13} />
                      </button>
                    ) : (
                      <Link
                        href={`/episodes/${secondaryResumeItem.episode.id}`}
                        aria-label={`Đọc tiếp ${secondaryResumeItem.episode.title}`}
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: 'var(--accent-primary-fg)'
                        }}
                        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                      >
                        <BookOpenIcon size={14} />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </section>

      {/* Main Compact Editorial Body */}
      <div className="px-3.5 md:px-6 mt-4 md:mt-5 space-y-5 md:space-y-6 min-w-0">
        {/* TẦNG 1: CÓ THỂ BẠN SẼ THÍCH (Slide gạt ngang tối đa 5 tập gợi ý theo hành vi) */}
        {recommendedEpisodes.length > 0 && (
          <section aria-label="Có thể bạn sẽ thích" className="min-w-0">
            <div className="flex items-end justify-between gap-2 mb-2.5">
              <div className="min-w-0">
                <h2 className="text-[16px] md:text-[17.5px] font-bold font-editorial">
                  Có thể bạn sẽ thích
                </h2>
                <p
                  suppressHydrationWarning
                  className="text-[11.5px]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {isHydrated && curatedShelfData.hasUserActivity
                    ? 'Gợi ý các tập có nội dung tương tự từ mạch đọc & nghe của bạn'
                    : 'Tuyển chọn các tập mở đầu dành cho bạn'}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  suppressHydrationWarning
                  className="text-[11.5px] font-semibold tabular-nums"
                  style={{ color: 'var(--accent-warm-text)' }}
                >
                  {recommendedEpisodes.length} gợi ý
                </span>
                {recommendedEpisodes.length > 1 && (
                  <div className="hidden md:inline-flex items-center gap-1 ml-1">
                    <button
                      type="button"
                      aria-label="Trượt về gợi ý trước"
                      disabled={!recScrollState.canPrev}
                      onClick={() => scrollTrackBy(recSlideRef, -1)}
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-primary)'
                      }}
                      className="w-8 h-8 rounded-full flex items-center justify-center transition hover:opacity-85 disabled:opacity-35"
                    >
                      <ChevronLeftIcon size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label="Trượt tới gợi ý tiếp theo"
                      disabled={!recScrollState.canNext}
                      onClick={() => scrollTrackBy(recSlideRef, 1)}
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-primary)'
                      }}
                      className="w-8 h-8 rounded-full flex items-center justify-center transition hover:opacity-85 disabled:opacity-35"
                    >
                      <ChevronRightIcon size={15} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div
              ref={recSlideRef}
              onScroll={syncRecScroll}
              className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth pb-1 -mx-3.5 px-3.5 md:mx-0 md:px-0"
            >
              {recommendedEpisodes.map(({ book, episode, reason }) => {
                const isItemPlaying = activeEpisode?.id === episode.id && isPlaying;
                const durLabel = getEpisodeDurationLabel(episode, { prefixTextOnly: true });
                const epHasAudio = !isEpisodeReadingOnly(episode);

                return (
                  <div
                    key={episode.id}
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: '1px solid var(--border-hairline)'
                    }}
                    className="w-[85%] max-w-[336px] sm:w-[58%] sm:max-w-[360px] md:w-[calc(44%-8px)] lg:w-[calc(42%-8px)] shrink-0 snap-start rounded-[11px] p-2.5 md:p-3 flex items-center gap-3 shadow-sm transition hover:shadow-md"
                  >
                    <Link
                      href={`/episodes/${episode.id}`}
                      className="w-[66px] sm:w-[72px] shrink-0 block transition active:scale-[0.98]"
                    >
                      <BookCover
                        src={episode.effectiveCoverUrl}
                        alt={episode.title}
                        focalPoint={book.coverFocalPoint}
                      />
                    </Link>

                    <Link
                      href={`/episodes/${episode.id}`}
                      className="flex-1 min-w-0 space-y-0.5"
                    >
                      <p
                        suppressHydrationWarning
                        className="text-[10.5px] font-semibold truncate"
                        style={{ color: 'var(--accent-warm-text)' }}
                      >
                        {reason}
                      </p>
                      <h3 className="text-[13.5px] md:text-[14.5px] font-bold font-editorial leading-[1.45] line-clamp-2">
                        Tập {episode.episodeCode}: {episode.title}
                      </h3>
                      <p
                        className="text-[11px] truncate tabular-nums"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {book.title} · {durLabel}
                      </p>
                    </Link>

                    {epHasAudio ? (
                      <button
                        type="button"
                        aria-label={
                          isItemPlaying ? `Tạm dừng ${episode.title}` : `Nghe ${episode.title}`
                        }
                        onClick={() => playEpisode(book, episode)}
                        style={{
                          backgroundColor: isItemPlaying
                            ? 'var(--accent-primary)'
                            : 'var(--bg-surface)',
                          color: isItemPlaying
                            ? 'var(--accent-primary-fg)'
                            : 'var(--accent-primary)',
                          border: '1px solid var(--border-hairline)'
                        }}
                        className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition"
                      >
                        {isItemPlaying ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
                      </button>
                    ) : (
                      <Link
                        href={`/episodes/${episode.id}`}
                        aria-label={`Đọc ${episode.title}`}
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--accent-primary)',
                          border: '1px solid var(--border-hairline)'
                        }}
                        className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition"
                      >
                        <BookOpenIcon size={15} />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>

            {recommendedEpisodes.length > 1 && (
              <div
                aria-label="Vị trí slide gợi ý"
                className="flex md:hidden items-center justify-center gap-1.5 mt-2"
              >
                {recommendedEpisodes.map(({ episode }, idx) => {
                  const active = idx === activeRecIdx;
                  return (
                    <button
                      key={`rec-dot-${episode.id}`}
                      type="button"
                      aria-label={`Xem gợi ý ${idx + 1}`}
                      aria-current={active ? 'true' : undefined}
                      onClick={() => scrollRecToIndex(idx)}
                      style={{
                        backgroundColor: active ? 'var(--accent-warm)' : 'var(--border-hairline)'
                      }}
                      className={`h-1.5 rounded-full transition-all ${
                        active ? 'w-4' : 'w-1.5'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* CHUYÊN MỤC XUYÊN KỆ THEO MÙA: NHỮNG ĐÊM ĐỌC SÁCH CÙNG ĐỒI MƠ (Tự động bật sáng khi có sách Mùa đọc) */}
        {seasonalReadingShowcase.books.length > 0 && (
          <section aria-label="Những Đêm Đọc Sách Cùng Đồi Mơ" className="min-w-0">
            <div className="flex items-end justify-between gap-2 mb-2.5">
              <div className="min-w-0">
                <p
                  className="text-[10.5px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--accent-warm-text)' }}
                >
                  Ấn hiệu Đọc đêm Toàn văn · {seasonalReadingShowcase.seasonLabel}
                </p>
                <h2 className="text-[16px] md:text-[17.5px] font-bold font-editorial leading-[1.45]">
                  Những Đêm Đọc Sách Cùng Đồi Mơ
                </h2>
                <p className="text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
                  Mỗi tối một chương nguyên tác trọn vẹn cùng lời dẫn ngắn của Người Thủ Thư
                </p>
              </div>

              <Link
                href="/halls/van-chuong-nghe-thuat#ngan-kinh-dien-viet-nam"
                style={{ color: 'var(--accent-warm-text)' }}
                className="text-xs font-semibold inline-flex items-center gap-0.5 shrink-0 hover:underline py-0.5"
              >
                <FeatherIcon size={13} />
                <span>Tủ sách Kinh điển</span>
                <ChevronRightIcon size={12} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {seasonalReadingShowcase.books.slice(0, 4).map((book) => {
                const audioEps = book.episodes.filter((ep) => !isEpisodeReadingOnly(ep));
                const nextAudioEp =
                  audioEps.find((ep) => !progressMap[ep.id]?.completed) || audioEps[0] || null;
                const isBookActivePlaying = Boolean(
                  nextAudioEp && activeEpisode?.id === nextAudioEp.id && isPlaying
                );
                const badgeText =
                  getClassicEditionBadge(book) || `${resolveBookHall(book).shortTitle} · Toàn văn`;
                const completedCount = book.episodes.filter(
                  (ep) => progressMap[ep.id]?.completed
                ).length;
                const statsLabel = formatBookAvailabilityLabel(book, completedCount);
                const noteText =
                  (book.knowledgeMeta?.librarianNote || '').trim() ||
                  book.subtitle ||
                  book.description;

                return (
                  <div
                    key={`seasonal-reading-${book.id}`}
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: '1px solid var(--border-hairline)'
                    }}
                    className="rounded-[11px] p-3 flex items-center gap-3 shadow-sm transition hover:shadow-md"
                  >
                    <Link
                      href={`/books/${book.slug}`}
                      className="w-[68px] sm:w-[74px] shrink-0 block transition active:scale-[0.98]"
                    >
                      <BookCover
                        src={book.coverUrl}
                        alt={book.title}
                        focalPoint={book.coverFocalPoint}
                        preset={book.themePreset}
                        codeLabel={book.knowledgeMeta?.primaryLine}
                      />
                    </Link>

                    <Link href={`/books/${book.slug}`} className="flex-1 min-w-0 space-y-0.5">
                      <p
                        className="text-[10.5px] font-semibold truncate"
                        style={{ color: 'var(--accent-warm-text)' }}
                      >
                        {badgeText}
                      </p>
                      <h3 className="text-[14px] md:text-[15px] font-bold font-editorial leading-[1.45] line-clamp-2">
                        {book.title}
                      </h3>
                      <p
                        className="text-[11px] truncate tabular-nums"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {book.author ? `${book.author} · ${statsLabel}` : statsLabel}
                      </p>
                      {noteText && (
                        <p
                          className="text-[11.5px] font-editorial italic line-clamp-1 pt-0.5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {noteText}
                        </p>
                      )}
                    </Link>

                    {nextAudioEp ? (
                      <button
                        type="button"
                        aria-label={
                          isBookActivePlaying
                            ? `Tạm dừng ${nextAudioEp.title}`
                            : `Nghe ${book.title}`
                        }
                        onClick={() => playEpisode(book, nextAudioEp)}
                        style={{
                          backgroundColor: isBookActivePlaying
                            ? 'var(--accent-primary)'
                            : 'var(--bg-surface)',
                          color: isBookActivePlaying
                            ? 'var(--accent-primary-fg)'
                            : 'var(--accent-primary)',
                          border: '1px solid var(--border-hairline)'
                        }}
                        className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition"
                      >
                        {isBookActivePlaying ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
                      </button>
                    ) : (
                      <Link
                        href={`/books/${book.slug}`}
                        aria-label={`Mở ${book.title}`}
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--accent-primary)',
                          border: '1px solid var(--border-hairline)'
                        }}
                        className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition"
                      >
                        <BookOpenIcon size={15} />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TẦNG 2: 8 KỆ TOÀN DIỆN (Lưới 2×4 di động / 4×2 máy tính cân đối + lối vào Mới lên kệ) */}
        <section aria-label="Các kệ sách">
          <div className="flex items-end justify-between gap-2 mb-2.5">
            <div className="min-w-0">
              <h2 className="text-[16px] md:text-[17.5px] font-bold font-editorial">
                Các kệ sách
              </h2>
              <p className="text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
                8 không gian tri thức, trưởng thành, đời sống và giải trí
              </p>
            </div>

            <Link
              href={`/halls/${NEW_ARRIVALS_HALL_SLUG}`}
              style={{ color: 'var(--accent-warm-text)' }}
              className="text-xs font-semibold inline-flex items-center gap-0.5 shrink-0 hover:underline py-0.5"
            >
              <CuratedSparkIcon size={13} />
              <span>Mới lên kệ</span>
              <ChevronRightIcon size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 md:gap-3.5">
            {THEMATIC_HALLS.map((hall) => {
              const hallBooks = booksByHall.get(hall.slug) || [];
              const isLit = hallBooks.length > 0;
              const totalEps = hallBooks.reduce((sum, b) => sum + b.episodes.length, 0);
              const preset = BOOK_PRESETS[hall.preset];
              const accentColor = isNight ? preset.nightAccent : preset.dayAccent;
              const hallArtSrc = isNight ? hall.nightHeroUrl : hall.dayHeroUrl;

              return (
                <Link
                  key={hall.slug}
                  href={`/halls/${hall.slug}`}
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="group rounded-[10px] overflow-hidden flex flex-col shadow-sm transition hover:shadow-md active:scale-[0.99]"
                >
                  <div
                    style={{
                      backgroundColor: isNight ? preset.nightWash : preset.dayWash,
                      borderBottom: '1px solid var(--border-hairline)'
                    }}
                    className="w-full aspect-[4/3] overflow-hidden relative"
                  >
                    <img
                      src={hallArtSrc}
                      alt={hall.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-center block select-none transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="p-2.5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start gap-1">
                        <span
                          style={{
                            color: isLit ? accentColor : 'var(--text-secondary)'
                          }}
                          className="shrink-0 mt-0.5"
                        >
                          <HallIcon slug={hall.slug} size={13} />
                        </span>
                        <h3 className="text-[13px] md:text-[14px] font-bold font-editorial leading-snug line-clamp-2">
                          {hall.shortTitle}
                        </h3>
                      </div>

                      <p
                        className="text-[11.5px] mt-0.5 line-clamp-1"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {hall.epigraph}
                      </p>
                    </div>

                    <div
                      style={{ borderTop: '1px solid var(--border-hairline)' }}
                      className="mt-2 pt-1.5 flex items-center justify-between gap-1 text-[11.5px] tabular-nums"
                    >
                      <span
                        className="font-semibold truncate"
                        style={{
                          color: isLit ? 'var(--text-primary)' : 'var(--text-secondary)'
                        }}
                      >
                        {isLit
                          ? totalEps > 0
                            ? `${hallBooks.length} bộ · ${totalEps} tập`
                            : `${hallBooks.length} bộ quy hoạch`
                          : 'Sắp có sách'}
                      </span>

                      <span
                        style={{ color: isLit ? 'var(--accent-warm-text)' : 'var(--text-secondary)' }}
                        className="font-semibold inline-flex items-center gap-0.5 shrink-0"
                      >
                        <span>{isLit ? 'Mở' : 'Xem'}</span>
                        <ChevronRightIcon size={12} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* TẦNG 3: TỦ SÁCH ĐỒI MƠ (Dải kệ bìa 3:4 gạt ngang 1 hàng trên thanh gỗ sồi) */}
        {visibleBooks.length > 0 && (
          <section aria-label="Tủ sách Đồi Mơ" className="min-w-0">
            <div className="flex items-end justify-between gap-2 mb-2.5">
              <div className="min-w-0">
                <h2 className="text-[16px] md:text-[17.5px] font-bold font-editorial">
                  Tủ sách Đồi Mơ
                </h2>
                <p className="text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
                  Chạm vào bìa sách để mở mục lục từng bộ
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <div className="hidden md:inline-flex items-center gap-1 mr-1">
                  <button
                    type="button"
                    aria-label="Trượt tủ sách sang trái"
                    disabled={!booksScrollState.canPrev}
                    onClick={() => scrollTrackBy(booksStripRef, -1)}
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: '1px solid var(--border-hairline)',
                      color: 'var(--text-primary)'
                    }}
                    className="w-8 h-8 rounded-full flex items-center justify-center transition hover:opacity-85 disabled:opacity-35"
                  >
                    <ChevronLeftIcon size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label="Trượt tủ sách sang phải"
                    disabled={!booksScrollState.canNext}
                    onClick={() => scrollTrackBy(booksStripRef, 1)}
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: '1px solid var(--border-hairline)',
                      color: 'var(--text-primary)'
                    }}
                    className="w-8 h-8 rounded-full flex items-center justify-center transition hover:opacity-85 disabled:opacity-35"
                  >
                    <ChevronRightIcon size={15} />
                  </button>
                </div>

                <Link
                  href="/books"
                  style={{ color: 'var(--accent-primary)' }}
                  className="text-xs font-semibold inline-flex items-center gap-0.5 shrink-0 hover:underline py-1"
                >
                  <span>Tất cả ({visibleBooks.length})</span>
                  <ChevronRightIcon size={13} />
                </Link>
              </div>
            </div>

            <div
              ref={booksStripRef}
              onScroll={syncBooksScroll}
              className="overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth pb-1 -mx-3.5 px-3.5 md:mx-0 md:px-0"
            >
              <div className="inline-flex flex-col min-w-full">
                {/* Hàng 1: Dãy bìa sách 3:4 đứng trên kệ */}
                <div className="flex items-end gap-3 md:gap-4 px-0.5">
                  {foyerShowcaseBooks.map((book) => (
                    <Link
                      key={`strip-cover-${book.id}`}
                      href={`/books/${book.slug}`}
                      className="w-[96px] sm:w-[108px] md:w-[116px] shrink-0 snap-start block transition active:scale-[0.98]"
                    >
                      <BookCover
                        src={book.coverUrl}
                        alt={book.title}
                        focalPoint={book.coverFocalPoint}
                        preset={book.themePreset}
                        codeLabel={book.knowledgeMeta?.primaryLine}
                      />
                    </Link>
                  ))}
                  {visibleBooks.length > foyerShowcaseBooks.length && (
                    <Link
                      href="/books"
                      className="w-[96px] sm:w-[108px] md:w-[116px] shrink-0 snap-start block transition active:scale-[0.98]"
                    >
                      <div
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          border: '1px solid var(--border-hairline)',
                          color: 'var(--text-primary)'
                        }}
                        className="aspect-[3/4] w-full rounded-[7px] p-2.5 flex flex-col items-center justify-center text-center gap-1.5"
                      >
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--accent-warm-text)',
                            border: '1px solid var(--border-hairline)'
                          }}
                        >
                          <ChevronRightIcon size={14} />
                        </span>
                        <span className="text-[11.5px] font-editorial font-semibold leading-snug">
                          Xem trọn bộ {visibleBooks.length} đầu sách
                        </span>
                        <span
                          className="text-[9.5px] tabular-nums"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          8 kệ · 30 dòng
                        </span>
                      </div>
                    </Link>
                  )}
                </div>

                {/* Hàng 2: Thanh gỗ sồi liền mạch */}
                <div
                  aria-hidden="true"
                  style={oakShelfStyle}
                  className="h-[8px] rounded-[4px] mt-0.5 w-full"
                />

                {/* Hàng 3: Tên bộ sách & số tập */}
                <div className="flex items-start gap-3 md:gap-4 px-0.5 pt-2">
                  {foyerShowcaseBooks.map((book) => (
                    <Link
                      key={`strip-meta-${book.id}`}
                      href={`/books/${book.slug}`}
                      className="w-[96px] sm:w-[108px] md:w-[116px] shrink-0 block min-w-0"
                    >
                      <h3 className="text-[12.5px] md:text-[13px] font-semibold font-editorial leading-snug line-clamp-2">
                        {book.title}
                      </h3>
                      <p
                        className="text-[10.5px] mt-0.5 tabular-nums truncate"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {formatBookAvailabilityLabel(book)}
                      </p>
                    </Link>
                  ))}
                  {visibleBooks.length > foyerShowcaseBooks.length && (
                    <Link
                      href="/books"
                      className="w-[96px] sm:w-[108px] md:w-[116px] shrink-0 block min-w-0"
                    >
                      <h3
                        className="text-[12.5px] md:text-[13px] font-semibold font-editorial leading-snug"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        Toàn bộ tủ sách
                      </h3>
                      <p
                        className="text-[10.5px] mt-0.5 tabular-nums truncate"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        +{visibleBooks.length - foyerShowcaseBooks.length} bộ quy hoạch
                      </p>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Fullscreen Lightbox for Scenic Foyer Artwork */}
      {isHeroZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Không gian chung Thư viện Đồi Mơ"
          onClick={() => setIsHeroZoomOpen(false)}
          style={{ backgroundColor: 'rgba(12, 16, 14, 0.94)' }}
          className="fixed inset-0 z-50 flex flex-col justify-between p-4"
        >
          <div className="flex items-center justify-end">
            <button
              ref={heroZoomCloseRef}
              type="button"
              aria-label="Đóng xem tranh"
              onClick={() => setIsHeroZoomOpen(false)}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#EFE9DC] bg-white/10"
            >
              <CloseIcon size={18} />
            </button>
          </div>

          <div
            className="flex-1 flex items-center justify-center overflow-hidden py-2"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={foyerArtSrc}
              alt="Không gian chung Thư viện Đồi Mơ"
              onClick={() => setIsHeroZoomOpen(false)}
              className="max-h-[84dvh] max-w-full object-contain rounded-[8px] cursor-zoom-out select-none"
            />
          </div>

          <div className="h-4" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
