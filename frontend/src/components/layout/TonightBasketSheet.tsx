'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { MAX_TONIGHT_BASKET, useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { useSwipeDownDismiss } from '@/lib/useSwipeDownDismiss';
import { BookCover } from '@/components/ui/BookCover';
import { NoelWreathBadge } from '@/components/ui/FestiveWinterTouches';
import { useFestiveSeason } from '@/lib/seasonal';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  BasketIcon,
  CloseIcon,
  PauseIcon,
  PlayIcon
} from '@/components/ui/Icons';
import { getEpisodeDurationLabel } from '@/lib/presets';

export function TonightBasketSheet() {
  const {
    tonightItems,
    isBasketOpen,
    closeBasket,
    isTonightMode,
    activeEpisode,
    isPlaying,
    preferredVoiceKey,
    moveTonightItem,
    removeFromTonight,
    clearTonightBasket,
    playTonightBasket,
    togglePlayPause
  } = useLibraryPlayer();

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const festive = useFestiveSeason();
  const openerRef = useRef<HTMLElement | null>(null);
  const { sheetMotionStyle, swipeHandleProps } = useSwipeDownDismiss(closeBasket, {
    disabled: !isBasketOpen
  });

  useEffect(() => {
    if (!isBasketOpen) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      const container = sheetRef.current;
      if (!container) return;
      if (!container.contains(document.activeElement)) {
        const firstFocusable = container.querySelector<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        firstFocusable?.focus();
      }
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeBasket();
        return;
      }
      if (e.key !== 'Tab' || !sheetRef.current) return;
      const focusables = Array.from(
        sheetRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
      openerRef.current?.focus?.();
    };
  }, [closeBasket, isBasketOpen]);

  const totalMinutes = useMemo(() => {
    let totalSec = 0;
    for (const { episode } of tonightItems) {
      const trk =
        episode.audioTracks.find((t) => t.voiceProfile.voiceKey === preferredVoiceKey) ||
        episode.audioTracks.find((t) => t.isDefault) ||
        episode.audioTracks[0];
      const dur = trk?.durationSeconds || 0;
      totalSec += dur > 0 ? dur : Math.max(60, Math.round((episode.wordCount || 1200) / 2.3));
    }
    return Math.max(1, Math.round(totalSec / 60));
  }, [preferredVoiceKey, tonightItems]);

  const activeBasketIndex = useMemo(() => {
    if (!activeEpisode) return -1;
    return tonightItems.findIndex((item) => item.episode.id === activeEpisode.id);
  }, [activeEpisode, tonightItems]);

  const isActivelyPlayingBasket = isTonightMode && activeBasketIndex >= 0 && isPlaying;

  if (!isBasketOpen) return null;

  return (
    <div
      ref={sheetRef}
      role="dialog"
      aria-modal="true"
      aria-label="Giỏ sách tối nay"
      className="fixed inset-0 z-[55] flex flex-col justify-end max-w-[480px] md:max-w-[600px] mx-auto"
    >
      {/* Backdrop */}
      <div
        onClick={closeBasket}
        className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
      />

      {/* Minimalist Sheet Surface */}
      <div
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderTop: '1px solid var(--border-hairline)',
          color: 'var(--text-primary)',
          ...sheetMotionStyle
        }}
        className="relative z-10 rounded-t-[16px] max-h-[86vh] flex flex-col shadow-xl pb-[max(16px,env(safe-area-inset-bottom))]"
      >
        {/* Swipeable Top Header Zone (Drag Handle + Title Bar) */}
        <div {...swipeHandleProps} className="touch-none select-none">
          {/* Drag Handle */}
          <div className="pt-2.5 pb-1 flex justify-center cursor-grab active:cursor-grabbing">
            <div
              style={{ backgroundColor: 'var(--border-hairline)' }}
              className="w-10 h-1 rounded-full"
            />
          </div>

          {/* Clean Header */}
          <div
            style={{ borderBottom: '1px solid var(--border-hairline)' }}
            className="px-4 pb-3 pt-1 flex items-start justify-between gap-3"
          >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span style={{ color: 'var(--accent-warm-text)' }} className="shrink-0">
                {festive.isActive ? (
                  <NoelWreathBadge size={19} />
                ) : (
                  <BasketIcon size={19} strokeWidth={1.65} />
                )}
              </span>
              <h2 className="text-[19px] font-bold font-editorial leading-[1.4]">
                Giỏ sách tối nay
              </h2>
            </div>
            <p
              className="text-xs mt-0.5 tabular-nums"
              style={{ color: 'var(--text-secondary)' }}
            >
              {tonightItems.length > 0
                ? `${tonightItems.length}/${MAX_TONIGHT_BASKET} tập · Tổng ${totalMinutes} phút`
                : `0/${MAX_TONIGHT_BASKET} tập`}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {tonightItems.length > 0 && (
              <button
                type="button"
                onClick={clearTonightBasket}
                style={{ color: 'var(--text-secondary)' }}
                className="h-9 px-2 rounded-[7px] text-xs font-medium hover:opacity-85 transition"
              >
                Xóa hết
              </button>
            )}
            <button
              type="button"
              aria-label="Đóng giỏ sách tối nay"
              onClick={closeBasket}
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--text-primary)'
              }}
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition hover:opacity-85"
            >
              <CloseIcon size={16} />
            </button>
          </div>
        </div>
        </div>

        {/* Ordered List (Full Episode Title + Full Book Title, Zero Ellipsis) */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          {tonightItems.length === 0 ? (
            <div
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--text-secondary)'
              }}
              className="rounded-[10px] p-6 text-center text-xs font-editorial leading-[1.6]"
            >
              Chạm biểu tượng giỏ sách ở trang Bộ sách, Tập truyện hoặc mục Đã lưu để chọn tối đa{' '}
              {MAX_TONIGHT_BASKET} tập nghe liền mạch tối nay.
            </div>
          ) : (
            <ol className="space-y-2.5">
              {tonightItems.map(({ book, episode }, idx) => {
                const isHighlighted =
                  activeBasketIndex >= 0 ? activeBasketIndex === idx : idx === 0;
                const trk =
                  episode.audioTracks.find(
                    (t) => t.voiceProfile.voiceKey === preferredVoiceKey
                  ) ||
                  episode.audioTracks.find((t) => t.isDefault) ||
                  episode.audioTracks[0];
                const durationLabel = getEpisodeDurationLabel(episode, {
                  preferredDurationSeconds: trk?.durationSeconds
                });

                return (
                  <li
                    key={episode.id}
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      border: isHighlighted
                        ? '1px solid var(--accent-warm)'
                        : '1px solid var(--border-hairline)'
                    }}
                    className="rounded-[10px] p-3 flex items-center gap-2.5 transition"
                  >
                    <span
                      style={{
                        color: isHighlighted
                          ? 'var(--accent-warm-text)'
                          : 'var(--text-secondary)'
                      }}
                      className="w-4 text-xs font-semibold tabular-nums shrink-0 text-center"
                    >
                      {idx + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => playTonightBasket(idx)}
                      className="flex-1 min-w-0 flex items-center gap-3 text-left"
                    >
                      <div className="w-[42px] shrink-0">
                        <BookCover
                          src={episode.effectiveCoverUrl}
                          alt={episode.title}
                          focalPoint={book.coverFocalPoint}
                        />
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <h3 className="text-[14.5px] font-semibold font-editorial leading-[1.45] break-words">
                          Tập {episode.episodeCode}: {episode.title}
                        </h3>
                        <p
                          className="text-xs leading-[1.45] tabular-nums break-words"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {book.title} &middot; {durationLabel}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center shrink-0 -mr-1">
                      {idx > 0 && (
                        <button
                          type="button"
                          aria-label={`Đưa Tập ${episode.episodeCode} lên trước`}
                          onClick={() => moveTonightItem(episode.id, -1)}
                          style={{ color: 'var(--text-secondary)' }}
                          className="w-8 h-9 rounded-[7px] flex items-center justify-center hover:bg-[var(--bg-surface)] transition"
                        >
                          <ArrowUpIcon size={15} strokeWidth={1.6} />
                        </button>
                      )}
                      {idx < tonightItems.length - 1 && (
                        <button
                          type="button"
                          aria-label={`Đưa Tập ${episode.episodeCode} xuống sau`}
                          onClick={() => moveTonightItem(episode.id, 1)}
                          style={{ color: 'var(--text-secondary)' }}
                          className="w-8 h-9 rounded-[7px] flex items-center justify-center hover:bg-[var(--bg-surface)] transition"
                        >
                          <ArrowDownIcon size={15} strokeWidth={1.6} />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={`Bỏ Tập ${episode.episodeCode} khỏi giỏ tối nay`}
                        onClick={() => removeFromTonight(episode.id)}
                        style={{ color: 'var(--text-secondary)' }}
                        className="w-8 h-9 rounded-[7px] flex items-center justify-center hover:bg-[var(--bg-surface)] transition"
                      >
                        <CloseIcon size={15} strokeWidth={1.6} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {/* Clean Single-Button Footer (Zero extra caption underneath) */}
        {tonightItems.length > 0 && (
          <div className="px-4 pt-1 pb-1">
            <button
              type="button"
              onClick={() => {
                if (isActivelyPlayingBasket) {
                  togglePlayPause();
                } else {
                  playTonightBasket(activeBasketIndex >= 0 ? activeBasketIndex : 0);
                }
              }}
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-primary-fg)'
              }}
              className="w-full h-12 rounded-[10px] text-sm font-semibold inline-flex items-center justify-center gap-2 tabular-nums transition hover:opacity-95 active:scale-[0.99]"
            >
              {isActivelyPlayingBasket ? (
                <>
                  <PauseIcon size={15} />
                  <span>
                    Tạm dừng ({activeBasketIndex + 1}/{tonightItems.length} tập)
                  </span>
                </>
              ) : (
                <>
                  <PlayIcon size={15} />
                  <span>
                    Phát liền mạch ({tonightItems.length} tập &middot; {totalMinutes} phút)
                  </span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
