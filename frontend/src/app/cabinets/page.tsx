'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { LibraryMasthead } from '@/components/layout/LibraryMasthead';
import { BookCover } from '@/components/ui/BookCover';
import {
  BasketIcon,
  BookmarkIcon,
  ChevronRightIcon,
  MoonIcon,
  SearchIcon,
  SunIcon
} from '@/components/ui/Icons';
import {
  bookHasPublishedAudio,
  resolveBookHalls,
  sortBooksAudioFirst,
  THEMATIC_HALLS
} from '@/lib/halls';
import { HydratedBook } from '@/lib/types';
import { vnFlow } from '@/lib/vietnameseTypography';

type CabinetFilterKey = 'all' | 'available' | 'upcoming';

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'] as const;

function formatCompactBookStatus(
  book: HydratedBook,
  completedAudioCount: number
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

export default function LibraryCabinetsPage() {
  const {
    books,
    isNight,
    toggleNight,
    favorites,
    savedBookIds,
    tonightItems,
    openBasket,
    progressMap,
    openUtilitySheet
  } = useLibraryPlayer();

  const [activeFilter, setActiveFilter] = useState<CabinetFilterKey>('all');

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam === 'all' || tabParam === 'available' || tabParam === 'upcoming') {
        setActiveFilter(tabParam);
      }
    } catch {}
  }, []);

  const handleFilterChange = (next: CabinetFilterKey) => {
    setActiveFilter(next);
    try {
      const url = new URL(window.location.href);
      if (next === 'all') {
        url.searchParams.delete('tab');
      } else {
        url.searchParams.set('tab', next);
      }
      window.history.replaceState({}, '', url.toString());
    } catch {}
  };

  const sortedBooks = useMemo(() => sortBooksAudioFirst(books), [books]);

  const counts = useMemo(() => {
    let available = 0;
    let upcoming = 0;
    for (const b of sortedBooks) {
      if (b.episodes.length > 0) available += 1;
      else upcoming += 1;
    }
    return {
      total: sortedBooks.length,
      available,
      upcoming
    };
  }, [sortedBooks]);

  const shelfSections = useMemo(() => {
    return THEMATIC_HALLS.map((hall, idx) => {
      const allInHall = sortedBooks.filter((b) =>
        resolveBookHalls(b).some((h) => h.slug === hall.slug)
      );

      const displayBooks =
        activeFilter === 'available'
          ? allInHall.filter((b) => b.episodes.length > 0)
          : activeFilter === 'upcoming'
            ? allInHall.filter((b) => b.episodes.length === 0)
            : allInHall;

      return {
        romanIndex: ROMAN_NUMERALS[idx] || String(idx + 1),
        hall,
        displayBooks
      };
    }).filter((section) => section.displayBooks.length > 0);
  }, [sortedBooks, activeFilter]);

  const totalSavedCount = favorites.length + savedBookIds.length;

  const filterItems: {
    key: CabinetFilterKey;
    label: string;
    count: number;
  }[] = [
    { key: 'all', label: 'Tất cả', count: counts.total },
    { key: 'available', label: 'Đã có tập', count: counts.available },
    { key: 'upcoming', label: 'Đang biên tập', count: counts.upcoming }
  ];

  return (
    <div className="pb-10">
      <LibraryMasthead
        wayfinder={{ currentStep: 'cabinet' }}
        actions={
          <>
            <button
              type="button"
              onClick={() => openUtilitySheet('search')}
              aria-label="Tìm kiếm"
              className="masthead-icon-btn w-[33px] h-[33px] sm:w-[35px] sm:h-[35px] md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center cursor-pointer"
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
              className="masthead-icon-btn w-[33px] h-[33px] sm:w-[35px] sm:h-[35px] md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center relative cursor-pointer"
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
                  totalSavedCount > 0 ? 'var(--masthead-icon-active)' : 'var(--masthead-fg)'
              }}
              className="masthead-icon-btn w-[33px] h-[33px] sm:w-[35px] sm:h-[35px] md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center relative cursor-pointer"
            >
              <BookmarkIcon
                size={19}
                strokeWidth={2.25}
                filled={totalSavedCount > 0}
                className="w-[17px] h-[17px] md:w-[19px] md:h-[19px]"
              />
              {totalSavedCount > 0 && (
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: 'var(--masthead-active-bg)',
                    color: 'var(--masthead-active-fg)'
                  }}
                  className="min-w-[15px] h-[15px] px-1 rounded-full text-[9.5px] font-extrabold flex items-center justify-center absolute -top-1 -right-1 tabular-nums"
                >
                  {totalSavedCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={toggleNight}
              aria-label={isNight ? 'Giao diện ban ngày' : 'Giao diện ban đêm'}
              className="masthead-icon-btn w-[33px] h-[33px] sm:w-[35px] sm:h-[35px] md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center shrink-0 cursor-pointer"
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

      <div className="px-4 md:px-6 pt-5 md:pt-7">
        {/* Đầu trang tối giản: Tiêu đề 1 dòng + 1 thanh lọc mảnh duy nhất */}
        <header
          style={{ borderBottom: '1px solid var(--border-hairline)' }}
          className="pb-4 md:pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
        >
          <div className="flex items-baseline justify-between md:justify-start gap-2.5">
            <h1
              className="text-[22px] md:text-[26px] font-bold font-editorial tracking-tight"
              style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}
            >
              Tủ sách
            </h1>
            <span
              className="text-xs tabular-nums"
              style={{ color: 'var(--text-secondary)' }}
            >
              {THEMATIC_HALLS.length} kệ · {counts.total} bộ
            </span>
          </div>

          <div
            role="group"
            aria-label="Lọc trạng thái bộ sách"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)'
            }}
            className="p-0.5 rounded-[9px] inline-grid grid-cols-3 md:inline-flex items-center gap-0.5"
          >
            {filterItems.map((item) => {
              const active = activeFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleFilterChange(item.key)}
                  style={{
                    backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    border: active
                      ? '1px solid var(--border-hairline)'
                      : '1px solid transparent'
                  }}
                  className={`min-h-[36px] px-2.5 md:px-3.5 rounded-[7px] text-[12px] inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer transition ${
                    active ? 'font-semibold' : 'font-medium hover:opacity-85'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className="text-[11px] tabular-nums"
                    style={{
                      color: active ? 'var(--accent-warm-text)' : 'var(--text-secondary)',
                      opacity: active ? 1 : 0.78
                    }}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </header>

        {/* 8 Dải Kệ thoáng trên nền giấy cotton */}
        {shelfSections.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <p
              className="text-sm font-editorial"
              style={{ color: 'var(--text-secondary)' }}
            >
              Chưa có bộ sách nào ở mục này.
            </p>
            {activeFilter !== 'all' && (
              <button
                type="button"
                onClick={() => handleFilterChange('all')}
                style={{ color: 'var(--accent-primary)' }}
                className="text-xs font-semibold underline cursor-pointer"
              >
                Xem toàn bộ tủ sách
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-hairline)]">
            {shelfSections.map(({ romanIndex, hall, displayBooks }) => (
              <section
                key={hall.slug}
                aria-labelledby={`shelf-heading-${hall.slug}`}
                className="py-6 md:py-7 first:pt-5 md:first:pt-6 space-y-3.5 md:space-y-4"
              >
                {/* Tiêu đề Kệ mảnh gọn 1 dòng */}
                <div className="flex items-baseline justify-between gap-3">
                  <Link
                    href={`/halls/${hall.slug}`}
                    className="group inline-flex items-baseline gap-2 min-w-0"
                  >
                    <span
                      className="text-[11px] font-semibold uppercase tracking-[0.08em] shrink-0 tabular-nums"
                      style={{ color: 'var(--accent-warm-text)', lineHeight: 1.45 }}
                    >
                      Kệ {romanIndex}
                    </span>
                    <h2
                      id={`shelf-heading-${hall.slug}`}
                      className="text-[17px] md:text-[19px] font-bold font-editorial truncate group-hover:underline decoration-[var(--border-hairline)] underline-offset-4"
                      style={{ color: 'var(--text-primary)', lineHeight: 1.46 }}
                    >
                      {hall.shortTitle}
                    </h2>
                  </Link>

                  <Link
                    href={`/halls/${hall.slug}`}
                    aria-label={`Mở ${hall.title} (${displayBooks.length} bộ sách)`}
                    style={{ color: 'var(--text-secondary)' }}
                    className="min-h-[36px] pl-2 inline-flex items-center gap-0.5 text-xs font-medium shrink-0 tabular-nums transition hover:opacity-80"
                  >
                    <span>{displayBooks.length} bộ</span>
                    <ChevronRightIcon size={13} />
                  </Link>
                </div>

                {/* Lưới bìa 3:4 phẳng trên nền giấy + tên sách rõ ràng */}
                <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-x-3.5 gap-y-5 md:gap-x-4 md:gap-y-6">
                  {displayBooks.map((book) => {
                    const completedCount = book.episodes.filter(
                      (ep) => progressMap[ep.id]?.completed
                    ).length;
                    const status = formatCompactBookStatus(book, completedCount);
                    const showStatusLine =
                      activeFilter !== 'upcoming' || !status.isUpcoming;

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
                            className="text-[12.5px] md:text-[13.5px] font-semibold font-editorial group-hover:underline decoration-[var(--border-hairline)] underline-offset-4"
                            style={{ color: 'var(--text-primary)', lineHeight: 1.46 }}
                          >
                            {vnFlow(book.title, 'compact')}
                          </h3>
                          {showStatusLine && (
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
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
