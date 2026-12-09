'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { useSwipeDownDismiss } from '@/lib/useSwipeDownDismiss';
import { BookCover } from '@/components/ui/BookCover';
import {
  BasketIcon,
  BookmarkIcon,
  CloseIcon,
  PauseIcon,
  PlayIcon,
  SearchIcon
} from '@/components/ui/Icons';
import {
  formatClock,
  getEpisodeDurationLabel,
  isEpisodeReadingOnly
} from '@/lib/presets';
import {
  bookHasPublishedAudio,
  formatBookAvailabilityLabel,
  formatBookDisplayGenre,
  formatCompactBookStatus,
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
  AUDIENCE_FILTER_PILLS,
  AudienceFilterKey,
  CROSS_CUTTING_CONCEPTS,
  matchesAudienceFilter,
  matchesBookKnowledgeQuery,
  matchesEpisodeKnowledgeQuery
} from '@/lib/knowledge';

function normalizeSearch(s: string): string {
  return s.normalize('NFC').toLowerCase().trim();
}

export function SearchAndSavedSheet() {
  const {
    books,
    favorites,
    toggleFavorite,
    savedBooks,
    toggleSavedBook,
    tonightEpisodeIds,
    toggleEpisodeInTonight,
    toggleBookInTonight,
    isBookInTonight,
    progressMap,
    continueItems,
    activeEpisode,
    isPlaying,
    playEpisode,
    utilitySheetTab,
    openUtilitySheet,
    closeUtilitySheet
  } = useLibraryPlayer();

  const [query, setQuery] = useState('');
  const [lineFilter, setLineFilter] = useState<LibraryLineFilterKey>('ALL');
  const [audioOnly, setAudioOnly] = useState(false);
  const [selectedHallSlug, setSelectedHallSlug] = useState<LibraryHallSlug | 'ALL'>('ALL');
  const [audienceFilter, setAudienceFilter] = useState<AudienceFilterKey>('ALL');
  const [selectedConceptSlug, setSelectedConceptSlug] = useState<string>('ALL');
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const sheetOpenerRef = useRef<HTMLElement | null>(null);
  const { sheetMotionStyle, swipeHandleProps } = useSwipeDownDismiss(closeUtilitySheet, {
    disabled: !utilitySheetTab
  });
  const isSheetOpen = Boolean(utilitySheetTab);

  useEffect(() => {
    if (!isSheetOpen) return;
    sheetOpenerRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      const container = sheetRef.current;
      if (!container) return;
      if (!container.contains(document.activeElement)) {
        const firstFocusable = container.querySelector<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        firstFocusable?.focus();
      }
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeUtilitySheet();
        return;
      }
      if (e.key !== 'Tab' || !sheetRef.current) return;
      const focusables = Array.from(
        sheetRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      sheetOpenerRef.current?.focus?.();
    };
  }, [closeUtilitySheet, isSheetOpen]);

  const activeHalls = useMemo(
    () =>
      LIBRARY_HALLS.filter((hall) =>
        books.some((b) => resolveBookHalls(b).some((bh) => bh.slug === hall.slug))
      ),
    [books]
  );

  const activeConcepts = useMemo(() => {
    const present = new Set<string>();
    for (const b of books) {
      for (const c of b.knowledgeMeta?.crossCuttingConcepts || []) present.add(c);
      for (const ep of b.episodes) {
        for (const c of ep.knowledgeMeta?.crossCuttingConcepts || []) present.add(c);
      }
    }
    return CROSS_CUTTING_CONCEPTS.filter((c) => present.has(c.slug));
  }, [books]);

  const normalizedQuery = normalizeSearch(query);

  const lineCounts = useMemo(() => {
    let original = 0;
    let curated = 0;
    for (const b of books) {
      if (isCuratedLibraryBook(b)) curated += 1;
      else original += 1;
    }
    return { original, curated };
  }, [books]);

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
        if (selectedConceptSlug !== 'ALL') {
          const bookHasConcept = (book.knowledgeMeta?.crossCuttingConcepts || []).includes(
            selectedConceptSlug
          );
          const epHasConcept = book.episodes.some((ep) =>
            (ep.knowledgeMeta?.crossCuttingConcepts || []).includes(selectedConceptSlug)
          );
          if (!bookHasConcept && !epHasConcept) return false;
        }
        if (!normalizedQuery) return true;
        return matchesBookKnowledgeQuery(book, normalizedQuery);
      })
    );
  }, [audioOnly, audienceFilter, books, lineFilter, normalizedQuery, selectedConceptSlug, selectedHallSlug]);

  const matchedEpisodes = useMemo(() => {
    if (!normalizedQuery && selectedConceptSlug === 'ALL') return [];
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
        if (
          selectedConceptSlug !== 'ALL' &&
          !(ep.knowledgeMeta?.crossCuttingConcepts || []).includes(selectedConceptSlug)
        ) {
          continue;
        }
        if (!normalizedQuery || matchesEpisodeKnowledgeQuery(ep, normalizedQuery)) {
          matches.push({ book, episode: ep });
        }
      }
    }
    return matches.slice(0, 14);
  }, [books, audienceFilter, normalizedQuery, selectedHallSlug, selectedConceptSlug]);

  const savedList = useMemo(() => {
    const items: {
      book: (typeof books)[number];
      episode: (typeof books)[number]['episodes'][number];
    }[] = [];
    for (const book of books) {
      for (const ep of book.episodes) {
        if (favorites.includes(ep.id)) {
          items.push({ book, episode: ep });
        }
      }
    }
    return items;
  }, [books, favorites]);

  if (!utilitySheetTab) return null;

  return (
    <div
      ref={sheetRef}
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm và Tủ đã lưu"
      className="fixed inset-0 z-40 flex flex-col justify-end max-w-[480px] md:max-w-[640px] mx-auto"
    >
      {/* Backdrop */}
      <div
        onClick={closeUtilitySheet}
        className="absolute inset-0 bg-black/45 backdrop-blur-[1px]"
      />

      {/* Drawer Surface */}
      <div
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderTop: '1px solid var(--border-hairline)',
          color: 'var(--text-primary)',
          ...sheetMotionStyle
        }}
        className="relative z-10 rounded-t-[16px] max-h-[84vh] flex flex-col shadow-lg pb-[env(safe-area-inset-bottom)]"
      >
        {/* Swipeable Top Header Zone (Drag Handle + Segmented Tabs) */}
        <div {...swipeHandleProps} className="touch-none select-none">
          {/* Drag Handle */}
          <div className="pt-2.5 pb-1 flex justify-center cursor-grab active:cursor-grabbing">
            <div
              style={{ backgroundColor: 'var(--border-hairline)' }}
              className="w-10 h-1 rounded-full"
            />
          </div>

          {/* Segmented Control & Close */}
          <div
            style={{ borderBottom: '1px solid var(--border-hairline)' }}
            className="px-4 pb-3 pt-1 flex items-center justify-between gap-2.5"
          >
          <div
            role="tablist"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)'
            }}
            className="flex-1 grid grid-cols-2 rounded-[9px] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={utilitySheetTab === 'search'}
              onClick={() => openUtilitySheet('search')}
              style={{
                backgroundColor:
                  utilitySheetTab === 'search' ? 'var(--bg-elevated)' : 'transparent',
                color:
                  utilitySheetTab === 'search'
                    ? 'var(--text-primary)'
                    : 'var(--text-secondary)'
              }}
              className="h-9 rounded-[7px] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
            >
              <SearchIcon size={14} />
              <span>Tìm kiếm</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={utilitySheetTab === 'saved'}
              onClick={() => openUtilitySheet('saved')}
              style={{
                backgroundColor:
                  utilitySheetTab === 'saved' ? 'var(--bg-elevated)' : 'transparent',
                color:
                  utilitySheetTab === 'saved'
                    ? 'var(--text-primary)'
                    : 'var(--text-secondary)'
              }}
              className="h-9 rounded-[7px] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition tabular-nums"
            >
              <BookmarkIcon size={14} filled={utilitySheetTab === 'saved'} />
              <span>Đã lưu ({savedBooks.length + savedList.length})</span>
            </button>
          </div>

          <button
            type="button"
            aria-label="Đóng ngăn tìm kiếm và đã lưu"
            onClick={closeUtilitySheet}
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--text-primary)'
            }}
            className="w-11 h-11 rounded-[9px] flex items-center justify-center shrink-0"
          >
            <CloseIcon size={17} />
          </button>
        </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-5">
          {utilitySheetTab === 'search' ? (
            <>
              {/* Search Input */}
              <div
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-hairline)'
                }}
                className="input-shell h-11 px-3.5 rounded-[9px] flex items-center gap-2.5"
              >
                <SearchIcon size={16} className="shrink-0 opacity-65" />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm tên sách, tập, chủ đề hoặc khái niệm..."
                  className="flex-1 bg-transparent outline-none text-base sm:text-sm min-w-0"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Xóa từ khóa"
                    onClick={() => setQuery('')}
                    className="w-9 h-9 -mr-1.5 flex items-center justify-center opacity-70"
                  >
                    <CloseIcon size={14} />
                  </button>
                )}
              </div>

              {/* 2-Line Switcher + Audio Filter (Parity with /books) */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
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
                      className="h-9 px-3 rounded-[8px] text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <span>{pill.shortLabel}</span>
                      <span className="text-[11px] opacity-85 tabular-nums">({count})</span>
                    </button>
                  );
                })}
              </div>

              {/* Audience & Audio Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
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
                      className="h-9 px-3 rounded-full text-xs font-medium shrink-0 cursor-pointer"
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
                  className="h-9 px-3 rounded-full text-xs font-medium shrink-0 cursor-pointer"
                >
                  Đã có Audio
                </button>
              </div>

              {/* Hall Filter Pills */}
              {activeHalls.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  <button
                    type="button"
                    aria-pressed={selectedHallSlug === 'ALL'}
                    onClick={() => setSelectedHallSlug('ALL')}
                    style={{
                      backgroundColor:
                        selectedHallSlug === 'ALL'
                          ? 'var(--accent-primary)'
                          : 'var(--bg-surface)',
                      color:
                        selectedHallSlug === 'ALL'
                          ? 'var(--accent-primary-fg)'
                          : 'var(--text-secondary)',
                      border: '1px solid var(--border-hairline)'
                    }}
                    className="h-9 px-3 rounded-[8px] text-xs font-medium shrink-0"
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
                          backgroundColor: active
                            ? 'var(--accent-primary)'
                            : 'var(--bg-surface)',
                          color: active
                            ? 'var(--accent-primary-fg)'
                            : 'var(--text-secondary)',
                          border: '1px solid var(--border-hairline)'
                        }}
                        className="h-9 px-3 rounded-[8px] text-xs font-medium shrink-0"
                      >
                        {hall.shortTitle}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Cross-Cutting Concept Chips */}
              {activeConcepts.length > 0 && (
                <div className="space-y-1.5">
                  <p className="vn-eyebrow" style={{ color: 'var(--text-secondary)' }}>
                    Mạch khái niệm liên ngành
                  </p>
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {selectedConceptSlug !== 'ALL' && (
                      <button
                        type="button"
                        onClick={() => setSelectedConceptSlug('ALL')}
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--accent-warm-text)',
                          border: '1px solid var(--border-hairline)'
                        }}
                        className="h-8 px-2.5 rounded-[7px] text-[11.5px] font-semibold shrink-0"
                      >
                        Bỏ lọc
                      </button>
                    )}
                    {activeConcepts.map((concept) => {
                      const active = selectedConceptSlug === concept.slug;
                      return (
                        <button
                          key={concept.slug}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setSelectedConceptSlug(active ? 'ALL' : concept.slug)
                          }
                          style={{
                            backgroundColor: active
                              ? 'var(--accent-warm)'
                              : 'var(--bg-elevated)',
                            color: active ? '#1B140A' : 'var(--text-secondary)',
                            border: '1px solid var(--border-hairline)'
                          }}
                          className="h-8 px-2.5 rounded-[7px] text-[11.5px] font-medium shrink-0"
                        >
                          {concept.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Matching Episodes */}
              {matchedEpisodes.length > 0 && (
                <section className="space-y-2">
                  <h3 className="vn-eyebrow" style={{ color: 'var(--text-secondary)' }}>
                    {normalizedQuery
                      ? `Tập truyện khớp từ khóa (${matchedEpisodes.length})`
                      : `Tập truyện cùng mạch khái niệm (${matchedEpisodes.length})`}
                  </h3>
                  <div
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: '1px solid var(--border-hairline)'
                    }}
                    className="rounded-[10px] divide-y divide-[var(--border-hairline)]"
                  >
                    {matchedEpisodes.map(({ book, episode }) => {
                      const playing = activeEpisode?.id === episode.id && isPlaying;
                      return (
                        <div
                          key={episode.id}
                          className="px-3 py-2.5 flex items-center justify-between gap-2.5"
                        >
                          <Link
                            href={`/episodes/${episode.id}`}
                            onClick={closeUtilitySheet}
                            className="min-w-0 flex-1"
                          >
                            <p
                              className="text-[11px] truncate"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {book.title} · Tập {episode.episodeCode}
                            </p>
                            <p className="text-sm font-semibold font-editorial truncate">
                              {episode.title}
                            </p>
                            <p
                              className="text-[11.5px] tabular-nums"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {getEpisodeDurationLabel(episode, { prefixTextOnly: true })}
                            </p>
                          </Link>

                          {!isEpisodeReadingOnly(episode) && (
                            <button
                              type="button"
                              aria-label={playing ? `Tạm dừng ${episode.title}` : `Nghe ${episode.title}`}
                              onClick={() => playEpisode(book, episode)}
                              style={{
                                backgroundColor: playing
                                  ? 'var(--accent-primary)'
                                  : 'var(--bg-surface)',
                                color: playing
                                  ? 'var(--accent-primary-fg)'
                                  : 'var(--accent-primary)',
                                border: '1px solid var(--border-hairline)'
                              }}
                              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                            >
                              {playing ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Matching Books */}
              <section className="space-y-2.5">
                <h3 className="vn-eyebrow" style={{ color: 'var(--text-secondary)' }}>
                  Bộ sách ({filteredBooks.length})
                </h3>
                {filteredBooks.length === 0 ? (
                  <div
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-hairline)',
                      color: 'var(--text-secondary)'
                    }}
                    className="rounded-[10px] p-5 text-center text-xs font-editorial"
                  >
                    Không tìm thấy bộ sách hay tập truyện nào khớp từ khóa &ldquo;{query}&rdquo;.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredBooks.map((book) => {
                      const completedCount = book.episodes.filter(
                        (ep) => progressMap[ep.id]?.completed
                      ).length;
                      const status = formatCompactBookStatus(book, completedCount);
                      return (
                        <Link
                          key={book.id}
                          href={`/books/${book.slug}`}
                          onClick={closeUtilitySheet}
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            border: '1px solid var(--border-hairline)'
                          }}
                          className="rounded-[10px] p-2.5 flex items-center gap-3"
                        >
                          <div className="w-11 shrink-0">
                            <BookCover
                              src={book.coverUrl}
                              alt={book.title}
                              focalPoint={book.coverFocalPoint}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold font-editorial truncate">
                              {book.title}
                            </h4>
                            <p
                              className="text-xs truncate tabular-nums"
                              style={{
                                color: status.isUpcoming
                                  ? 'var(--text-upcoming)'
                                  : 'var(--text-secondary)'
                              }}
                            >
                              {formatBookDisplayGenre(book)} · {status.label}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          ) : (
            <>
              {/* Continue Items Summary */}
              {continueItems.length > 0 && (
                <section className="space-y-2">
                  <h3 className="vn-eyebrow" style={{ color: 'var(--accent-primary)' }}>
                    Đang đọc &amp; nghe gần đây
                  </h3>
                  <div className="space-y-2">
                    {continueItems.map((item) => {
                      const playing = activeEpisode?.id === item.episode.id && isPlaying;
                      const isReading = item.mode === 'reading';
                      return (
                        <div
                          key={`${item.mode}-${item.episode.id}`}
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            border: '1px solid var(--border-hairline)'
                          }}
                          className="rounded-[10px] p-2.5 flex items-center gap-3"
                        >
                          <Link
                            href={`/episodes/${item.episode.id}`}
                            onClick={closeUtilitySheet}
                            className="w-11 shrink-0"
                          >
                            <BookCover
                              src={item.episode.effectiveCoverUrl}
                              alt={item.episode.title}
                              focalPoint={item.book.coverFocalPoint}
                            />
                          </Link>
                          <Link
                            href={`/episodes/${item.episode.id}`}
                            onClick={closeUtilitySheet}
                            className="flex-1 min-w-0"
                          >
                            <p
                              className="text-[11px] truncate"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {item.book.title} · Tập {item.episode.episodeCode}
                            </p>
                            <p className="text-sm font-semibold font-editorial truncate">
                              {item.episode.title}
                            </p>
                            <p
                              className="text-[11.5px] tabular-nums"
                              style={{ color: 'var(--accent-warm-text)' }}
                            >
                              {isReading
                                ? item.kind === 'next_up'
                                  ? 'Gợi ý đọc tập kế tiếp'
                                  : `Đang đọc · ${item.scrollPercent}%`
                                : item.kind === 'next_up'
                                  ? 'Gợi ý nghe tập kế tiếp'
                                  : `${formatClock(item.progressSeconds)} / ${formatClock(
                                      item.durationSeconds
                                    )}`}
                            </p>
                          </Link>
                          {!isEpisodeReadingOnly(item.episode) && (
                            <button
                              type="button"
                              aria-label={playing ? 'Tạm dừng' : 'Nghe tiếp'}
                              onClick={() => playEpisode(item.book, item.episode)}
                              style={{
                                backgroundColor: 'var(--accent-primary)',
                                color: 'var(--accent-primary-fg)'
                              }}
                              className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                            >
                              {playing ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Saved Books (Book-level Bookmarks) */}
              {savedBooks.length > 0 && (
                <section className="space-y-2">
                  <h3 className="vn-eyebrow" style={{ color: 'var(--text-secondary)' }}>
                    Bộ sách đã đánh dấu ({savedBooks.length})
                  </h3>
                  <div className="space-y-2.5">
                    {savedBooks.map((book) => {
                      const hasAudio = bookHasPublishedAudio(book);
                      const completedCount = book.episodes.filter(
                        (ep) => progressMap[ep.id]?.completed
                      ).length;
                      const inTonight = isBookInTonight(book.id);
                      return (
                        <div
                          key={book.id}
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            border: '1px solid var(--border-hairline)'
                          }}
                          className="rounded-[10px] p-2.5 flex items-center gap-3"
                        >
                          <Link
                            href={`/books/${book.slug}`}
                            onClick={closeUtilitySheet}
                            className="w-11 shrink-0"
                          >
                            <BookCover
                              src={book.coverUrl}
                              alt={book.title}
                              focalPoint={book.coverFocalPoint}
                            />
                          </Link>
                          <Link
                            href={`/books/${book.slug}`}
                            onClick={closeUtilitySheet}
                            className="flex-1 min-w-0"
                          >
                            <p
                              className="text-[11px] truncate"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {formatBookDisplayGenre(book)}
                            </p>
                            <p className="text-sm font-semibold font-editorial leading-[1.45] break-words">
                              {book.title}
                            </p>
                            <p
                              className="text-[11.5px] tabular-nums"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {formatBookAvailabilityLabel(book, completedCount)}
                            </p>
                          </Link>

                          <div className="flex items-center gap-0.5 shrink-0">
                            {hasAudio && (
                              <button
                                type="button"
                                aria-label={
                                  inTonight
                                    ? `Bỏ ${book.title} khỏi giỏ tối nay`
                                    : `Thêm ${book.title} vào giỏ tối nay`
                                }
                                aria-pressed={inTonight}
                                onClick={() => toggleBookInTonight(book)}
                                style={{
                                  color: inTonight
                                    ? 'var(--accent-warm-text)'
                                    : 'var(--text-secondary)'
                                }}
                                className="w-9 h-10 rounded-[8px] flex items-center justify-center hover:bg-[var(--bg-surface)] transition"
                              >
                                <BasketIcon size={16} filled={inTonight} />
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label={`Bỏ đánh dấu ${book.title}`}
                              onClick={() => toggleSavedBook(book.id)}
                              style={{ color: 'var(--accent-berry)' }}
                              className="w-9 h-10 flex items-center justify-center"
                            >
                              <BookmarkIcon size={17} filled />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Bookmarked Episodes */}
              <section className="space-y-2">
                <h3 className="vn-eyebrow" style={{ color: 'var(--text-secondary)' }}>
                  Tập truyện đã đánh dấu ({savedList.length})
                </h3>
                {savedList.length === 0 && savedBooks.length === 0 ? (
                  <div
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-hairline)',
                      color: 'var(--text-secondary)'
                    }}
                    className="rounded-[10px] p-5 text-center text-xs font-editorial leading-relaxed"
                  >
                    Chạm biểu tượng đánh dấu ở trang bộ sách hoặc mục lục tập để lưu sách yêu thích nghe dần về sau.
                  </div>
                ) : savedList.length === 0 ? (
                  <p className="text-xs font-editorial" style={{ color: 'var(--text-secondary)' }}>
                    Chưa có tập lẻ nào được đánh dấu riêng.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {savedList.map(({ book, episode }) => {
                      const playing = activeEpisode?.id === episode.id && isPlaying;
                      const inTonight = tonightEpisodeIds.includes(episode.id);
                      return (
                        <div
                          key={episode.id}
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            border: '1px solid var(--border-hairline)'
                          }}
                          className="rounded-[10px] p-2.5 flex items-center gap-3"
                        >
                          <Link
                            href={`/episodes/${episode.id}`}
                            onClick={closeUtilitySheet}
                            className="w-11 shrink-0"
                          >
                            <BookCover
                              src={episode.effectiveCoverUrl}
                              alt={episode.title}
                              focalPoint={book.coverFocalPoint}
                            />
                          </Link>
                          <Link
                            href={`/episodes/${episode.id}`}
                            onClick={closeUtilitySheet}
                            className="flex-1 min-w-0"
                          >
                            <p
                              className="text-[11px] truncate"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {book.title} · Tập {episode.episodeCode}
                            </p>
                            <p className="text-sm font-semibold font-editorial leading-[1.45] break-words">
                              {episode.title}
                            </p>
                            <p
                              className="text-[11.5px] tabular-nums"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {getEpisodeDurationLabel(episode, { prefixTextOnly: true })}
                            </p>
                          </Link>

                          <div className="flex items-center gap-0.5 shrink-0">
                            {!isEpisodeReadingOnly(episode) && (
                              <>
                                <button
                                  type="button"
                                  aria-label={
                                    inTonight
                                      ? `Bỏ ${episode.title} khỏi giỏ tối nay`
                                      : `Thêm ${episode.title} vào giỏ tối nay`
                                  }
                                  aria-pressed={inTonight}
                                  onClick={() => toggleEpisodeInTonight(episode.id)}
                                  style={{
                                    color: inTonight
                                      ? 'var(--accent-warm-text)'
                                      : 'var(--text-secondary)'
                                  }}
                                  className="w-9 h-10 rounded-[8px] flex items-center justify-center hover:bg-[var(--bg-surface)] transition"
                                >
                                  <BasketIcon size={16} filled={inTonight} />
                                </button>
                                <button
                                  type="button"
                                  aria-label="Phát tập đã lưu"
                                  onClick={() => playEpisode(book, episode)}
                                  style={{
                                    backgroundColor: 'var(--bg-surface)',
                                    border: '1px solid var(--border-hairline)',
                                    color: 'var(--accent-primary)'
                                  }}
                                  className="w-9 h-9 rounded-full flex items-center justify-center"
                                >
                                  {playing ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              aria-label="Bỏ đánh dấu"
                              onClick={() => toggleFavorite(episode.id)}
                              style={{ color: 'var(--accent-berry)' }}
                              className="w-9 h-10 flex items-center justify-center"
                            >
                              <BookmarkIcon size={17} filled />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* iOS Safari Persistence Hint */}
              <aside
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)',
                  color: 'var(--text-secondary)'
                }}
                className="rounded-[10px] p-3 text-xs leading-relaxed"
              >
                <strong style={{ color: 'var(--text-primary)' }}>Mẹo nhỏ trên iPhone / iPad:</strong>{' '}
                Chọn <em>Chia sẻ &rarr; Thêm vào Màn hình chính</em> để mở Thư viện Đồi Mơ như ứng dụng riêng và giữ lịch sử đọc, nghe lâu dài.
              </aside>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
