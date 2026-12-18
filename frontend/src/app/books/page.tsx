'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { BookCover } from '@/components/ui/BookCover';
import { SmartBackBar } from '@/components/ui/EditorialPageNav';
import { StorybookHeroStage } from '@/components/ui/StorybookHeroStage';
import {
  FestiveSubpageRibbon,
  NoelWreathBadge
} from '@/components/ui/FestiveWinterTouches';
import { LibraryMasthead } from '@/components/layout/LibraryMasthead';
import { useFestiveSeason } from '@/lib/seasonal';
import { vnFlow } from '@/lib/vietnameseTypography';
import {
  BasketIcon,
  ChevronDownIcon,
  CloseIcon,
  MoonIcon,
  PlayIcon,
  SearchIcon,
  SunIcon
} from '@/components/ui/Icons';
import {
  bookHasPublishedAudio,
  formatCompactBookStatus,
  FOYER_HERO_ART,
  getCuratedCompactLabel,
  isBookPurelyPlanned,
  isCuratedLibraryBook,
  LIBRARY_HALLS,
  LIBRARY_LINE_FILTER_PILLS,
  LibraryHallSlug,
  LibraryLineFilterKey,
  matchesLibraryLineFilter,
  resolveBookHalls,
  sortBooksAudioFirst
} from '@/lib/halls';
import {
  BOOK_PRESETS,
  getEpisodeDurationLabel,
  isEpisodeReadingOnly
} from '@/lib/presets';
import {
  AUDIENCE_FILTER_PILLS,
  AudienceFilterKey,
  matchesAudienceFilter,
  matchesBookKnowledgeQuery,
  matchesEpisodeKnowledgeQuery,
  parseSavedAudienceFilter
} from '@/lib/knowledge';

function normalizeSearch(s: string): string {
  return s
    .normalize('NFC')
    .toLowerCase()
    .trim();
}

export default function BooksShelfPage() {
  const {
    books,
    isNight,
    toggleNight,
    tonightItems,
    openBasket,
    progressMap,
    readingProgressMap,
    isEpisodeNew,
    playEpisode
  } = useLibraryPlayer();
  const [query, setQuery] = useState('');
  const [lineFilter, setLineFilter] = useState<LibraryLineFilterKey>('ALL');
  const [selectedHallSlug, setSelectedHallSlug] = useState<LibraryHallSlug | 'ALL'>('ALL');
  const [audienceFilter, setAudienceFilter] = useState<AudienceFilterKey>('ALL');
  const [audioOnly, setAudioOnly] = useState(false);
  const [showPlannedSection, setShowPlannedSection] = useState(true);
  const festive = useFestiveSeason();

  useEffect(() => {
    try {
      localStorage.removeItem('litibook_audience_filter_v1');
      const saved = sessionStorage.getItem('litibook_session_audience_v2');
      if (saved) {
        setAudienceFilter(parseSavedAudienceFilter(saved));
      }
      const params = new URLSearchParams(window.location.search);
      const rawLine = params.get('line');
      if (rawLine === 'original' || rawLine === 'curated') {
        setLineFilter(rawLine);
      }
    } catch {}
  }, []);

  const handleAudienceChange = (next: AudienceFilterKey) => {
    setAudienceFilter(next);
    try {
      sessionStorage.setItem('litibook_session_audience_v2', next);
    } catch {}
  };

  const handleLineFilterChange = (next: LibraryLineFilterKey) => {
    setLineFilter(next);
    try {
      const url = new URL(window.location.href);
      if (next === 'ALL') {
        url.searchParams.delete('line');
      } else {
        url.searchParams.set('line', next);
      }
      window.history.replaceState({}, '', url.toString());
    } catch {}
  };

  const lineCounts = useMemo(() => {
    let original = 0;
    let curated = 0;
    for (const b of books) {
      if (isCuratedLibraryBook(b)) curated += 1;
      else original += 1;
    }
    return { original, curated };
  }, [books]);

  const activeHalls = useMemo(
    () =>
      LIBRARY_HALLS.filter((hall) =>
        books.some(
          (b) =>
            matchesLibraryLineFilter(b, lineFilter) &&
            resolveBookHalls(b).some((bh) => bh.slug === hall.slug)
        )
      ),
    [books, lineFilter]
  );

  const normalizedQuery = normalizeSearch(query);

  const filteredBooks = useMemo(() => {
    return sortBooksAudioFirst(
      books.filter((book) => {
        if (!matchesLibraryLineFilter(book, lineFilter)) return false;
        if (audioOnly && !bookHasPublishedAudio(book)) return false;
        if (!matchesAudienceFilter(book, audienceFilter)) return false;
        if (
          selectedHallSlug !== 'ALL' &&
          !resolveBookHalls(book).some((h) => h.slug === selectedHallSlug)
        ) {
          return false;
        }
        if (!normalizedQuery) return true;
        return matchesBookKnowledgeQuery(book, normalizedQuery);
      })
    );
  }, [audioOnly, audienceFilter, books, lineFilter, normalizedQuery, selectedHallSlug]);

  const openedBooks = useMemo(
    () => filteredBooks.filter((b) => !isBookPurelyPlanned(b)),
    [filteredBooks]
  );

  const plannedBooks = useMemo(
    () => filteredBooks.filter((b) => isBookPurelyPlanned(b)),
    [filteredBooks]
  );

  const matchedEpisodes = useMemo(() => {
    if (!normalizedQuery) return [];
    const matches: {
      book: (typeof books)[number];
      episode: (typeof books)[number]['episodes'][number];
    }[] = [];
    for (const book of books) {
      if (!matchesAudienceFilter(book, audienceFilter)) continue;
      if (
        selectedHallSlug !== 'ALL' &&
        !resolveBookHalls(book).some((h) => h.slug === selectedHallSlug)
      ) {
        continue;
      }
      for (const ep of book.episodes) {
        if (matchesEpisodeKnowledgeQuery(ep, normalizedQuery)) {
          matches.push({ book, episode: ep });
        }
      }
    }
    return matches.slice(0, 10);
  }, [books, audienceFilter, normalizedQuery, selectedHallSlug]);

  const washBg = isNight ? BOOK_PRESETS.moss.nightWash : BOOK_PRESETS.moss.dayWash;

  return (
    <div className="pb-6">
      <LibraryMasthead
        wayfinder={{ currentStep: 'shelf', shelfBranch: 'all_books' }}
        actions={
          <>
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
              onClick={toggleNight}
              aria-label={isNight ? 'Giao diện ban ngày' : 'Giao diện ban đêm'}
              className="masthead-icon-btn w-9 h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center shrink-0"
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

      <div className="px-3.5 md:px-6 pt-3.5 md:pt-4 space-y-2">
        <SmartBackBar fallbackHref="/cabinets" fallbackLabel="Về Tủ sách" />
        <FestiveSubpageRibbon compact />
      </div>

      <div className="md:grid md:grid-cols-[212px_1fr] lg:grid-cols-[232px_1fr] md:gap-6 md:px-6 md:pt-2 md:items-start">
        <div className="md:sticky md:top-[68px]">
          <StorybookHeroStage
            src={
              festive.isActive
                ? isNight
                  ? festive.foyerArt.night
                  : festive.foyerArt.day
                : isNight
                  ? FOYER_HERO_ART.night
                  : FOYER_HERO_ART.day
            }
            alt="Danh mục toàn bộ sách Thư viện Đồi Mơ"
            objectPositionClass={festive.isActive ? 'object-[50%_47%]' : undefined}
            washBg={washBg}
            variant="immersive"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h1 className="text-[17px] font-bold font-editorial leading-snug inline-flex items-center gap-1.5">
                {festive.isActive && <NoelWreathBadge size={16} />}
                <span>Tất cả bộ sách</span>
              </h1>
              <span className="text-[11.5px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                {books.length} bộ
              </span>
            </div>
          </StorybookHeroStage>
        </div>

        <div className="px-3.5 md:px-0 pt-3.5 md:pt-0 space-y-3.5 min-w-0">
        {/* Search Bar */}
      <div
        style={{
          backgroundColor: 'var(--bg-elevated)',
          border: '1px solid var(--border-hairline)'
        }}
        className="input-shell h-10 px-3 rounded-[8px] flex items-center gap-2"
      >
        <SearchIcon size={14} className="shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm tên sách, tập, chủ đề hoặc khái niệm..."
          className="flex-1 bg-transparent outline-none text-base sm:text-xs"
        />
        {query && (
          <button
            type="button"
            aria-label="Xóa từ khóa"
            onClick={() => setQuery('')}
            className="w-8 h-8 -mr-1 flex items-center justify-center"
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>

      {/* 2-Line Library Switcher (Sách Đồi Mơ / Đồi Mơ Giới thiệu) */}
      <div
        role="group"
        aria-label="Lọc theo dòng sách Thư viện"
        className="flex flex-wrap items-center gap-2"
      >
        {LIBRARY_LINE_FILTER_PILLS.map((pill) => {
          const active = lineFilter === pill.key;
          const count =
            pill.key === 'ALL'
              ? books.length
              : pill.key === 'original'
                ? lineCounts.original
                : lineCounts.curated;
          return (
            <button
              key={pill.key}
              type="button"
              aria-pressed={active}
              onClick={() => handleLineFilterChange(pill.key)}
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

      {/* Audience & Audio Filter Pills */}
      <div
        role="group"
        aria-label="Lọc theo độ tuổi và định dạng Audio"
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
              className="h-9 px-3.5 rounded-full text-[11.5px] font-medium shrink-0 transition"
            >
              {pill.label}
            </button>
          );
        })}
        <button
          type="button"
          aria-pressed={audioOnly}
          onClick={() => setAudioOnly((v) => !v)}
          style={{
            backgroundColor: audioOnly ? 'var(--accent-warm)' : 'var(--bg-surface)',
            color: audioOnly ? 'var(--accent-primary-fg)' : 'var(--text-secondary)',
            border: audioOnly
              ? '1px solid var(--accent-warm)'
              : '1px solid var(--border-hairline)'
          }}
          className="h-9 px-3.5 rounded-full text-[11.5px] font-medium shrink-0 transition"
        >
          Đã có Audio
        </button>
      </div>

      {/* Hall Filter Pills */}
      {activeHalls.length > 1 && (
        <div className="relative">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 pr-7 md:pr-0 md:flex-wrap md:overflow-visible">
            <button
              type="button"
              aria-pressed={selectedHallSlug === 'ALL'}
              onClick={() => setSelectedHallSlug('ALL')}
              style={{
                backgroundColor:
                  selectedHallSlug === 'ALL' ? 'var(--accent-primary)' : 'var(--bg-surface)',
                color:
                  selectedHallSlug === 'ALL' ? 'var(--accent-primary-fg)' : 'var(--text-secondary)',
                border: '1px solid var(--border-hairline)'
              }}
              className="h-9 px-3 rounded-[7px] text-[11.5px] font-medium shrink-0 transition"
            >
              Tất cả
            </button>
            {activeHalls.map((hall) => {
              const active = selectedHallSlug === hall.slug;
              return (
                <button
                  key={hall.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedHallSlug(hall.slug)}
                  style={{
                    backgroundColor: active ? 'var(--accent-primary)' : 'var(--bg-surface)',
                    color: active ? 'var(--accent-primary-fg)' : 'var(--text-secondary)',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="h-9 px-3 rounded-[7px] text-[11.5px] font-medium shrink-0 transition"
                >
                  {hall.shortTitle}
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-7 bg-gradient-to-l from-[var(--bg-canvas)] to-transparent md:hidden"
          />
        </div>
      )}

      {/* Empty Search Result */}
      {filteredBooks.length === 0 ? (
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
            color: 'var(--text-secondary)'
          }}
          className="rounded-[10px] p-6 text-center space-y-2"
        >
          <p className="text-sm font-editorial">
            {query.trim()
              ? `Không tìm thấy bộ sách hoặc tập truyện nào khớp với “${query}”.`
              : 'Chưa có bộ sách nào khớp với bộ lọc hiện tại.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              handleLineFilterChange('ALL');
              setSelectedHallSlug('ALL');
              handleAudienceChange('ALL');
              setAudioOnly(false);
            }}
            style={{ color: 'var(--accent-primary)' }}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Hiển thị lại toàn bộ tủ sách
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {openedBooks.length > 0 && (
            <section aria-label="Bộ sách đang phục vụ nghe và đọc" className="space-y-3">
              {plannedBooks.length > 0 && (
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="vn-eyebrow" style={{ color: 'var(--text-secondary)' }}>
                    Đang phục vụ nghe &amp; đọc
                  </h2>
                  <span
                    className="text-[11px] font-medium tabular-nums"
                    style={{ color: 'var(--accent-warm-text)' }}
                  >
                    {openedBooks.length} bộ
                  </span>
                </div>
              )}

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-3.5 gap-y-5 md:gap-x-4 md:gap-y-6">
                {openedBooks.map((book) => {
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
            </section>
          )}

          {plannedBooks.length > 0 && (
            <section
              aria-label="Danh mục quy hoạch sắp biên tập"
              style={
                openedBooks.length > 0
                  ? { borderTop: '1px solid var(--border-hairline)' }
                  : undefined
              }
              className={openedBooks.length > 0 ? 'pt-5 space-y-3' : 'space-y-3'}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2 min-w-0">
                  <h2 className="vn-eyebrow" style={{ color: 'var(--text-primary)' }}>
                    Danh mục quy hoạch sắp biên tập
                  </h2>
                  <span
                    className="text-[11.5px] font-semibold tabular-nums shrink-0"
                    style={{ color: 'var(--accent-warm-text)' }}
                  >
                    {plannedBooks.length} bộ
                  </span>
                </div>
                <button
                  type="button"
                  aria-expanded={showPlannedSection}
                  onClick={() => setShowPlannedSection((v) => !v)}
                  style={{ color: 'var(--text-primary)' }}
                  className="h-9 px-2.5 rounded-[7px] hover:bg-[var(--bg-surface)] inline-flex items-center gap-1 text-[11.5px] font-medium shrink-0 transition"
                >
                  <span>{showPlannedSection ? 'Thu gọn' : 'Mở xem'}</span>
                  <ChevronDownIcon
                    size={13}
                    className={`transition-transform ${showPlannedSection ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>

              {showPlannedSection && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 md:gap-4">
                  {plannedBooks.map((book) => {
                    const curatedTag = getCuratedCompactLabel(book);
                    return (
                      <Link
                        key={book.id}
                        href={`/books/${book.slug}`}
                        className="block space-y-1.5"
                      >
                        <BookCover
                          src={book.coverUrl}
                          alt={book.title}
                          focalPoint={book.coverFocalPoint}
                          preset={book.themePreset}
                          codeLabel={book.knowledgeMeta?.primaryLine}
                        />
                        <div className="space-y-0.5">
                          <h3
                            className="text-[12.5px] sm:text-[13px] md:text-[14px] font-semibold font-editorial"
                            style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}
                          >
                            {vnFlow(book.title, 'compact')}
                          </h3>
                          {curatedTag && (
                            <p
                              className="text-[11px] truncate"
                              style={{ color: 'var(--accent-warm-text)' }}
                            >
                              {book.author ? `${book.author} · Đồi Mơ giới thiệu` : curatedTag}
                            </p>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* Matching Episodes Section when searching */}
      {matchedEpisodes.length > 0 && (
        <section className="pt-2 space-y-2.5">
          <h3 className="vn-eyebrow" style={{ color: 'var(--text-primary)' }}>
            Tập truyện khớp từ khóa ({matchedEpisodes.length})
          </h3>
          <div
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-hairline)'
            }}
            className="rounded-[10px] divide-y divide-[var(--border-hairline)]"
          >
            {matchedEpisodes.map(({ book, episode }) => (
              <div
                key={episode.id}
                className="px-3.5 py-2.5 flex items-start justify-between gap-3"
              >
                <Link href={`/episodes/${episode.id}`} className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
                    {vnFlow(`${book.title} · Tập ${episode.episodeCode}`)}
                  </p>
                  <p
                    className="text-sm font-semibold font-editorial"
                    style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}
                  >
                    {vnFlow(episode.title)}
                  </p>
                  <p className="text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {getEpisodeDurationLabel(episode, { prefixTextOnly: true })}
                  </p>
                </Link>
                {!isEpisodeReadingOnly(episode) && (
                  <button
                    type="button"
                    aria-label={`Phát ${episode.title}`}
                    onClick={() => playEpisode(book, episode)}
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-hairline)',
                      color: 'var(--accent-primary)'
                    }}
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                  >
                    <PlayIcon size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
        </div>
      </div>
    </div>
  );
}
