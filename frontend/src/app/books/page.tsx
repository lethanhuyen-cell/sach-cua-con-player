'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { BookCover } from '@/components/ui/BookCover';
import { StorybookHeroStage } from '@/components/ui/StorybookHeroStage';
import { LibraryWayfinder } from '@/components/layout/LibraryWayfinder';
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
  formatBookAvailabilityLabel,
  formatBookCompactEyebrow,
  FOYER_HERO_ART,
  isBookPurelyPlanned,
  LIBRARY_HALLS,
  LibraryHallSlug,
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
  matchesEpisodeKnowledgeQuery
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
  const [selectedHallSlug, setSelectedHallSlug] = useState<LibraryHallSlug | 'ALL'>('ALL');
  const [audienceFilter, setAudienceFilter] = useState<AudienceFilterKey>('ALL');
  const [audioOnly, setAudioOnly] = useState(false);
  const [showPlannedSection, setShowPlannedSection] = useState(true);

  const activeHalls = useMemo(
    () =>
      LIBRARY_HALLS.filter((hall) =>
        books.some((b) => resolveBookHalls(b).some((bh) => bh.slug === hall.slug))
      ),
    [books]
  );

  const normalizedQuery = normalizeSearch(query);

  const filteredBooks = useMemo(() => {
    return sortBooksAudioFirst(
      books.filter((book) => {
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
  }, [audioOnly, audienceFilter, books, normalizedQuery, selectedHallSlug]);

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
      {/* Compact Sticky Pinned Wayfinder (48px Mobile / 54px Desktop) */}
      <header
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderBottom: '1.5px solid var(--border-hairline)'
        }}
        className="sticky top-0 z-20 h-[48px] md:h-[54px] px-2.5 sm:px-3.5 md:px-6 flex items-center justify-between gap-1.5"
      >
        <LibraryWayfinder currentStep="shelf" shelfBranch="all_books" />
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={openBasket}
            aria-label="Giỏ sách tối nay"
            style={{
              color:
                tonightItems.length > 0 ? 'var(--accent-warm-text)' : 'var(--text-primary)'
            }}
            className="w-[38px] h-[38px] rounded-[8px] hover:bg-[var(--bg-surface)] flex items-center justify-center relative transition"
          >
            <BasketIcon
              size={19}
              strokeWidth={1.85}
              filled={tonightItems.length > 0}
              className="w-[18px] h-[18px] md:w-[20px] md:h-[20px]"
            />
            {tonightItems.length > 0 && (
              <span
                aria-hidden="true"
                style={{ backgroundColor: 'var(--accent-warm)', color: '#1B140A' }}
                className="min-w-[15px] h-[15px] px-1 rounded-full text-[9.5px] font-bold flex items-center justify-center absolute top-1 right-0.5 tabular-nums"
              >
                {tonightItems.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={toggleNight}
            aria-label={isNight ? 'Giao diện ban ngày' : 'Giao diện ban đêm'}
            style={{ color: 'var(--text-primary)' }}
            className="w-[38px] h-[38px] rounded-[8px] hover:bg-[var(--bg-surface)] flex items-center justify-center shrink-0 transition"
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

      <div className="md:grid md:grid-cols-[212px_1fr] lg:grid-cols-[232px_1fr] md:gap-6 md:px-6 md:pt-4 md:items-start">
        <div className="md:sticky md:top-[68px]">
          <StorybookHeroStage
            src={isNight ? FOYER_HERO_ART.night : FOYER_HERO_ART.day}
            alt="Tủ sách Thư viện Đồi Mơ"
            washBg={washBg}
            variant="immersive"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h1 className="text-[17px] font-bold font-editorial leading-snug">Tủ sách</h1>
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
        <SearchIcon size={14} className="shrink-0 opacity-70" />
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
            className="w-8 h-8 -mr-1 flex items-center justify-center opacity-70"
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>

      {/* Audience & Audio Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 md:flex-wrap md:overflow-visible">
        {AUDIENCE_FILTER_PILLS.map((pill) => {
          const active = audienceFilter === pill.key;
          return (
            <button
              key={pill.key}
              type="button"
              aria-pressed={active}
              onClick={() => setAudienceFilter(pill.key)}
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
              setSelectedHallSlug('ALL');
              setAudienceFilter('ALL');
              setAudioOnly(false);
            }}
            style={{ color: 'var(--accent-primary)' }}
            className="text-xs font-semibold underline"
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

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 md:gap-3.5">
                {openedBooks.map((book) => {
                  const completedAudioCount = book.episodes.filter(
                    (ep) => progressMap[ep.id]?.completed
                  ).length;
                  const unreadNewEps = book.episodes.filter((ep) => isEpisodeNew(ep));
                  const latestNewEp =
                    unreadNewEps.length > 0 ? unreadNewEps[unreadNewEps.length - 1] : null;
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
                      <div>
                        <span
                          className="text-[10px] font-semibold uppercase tracking-[0.05em] block truncate tabular-nums"
                          style={{ color: 'var(--accent-primary)' }}
                        >
                          {formatBookCompactEyebrow(book)}
                        </span>
                        <h3 className="text-[13.5px] md:text-[14px] font-semibold font-editorial line-clamp-2 mt-0.5">
                          {book.title}
                        </h3>
                        {!book.coverUrl && book.subtitle && (
                          <p
                            className="text-[11px] line-clamp-1 mt-0.5"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {book.subtitle}
                          </p>
                        )}
                        <p
                          className="text-[11px] mt-0.5 tabular-nums truncate"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {formatBookAvailabilityLabel(book, completedAudioCount)}
                        </p>
                        {latestNewEp && (
                          <p
                            className="text-[10.5px] font-medium mt-0.5 truncate tabular-nums"
                            style={{ color: 'var(--accent-warm-text)' }}
                          >
                            {unreadNewEps.length > 1
                              ? `${unreadNewEps.length} tập mới · Tập ${latestNewEp.episodeCode}`
                              : `Mới: Tập ${latestNewEp.episodeCode}`}
                          </p>
                        )}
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
                  <h2 className="vn-eyebrow" style={{ color: 'var(--text-secondary)' }}>
                    Danh mục quy hoạch sắp biên tập
                  </h2>
                  <span
                    className="text-[11px] font-medium tabular-nums shrink-0"
                    style={{ color: 'var(--accent-warm-text)' }}
                  >
                    {plannedBooks.length} bộ
                  </span>
                </div>
                <button
                  type="button"
                  aria-expanded={showPlannedSection}
                  onClick={() => setShowPlannedSection((v) => !v)}
                  style={{ color: 'var(--text-secondary)' }}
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
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 md:gap-3.5">
                  {plannedBooks.map((book) => (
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
                      <div>
                        <span
                          className="text-[10px] font-semibold uppercase tracking-[0.05em] block truncate tabular-nums"
                          style={{ color: 'var(--accent-primary)' }}
                        >
                          {formatBookCompactEyebrow(book)}
                        </span>
                        <h3 className="text-[13.5px] md:text-[14px] font-semibold font-editorial line-clamp-2 mt-0.5">
                          {book.title}
                        </h3>
                        {book.subtitle && (
                          <p
                            className="text-[11px] line-clamp-1 mt-0.5"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {book.subtitle}
                          </p>
                        )}
                        <p
                          className="text-[11px] mt-0.5 tabular-nums truncate"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {formatBookAvailabilityLabel(book)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* Matching Episodes Section when searching */}
      {matchedEpisodes.length > 0 && (
        <section className="pt-2 space-y-2.5">
          <h3 className="vn-eyebrow" style={{ color: 'var(--text-secondary)' }}>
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
                className="px-3.5 py-2.5 flex items-center justify-between gap-3"
              >
                <Link href={`/episodes/${episode.id}`} className="min-w-0 flex-1">
                  <p className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                    {book.title} · Tập {episode.episodeCode}
                  </p>
                  <p className="text-sm font-semibold font-editorial truncate">{episode.title}</p>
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
