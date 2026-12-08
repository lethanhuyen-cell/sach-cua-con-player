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
  formatBookAvailabilityLabel,
  getCuratedCompactLabel,
  NEW_ARRIVALS_HALL_SLUG,
  resolveBookHalls,
  sortBooksAudioFirst,
  THEMATIC_HALLS
} from '@/lib/halls';
import { BOOK_PRESETS } from '@/lib/presets';
import {
  AUDIENCE_FILTER_PILLS,
  AudienceFilterKey,
  matchesAudienceFilter,
  parseSavedAudienceFilter
} from '@/lib/knowledge';
import { HydratedBook } from '@/lib/types';
import { vnFlow } from '@/lib/vietnameseTypography';

type CabinetTabKey = 'all' | 'available' | 'upcoming';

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

  const [activeTab, setActiveTab] = useState<CabinetTabKey>('all');
  const [audienceFilter, setAudienceFilter] = useState<AudienceFilterKey>('ALL');

  useEffect(() => {
    try {
      localStorage.removeItem('litibook_audience_filter_v1');
      const saved = sessionStorage.getItem('litibook_session_audience_v2');
      if (saved) {
        setAudienceFilter(parseSavedAudienceFilter(saved));
      }
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam === 'all' || tabParam === 'available' || tabParam === 'upcoming') {
        setActiveTab(tabParam);
      }
    } catch {}
  }, []);

  const handleTabChange = (next: CabinetTabKey) => {
    setActiveTab(next);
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

  const handleAudienceChange = (next: AudienceFilterKey) => {
    setAudienceFilter(next);
    try {
      sessionStorage.setItem('litibook_session_audience_v2', next);
    } catch {}
  };

  const audienceBooks = useMemo(
    () => sortBooksAudioFirst(books.filter((b) => matchesAudienceFilter(b, audienceFilter))),
    [books, audienceFilter]
  );

  const counts = useMemo(() => {
    let available = 0;
    let upcoming = 0;
    for (const b of audienceBooks) {
      if (b.episodes.length > 0) available += 1;
      else upcoming += 1;
    }
    return {
      totalBooks: audienceBooks.length,
      available,
      upcoming
    };
  }, [audienceBooks]);

  const hallEntries = useMemo(() => {
    return THEMATIC_HALLS.map((hall, idx) => {
      const allInHall = audienceBooks.filter((b) =>
        resolveBookHalls(b).some((h) => h.slug === hall.slug)
      );
      const availableInHall = allInHall.filter((b) => b.episodes.length > 0);
      const upcomingInHall = allInHall.filter((b) => b.episodes.length === 0);

      const displayBooks =
        activeTab === 'available'
          ? availableInHall
          : activeTab === 'upcoming'
            ? upcomingInHall
            : allInHall;

      const rows: HydratedBook[][] = [];
      for (let i = 0; i < displayBooks.length; i += 3) {
        rows.push(displayBooks.slice(i, i + 3));
      }

      return {
        indexLabel: `Kệ ${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][idx] || idx + 1}`,
        hall,
        allInHall,
        availableInHall,
        upcomingInHall,
        displayBooks,
        rows
      };
    });
  }, [audienceBooks, activeTab]);

  const visibleHallEntries = useMemo(() => {
    if (activeTab === 'all') return hallEntries;
    return hallEntries.filter((entry) => entry.displayBooks.length > 0);
  }, [hallEntries, activeTab]);

  const totalSavedCount = favorites.length + savedBookIds.length;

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

  const tabItems: {
    key: CabinetTabKey;
    title: string;
    subtitle: string;
  }[] = [
    {
      key: 'all',
      title: `Tất cả (${THEMATIC_HALLS.length} kệ)`,
      subtitle: `${counts.totalBooks} bộ sách toàn cảnh`
    },
    {
      key: 'available',
      title: 'Đã lên kệ',
      subtitle: `${counts.available} bộ đã mở tập`
    },
    {
      key: 'upcoming',
      title: 'Sắp lên kệ',
      subtitle: `${counts.upcoming} bộ đang biên tập`
    }
  ];

  return (
    <div className="pb-8">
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

      <div className="max-w-[1040px] mx-auto px-3.5 md:px-6 pt-5 md:pt-7 space-y-5 md:space-y-6">
        {/* Tiêu đề lớn trang TỦ: Các kệ sách */}
        <header className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
            <div className="space-y-1">
              <p
                className="text-[11px] font-bold uppercase tracking-[0.06em]"
                style={{ color: 'var(--accent-warm-text)' }}
              >
                Bản đồ Tủ sách · 8 Kệ Toàn Diện
              </p>
              <h1
                className="text-[24px] sm:text-[28px] md:text-[32px] font-bold font-editorial tracking-tight"
                style={{ color: 'var(--text-primary)', lineHeight: 1.38 }}
              >
                Các kệ sách
              </h1>
              <p
                className="text-[12.5px] sm:text-[13.5px] leading-relaxed max-w-[680px]"
                style={{ color: 'var(--text-secondary)' }}
              >
                {vnFlow(
                  'Tám miền tri thức, văn chương và giải trí lành mạnh nuôi dưỡng tâm hồn trước giờ đi ngủ — từ những bộ sách đã mở tập nghe đến các đề cương sắp ra mắt.'
                )}
              </p>
            </div>

            <Link
              href={`/halls/${NEW_ARRIVALS_HALL_SLUG}`}
              style={{ color: 'var(--accent-warm-text)' }}
              className="text-xs font-semibold inline-flex items-center gap-0.5 shrink-0 hover:underline py-1"
            >
              <span>Tập mới vừa cập nhật</span>
              <ChevronRightIcon size={13} />
            </Link>
          </div>

          {/* 3 KHỐI MENU DÀN NGANG: Tất cả (8 kệ) | Đã lên kệ | Sắp lên kệ */}
          <div
            role="group"
            aria-label="Chế độ xem các kệ sách"
            className="grid grid-cols-3 gap-2 sm:gap-3 pt-1"
          >
            {tabItems.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleTabChange(tab.key)}
                  style={{
                    backgroundColor: active ? 'var(--accent-warm)' : 'var(--bg-elevated)',
                    color: active ? 'var(--accent-primary-fg)' : 'var(--text-primary)',
                    border: active
                      ? '1.5px solid var(--accent-warm)'
                      : '1px solid var(--border-hairline)'
                  }}
                  className={`min-h-[54px] sm:min-h-[62px] px-2.5 sm:px-4 py-2 rounded-[11px] flex flex-col items-center sm:items-start justify-center text-center sm:text-left cursor-pointer transition ${
                    active ? 'shadow-md' : 'shadow-sm hover:opacity-90'
                  }`}
                >
                  <span
                    className="text-[12.5px] sm:text-[14.5px] font-bold font-editorial"
                    style={{ lineHeight: 1.4 }}
                  >
                    {tab.title}
                  </span>
                  <span
                    className="text-[10px] sm:text-[11.5px] mt-0.5 tabular-nums"
                    style={{
                      color: active ? 'var(--accent-primary-fg)' : 'var(--text-secondary)',
                      opacity: active ? 0.92 : 1
                    }}
                  >
                    {tab.subtitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Bộ lọc độ tuổi bổ trợ gọn gàng */}
          <div
            role="group"
            aria-label="Lọc theo độ tuổi"
            className="flex flex-wrap items-center gap-1.5 pt-0.5"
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
                    color: active ? 'var(--accent-warm-text)' : 'var(--text-secondary)',
                    border: active
                      ? '1.5px solid var(--accent-warm)'
                      : '1px solid var(--border-hairline)'
                  }}
                  className="h-8 px-3 rounded-full text-[11.5px] font-medium cursor-pointer transition"
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* CHẾ ĐỘ 1: TẤT CẢ (8 KỆ) — Giới thiệu toàn cảnh 8 Kệ sách */}
        {activeTab === 'all' ? (
          <section
            aria-label="Giới thiệu 8 kệ sách"
            className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5"
          >
            {hallEntries.map(
              ({ indexLabel, hall, allInHall, availableInHall, upcomingInHall }) => {
                const preset = BOOK_PRESETS[hall.preset] || BOOK_PRESETS.moss;
                const hallArtSrc = isNight ? hall.nightHeroUrl : hall.dayHeroUrl;
                const previewBooks = allInHall.slice(0, 4);

                return (
                  <article
                    key={hall.slug}
                    className="gilded-bookcase-panel rounded-[13px] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      {/* Banner tranh Kệ + lời giới thiệu */}
                      <div className="p-3.5 sm:p-4 flex items-start gap-3.5">
                        <Link
                          href={`/halls/${hall.slug}`}
                          style={{
                            backgroundColor: isNight ? preset.nightWash : preset.dayWash,
                            border: '1px solid var(--border-hairline)'
                          }}
                          className="w-[104px] sm:w-[124px] aspect-[4/3] rounded-[9px] overflow-hidden shrink-0 block transition active:scale-[0.98]"
                        >
                          <img
                            src={hallArtSrc}
                            alt={hall.title}
                            loading="lazy"
                            className="w-full h-full object-cover object-[50%_58%] block select-none"
                          />
                        </Link>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-[10.5px] font-bold uppercase tracking-wider"
                              style={{ color: 'var(--accent-warm-text)' }}
                            >
                              {indexLabel}
                            </span>
                            <span
                              className="text-[11px] font-semibold tabular-nums"
                              style={{ color: 'var(--accent-warm-text)' }}
                            >
                              {allInHall.length} bộ sách
                            </span>
                          </div>

                          <Link href={`/halls/${hall.slug}`} className="block group">
                            <h2
                              className="text-[16px] sm:text-[17.5px] font-bold font-editorial group-hover:underline"
                              style={{ color: 'var(--text-primary)', lineHeight: 1.42 }}
                            >
                              {hall.shortTitle}
                            </h2>
                          </Link>

                          <p
                            className="text-[12px] leading-relaxed"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {vnFlow(hall.epigraph)}
                          </p>

                          <div className="pt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] tabular-nums">
                            <span
                              className="font-semibold"
                              style={{ color: 'var(--accent-warm-text)' }}
                            >
                              Đã lên kệ: {availableInHall.length}
                            </span>
                            <span aria-hidden="true" style={{ color: 'var(--border-hairline)' }}>
                              ·
                            </span>
                            <span style={{ color: 'var(--text-secondary)' }}>
                              Sắp lên kệ: {upcomingInHall.length}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Dải bìa đại diện đứng trên thanh gỗ sồi */}
                      {previewBooks.length > 0 && (
                        <div className="px-3.5 sm:px-4 pb-2">
                          <div className="grid grid-cols-4 gap-2.5 items-end px-0.5">
                            {previewBooks.map((book) => (
                              <Link
                                key={`${hall.slug}-preview-${book.id}`}
                                href={`/books/${book.slug}`}
                                title={book.title}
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
                          </div>
                          <div
                            aria-hidden="true"
                            style={oakShelfStyle}
                            className="h-[7px] rounded-[4px] mt-0.5 w-full"
                          />
                        </div>
                      )}
                    </div>

                    {/* Chân khung dẫn vào Kệ */}
                    <div
                      style={{ borderTop: '1px solid var(--border-hairline)' }}
                      className="px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-2"
                    >
                      <span
                        className="text-[11.5px] truncate"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {allInHall.slice(0, 2).map((b) => b.title).join(' · ')}
                        {allInHall.length > 2 ? '…' : ''}
                      </span>

                      <Link
                        href={`/halls/${hall.slug}`}
                        style={{ color: 'var(--accent-warm-text)' }}
                        className="text-xs font-semibold inline-flex items-center gap-0.5 shrink-0 hover:underline"
                      >
                        <span>Mở kệ</span>
                        <ChevronRightIcon size={13} />
                      </Link>
                    </div>
                  </article>
                );
              }
            )}
          </section>
        ) : visibleHallEntries.length === 0 ? (
          <div
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--text-secondary)'
            }}
            className="rounded-[12px] p-6 text-center space-y-2"
          >
            <p className="text-sm font-editorial">
              Chưa có bộ sách nào khớp với bộ lọc độ tuổi hiện tại ở mục này.
            </p>
            {audienceFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => handleAudienceChange('ALL')}
                style={{ color: 'var(--accent-warm-text)' }}
                className="text-xs font-semibold underline cursor-pointer"
              >
                Xem tất cả độ tuổi
              </button>
            )}
          </div>
        ) : (
          /* CHẾ ĐỘ 2 & 3: ĐÃ LÊN KỆ | SẮP LÊN KỆ — Phân nhóm rõ theo từng Kệ sách */
          <section
            aria-label={
              activeTab === 'available'
                ? 'Các bộ sách đã lên kệ theo từng kệ'
                : 'Các bộ sách sắp lên kệ theo từng kệ'
            }
            className="space-y-5"
          >
            {visibleHallEntries.map(({ indexLabel, hall, displayBooks, rows }) => (
              <article
                key={`${activeTab}-${hall.slug}`}
                className="gilded-bookcase-panel rounded-[13px] p-3.5 sm:p-5 space-y-4"
              >
                <div className="flex items-end justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p
                      className="text-[10.5px] font-bold uppercase tracking-wider"
                      style={{ color: 'var(--accent-warm-text)' }}
                    >
                      {indexLabel} ·{' '}
                      {activeTab === 'available'
                        ? `${displayBooks.length} bộ đã lên kệ`
                        : `${displayBooks.length} bộ sắp lên kệ`}
                    </p>
                    <Link href={`/halls/${hall.slug}`} className="inline-block hover:underline">
                      <h2
                        className="text-[17px] md:text-[18.5px] font-bold font-editorial"
                        style={{ color: 'var(--text-primary)', lineHeight: 1.42 }}
                      >
                        {hall.title}
                      </h2>
                    </Link>
                    <p
                      className="text-[12px] leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {vnFlow(hall.epigraph)}
                    </p>
                  </div>

                  <Link
                    href={`/halls/${hall.slug}`}
                    style={{ color: 'var(--accent-warm-text)' }}
                    className="text-xs font-semibold inline-flex items-center gap-0.5 shrink-0 hover:underline py-1"
                  >
                    <span>Mở kệ</span>
                    <ChevronRightIcon size={13} />
                  </Link>
                </div>

                <div className="space-y-5">
                  {rows.map((row, rowIdx) => (
                    <div key={`${hall.slug}-row-${rowIdx}`}>
                      <div className="grid grid-cols-3 gap-3 md:gap-4 px-0.5 items-end">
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
                            key={`empty-cover-${hall.slug}-${rowIdx}-${emptyIdx}`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>

                      <div
                        aria-hidden="true"
                        style={oakShelfStyle}
                        className="h-[8px] rounded-[4px] mt-0.5"
                      />

                      <div className="grid grid-cols-3 gap-3 md:gap-4 px-0.5 pt-2">
                        {row.map((book) => {
                          const completedCount = book.episodes.filter(
                            (ep) => progressMap[ep.id]?.completed
                          ).length;
                          const availabilityLabel = formatBookAvailabilityLabel(
                            book,
                            completedCount
                          );
                          const curatedTag = getCuratedCompactLabel(book);

                          return (
                            <Link
                              key={`meta-${book.id}`}
                              href={`/books/${book.slug}`}
                              className="block min-w-0 space-y-0.5"
                            >
                              <h3
                                className="text-[12.5px] sm:text-[13.5px] md:text-[14px] font-semibold font-editorial"
                                style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}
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
                                style={{ color: 'var(--text-secondary)' }}
                              >
                                {availabilityLabel}
                              </p>
                            </Link>
                          );
                        })}
                        {Array.from({ length: Math.max(0, 3 - row.length) }).map((_, emptyIdx) => (
                          <div
                            key={`empty-meta-${hall.slug}-${rowIdx}-${emptyIdx}`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
