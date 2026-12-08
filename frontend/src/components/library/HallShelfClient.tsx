'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { HydratedBook } from '@/lib/types';
import {
  formatBookAvailabilityLabel,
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
  sortBooksAudioFirst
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
import {
  buildNewArrivalsShelfData,
  NewArrivalsBookItem
} from '@/lib/recommendations';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { BookCover } from '@/components/ui/BookCover';
import { StorybookHeroStage } from '@/components/ui/StorybookHeroStage';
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
    isEpisodeNew,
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

  const { openedBooksInHall, plannedBooksInHall, openedShelfRows, plannedShelfRows } = useMemo(() => {
    const opened = filteredBooksInHall.filter((b) => !isBookPurelyPlanned(b));
    const planned = filteredBooksInHall.filter((b) => isBookPurelyPlanned(b));
    const toRows = (list: HydratedBook[]) => {
      const rows: HydratedBook[][] = [];
      for (let i = 0; i < list.length; i += 3) {
        rows.push(list.slice(i, i + 3));
      }
      return rows;
    };
    return {
      openedBooksInHall: opened,
      plannedBooksInHall: planned,
      openedShelfRows: toRows(opened),
      plannedShelfRows: toRows(planned)
    };
  }, [filteredBooksInHall]);

  const hallLineGroups = useMemo(() => {
    if (!hasBothLinesInHall || lineFilter !== 'ALL') return [];
    const toRows = (list: HydratedBook[]) => {
      const rows: HydratedBook[][] = [];
      for (let i = 0; i < list.length; i += 3) {
        rows.push(list.slice(i, i + 3));
      }
      return rows;
    };

    return HALL_LINE_SECTIONS.map((sec: HallLineSectionDefinition) => {
      const totalUnfilteredCount = booksInHall.filter(
        (b) => resolveBookLibraryLine(b) === sec.key
      ).length;
      const booksInSec = filteredBooksInHall.filter(
        (b) => resolveBookLibraryLine(b) === sec.key
      );
      const opened = booksInSec.filter((b) => !isBookPurelyPlanned(b));
      const planned = booksInSec.filter((b) => isBookPurelyPlanned(b));
      return {
        sec,
        totalUnfilteredCount,
        booksInSec,
        openedRows: toRows(opened),
        plannedRows: toRows(planned)
      };
    }).filter((g) => g.totalUnfilteredCount > 0);
  }, [hasBothLinesInHall, lineFilter, booksInHall, filteredBooksInHall]);

  const newArrivalBookRows = useMemo(() => {
    if (!newArrivalsData) return [] as NewArrivalsBookItem[][];
    const items = newArrivalsData.books;
    const rows: NewArrivalsBookItem[][] = [];
    const chunkSize = items.length <= 2 ? 2 : 3;
    for (let i = 0; i < items.length; i += chunkSize) {
      rows.push(items.slice(i, i + chunkSize));
    }
    return rows;
  }, [newArrivalsData]);

  const formatBookStats = (book: HydratedBook): string => {
    const completedAudioCount = book.episodes.filter(
      (ep) => progressMap[ep.id]?.completed
    ).length;
    return formatBookAvailabilityLabel(book, completedAudioCount);
  };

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

  const suggestedLitHalls = useMemo(
    () => LIBRARY_HALLS.filter((h) => h.slug !== hall.slug && litHallSlugs.includes(h.slug)),
    [hall.slug, litHallSlugs]
  );

  return (
    <div className="pb-6">
      <LibraryMasthead
        wayfinder={{ currentStep: 'shelf', shelfBranch: 'hall', currentHall: hall }}
        actions={
          <>
            <button
              type="button"
              onClick={() => openUtilitySheet('search')}
              aria-label="Tìm kiếm"
              className="masthead-icon-btn w-[33px] h-[33px] sm:w-[35px] sm:h-[35px] md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center"
            >
              <SearchIcon
                size={19}
                strokeWidth={2.25}
                className="w-[17px] h-[17px] md:w-[19px] md:h-[19px]"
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
              className="masthead-icon-btn w-[33px] h-[33px] sm:w-[35px] sm:h-[35px] md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center relative"
            >
              <BasketIcon
                size={19}
                strokeWidth={2.25}
                filled={tonightItems.length > 0}
                className="w-[17px] h-[17px] md:w-[19px] md:h-[19px]"
              />
              {tonightItems.length > 0 && (
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: 'var(--masthead-active-bg)',
                    color: 'var(--masthead-active-fg)'
                  }}
                  className="min-w-[15px] h-[15px] px-1 rounded-full text-[9.5px] font-extrabold flex items-center justify-center absolute -top-1 -right-1 tabular-nums"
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
              className="masthead-icon-btn w-[33px] h-[33px] sm:w-[35px] sm:h-[35px] md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center relative"
            >
              <BookmarkIcon
                size={19}
                strokeWidth={2.25}
                filled={favorites.length + savedBookIds.length > 0}
                className="w-[17px] h-[17px] md:w-[19px] md:h-[19px]"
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
              className="masthead-icon-btn w-[33px] h-[33px] sm:w-[35px] sm:h-[35px] md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center"
            >
              {isNight ? (
                <SunIcon
                  size={19}
                  strokeWidth={2.25}
                  className="w-[17px] h-[17px] md:w-[19px] md:h-[19px]"
                />
              ) : (
                <MoonIcon
                  size={19}
                  strokeWidth={2.25}
                  className="w-[17px] h-[17px] md:w-[19px] md:h-[19px]"
                />
              )}
            </button>
          </>
        }
      />

      <div className="md:grid md:grid-cols-[216px_1fr] lg:grid-cols-[236px_1fr] md:gap-6 md:px-6 md:pt-4 md:items-start">
        <div className="md:sticky md:top-[68px]">
          <StorybookHeroStage
            src={isNight ? hall.nightHeroUrl : hall.dayHeroUrl}
            alt={hall.title}
            objectPositionClass="object-[50%_58%] md:object-center"
            washBg={washBg}
            variant="immersive"
          >
            <div className="space-y-0.5">
              <h1
                className="text-[17px] font-bold font-editorial leading-snug"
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

        <section aria-label="Kệ sách" className="px-3.5 md:px-0 pt-3.5 md:pt-0 space-y-5 min-w-0">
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
                      className="h-9 px-3.5 rounded-[8px] text-[11.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition hover:opacity-90"
                    >
                      <span>{pill.shortLabel}</span>
                      <span className="text-[10.5px] opacity-85 tabular-nums">({count})</span>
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
                    className="h-9 px-3.5 rounded-full text-[11.5px] font-medium cursor-pointer transition"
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
            {hallLineGroups.map(
              ({ sec, totalUnfilteredCount, booksInSec, openedRows, plannedRows }, secIdx) => (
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
                  <div className="px-1 space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p
                        className="text-[10.5px] font-bold uppercase tracking-wider"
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
                        className="text-[11px] font-semibold tabular-nums shrink-0"
                        style={{
                          color:
                            sec.key === 'curated'
                              ? 'var(--accent-warm-text)'
                              : 'var(--text-secondary)'
                        }}
                      >
                        {booksInSec.length} bộ sách
                      </span>
                    </div>
                    <h2 className="text-[16px] md:text-[17.5px] font-bold font-editorial leading-[1.45]">
                      {vnFlow(sec.title)}
                    </h2>
                    <p
                      className="text-[12px] leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {vnFlow(sec.subtitle)}
                    </p>
                  </div>

                  {booksInSec.length === 0 ? (
                    <div className="px-1">
                      <div
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          border: '1px solid var(--border-hairline)'
                        }}
                        className="rounded-t-[10px] rounded-b-[4px] px-4 py-5 space-y-2"
                      >
                        {totalUnfilteredCount > 0 && audienceFilter !== 'ALL' && (
                          <div className="space-y-2">
                            <p
                              className="text-[13px] font-editorial leading-relaxed"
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
                      <div
                        aria-hidden="true"
                        style={oakShelfStyle}
                        className="h-[8px] rounded-[4px] mt-0.5"
                      />
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {openedRows.map((row, rowIdx) => (
                        <div key={`${sec.key}-opened-${rowIdx}`}>
                          <div className="grid grid-cols-3 gap-3 md:gap-4 px-1 items-end">
                            {row.map((book) => (
                              <Link
                                key={book.id}
                                href={`/books/${book.slug}`}
                                className="block transition active:scale-[0.98]"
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
                            {Array.from({ length: Math.max(0, 3 - row.length) }).map((_, emptyIdx) => (
                              <div
                                key={`empty-cover-${sec.key}-o-${rowIdx}-${emptyIdx}`}
                                aria-hidden="true"
                              />
                            ))}
                          </div>

                          <div
                            aria-hidden="true"
                            style={oakShelfStyle}
                            className="h-[8px] rounded-[4px] mt-0.5"
                          />

                          <div className="grid grid-cols-3 gap-3 md:gap-4 px-1 pt-2">
                            {row.map((book) => {
                              const curatedTag = getCuratedCompactLabel(book);
                              return (
                                <Link
                                  key={book.id}
                                  href={`/books/${book.slug}`}
                                  className="block min-w-0"
                                >
                                  <h3
                                    className="text-[12.5px] sm:text-[13px] md:text-[14px] font-semibold font-editorial"
                                    style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}
                                  >
                                    {vnFlow(book.title, 'compact')}
                                  </h3>
                                  {curatedTag && book.author && (
                                    <p
                                      className="text-[11px] truncate mt-0.5"
                                      style={{ color: 'var(--accent-warm-text)' }}
                                    >
                                      {book.author}
                                    </p>
                                  )}
                                </Link>
                              );
                            })}
                            {Array.from({ length: Math.max(0, 3 - row.length) }).map((_, emptyIdx) => (
                              <div
                                key={`empty-meta-${sec.key}-o-${rowIdx}-${emptyIdx}`}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                        </div>
                      ))}

                      {plannedRows.map((row, rowIdx) => (
                        <div key={`${sec.key}-planned-${rowIdx}`}>
                          <div className="grid grid-cols-3 gap-3 md:gap-4 px-1 items-end">
                            {row.map((book) => (
                              <Link
                                key={book.id}
                                href={`/books/${book.slug}`}
                                className="block transition active:scale-[0.98]"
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
                            {Array.from({ length: Math.max(0, 3 - row.length) }).map((_, emptyIdx) => (
                              <div
                                key={`empty-cover-${sec.key}-p-${rowIdx}-${emptyIdx}`}
                                aria-hidden="true"
                              />
                            ))}
                          </div>

                          <div
                            aria-hidden="true"
                            style={oakShelfStyle}
                            className="h-[8px] rounded-[4px] mt-0.5"
                          />

                          <div className="grid grid-cols-3 gap-3 md:gap-4 px-1 pt-2">
                            {row.map((book) => {
                              const curatedTag = getCuratedCompactLabel(book);
                              return (
                                <Link
                                  key={book.id}
                                  href={`/books/${book.slug}`}
                                  className="block min-w-0"
                                >
                                  <h3
                                    className="text-[12.5px] sm:text-[13px] md:text-[14px] font-semibold font-editorial"
                                    style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}
                                  >
                                    {vnFlow(book.title, 'compact')}
                                  </h3>
                                  {curatedTag && book.author && (
                                    <p
                                      className="text-[11px] truncate mt-0.5"
                                      style={{ color: 'var(--accent-warm-text)' }}
                                    >
                                      {book.author}
                                    </p>
                                  )}
                                </Link>
                              );
                            })}
                            {Array.from({ length: Math.max(0, 3 - row.length) }).map((_, emptyIdx) => (
                              <div
                                key={`empty-meta-${sec.key}-p-${rowIdx}-${emptyIdx}`}
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        ) : filteredBooksInHall.length === 0 ? (
          <div className="space-y-6">
            <div>
              <div className="py-10 text-center space-y-2">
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
                    className="text-xs font-semibold underline"
                  >
                    Xem tất cả độ tuổi trên kệ
                  </button>
                )}
              </div>
              <div style={oakShelfStyle} className="h-[10px] rounded-[4px]" />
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
          <div className="space-y-6">
            {/* TẦNG 1: BỘ SÁCH MỚI & VỪA CẬP NHẬT TRÊN KỆ GỖ SỒI (TỐI ĐA 6 BỘ) */}
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-[15.5px] font-bold font-editorial">
                  Bộ sách mới &amp; vừa cập nhật
                </h2>
                <span
                  className="text-[11px] font-semibold tabular-nums"
                  style={{ color: 'var(--accent-warm-text)' }}
                >
                  {newArrivalsData.books.length} bộ sách
                </span>
              </div>

              {newArrivalBookRows.map((row, rowIdx) => {
                const useTwoCols = newArrivalsData.books.length <= 2;
                const gridColsClass = useTwoCols
                  ? 'grid grid-cols-2 sm:grid-cols-3 gap-3 md:gap-4 px-1'
                  : 'grid grid-cols-3 gap-3 md:gap-4 px-1';
                const emptySlots = useTwoCols
                  ? Math.max(0, 2 - row.length)
                  : Math.max(0, 3 - row.length);

                return (
                  <div key={`new-arrival-row-${rowIdx}`}>
                    <div className={`${gridColsClass} items-end`}>
                      {row.map(({ book }) => (
                        <Link
                          key={book.id}
                          href={`/books/${book.slug}`}
                          className="block transition active:scale-[0.98]"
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
                      {Array.from({ length: emptySlots }).map((_, emptyIdx) => (
                        <div key={`empty-arrival-cover-${rowIdx}-${emptyIdx}`} aria-hidden="true" />
                      ))}
                    </div>

                    <div
                      aria-hidden="true"
                      style={oakShelfStyle}
                      className="h-[8px] rounded-[4px] mt-0.5"
                    />

                    <div className={`${gridColsClass} pt-2`}>
                      {row.map(({ book }) => (
                        <Link key={book.id} href={`/books/${book.slug}`} className="block min-w-0">
                          <h3
                            className="text-[12.5px] sm:text-[13px] md:text-[14px] font-semibold font-editorial"
                            style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}
                          >
                            {vnFlow(book.title, 'compact')}
                          </h3>
                        </Link>
                      ))}
                      {Array.from({ length: emptySlots }).map((_, emptyIdx) => (
                        <div key={`empty-arrival-meta-${rowIdx}-${emptyIdx}`} aria-hidden="true" />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* TẦNG 2: DANH SÁCH 12 TẬP VỪA ĐẨY LÊN KỆ GẦN NHẤT */}
            {newArrivalsData.episodes.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-[15.5px] font-bold font-editorial">
                    Tập truyện mới đẩy gần nhất
                  </h2>
                  <span
                    className="text-[11px] font-semibold tabular-nums"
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
                            className="text-[10.5px] font-semibold truncate"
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
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {openedShelfRows.length > 0 && (
              <div className="space-y-5">
                {openedShelfRows.map((row, rowIdx) => (
                  <div key={`opened-${rowIdx}`}>
                    <div className="grid grid-cols-3 gap-3 md:gap-4 px-1 items-end">
                      {row.map((book) => (
                        <Link
                          key={book.id}
                          href={`/books/${book.slug}`}
                          className="block transition active:scale-[0.98]"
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
                      {Array.from({ length: Math.max(0, 3 - row.length) }).map((_, emptyIdx) => (
                        <div key={`empty-cover-o-${rowIdx}-${emptyIdx}`} aria-hidden="true" />
                      ))}
                    </div>

                    <div
                      aria-hidden="true"
                      style={oakShelfStyle}
                      className="h-[8px] rounded-[4px] mt-0.5"
                    />

                    <div className="grid grid-cols-3 gap-3 md:gap-4 px-1 pt-2">
                      {row.map((book) => {
                        const curatedTag = getCuratedCompactLabel(book);
                        return (
                          <Link key={book.id} href={`/books/${book.slug}`} className="block min-w-0">
                            <h2
                              className="text-[12.5px] sm:text-[13px] md:text-[14px] font-semibold font-editorial"
                              style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}
                            >
                              {vnFlow(book.title, 'compact')}
                            </h2>
                            {curatedTag && book.author && (
                              <p
                                className="text-[11px] truncate mt-0.5"
                                style={{ color: 'var(--accent-warm-text)' }}
                              >
                                {book.author}
                              </p>
                            )}
                          </Link>
                        );
                      })}
                      {Array.from({ length: Math.max(0, 3 - row.length) }).map((_, emptyIdx) => (
                        <div key={`empty-meta-o-${rowIdx}-${emptyIdx}`} aria-hidden="true" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {plannedShelfRows.length > 0 && (
              <div
                style={
                  openedBooksInHall.length > 0
                    ? { borderTop: '1px solid var(--border-hairline)' }
                    : undefined
                }
                className={openedBooksInHall.length > 0 ? 'pt-5 space-y-4' : 'space-y-4'}
              >
                <div className="flex items-baseline justify-between gap-2 px-1">
                  <h2 className="vn-eyebrow" style={{ color: 'var(--text-primary)' }}>
                    Dự kiến biên tập trên kệ này
                  </h2>
                  <span
                    className="text-[11.5px] font-semibold tabular-nums"
                    style={{ color: 'var(--accent-warm-text)' }}
                  >
                    {plannedBooksInHall.length} bộ
                  </span>
                </div>

                {plannedShelfRows.map((row, rowIdx) => (
                  <div key={`planned-${rowIdx}`}>
                    <div className="grid grid-cols-3 gap-3 md:gap-4 px-1 items-end">
                      {row.map((book) => (
                        <Link
                          key={book.id}
                          href={`/books/${book.slug}`}
                          className="block transition active:scale-[0.98]"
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
                      {Array.from({ length: Math.max(0, 3 - row.length) }).map((_, emptyIdx) => (
                        <div key={`empty-cover-p-${rowIdx}-${emptyIdx}`} aria-hidden="true" />
                      ))}
                    </div>

                    <div
                      aria-hidden="true"
                      style={oakShelfStyle}
                      className="h-[8px] rounded-[4px] mt-0.5"
                    />

                    <div className="grid grid-cols-3 gap-3 md:gap-4 px-1 pt-2">
                      {row.map((book) => (
                        <Link key={book.id} href={`/books/${book.slug}`} className="block min-w-0">
                          <h3
                            className="text-[12.5px] sm:text-[13px] md:text-[14px] font-semibold font-editorial"
                            style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}
                          >
                            {vnFlow(book.title, 'compact')}
                          </h3>
                        </Link>
                      ))}
                      {Array.from({ length: Math.max(0, 3 - row.length) }).map((_, emptyIdx) => (
                        <div key={`empty-meta-p-${rowIdx}-${emptyIdx}`} aria-hidden="true" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        </section>
      </div>
    </div>
  );
}
