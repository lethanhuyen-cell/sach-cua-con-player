'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ContinueSuggestion, useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { BookCover } from '@/components/ui/BookCover';
import { resolveThumbUrl } from '@/lib/coverThumbs.generated';
import { LibraryMasthead } from '@/components/layout/LibraryMasthead';
import {
  FestiveShelfCardGarnish,
  FestiveSnowfallOverlay,
  HollySprigOrnament,
  NoelTreeIllustration,
  NoelWreathBadge,
  SnowCrystalMotif,
  WinterStarOrnament
} from '@/components/ui/FestiveWinterTouches';
import { useFestiveSeason } from '@/lib/seasonal';
import { vnFlow } from '@/lib/vietnameseTypography';
import {
  BasketIcon,
  BookmarkIcon,
  BookOpenIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  SearchIcon,
  SunIcon
} from '@/components/ui/Icons';
import {
  formatCompactBookStatus,
  FOYER_HERO_ART,
  isBookPurelyPlanned,
  isCuratedLibraryBook,
  NEW_ARRIVALS_HALL_SLUG,
  sortBooksAudioFirst,
  THEMATIC_HALLS
} from '@/lib/halls';
import { buildLibraryRecommendations } from '@/lib/recommendations';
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

export default function HomeLibraryPage() {
  const {
    books,
    isHydrated,
    isNight,
    toggleNight,
    favorites,
    savedBookIds,
    tonightItems,
    openBasket,
    progressMap,
    readingProgressMap,
    openedEpisodeIds,
    activeBook,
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
  const [expandedHallSlugs, setExpandedHallSlugs] = useState<Record<string, boolean>>({});
  const [audienceFilter, setAudienceFilter] = useState<AudienceFilterKey>('ALL');
  const festive = useFestiveSeason();
  const heroZoomCloseRef = useRef<HTMLButtonElement | null>(null);
  const heroZoomOpenerRef = useRef<HTMLElement | null>(null);

  const totalOriginalCount = useMemo(
    () => books.filter((b) => !isCuratedLibraryBook(b)).length,
    [books]
  );

  const totalCuratedCount = useMemo(
    () => books.filter((b) => isCuratedLibraryBook(b)).length,
    [books]
  );

  useEffect(() => {
    try {
      localStorage.removeItem('litibook_audience_filter_v1');
      const saved = sessionStorage.getItem('litibook_session_audience_v2');
      if (saved) {
        setAudienceFilter(parseSavedAudienceFilter(saved));
      }
    } catch {}
  }, []);

  const handleAudienceChange = (next: AudienceFilterKey) => {
    setAudienceFilter(next);
    try {
      sessionStorage.setItem('litibook_session_audience_v2', next);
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

  const originalBooks = useMemo(
    () => visibleBooks.filter((b) => !isCuratedLibraryBook(b)),
    [visibleBooks]
  );

  const curatedBooks = useMemo(
    () => visibleBooks.filter((b) => isCuratedLibraryBook(b)),
    [visibleBooks]
  );

  const originalShowcaseBooks = useMemo(() => {
    const nonPlanned = originalBooks.filter((b) => !isBookPurelyPlanned(b));
    const pool = nonPlanned.length > 0 ? nonPlanned : originalBooks;
    return pool.slice(0, 6);
  }, [originalBooks]);

  const curatedShowcaseBooks = useMemo(() => {
    const nonPlanned = curatedBooks.filter((b) => !isBookPurelyPlanned(b));
    const pool = nonPlanned.length > 0 ? nonPlanned : curatedBooks;
    return pool.slice(0, 6);
  }, [curatedBooks]);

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
    () => curatedShelfData.episodes.slice(0, 4),
    [curatedShelfData.episodes]
  );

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
    const gateArtSrc = festive.isActive
      ? isNight
        ? festive.gateArt.night
        : festive.gateArt.day
      : isNight
        ? '/images/home/doi-mo-night.jpg'
        : '/images/home/doi-mo-day.jpg';
    return (
      <div
        className={`relative w-full h-[100dvh] max-h-[100dvh] overflow-hidden select-none bg-[#101612] transition-all duration-500 ${
          isOpeningGate ? 'opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
        }`}
      >
        {/* Ambient full-bleed watercolor wash on widescreen Desktop so full vertical scene never crops canopy or signpost */}
        <img
          src={gateArtSrc}
          alt=""
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 w-full h-full object-cover object-center scale-110 blur-2xl opacity-80 pointer-events-none select-none"
        />

        <div className="relative w-full h-full flex items-center justify-center">
          <img
            src={gateArtSrc}
            alt="Thư viện Đồi Mơ"
            className="w-full h-full object-cover object-[47%_50%] sm:object-[50%_50%] lg:w-[min(100vw,100dvh)] lg:object-[50%_52%] block select-none lg:[mask-image:linear-gradient(90deg,transparent_0%,black_10%,black_90%,transparent_100%)] lg:[-webkit-mask-image:linear-gradient(90deg,transparent_0%,black_10%,black_90%,transparent_100%)]"
          />
        </div>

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

        {festive.isActive && (
          <button
            type="button"
            onClick={festive.toggleSnow}
            aria-pressed={festive.snowEnabled}
            aria-label={festive.snowEnabled ? 'Tắt hiệu ứng tuyết rơi' : 'Bật hiệu ứng tuyết rơi'}
            style={{
              backgroundColor: 'rgba(18, 24, 20, 0.56)',
              border: '1px solid rgba(242, 210, 139, 0.38)',
              color: festive.snowEnabled ? '#F7DF9C' : 'rgba(248, 245, 238, 0.65)'
            }}
            className="h-9 md:h-10 px-3 rounded-full backdrop-blur-md inline-flex items-center gap-1.5 text-xs font-medium absolute top-[max(14px,env(safe-area-inset-top))] left-4 md:top-5 md:left-6 z-20 shadow-sm transition hover:scale-105"
          >
            <SnowCrystalMotif size={13} />
            <span>{festive.snowEnabled ? 'Tuyết rơi' : 'Tuyết: Tắt'}</span>
          </button>
        )}

        {festive.isActive && festive.snowEnabled && <FestiveSnowfallOverlay variant="gate" />}

        {isNight && (
          <>
            <div
              aria-hidden="true"
              style={{ backgroundColor: '#F3D289' }}
              className="firefly-dot absolute bottom-[34%] left-[28%] w-1.5 h-1.5 rounded-full"
            />
            <div
              aria-hidden="true"
              style={{ backgroundColor: '#F3D289', animationDelay: '2.1s' }}
              className="firefly-dot absolute bottom-[39%] right-[24%] w-1.5 h-1.5 rounded-full"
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
          {festive.isActive && (
            <div
              style={{
                background:
                  'linear-gradient(135deg, rgba(132, 38, 30, 0.72) 0%, rgba(22, 38, 28, 0.82) 55%, rgba(110, 78, 30, 0.72) 100%)',
                border: '1px solid rgba(244, 212, 138, 0.55)',
                color: '#FCF3DF'
              }}
              className="mb-2.5 px-3.5 py-1.5 rounded-full backdrop-blur-md inline-flex items-center gap-2 shadow-[0_4px_16px_rgba(0,0,0,0.35)]"
            >
              <NoelWreathBadge size={17} />
              <span
                className="text-[12px] sm:text-[13px] font-editorial italic font-medium tracking-wide"
                style={{ lineHeight: 1.48 }}
              >
                {festive.gateBadgeText}
              </span>
              <HollySprigOrnament size={15} surface="gate" />
            </div>
          )}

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
            className="mt-4 md:mt-5 h-[42px] md:h-[44px] px-7 md:px-9 rounded-full text-[13.5px] md:text-[14.5px] font-semibold inline-flex items-center justify-center gap-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.36)] transition hover:brightness-110 active:scale-[0.98]"
          >
            <span>Mời vào!</span>
            <ChevronRightIcon size={17} strokeWidth={1.85} />
          </button>

          {isHydrated && primaryAudioResume && (
            <button
              type="button"
              onClick={() => {
                enterLibraryFromGate();
                playEpisode(primaryAudioResume.book, primaryAudioResume.episode);
              }}
              style={{
                backgroundColor: 'rgba(18, 24, 20, 0.62)',
                color: '#EFE9DC',
                border: '1px solid rgba(239, 233, 220, 0.28)'
              }}
              className="mt-2.5 h-9 px-4 rounded-full backdrop-blur-md text-xs font-medium inline-flex items-center gap-1.5 max-w-[320px] sm:max-w-[400px] transition hover:bg-black/70 active:scale-[0.98]"
            >
              <PlayIcon size={12} className="shrink-0 text-[#ECCB82]" />
              <span className="truncate">
                Nghe tiếp Tập {primaryAudioResume.episode.episodeCode}:{' '}
                {primaryAudioResume.episode.title}
              </span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // LỚP 2: KHÔNG GIAN CHUNG (Ấn Bản Giấy Cotton + Nghe tiếp 1 chạm)
  // ============================================================================
  const foyerArtSrc = festive.isActive
    ? isNight
      ? festive.foyerArt.night
      : festive.foyerArt.day
    : isNight
      ? FOYER_HERO_ART.night
      : FOYER_HERO_ART.day;
  const foyerWashBg = isNight ? BOOK_PRESETS.moss.nightWash : BOOK_PRESETS.moss.dayWash;
  const totalPublishedEpisodes = visibleBooks.reduce((sum, b) => sum + b.episodes.length, 0);

  return (
    <div className="pb-6">
      <LibraryMasthead
        wayfinder={{ currentStep: 'foyer' }}
        actions={
          <>
            <button
              type="button"
              onClick={() => openUtilitySheet('search')}
              aria-label="Tìm kiếm"
              className="masthead-icon-btn w-9 h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center"
            >
              <SearchIcon
                size={18}
                strokeWidth={1.7}
                className="w-[17px] h-[17px] md:w-[18px] md:h-[18px]"
              />
            </button>

            <button
              type="button"
              onClick={openBasket}
              aria-label="Giỏ sách tối nay"
              style={{
                color:
                  tonightItems.length > 0
                    ? 'var(--masthead-icon-active)'
                    : 'var(--masthead-fg)'
              }}
              className="masthead-icon-btn w-9 h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center relative"
            >
              <BasketIcon
                size={18}
                strokeWidth={1.7}
                filled={tonightItems.length > 0}
                className="w-[17px] h-[17px] md:w-[18px] md:h-[18px]"
              />
              {tonightItems.length > 0 && (
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: 'var(--masthead-active-bg)',
                    color: 'var(--masthead-active-fg)'
                  }}
                  className="min-w-[15px] h-[15px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center absolute -top-1 -right-1 tabular-nums"
                >
                  {tonightItems.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => openUtilitySheet('saved')}
              aria-label="Đã lưu"
              style={{
                color:
                  favorites.length + savedBookIds.length > 0
                    ? 'var(--masthead-icon-active)'
                    : 'var(--masthead-fg)'
              }}
              className="masthead-icon-btn w-9 h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center relative"
            >
              <BookmarkIcon
                size={18}
                strokeWidth={1.7}
                filled={favorites.length + savedBookIds.length > 0}
                className="w-[17px] h-[17px] md:w-[18px] md:h-[18px]"
              />
              {favorites.length + savedBookIds.length > 0 && (
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: 'var(--masthead-active-bg)' }}
                  className="w-1.5 h-1.5 rounded-full absolute top-1.5 right-1.5"
                />
              )}
            </button>

            <button
              type="button"
              onClick={toggleNight}
              aria-label={isNight ? 'Giao diện sáng' : 'Giao diện đêm'}
              className="masthead-icon-btn w-9 h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center"
            >
              {isNight ? (
                <SunIcon
                  size={18}
                  strokeWidth={1.7}
                  className="w-[17px] h-[17px] md:w-[18px] md:h-[18px]"
                />
              ) : (
                <MoonIcon
                  size={18}
                  strokeWidth={1.7}
                  className="w-[17px] h-[17px] md:w-[18px] md:h-[18px]"
                />
              )}
            </button>
          </>
        }
      />

      {/* Scenic Hero Stage + Centered "Không gian chung" + Minimalist 1-Line Collapsible Resume */}
      <section
        aria-label="Không gian chung"
        className={festive.isActive ? 'md:px-6 md:pt-5' : 'md:px-6 md:pt-3.5'}
      >
        <button
          type="button"
          onClick={() => setIsHeroZoomOpen(true)}
          aria-label="Chạm để xem toàn màn hình tranh Không gian chung"
          style={{
            backgroundColor: foyerWashBg,
            boxShadow: festive.isActive
              ? '0 12px 30px -12px rgba(140, 88, 32, 0.28)'
              : undefined
          }}
          className={`block relative w-full ${
            festive.isActive
              ? 'h-[192px] sm:h-[224px] md:h-[268px] lg:h-[296px]'
              : 'h-[136px] sm:h-[156px] md:h-[180px] lg:h-[196px]'
          } md:rounded-[12px] md:border ${
            festive.isActive
              ? 'md:border-[rgba(202,154,78,0.48)]'
              : 'md:border-[var(--border-hairline)]'
          } overflow-hidden select-none transition active:scale-[0.995]`}
        >
          <img
            src={foyerArtSrc}
            alt="Không gian chung Thư viện Đồi Mơ"
            fetchPriority="high"
            decoding="async"
            className={`w-full h-full object-cover ${
              festive.isActive ? 'object-[50%_47%]' : 'object-center'
            } block select-none`}
          />
          {festive.isActive && festive.snowEnabled && <FestiveSnowfallOverlay variant="foyer" />}
          <div
            aria-hidden="true"
            style={{
              background: festive.isActive
                ? 'linear-gradient(180deg, rgba(0,0,0,0) 56%, var(--bg-canvas) 100%)'
                : 'linear-gradient(180deg, rgba(0,0,0,0) 40%, var(--bg-canvas) 100%)'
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
            {audienceFilter === 'ALL'
              ? `${books.length} bộ sách`
              : `${visibleBooks.length}/${books.length} bộ sách`}{' '}
            · {THEMATIC_HALLS.length} kệ sách · {totalPublishedEpisodes} tập
          </p>

          {/* THIỆP CHÀO MÙA GIÁNG SINH & NĂM MỚI ẤM ÁP (Cây thông Noel thắp đèn + Lời chúc + Công tắc Tuyết rơi) */}
          {festive.isActive && (
            <div className="mt-2.5 w-full max-w-[600px] festive-noel-card rounded-[13px] px-3 sm:px-4 py-2.5 flex items-center gap-2.5 sm:gap-3.5 text-left relative overflow-hidden">
              {/* Soft snow-frost highlight along upper card rim */}
              <span
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%)'
                }}
                className="absolute inset-x-6 top-0 h-[1.5px] pointer-events-none"
              />

              <NoelTreeIllustration size={44} />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.05em] truncate"
                    style={{ color: 'var(--accent-berry)', lineHeight: 1.45 }}
                  >
                    {festive.eyebrowText}
                  </span>
                  <WinterStarOrnament size={12} surface="paper" />
                </div>
                <p
                  className="text-[13px] sm:text-[14px] font-bold font-editorial"
                  style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}
                >
                  {festive.foyerHeadline}
                </p>
                <p
                  className="text-[11.5px] hidden sm:block truncate mt-0.5"
                  style={{ color: 'var(--text-secondary)', lineHeight: 1.46 }}
                >
                  {festive.foyerSubline}
                </p>
              </div>

              <button
                type="button"
                onClick={festive.toggleSnow}
                aria-pressed={festive.snowEnabled}
                aria-label={festive.snowEnabled ? 'Tắt tuyết rơi' : 'Bật tuyết rơi'}
                style={{
                  backgroundColor: festive.snowEnabled
                    ? 'var(--accent-primary)'
                    : 'var(--bg-surface)',
                  color: festive.snowEnabled
                    ? 'var(--accent-primary-fg)'
                    : 'var(--text-secondary)',
                  border: '1px solid var(--border-hairline)'
                }}
                className="h-8 px-2.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer transition hover:opacity-90 active:scale-[0.97]"
              >
                <SnowCrystalMotif size={12} />
                <span>{festive.snowEnabled ? 'Tuyết' : 'Tắt'}</span>
              </button>
            </div>
          )}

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

          {/* THANH NGHE TIẾP 1 CHẠM (Hiển thị gọn 1 dòng có sẵn nút Phát ngay, ẩn hẳn khi chưa nghe tập nào) */}
          {(() => {
            if (!isHydrated) return null;
            const livePlayingBook =
              activeBook && activeEpisode && !isEpisodeReadingOnly(activeEpisode)
                ? activeBook
                : null;
            const livePlayingEpisode = livePlayingBook ? activeEpisode : null;
            const activeResumeTarget = primaryAudioResume;

            const cardBook = livePlayingBook || activeResumeTarget?.book || null;
            const cardEpisode = livePlayingEpisode || activeResumeTarget?.episode || null;
            if (!cardBook || !cardEpisode) return null;

            const isCardPlaying = Boolean(activeEpisode?.id === cardEpisode.id && isPlaying);
            const resumePct = activeResumeTarget ? getContinuePercent(activeResumeTarget) : 0;
            const durationSubtitle =
              activeResumeTarget &&
              activeResumeTarget.episode.id === cardEpisode.id &&
              activeResumeTarget.kind === 'in_progress'
                ? `${formatClock(activeResumeTarget.progressSeconds)} / ${formatClock(
                    activeResumeTarget.durationSeconds
                  )}`
                : getEpisodeDurationLabel(cardEpisode, {
                    preferredDurationSeconds: activeResumeTarget?.durationSeconds
                  });

            const statusPrefix = isCardPlaying
              ? 'Đang phát'
              : activeResumeTarget?.kind === 'next_up'
                ? 'Tập tiếp theo'
                : resumePct > 0
                  ? `Nghe tiếp · ${resumePct}%`
                  : 'Đang nghe';

            return (
              <div className="mt-2.5 w-full max-w-[560px] flex flex-col items-center">
                <div
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="w-full rounded-[11px] px-2.5 py-2 flex items-center gap-2.5 text-left shadow-sm"
                >
                  <Link
                    href={`/episodes/${cardEpisode.id}`}
                    className="w-[34px] shrink-0 block transition active:scale-[0.98]"
                  >
                    <BookCover
                      src={cardEpisode.effectiveCoverUrl}
                      alt={cardEpisode.title}
                      focalPoint={cardBook.coverFocalPoint}
                    />
                  </Link>

                  <Link
                    href={`/episodes/${cardEpisode.id}`}
                    className="flex-1 min-w-0"
                  >
                    <span
                      suppressHydrationWarning
                      className="text-[11px] font-semibold block truncate tabular-nums"
                      style={{ color: 'var(--accent-warm-text)' }}
                    >
                      {statusPrefix} · {cardBook.title} · {durationSubtitle}
                    </span>
                    <h2
                      className="text-[13.5px] font-semibold font-editorial truncate"
                      style={{ color: 'var(--text-primary)', lineHeight: 1.46 }}
                    >
                      {vnFlow(`Tập ${cardEpisode.episodeCode}: ${cardEpisode.title}`)}
                    </h2>
                  </Link>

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
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm cursor-pointer transition hover:opacity-90 active:scale-[0.96]"
                  >
                    {isCardPlaying ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
                  </button>
                </div>

                {secondaryResumeItem && (
                  <div className="mt-1 w-full flex justify-center">
                    <button
                      type="button"
                      aria-expanded={isResumeOpen}
                      onClick={() => setIsResumeOpen((prev) => !prev)}
                      style={{ color: 'var(--text-secondary)' }}
                      className="min-h-[34px] px-3 rounded-full text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer transition hover:opacity-85"
                    >
                      <span className="truncate max-w-[280px] sm:max-w-[380px]">
                        {secondaryResumeItem.mode === 'reading' ? 'Đang đọc dở' : 'Bộ đang mở khác'}: Tập{' '}
                        {secondaryResumeItem.episode.episodeCode} · {secondaryResumeItem.episode.title}
                      </span>
                      <ChevronDownIcon
                        size={12}
                        strokeWidth={1.75}
                        className={`shrink-0 transition-transform ${isResumeOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                  </div>
                )}

                {secondaryResumeItem && isResumeOpen && (
                  <div
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: '1px solid var(--border-hairline)'
                    }}
                    className="mt-1 w-full rounded-[10px] p-2.5 flex items-center gap-2.5 text-left shadow-sm"
                  >
                    <Link
                      href={`/episodes/${secondaryResumeItem.episode.id}`}
                      className="w-[34px] shrink-0 block"
                    >
                      <BookCover
                        src={secondaryResumeItem.episode.effectiveCoverUrl}
                        alt={secondaryResumeItem.episode.title}
                        focalPoint={secondaryResumeItem.book.coverFocalPoint}
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/episodes/${secondaryResumeItem.episode.id}`}>
                        <h3 className="text-[13.5px] font-semibold font-editorial truncate">
                          Tập {secondaryResumeItem.episode.episodeCode}: {secondaryResumeItem.episode.title}
                        </h3>
                      </Link>
                      <p
                        className="text-[11.5px] truncate tabular-nums"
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
                        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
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
        {/* TẦNG 1: 8 KỆ TOÀN DIỆN (Lưới 2×4 di động / 4×2 máy tính cân đối + lối vào trang TỦ & Mới lên kệ) */}
        <section aria-label="Các kệ sách">
          <div className="flex items-end justify-between gap-2 mb-2.5">
            <div className="min-w-0">
              <Link href="/cabinets" className="inline-flex items-center gap-1.5 hover:underline">
                {festive.isActive && <NoelWreathBadge size={17} />}
                <h2 className="text-[16px] md:text-[17.5px] font-bold font-editorial">
                  Các kệ sách
                </h2>
              </Link>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/cabinets"
                style={{ color: 'var(--accent-warm-text)' }}
                className="text-xs font-semibold inline-flex items-center gap-0.5 hover:underline py-0.5"
              >
                <span>Toàn cảnh 8 kệ</span>
                <ChevronRightIcon size={12} />
              </Link>
              <Link
                href={`/halls/${NEW_ARRIVALS_HALL_SLUG}`}
                style={{ color: 'var(--accent-warm-text)' }}
                className="text-xs font-semibold inline-flex items-center gap-0.5 hover:underline py-0.5"
              >
                <span>Mới lên kệ</span>
                <ChevronRightIcon size={12} />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 md:gap-3.5 items-start">
            {THEMATIC_HALLS.map((hall) => {
              const preset = BOOK_PRESETS[hall.preset];
              const hallArtSrc = isNight ? hall.nightHeroUrl : hall.dayHeroUrl;
              const isNoteExpanded = Boolean(expandedHallSlugs[hall.slug]);

              return (
                <div
                  key={hall.slug}
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="group rounded-[10px] overflow-hidden flex flex-col shadow-sm transition hover:shadow-md"
                >
                  <Link
                    href={`/halls/${hall.slug}`}
                    style={{
                      backgroundColor: isNight ? preset.nightWash : preset.dayWash,
                      borderBottom: '1px solid var(--border-hairline)'
                    }}
                    className="w-full aspect-[16/10] overflow-hidden relative block active:scale-[0.99]"
                  >
                    <picture className="block w-full h-full">
                      {resolveThumbUrl(hallArtSrc) !== hallArtSrc && (
                        <source srcSet={resolveThumbUrl(hallArtSrc)} type="image/webp" />
                      )}
                      <img
                        src={hallArtSrc}
                        alt={hall.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-[50%_56%] block select-none transition duration-500 group-hover:scale-[1.03]"
                      />
                    </picture>
                    {festive.isActive && <FestiveShelfCardGarnish />}
                  </Link>

                  <div className="px-2.5 sm:px-3 py-2.5 flex flex-col">
                    <div className="min-h-[38px] sm:min-h-[34px] flex items-center justify-between gap-1">
                      <Link href={`/halls/${hall.slug}`} className="flex-1 min-w-0 py-0.5">
                        <h3
                          className="text-[14px] sm:text-[14.5px] md:text-[15.5px] font-bold font-editorial tracking-[-0.01em]"
                          style={{ color: 'var(--text-primary)', lineHeight: 1.42 }}
                        >
                          {vnFlow(hall.shortTitle)}
                        </h3>
                      </Link>

                      <button
                        type="button"
                        aria-label={
                          isNoteExpanded
                            ? `Ẩn giới thiệu kệ ${hall.shortTitle}`
                            : `Xem giới thiệu kệ ${hall.shortTitle}`
                        }
                        aria-expanded={isNoteExpanded}
                        onClick={() =>
                          setExpandedHallSlugs((prev) => ({
                            ...prev,
                            [hall.slug]: !prev[hall.slug]
                          }))
                        }
                        style={{
                          color: 'var(--text-secondary)',
                          backgroundColor: isNoteExpanded ? 'var(--bg-surface)' : 'transparent'
                        }}
                        className="w-7 h-7 -mr-1 rounded-[7px] flex items-center justify-center shrink-0 cursor-pointer hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition"
                      >
                        <ChevronDownIcon
                          size={13}
                          className={`transition-transform ${isNoteExpanded ? 'rotate-180' : ''}`}
                        />
                      </button>
                    </div>

                    {isNoteExpanded && (
                      <p
                        style={{
                          color: 'var(--text-secondary)',
                          borderTop: '1px solid var(--border-hairline)'
                        }}
                        className="text-[12px] leading-relaxed mt-1.5 pt-1.5"
                      >
                        {vnFlow(hall.epigraph)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* TẦNG 2: CÓ THỂ BẠN SẼ THÍCH — Lưới phẳng 4 tập gợi ý (0 trượt ngang) */}
        {recommendedEpisodes.length > 0 && (
          <section aria-label="Có thể bạn sẽ thích" className="min-w-0 space-y-3">
            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-[17px] md:text-[18px] font-bold font-editorial inline-flex items-center gap-1.5">
                  {festive.isActive && <WinterStarOrnament size={15} surface="paper" />}
                  <span>Có thể bạn sẽ thích</span>
                </h2>
                <p
                  suppressHydrationWarning
                  className="text-xs"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {isHydrated && curatedShelfData.hasUserActivity
                    ? 'Gợi ý các tập có nội dung tương tự từ mạch đọc & nghe của bạn'
                    : 'Tuyển chọn các tập mở đầu dành cho bạn'}
                </p>
              </div>

              <Link
                href={`/halls/${NEW_ARRIVALS_HALL_SLUG}`}
                style={{ color: 'var(--accent-warm-text)' }}
                className="text-xs font-semibold inline-flex items-center gap-0.5 shrink-0 hover:underline py-0.5"
              >
                <span>Xem tập mới</span>
                <ChevronRightIcon size={13} />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3">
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
                    className="rounded-[11px] p-2.5 md:p-3 flex items-center gap-3 shadow-sm transition hover:shadow-md"
                  >
                    <Link
                      href={`/episodes/${episode.id}`}
                      className="w-[54px] sm:w-[60px] shrink-0 block transition active:scale-[0.98]"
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
                        className="text-[11px] font-semibold truncate"
                        style={{ color: 'var(--accent-warm-text)' }}
                      >
                        {reason}
                      </p>
                      <h3 className="text-[13.5px] md:text-[14.5px] font-bold font-editorial leading-[1.45] line-clamp-2">
                        {vnFlow(`Tập ${episode.episodeCode}: ${episode.title}`)}
                      </h3>
                      <p
                        className="text-[11.5px] truncate tabular-nums"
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
                        className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition"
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
          </section>
        )}

        {/* TẦNG 3: DÒNG I · SÁCH ĐỒI MƠ — Lưới phẳng 6 cuốn tiêu biểu + nút rộng Xem tiếp */}
        {originalBooks.length > 0 && (
          <section
            aria-label="Sách Đồi Mơ"
            style={{ borderTop: '1px solid var(--border-hairline)' }}
            className="pt-5 min-w-0 space-y-4"
          >
            <div className="space-y-0.5">
              <p
                className="text-[11px] font-bold uppercase tracking-[0.04em]"
                style={{ color: 'var(--accent-warm-text)' }}
              >
                Dòng I · Sáng tác &amp; Khảo cứu Nguyên bản
              </p>

              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-[17px] md:text-[19px] font-bold font-editorial leading-[1.42] inline-flex items-center gap-1.5">
                  {festive.isActive && <HollySprigOrnament size={16} surface="paper" />}
                  <span>Sách Đồi Mơ</span>
                </h2>
                <span
                  className="text-xs tabular-nums shrink-0"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {audienceFilter === 'ALL'
                    ? `${totalOriginalCount} bộ`
                    : `${originalBooks.length}/${totalOriginalCount} bộ`}
                </span>
              </div>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Các bộ sách do đội ngũ Đồi Mơ trực tiếp biên soạn, kể mới và sản xuất
              </p>
            </div>

            <div className="grid grid-cols-3 md:grid-cols-6 gap-x-3.5 gap-y-5 md:gap-x-4">
              {originalShowcaseBooks.map((book) => {
                const completedCount = book.episodes.filter(
                  (ep) => progressMap[ep.id]?.completed
                ).length;
                const status = formatCompactBookStatus(book, completedCount);
                return (
                  <Link
                    key={`orig-card-${book.id}`}
                    href={`/books/${book.slug}`}
                    className="group block min-w-0 space-y-2"
                  >
                    <div className="transition-transform duration-200 ease-out group-hover:-translate-y-0.5 active:scale-[0.98]">
                      <BookCover
                        src={book.coverUrl}
                        alt={book.title}
                        focalPoint={book.coverFocalPoint}
                        preset={book.themePreset}
                        codeLabel={book.knowledgeMeta?.primaryLine}
                      />
                    </div>
                    <div className="space-y-0.5">
                      <h3
                        className="text-[13px] md:text-[13.5px] font-semibold font-editorial group-hover:underline decoration-[var(--border-hairline)] underline-offset-4"
                        style={{ color: 'var(--text-primary)', lineHeight: 1.46 }}
                      >
                        {vnFlow(book.title, 'compact')}
                      </h3>
                      <p
                        className="text-[11px] tabular-nums truncate"
                        style={{
                          color: status.isUpcoming
                            ? 'var(--text-upcoming)'
                            : 'var(--text-secondary)'
                        }}
                      >
                        {status.label}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div>
              <Link
                href="/books?line=original"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-hairline)',
                  color: 'var(--text-primary)'
                }}
                className="group w-full sm:w-auto min-h-[42px] px-4 rounded-[9px] inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition hover:bg-[var(--bg-surface)] active:scale-[0.99]"
              >
                <span>
                  Xem tiếp toàn bộ Sách Đồi Mơ (
                  {audienceFilter === 'ALL' ? totalOriginalCount : originalBooks.length} bộ)
                </span>
                <ChevronRightIcon
                  size={14}
                  strokeWidth={1.75}
                  className="shrink-0 transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </section>
        )}

        {/* TẦNG 4: DÒNG II · ĐỒI MƠ GIỚI THIỆU — Lưới phẳng tối đa 6 cuốn + nút rộng Xem tiếp */}
        <section
          aria-label="Đồi Mơ Giới thiệu"
          style={{ borderTop: '1px solid var(--border-hairline)' }}
          className="pt-5 min-w-0 space-y-4"
        >
          <div className="space-y-0.5">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.04em]"
              style={{ color: 'var(--accent-warm-text)' }}
            >
              Dòng II · Tinh hoa Việt Nam &amp; Thế giới
            </p>

            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[17px] md:text-[19px] font-bold font-editorial leading-[1.42] inline-flex items-center gap-1.5">
                {festive.isActive && <HollySprigOrnament size={16} surface="paper" />}
                <span>Đồi Mơ Giới thiệu</span>
              </h2>
              {totalCuratedCount > 0 && (
                <span
                  className="text-xs tabular-nums shrink-0"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {audienceFilter === 'ALL'
                    ? `${totalCuratedCount} bộ`
                    : `${curatedBooks.length}/${totalCuratedCount} bộ`}
                </span>
              )}
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Tác phẩm kinh điển &amp; sách hay sẵn có được Đồi Mơ tuyển chọn, chuyển ngữ đọc đêm
            </p>
          </div>

          {curatedShowcaseBooks.length > 0 && (
            <div className="grid grid-cols-3 md:grid-cols-6 gap-x-3.5 gap-y-5 md:gap-x-4">
              {curatedShowcaseBooks.map((book) => {
                const completedCount = book.episodes.filter(
                  (ep) => progressMap[ep.id]?.completed
                ).length;
                const status = formatCompactBookStatus(book, completedCount);
                return (
                  <Link
                    key={`curated-card-${book.id}`}
                    href={`/books/${book.slug}`}
                    className="group block min-w-0 space-y-2"
                  >
                    <div className="transition-transform duration-200 ease-out group-hover:-translate-y-0.5 active:scale-[0.98]">
                      <BookCover
                        src={book.coverUrl}
                        alt={book.title}
                        focalPoint={book.coverFocalPoint}
                        preset={book.themePreset}
                        codeLabel={book.knowledgeMeta?.primaryLine}
                      />
                    </div>
                    <div className="space-y-0.5">
                      <h3
                        className="text-[13px] md:text-[13.5px] font-semibold font-editorial group-hover:underline decoration-[var(--border-hairline)] underline-offset-4"
                        style={{ color: 'var(--text-primary)', lineHeight: 1.46 }}
                      >
                        {vnFlow(book.title, 'compact')}
                      </h3>
                      {book.author && (
                        <p
                          className="text-[11px] truncate"
                          style={{ color: 'var(--accent-warm-text)' }}
                        >
                          {book.author}
                        </p>
                      )}
                      <p
                        className="text-[11px] tabular-nums truncate"
                        style={{
                          color: status.isUpcoming
                            ? 'var(--text-upcoming)'
                            : 'var(--text-secondary)'
                        }}
                      >
                        {status.label}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          <div>
            <Link
              href={
                totalCuratedCount > 0
                  ? '/books?line=curated'
                  : '/halls/van-chuong-nghe-thuat#ngan-doi-mo-gioi-thieu'
              }
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--text-primary)'
              }}
              className="group w-full sm:w-auto min-h-[42px] px-4 rounded-[9px] inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition hover:bg-[var(--bg-surface)] active:scale-[0.99]"
            >
              <span>
                {totalCuratedCount > 0
                  ? `Xem tiếp toàn bộ Đồi Mơ Giới thiệu (${
                      audienceFilter === 'ALL' ? totalCuratedCount : curatedBooks.length
                    } bộ)`
                  : 'Khám phá Ngăn Đồi Mơ Giới thiệu'}
              </span>
              <ChevronRightIcon
                size={14}
                strokeWidth={1.75}
                className="shrink-0 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </section>
      </div>

      {/* Fullscreen Lightbox for Scenic Foyer Artwork */}
      {isHeroZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Không gian chung Thư viện Đồi Mơ"
          onClick={() => setIsHeroZoomOpen(false)}
          style={{ backgroundColor: 'rgba(12, 16, 14, 0.94)' }}
          className="fixed inset-0 z-50 flex flex-col justify-between px-4 pt-[max(16px,env(safe-area-inset-top))] pb-[max(16px,env(safe-area-inset-bottom))]"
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
