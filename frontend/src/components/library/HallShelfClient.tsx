'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { HydratedBook } from '@/lib/types';
import {
  formatCompactBookStatus,
  getCuratedCompactLabel,
  HALL_LINE_SECTIONS,
  HallLineSectionDefinition,
  isBookPurelyPlanned,
  isCuratedLibraryBook,
  LIBRARY_HALLS,
  LIBRARY_LINE_FILTER_PILLS,
  LibraryHallDefinition,
  LibraryLineFilterKey,
  matchesLibraryLineFilter,
  resolveBookLibraryLine,
  sortBooksAudioFirst,
  THEMATIC_HALLS
} from '@/lib/halls';
import {
  BOOK_PRESETS,
  formatRelativePublishDate,
  getEpisodeDurationLabel,
  isEpisodeReadingOnly
} from '@/lib/presets';
import {
  AUDIENCE_FILTER_PILLS,
  AudienceFilterKey,
  matchesAudienceFilter,
  parseSavedAudienceFilter
} from '@/lib/knowledge';
import { buildNewArrivalsShelfData } from '@/lib/recommendations';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { BookCover } from '@/components/ui/BookCover';
import { SiblingNavItem, SiblingPager, SmartBackBar } from '@/components/ui/EditorialPageNav';
import { StorybookHeroStage } from '@/components/ui/StorybookHeroStage';
import { FestiveSubpageRibbon } from '@/components/ui/FestiveWinterTouches';
import { LibraryMasthead } from '@/components/layout/LibraryMasthead';
import { SemanticTitle, vnFlow } from '@/lib/vietnameseTypography';
import {
  BasketIcon,
  BookmarkIcon,
  BookOpenIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  SearchIcon,
  SunIcon
} from '@/components/ui/Icons';

export function HallShelfClient({
  hall,
  booksInHall,
  litHallSlugs
}: {
  hall: LibraryHallDefinition;
  booksInHall: HydratedBook[];
  litHallSlugs: string[];
}) {
  const {
    isNight,
    toggleNight,
    favorites,
    savedBookIds,
    tonightItems,
    openBasket,
    progressMap,
    readingProgressMap,
    openedEpisodeIds,
    activeEpisode,
    isPlaying,
    playEpisode,
    openUtilitySheet
  } = useLibraryPlayer();

  const [audienceFilter, setAudienceFilter] = useState<AudienceFilterKey>('ALL');
  const [lineFilter, setLineFilter] = useState<LibraryLineFilterKey>('ALL');

  useEffect(() => {
    try {
      localStorage.removeItem('litibook_audience_filter_v1');
      const saved = sessionStorage.getItem('litibook_session_audience_v2');
      if (saved) {
        const parsed = parseSavedAudienceFilter(saved);
        // Không để bộ lọc độ tuổi lưu ngầm từ trang khác làm rỗng Kệ hiện tại
        if (
          parsed !== 'ALL' &&
          booksInHall.length > 0 &&
          !booksInHall.some((b) => matchesAudienceFilter(b, parsed))
        ) {
          setAudienceFilter('ALL');
        } else {
          setAudienceFilter(parsed);
        }
      }
    } catch {}
  }, [booksInHall]);

  const handleAudienceChange = (next: AudienceFilterKey) => {
    setAudienceFilter(next);
    try {
      sessionStorage.setItem('litibook_session_audience_v2', next);
    } catch {}
  };

  const isNewArrivalsHall = hall.kind === 'new_arrivals';
  const preset = BOOK_PRESETS[hall.preset] || BOOK_PRESETS.moss;
  const washBg = isNight ? preset.nightWash : preset.dayWash;

  const lineCountsInHall = useMemo(() => {
    let original = 0;
    let curated = 0;
    for (const b of booksInHall) {
      if (isCuratedLibraryBook(b)) curated += 1;
      else original += 1;
    }
    return { original, curated };
  }, [booksInHall]);

  const hasBothLinesInHall =
    !isNewArrivalsHall && lineCountsInHall.original > 0 && lineCountsInHall.curated > 0;

  const newArrivalsData = useMemo(() => {
    if (!isNewArrivalsHall) return null;
    return buildNewArrivalsShelfData({
      books: booksInHall,
      audienceFilter,
      openedEpisodeIds,
      progressMap,
      readingProgressMap
    });
  }, [
    isNewArrivalsHall,
    booksInHall,
    audienceFilter,
    openedEpisodeIds,
    progressMap,
    readingProgressMap
  ]);

  const filteredBooksInHall = useMemo(() => {
    if (isNewArrivalsHall) {
      return newArrivalsData?.books.map((item) => item.book) || [];
    }
    return sortBooksAudioFirst(
      booksInHall.filter(
        (b) =>
          matchesAudienceFilter(b, audienceFilter) &&
          (!hasBothLinesInHall || matchesLibraryLineFilter(b, lineFilter))
      )
    );
  }, [isNewArrivalsHall, newArrivalsData, booksInHall, audienceFilter, hasBothLinesInHall, lineFilter]);

  const { openedBooksInHall, plannedBooksInHall } = useMemo(() => {
    const opened = filteredBooksInHall.filter((b) => !isBookPurelyPlanned(b));
    const planned = filteredBooksInHall.filter((b) => isBookPurelyPlanned(b));
    return {
      openedBooksInHall: opened,
      plannedBooksInHall: planned
    };
  }, [filteredBooksInHall]);

  const hallLineGroups = useMemo(() => {
    if (!hasBothLinesInHall || lineFilter !== 'ALL') return [];
    return HALL_LINE_SECTIONS.map((sec: HallLineSectionDefinition) => {
      const totalUnfilteredCount = booksInHall.filter(
        (b) => resolveBookLibraryLine(b) === sec.key
      ).length;
      const booksInSec = filteredBooksInHall.filter(
        (b) => resolveBookLibraryLine(b) === sec.key
      );
      return {
        sec,
        totalUnfilteredCount,
        booksInSec
      };
    }).filter((g) => g.totalUnfilteredCount > 0);
  }, [hasBothLinesInHall, lineFilter, booksInHall, filteredBooksInHall]);

  const suggestedLitHalls = useMemo(
    () => LIBRARY_HALLS.filter((h) => h.slug !== hall.slug && litHallSlugs.includes(h.slug)),
    [hall.slug, litHallSlugs]
  );

  const { prevHallNav, nextHallNav } = useMemo<{
    prevHallNav: SiblingNavItem;
    nextHallNav: SiblingNavItem;
  }>(() => {
    const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
    if (isNewArrivalsHall) {
      const firstHall = THEMATIC_HALLS[0];
      return {
        prevHallNav: {
          eyebrow: 'Toàn cảnh 8 kệ',
          title: 'Tủ sách Đồi Mơ',
          href: '/cabinets'
        },
        nextHallNav: {
          eyebrow: 'Kệ tiếp theo · Kệ I',
          title: firstHall.shortTitle,
          href: `/halls/${firstHall.slug}`
        }
      };
    }

    const idx = THEMATIC_HALLS.findIndex((h) => h.slug === hall.slug);
    const prevItem: SiblingNavItem =
      idx > 0
        ? {
            eyebrow: `Kệ trước · Kệ ${romans[idx - 1] || idx}`,
            title: THEMATIC_HALLS[idx - 1].shortTitle,
            href: `/halls/${THEMATIC_HALLS[idx - 1].slug}`
          }
        : {
            eyebrow: 'Quay về',
            title: 'Tủ sách (8 kệ)',
            href: '/cabinets'
          };

    const nextItem: SiblingNavItem =
      idx >= 0 && idx < THEMATIC_HALLS.length - 1
        ? {
            eyebrow: `Kệ tiếp theo · Kệ ${romans[idx + 1] || idx + 2}`,
            title: THEMATIC_HALLS[idx + 1].shortTitle,
            href: `/halls/${THEMATIC_HALLS[idx + 1].slug}`
          }
        : {
            eyebrow: 'Trọn vẹn 8 kệ',
            title: 'Về Tủ sách Đồi Mơ',
            href: '/cabinets'
          };

    return { prevHallNav: prevItem, nextHallNav: nextItem };
  }, [hall.slug, isNewArrivalsHall]);

  const renderBookGridCard = (book: HydratedBook) => {
    const curatedTag = getCuratedCompactLabel(book);
    const completedCount = book.episodes.filter(
      (ep) => progressMap[ep.id]?.completed
    ).length;
    const status = formatCompactBookStatus(book, completedCount);

    return (
      <Link
        key={book.id}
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
            className="text-[13px] md:text-[14px] font-semibold font-editorial group-hover:underline decoration-[var(--border-hairline)] underline-offset-4"
            style={{ color: 'var(--text-primary)', lineHeight: 1.46 }}
          >
            {vnFlow(book.title, 'compact')}
          </h3>
          {curatedTag && book.author && (
            <p
              className="text-[11.5px] truncate"
              style={{ color: 'var(--accent-warm-text)' }}
            >
              {book.author}
            </p>
          )}
          <p
            className="text-[11.5px] tabular-nums truncate"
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
  };

  return (
    <div className="pb-8">
      <LibraryMasthead
        wayfinder={{ currentStep: 'shelf', shelfBranch: 'hall', currentHall: hall }}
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

      <div className="px-4 md:px-6 pt-3.5 md:pt-4 space-y-2">
        <SmartBackBar fallbackHref="/cabinets" fallbackLabel="Về Tủ sách" />
        <FestiveSubpageRibbon compact />
      </div>

      <div className="md:grid md:grid-cols-[224px_1fr] lg:grid-cols-[248px_1fr] md:gap-7 md:px-6 md:pt-2 md:items-start">
        <div className="md:sticky md:top-[72px]">
          <StorybookHeroStage
            src={isNight ? hall.nightHeroUrl : hall.dayHeroUrl}
            alt={hall.title}
            objectPositionClass="object-[50%_58%] md:object-center"
            washBg={washBg}
            variant="immersive"
          >
            <div className="space-y-0.5">
              <h1
                className="text-[18px] font-bold font-editorial leading-snug"
                style={{ color: 'var(--text-primary)' }}
              >
                <SemanticTitle text={hall.title} />
              </h1>
              <p className="text-[12px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {vnFlow(
                  isNewArrivalsHall
                    ? 'Tổng hợp các bộ sách và tập truyện vừa đẩy lên kệ gần nhất'
                    : hall.epigraph
                )}
              </p>
            </div>
          </StorybookHeroStage>
        </div>

        <section aria-label="Kệ sách" className="px-4 md:px-0 pt-4 md:pt-0 space-y-5 min-w-0">
          {booksInHall.length > 0 && (
            <div className="space-y-2.5">
              {hasBothLinesInHall && (
                <div
                  role="group"
                  aria-label="Lọc theo dòng sách trên kệ"
                  className="flex flex-wrap items-center gap-2"
                >
                  {LIBRARY_LINE_FILTER_PILLS.map((pill) => {
                    const active = lineFilter === pill.key;
                    const count =
                      pill.key === 'ALL'
                        ? booksInHall.length
                        : pill.key === 'original'
                          ? lineCountsInHall.original
                          : lineCountsInHall.curated;
                    return (
                      <button
                        key={pill.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setLineFilter(pill.key)}
                        style={{
                          backgroundColor: active
                            ? pill.key === 'curated'
                              ? 'var(--accent-warm)'
                              : 'var(--accent-primary)'
                            : 'var(--bg-elevated)',
                          color: active ? 'var(--accent-primary-fg)' : 'var(--text-primary)',
                          border: '1px solid var(--border-hairline)'
                        }}
                        className="h-9 px-3.5 rounded-[8px] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition hover:opacity-90"
                      >
                        <span>{pill.shortLabel}</span>
                        <span className="text-[11px] opacity-85 tabular-nums">({count})</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div
                role="group"
                aria-label="Lọc theo độ tuổi"
                className="flex flex-wrap items-center gap-2"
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
                        backgroundColor: active ? 'var(--bg-elevated)' : 'var(--bg-surface)',
                        color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        border: active
                          ? '1.5px solid var(--accent-primary)'
                          : '1px solid var(--border-hairline)'
                      }}
                      className="h-9 px-3.5 rounded-full text-xs font-medium cursor-pointer transition"
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {hallLineGroups.length > 0 ? (
            <div className="space-y-8">
              {hallLineGroups.map(({ sec, totalUnfilteredCount, booksInSec }, secIdx) => (
                <div
                  key={sec.key}
                  id={sec.sectionId}
                  style={
                    secIdx > 0
                      ? { borderTop: '1px solid var(--border-hairline)' }
                      : undefined
                  }
                  className={secIdx > 0 ? 'pt-6 space-y-4 scroll-mt-16' : 'space-y-4 scroll-mt-16'}
                >
                  <div className="space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p
                        className="text-[11px] font-bold uppercase tracking-wider"
                        style={{
                          color:
                            sec.key === 'curated'
                              ? 'var(--accent-warm-text)'
                              : 'var(--accent-primary)'
                        }}
                      >
                        {sec.key === 'curated'
                          ? `${sec.orderLabel} · Tinh hoa Việt Nam & Thế giới`
                          : `${sec.orderLabel} · Sáng tác & Khảo cứu Nguyên bản`}
                      </p>
                      <span
                        className="text-xs font-medium tabular-nums shrink-0"
                        style={{
                          color:
                            sec.key === 'curated'
                              ? 'var(--accent-warm-text)'
                              : 'var(--text-secondary)'
                        }}
                      >
                        {booksInSec.length} bộ
                      </span>
                    </div>
                    <h2 className="text-[17px] md:text-[18px] font-bold font-editorial leading-[1.45]">
                      {vnFlow(sec.title)}
                    </h2>
                    <p
                      className="text-xs leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {vnFlow(sec.subtitle)}
                    </p>
                  </div>

                  {booksInSec.length === 0 ? (
                    <div
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)'
                      }}
                      className="rounded-[10px] px-4 py-5 space-y-2"
                    >
                      {totalUnfilteredCount > 0 && audienceFilter !== 'ALL' && (
                        <div className="space-y-2">
                          <p
                            className="text-[13.5px] font-editorial leading-relaxed"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            Các bộ sách trong ngăn này thuộc dải độ tuổi khác với bộ lọc đang chọn.
                          </p>
                          <button
                            type="button"
                            onClick={() => handleAudienceChange('ALL')}
                            style={{ color: 'var(--accent-primary)' }}
                            className="text-xs font-semibold underline cursor-pointer"
                          >
                            Xem tất cả độ tuổi trên kệ
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-3.5 gap-y-5 md:gap-x-4 md:gap-y-6">
                      {booksInSec.map(renderBookGridCard)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : filteredBooksInHall.length === 0 ? (
            <div className="space-y-6">
              <div
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)'
                }}
                className="rounded-[10px] py-8 px-4 text-center space-y-2"
              >
                <p
                  className="text-sm font-editorial"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {booksInHall.length === 0
                    ? 'Chưa có sách trên kệ này.'
                    : 'Chưa có bộ sách nào thuộc nhóm tuổi đang chọn trên kệ này.'}
                </p>
                {booksInHall.length > 0 && audienceFilter !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => handleAudienceChange('ALL')}
                    style={{ color: 'var(--accent-primary)' }}
                    className="text-xs font-semibold underline cursor-pointer"
                  >
                    Xem tất cả độ tuổi trên kệ
                  </button>
                )}
              </div>

              {suggestedLitHalls.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  <p className="vn-eyebrow" style={{ color: 'var(--text-secondary)' }}>
                    Các kệ đã có sách
                  </p>
                  <div className="space-y-2">
                    {suggestedLitHalls.map((other) => (
                      <Link
                        key={other.slug}
                        href={`/halls/${other.slug}`}
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          border: '1px solid var(--border-hairline)'
                        }}
                        className="rounded-[10px] p-3 flex items-center justify-between gap-2"
                      >
                        <span className="text-sm font-semibold font-editorial truncate">
                          {other.title}
                        </span>
                        <span
                          className="text-xs font-medium shrink-0"
                          style={{ color: 'var(--accent-primary)' }}
                        >
                          Mở kệ &rarr;
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : isNewArrivalsHall && newArrivalsData ? (
            <div className="space-y-7">
              <div className="space-y-3.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-[16px] font-bold font-editorial">
                    Bộ sách mới &amp; vừa cập nhật
                  </h2>
                  <span
                    className="text-xs font-medium tabular-nums"
                    style={{ color: 'var(--accent-warm-text)' }}
                  >
                    {newArrivalsData.books.length} bộ
                  </span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-3.5 gap-y-5 md:gap-x-4 md:gap-y-6">
                  {newArrivalsData.books.map(({ book }) => renderBookGridCard(book))}
                </div>
              </div>

              {newArrivalsData.episodes.length > 0 && (
                <div
                  style={{ borderTop: '1px solid var(--border-hairline)' }}
                  className="pt-5 space-y-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-[16px] font-bold font-editorial">
                      Tập truyện mới đẩy gần nhất
                    </h2>
                    <span
                      className="text-xs font-medium tabular-nums"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {newArrivalsData.episodes.length} tập
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {newArrivalsData.episodes.map(({ book, episode, pushedIso, isUnread }) => {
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
                          className="rounded-[10px] p-2.5 flex items-center gap-3 shadow-sm transition hover:shadow-md"
                        >
                          <Link
                            href={`/episodes/${episode.id}`}
                            className="w-[48px] shrink-0 block transition active:scale-[0.98]"
                          >
                            <BookCover
                              src={episode.effectiveCoverUrl}
                              alt={episode.title}
                              focalPoint={book.coverFocalPoint}
                            />
                          </Link>

                          <Link href={`/episodes/${episode.id}`} className="flex-1 min-w-0 space-y-0.5">
                            <p
                              suppressHydrationWarning
                              className="text-[11px] font-semibold truncate"
                              style={{ color: 'var(--accent-warm-text)' }}
                            >
                              {isUnread ? 'Mới' : 'Cập nhật'} · {formatRelativePublishDate(pushedIso)}
                            </p>
                            <h3
                              className="text-[13.5px] font-bold font-editorial"
                              style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}
                            >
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
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-7">
              {openedBooksInHall.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-3.5 gap-y-5 md:gap-x-4 md:gap-y-6">
                  {openedBooksInHall.map(renderBookGridCard)}
                </div>
              )}

              {plannedBooksInHall.length > 0 && (
                <div
                  style={
                    openedBooksInHall.length > 0
                      ? { borderTop: '1px solid var(--border-hairline)' }
                      : undefined
                  }
                  className={openedBooksInHall.length > 0 ? 'pt-5 space-y-4' : 'space-y-4'}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="vn-eyebrow" style={{ color: 'var(--text-primary)' }}>
                      Dự kiến biên tập trên kệ này
                    </h2>
                    <span
                      className="text-xs font-medium tabular-nums"
                      style={{ color: 'var(--accent-warm-text)' }}
                    >
                      {plannedBooksInHall.length} bộ
                    </span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-3.5 gap-y-5 md:gap-x-4 md:gap-y-6">
                    {plannedBooksInHall.map(renderBookGridCard)}
                  </div>
                </div>
              )}
            </div>
          )}

          <div
            style={{ borderTop: '1px solid var(--border-hairline)' }}
            className="pt-5"
          >
            <SiblingPager
              prev={prevHallNav}
              next={nextHallNav}
              ariaLabel="Chuyển kệ trước hoặc kệ tiếp theo"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
