'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { BookCover } from '@/components/ui/BookCover';
import { SmartBackBar } from '@/components/ui/EditorialPageNav';
import {
  FestiveSubpageRibbon,
  NoelWreathBadge
} from '@/components/ui/FestiveWinterTouches';
import { LibraryMasthead } from '@/components/layout/LibraryMasthead';
import { useFestiveSeason } from '@/lib/seasonal';
import { vnFlow } from '@/lib/vietnameseTypography';
import {
  BasketIcon,
  BookmarkIcon,
  BookOpenIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  SunIcon
} from '@/components/ui/Icons';
import {
  bookHasPublishedAudio,
  formatBookAvailabilityLabel,
  formatBookDisplayGenre
} from '@/lib/halls';
import {
  estimateReadingMinutes,
  formatClock,
  getEpisodeDurationLabel,
  isEpisodeReadingOnly
} from '@/lib/presets';

export default function SavedArchivePage() {
  const {
    books,
    isNight,
    toggleNight,
    favorites,
    toggleFavorite,
    savedBooks,
    toggleSavedBook,
    tonightEpisodeIds,
    tonightItems,
    openBasket,
    toggleEpisodeInTonight,
    toggleBookInTonight,
    isBookInTonight,
    progressMap,
    continueItems,
    activeEpisode,
    isPlaying,
    playEpisode
  } = useLibraryPlayer();

  const [tab, setTab] = useState<'continue' | 'saved'>('continue');
  const festive = useFestiveSeason();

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

  return (
    <div className="pb-6">
      <LibraryMasthead
        wayfinder={{ currentStep: 'shelf', shelfBranch: 'saved' }}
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
              aria-label={isNight ? 'Giao diện sáng' : 'Giao diện đêm'}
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

      <div className="px-4 md:px-6 pt-3.5 md:pt-4 space-y-3.5 max-w-[700px] mx-auto w-full">
        <SmartBackBar fallbackHref="/" fallbackLabel="Về Sảnh" className="-mb-1.5" />
        <FestiveSubpageRibbon compact />
        <div>
          <h1 className="text-[18px] font-bold font-editorial inline-flex items-center gap-1.5">
            {festive.isActive && <NoelWreathBadge size={17} />}
            <span>Lưu trữ</span>
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Tiến độ đọc, nghe và các bộ sách, tập đánh dấu trên thiết bị này
          </p>
        </div>

      {/* Segmented Tabs */}
      <div
        role="tablist"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)'
        }}
        className="grid grid-cols-2 rounded-[8px] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'continue'}
          onClick={() => setTab('continue')}
          style={{
            backgroundColor: tab === 'continue' ? 'var(--bg-elevated)' : 'transparent',
            color: tab === 'continue' ? 'var(--text-primary)' : 'var(--text-secondary)'
          }}
          className="h-9 rounded-[6px] text-xs font-semibold transition"
        >
          Đang đọc &amp; nghe ({continueItems.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'saved'}
          onClick={() => setTab('saved')}
          style={{
            backgroundColor: tab === 'saved' ? 'var(--bg-elevated)' : 'transparent',
            color: tab === 'saved' ? 'var(--text-primary)' : 'var(--text-secondary)'
          }}
          className="h-9 rounded-[6px] text-xs font-semibold transition"
        >
          Đã đánh dấu ({savedBooks.length + savedList.length})
        </button>
      </div>

      {/* Tab Content */}
      {tab === 'continue' ? (
        continueItems.length === 0 ? (
          <div
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--text-secondary)'
            }}
            className="rounded-[10px] p-6 text-center space-y-2"
          >
            <p className="text-sm font-editorial">
              Chưa có tập nào đang đọc hoặc nghe dở trên thiết bị này.
            </p>
            <Link
              href="/cabinets"
              style={{ color: 'var(--accent-primary)' }}
              className="inline-block text-xs font-semibold underline"
            >
              Khám phá Tủ sách Đồi Mơ
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {continueItems.map((item) => {
              const playing =
                item.mode === 'audio' &&
                activeEpisode?.id === item.episode.id &&
                isPlaying;
              const pct =
                item.mode === 'reading'
                  ? item.scrollPercent
                  : item.durationSeconds > 0
                    ? Math.min(
                        100,
                        Math.round((item.progressSeconds / item.durationSeconds) * 100)
                      )
                    : 0;
              return (
                <div
                  key={`${item.mode}-${item.episode.id}`}
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="rounded-[10px] p-2.5 flex items-center gap-2.5"
                >
                  <Link href={`/episodes/${item.episode.id}`} className="w-11 shrink-0">
                    <BookCover
                      src={item.episode.effectiveCoverUrl}
                      alt={item.episode.title}
                      focalPoint={item.book.coverFocalPoint}
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <span
                      className="vn-eyebrow block truncate"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      {item.mode === 'reading'
                        ? item.kind === 'in_progress'
                          ? 'Đọc tiếp'
                          : 'Gợi ý đọc kế'
                        : item.kind === 'in_progress'
                          ? 'Nghe tiếp'
                          : 'Gợi ý tập kế'}{' '}
                      · {item.book.title}
                    </span>
                    <Link href={`/episodes/${item.episode.id}`}>
                      <h2 className="text-sm font-semibold font-editorial truncate mt-0.5">
                        Tập {item.episode.episodeCode}: {item.episode.title}
                      </h2>
                    </Link>
                    {item.mode === 'reading' ? (
                      <p
                        className="text-xs mt-1 tabular-nums"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {item.kind === 'in_progress'
                          ? `Đã đọc ${pct}% · ${estimateReadingMinutes(item.episode.wordCount)}`
                          : estimateReadingMinutes(item.episode.wordCount)}
                      </p>
                    ) : item.kind === 'in_progress' ? (
                      <p
                        className="text-xs mt-1 tabular-nums"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {formatClock(item.progressSeconds)} /{' '}
                        {formatClock(item.durationSeconds)} ({pct}%)
                      </p>
                    ) : (
                      <p
                        className="text-xs mt-1 tabular-nums"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {getEpisodeDurationLabel(item.episode, {
                          preferredDurationSeconds: item.durationSeconds
                        })}
                      </p>
                    )}
                  </div>
                  {item.mode === 'audio' && !isEpisodeReadingOnly(item.episode) ? (
                    <button
                      type="button"
                      aria-label={playing ? 'Tạm dừng' : 'Phát tiếp'}
                      onClick={() => playEpisode(item.book, item.episode)}
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--accent-primary-fg)'
                      }}
                      className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                    >
                      {playing ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
                    </button>
                  ) : (
                    <Link
                      href={`/episodes/${item.episode.id}`}
                      aria-label={`Đọc tiếp ${item.episode.title}`}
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
              );
            })}
          </div>
        )
      ) : savedList.length === 0 && savedBooks.length === 0 ? (
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)',
            color: 'var(--text-secondary)'
          }}
          className="rounded-[10px] p-6 text-center space-y-2"
        >
          <p className="text-sm font-editorial">
            Bạn có thể chạm biểu tượng đánh dấu ở trang bộ sách, mục lục sách hoặc trình phát để lưu sách yêu thích nghe dần về sau.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {savedBooks.length > 0 && (
            <section className="space-y-2">
              <h2 className="vn-eyebrow" style={{ color: 'var(--text-secondary)' }}>
                Bộ sách đã đánh dấu ({savedBooks.length})
              </h2>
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
                      className="rounded-[10px] p-2.5 flex items-center gap-2.5"
                    >
                      <Link href={`/books/${book.slug}`} className="w-11 shrink-0">
                        <BookCover
                          src={book.coverUrl}
                          alt={book.title}
                          focalPoint={book.coverFocalPoint}
                        />
                      </Link>
                      <Link href={`/books/${book.slug}`} className="flex-1 min-w-0">
                        <p
                          className="text-[11px] truncate"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {formatBookDisplayGenre(book)}
                        </p>
                        <h3 className="text-sm font-semibold font-editorial leading-[1.45] break-words">
                          {vnFlow(book.title)}
                        </h3>
                        <p
                          className="text-xs mt-0.5 tabular-nums"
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
                            className="w-9 h-9 rounded-[8px] flex items-center justify-center hover:bg-[var(--bg-surface)] transition"
                          >
                            <BasketIcon size={15} filled={inTonight} />
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Bỏ đánh dấu ${book.title}`}
                          onClick={() => toggleSavedBook(book.id)}
                          style={{ color: 'var(--accent-berry)' }}
                          className="w-9 h-9 flex items-center justify-center"
                        >
                          <BookmarkIcon size={16} filled />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {savedList.length > 0 && (
            <section className="space-y-2">
              {savedBooks.length > 0 && (
                <h2 className="vn-eyebrow" style={{ color: 'var(--text-secondary)' }}>
                  Tập truyện đã đánh dấu ({savedList.length})
                </h2>
              )}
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
                      className="rounded-[10px] p-2.5 flex items-center gap-2.5"
                    >
                      <Link href={`/episodes/${episode.id}`} className="w-11 shrink-0">
                        <BookCover
                          src={episode.effectiveCoverUrl}
                          alt={episode.title}
                          focalPoint={book.coverFocalPoint}
                        />
                      </Link>
                      <Link href={`/episodes/${episode.id}`} className="flex-1 min-w-0">
                        <p
                          className="text-[11px] truncate"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {book.title} · Tập {episode.episodeCode}
                        </p>
                        <h3 className="text-sm font-semibold font-editorial leading-[1.45] break-words">
                          {vnFlow(episode.title)}
                        </h3>
                        <p
                          className="text-xs mt-0.5 tabular-nums"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {getEpisodeDurationLabel(episode, { prefixTextOnly: true })}
                        </p>
                      </Link>

                      <div className="flex items-center gap-1 shrink-0">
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
                              className="w-8 h-9 rounded-[8px] flex items-center justify-center hover:bg-[var(--bg-surface)] transition"
                            >
                              <BasketIcon size={15} filled={inTonight} />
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
                          className="w-9 h-9 flex items-center justify-center"
                        >
                          <BookmarkIcon size={16} filled />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Subtle iOS Safari PWA Persistence Note (LIS-009) */}
      <aside
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-hairline)',
          color: 'var(--text-secondary)'
        }}
        className="rounded-[10px] p-3.5 text-xs leading-relaxed"
      >
        <strong style={{ color: 'var(--text-primary)' }}>Mẹo nhỏ trên iPhone / iPad:</strong>{' '}
        Chọn <em>Chia sẻ &rarr; Thêm vào Màn hình chính</em> để mở Thư viện Đồi Mơ như ứng dụng riêng và giữ lịch sử nghe lâu dài không bị trình duyệt tự dọn sau 7 ngày.
      </aside>
      </div>
    </div>
  );
}
