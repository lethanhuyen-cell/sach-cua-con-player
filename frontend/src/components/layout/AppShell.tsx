'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BedtimeSleepChoice, useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { resolveBookHall } from '@/lib/halls';
import { formatClock, formatReaderVoiceLabel } from '@/lib/presets';
import { resolveThumbUrl } from '@/lib/coverThumbs.generated';
import { useSwipeDownDismiss } from '@/lib/useSwipeDownDismiss';
import { DreamHillGate } from '@/components/layout/DreamHillGate';
import { LibraryWayfinder } from '@/components/layout/LibraryWayfinder';
import { SearchAndSavedSheet } from '@/components/layout/SearchAndSavedSheet';
import { TonightBasketSheet } from '@/components/layout/TonightBasketSheet';
import { BackToTopButton, useTrackLibraryRoute } from '@/components/ui/EditorialPageNav';
import {
  FestiveSnowfallOverlay,
  HollySprigOrnament,
  NoelWreathBadge
} from '@/components/ui/FestiveWinterTouches';
import { useFestiveSeason } from '@/lib/seasonal';
import {
  BasketIcon,
  BookmarkIcon,
  BookOpenIcon,
  ChevronDownIcon,
  CloseIcon,
  Forward15Icon,
  LockIcon,
  MicIcon,
  MusicSparkIcon,
  PauseIcon,
  PlayIcon,
  Rewind15Icon,
  SkipNextIcon,
  SkipPrevIcon,
  UnlockIcon
} from '@/components/ui/Icons';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const festive = useFestiveSeason();
  const {
    books,
    activeBook,
    activeEpisode,
    activeTrack,
    isPlaying,
    isBuffering,
    playerError,
    currentTime,
    duration,
    playbackRate,
    activeSleepChoice,
    sleepRemainingSeconds,
    isFullPlayerOpen,
    isKidLocked,
    showInAppBrowserAudioHint,
    jingleEnabled,
    isPlayingJingle,
    favorites,
    tonightItems,
    basketNotice,
    hasPassedGate,
    openBasket,
    toggleFavorite,
    togglePlayPause,
    toggleJingleEnabled,
    skipJingle,
    seekTo,
    seekBy,
    switchVoice,
    skipPrev,
    skipNext,
    cyclePlaybackRate,
    selectSleepChoice,
    setFullPlayerOpen,
    setKidLocked,
    dismissInAppBrowserAudioHint,
    dismissPlayback,
    retryPlayback
  } = useLibraryPlayer();

  useTrackLibraryRoute(books);

  const { sheetMotionStyle: fullPlayerMotionStyle, swipeHandleProps: fullPlayerSwipeProps } =
    useSwipeDownDismiss(() => setFullPlayerOpen(false), {
      disabled: !isFullPlayerOpen || isKidLocked
    });

  // Genuine 2-second press-and-hold Kid Lock unlock
  const [unlockProgress, setUnlockProgress] = useState(0);
  const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fullPlayerRef = useRef<HTMLDivElement | null>(null);
  const fullPlayerOpenerRef = useRef<HTMLElement | null>(null);
  const isKidLockedRef = useRef(isKidLocked);

  useEffect(() => {
    isKidLockedRef.current = isKidLocked;
  }, [isKidLocked]);

  useEffect(() => {
    if (!isFullPlayerOpen) return;
    fullPlayerOpenerRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      const container = fullPlayerRef.current;
      if (!container) return;
      const firstFocusable = container.querySelector<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isKidLockedRef.current) {
        setFullPlayerOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !fullPlayerRef.current) return;
      const focusables = Array.from(
        fullPlayerRef.current.querySelectorAll<HTMLElement>(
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
      fullPlayerOpenerRef.current?.focus?.();
    };
  }, [isFullPlayerOpen, setFullPlayerOpen]);

  const startUnlockHold = () => {
    const started = Date.now();
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    holdIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - started;
      const pct = Math.min(100, Math.round((elapsed / 2000) * 100));
      setUnlockProgress(pct);
      if (elapsed >= 2000) {
        if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
        holdIntervalRef.current = null;
        setUnlockProgress(0);
        setKidLocked(false);
      }
    }, 50);
  };

  const cancelUnlockHold = () => {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    setUnlockProgress(0);
  };

  const isAdminRoute = pathname.startsWith('/admin');
  const isEpisodeReaderRoute = pathname.startsWith('/episodes/');
  const isAtClosedGate = !isAdminRoute && !hasPassedGate;
  const isReadingActivePlayingEpisode =
    isEpisodeReaderRoute && activeEpisode && pathname === `/episodes/${activeEpisode.id}`;

  // Zero-Tab Single-Axis Architecture: hide Mini-player & outer footer when standing outside at the Gate
  const showMiniPlayer =
    !isAdminRoute &&
    !isAtClosedGate &&
    Boolean(activeEpisode && activeTrack) &&
    !isReadingActivePlayingEpisode;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const sleepChoices: { key: BedtimeSleepChoice; label: string }[] = [
    { key: 'end_of_episode', label: 'Hết tập dừng êm' },
    {
      key: '15',
      label:
        activeSleepChoice === '15' && sleepRemainingSeconds !== null
          ? formatClock(sleepRemainingSeconds)
          : '15p'
    },
    {
      key: '30',
      label:
        activeSleepChoice === '30' && sleepRemainingSeconds !== null
          ? formatClock(sleepRemainingSeconds)
          : '30p'
    },
    { key: 'continuous', label: 'Liên tiếp' }
  ];

  const shellWidthClass = isAtClosedGate
    ? 'w-full max-w-none'
    : 'max-w-[480px] md:max-w-[1040px]';

  const isFestiveShell = festive.isActive && !isAdminRoute && !isEpisodeReaderRoute;

  return (
    <div
      className={`min-h-[100dvh] flex flex-col ${shellWidthClass} mx-auto relative bg-[var(--bg-canvas)] text-[var(--text-primary)] ${
        isFestiveShell && !isAtClosedGate ? 'festive-hearth-shell' : ''
      }`}
    >
      {isFestiveShell && !isAtClosedGate && festive.snowEnabled && (
        <FestiveSnowfallOverlay variant="viewport" />
      )}
      <main
        className={`flex-1 flex flex-col ${
          showMiniPlayer ? 'pb-[88px]' : isAtClosedGate ? 'pb-0' : 'pb-4'
        }`}
      >
        <div className="flex-1 flex flex-col">
          {isAtClosedGate ? <DreamHillGate /> : children}
        </div>
        {!isAdminRoute && !isEpisodeReaderRoute && !isAtClosedGate && (
          <footer className="px-4 md:px-6 pt-4 pb-5 flex flex-col items-center gap-2.5 text-center">
            <BackToTopButton />
            {festive.isActive && (
              <div
                className="px-3.5 py-1 rounded-full festive-noel-card inline-flex items-center gap-1.5 text-[11.5px] font-editorial italic"
                style={{ color: 'var(--accent-warm-text)', lineHeight: 1.48 }}
              >
                <NoelWreathBadge size={15} />
                <span>{festive.colophonNote} · Đêm đọc sách ấm áp &amp; an lành</span>
                <HollySprigOrnament size={14} surface="paper" />
              </div>
            )}
            <p
              className="text-[11px] inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1"
              style={{ color: 'var(--text-secondary)' }}
            >
              {pathname !== '/gioi-thieu' && (
                <>
                  <Link
                    href="/gioi-thieu"
                    style={{ color: 'var(--accent-warm-text)' }}
                    className="font-medium hover:underline underline-offset-4"
                  >
                    Về Thư viện Đồi Mơ
                  </Link>
                  <span aria-hidden="true" style={{ color: 'var(--border-hairline)' }}>
                    ·
                  </span>
                </>
              )}
              {pathname !== '/doi-mo-co-gi' && (
                <>
                  <Link
                    href="/doi-mo-co-gi"
                    style={{ color: 'var(--accent-warm-text)' }}
                    className="font-medium hover:underline underline-offset-4"
                  >
                    Đồi Mơ có gì?
                  </Link>
                  <span aria-hidden="true" style={{ color: 'var(--border-hairline)' }}>
                    ·
                  </span>
                </>
              )}
              <span>Copyright &copy; Nancy &amp; Liti</span>
            </p>
          </footer>
        )}
      </main>

      {/* Persistent Mini-Player Bar anchored directly at the bottom (58px freed by removing Bottom Tab Bar) */}
      {showMiniPlayer && activeEpisode && activeBook && (
        <div className="fixed left-0 right-0 bottom-3 z-30 max-w-[480px] md:max-w-[540px] mx-auto px-4 pb-[env(safe-area-inset-bottom)]">
          <div
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-hairline)'
            }}
            className="rounded-[10px] overflow-hidden shadow-sm"
          >
            <div className="h-[2px] w-full bg-[var(--bg-surface)]">
              <div
                className="h-full transition-all duration-200"
                style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent-warm)' }}
              />
            </div>
            {showInAppBrowserAudioHint && (
              <div
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderBottom: '1px solid var(--border-hairline)',
                  color: 'var(--text-secondary)'
                }}
                className="px-3 py-0.5 flex items-center justify-between gap-2 text-[11px] leading-[1.45]"
              >
                <span className="truncate">
                  Mở bằng Safari hoặc Chrome để tắt màn hình không ngắt tiếng
                </span>
                <button
                  type="button"
                  aria-label="Đóng nhắc nhở trình duyệt"
                  onClick={dismissInAppBrowserAudioHint}
                  className="w-8 h-8 -mr-1.5 flex items-center justify-center shrink-0 opacity-75 hover:opacity-100"
                >
                  <CloseIcon size={13} />
                </button>
              </div>
            )}
            <div className="px-2.5 py-1.5 flex items-center gap-2 h-[52px]">
              <button
                type="button"
                onClick={() => setFullPlayerOpen(true)}
                aria-label={`Mở trình phát toàn màn hình: ${activeEpisode.title}`}
                className="flex-1 min-w-0 flex items-center gap-2.5 h-full text-left"
              >
                <div
                  className="w-8 h-10 rounded-[5px] overflow-hidden shrink-0"
                  style={{ border: '1px solid var(--border-hairline)' }}
                >
                  <picture className="block w-full h-full">
                    {resolveThumbUrl(activeEpisode.effectiveCoverUrl) !==
                      activeEpisode.effectiveCoverUrl && (
                      <source
                        srcSet={resolveThumbUrl(activeEpisode.effectiveCoverUrl)}
                        type="image/webp"
                      />
                    )}
                    <img
                      src={activeEpisode.effectiveCoverUrl}
                      alt=""
                      decoding="async"
                      className="w-full h-full object-cover block"
                    />
                  </picture>
                </div>
                <div className="flex-1 min-w-0">
                  <div
                    className="vn-eyebrow truncate"
                    style={{
                      color: isPlayingJingle ? 'var(--accent-warm-text)' : 'var(--accent-primary)'
                    }}
                  >
                    {isPlayingJingle
                      ? 'Nhạc hiệu Đồi Mơ...'
                      : isBuffering
                        ? 'Đang đệm âm thanh...'
                        : activeBook.title}
                  </div>
                  <div className="text-xs font-semibold truncate font-editorial">
                    {activeEpisode.title}
                  </div>
                </div>
              </button>
              <button
                type="button"
                aria-label={isPlaying ? 'Tạm dừng' : 'Phát tiếp'}
                onClick={togglePlayPause}
                style={{
                  color: 'var(--accent-primary)',
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-hairline)'
                }}
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
              >
                {isPlaying ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
              </button>
              {!isPlaying && (
                <button
                  type="button"
                  aria-label="Đóng thanh phát thu nhỏ"
                  onClick={dismissPlayback}
                  style={{ color: 'var(--text-secondary)' }}
                  className="w-9 h-9 -mr-1 rounded-full flex items-center justify-center shrink-0 opacity-75 hover:opacity-100 hover:bg-[var(--bg-surface)] transition"
                >
                  <CloseIcon size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subtle auto-dismissing feedback pill for Tonight Basket */}
      {!isAdminRoute && basketNotice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-[56px] md:top-[64px] inset-x-0 z-[60] flex justify-center px-4 pointer-events-none"
        >
          <div
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--accent-warm)',
              color: 'var(--text-primary)'
            }}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium shadow-md"
          >
            {basketNotice}
          </div>
        </div>
      )}

      {/* Utility Bottom Sheet for Search & Saved Archive + Standalone Tonight Basket */}
      {!isAdminRoute && !isAtClosedGate && <SearchAndSavedSheet />}
      {!isAdminRoute && !isAtClosedGate && <TonightBasketSheet />}

      {/* Màn hình 4: Full-screen Sleep Audio Player Drawer (Full-viewport Cotton/Night Backdrop + Balanced Desktop Spread) */}
      {isFullPlayerOpen && activeEpisode && activeBook && activeTrack && (
        <div
          ref={fullPlayerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Trình phát sách nói toàn màn hình"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            color: 'var(--text-primary)',
            ...fullPlayerMotionStyle
          }}
          className={`fixed inset-0 z-50 overflow-y-auto overscroll-contain flex flex-col md:px-6 md:py-6 ${
            festive.isActive ? 'festive-hearth-shell' : ''
          }`}
        >
          {festive.isActive && festive.snowEnabled && (
            <FestiveSnowfallOverlay variant="viewport" />
          )}
          <div
            className={`w-full max-w-[480px] md:max-w-[840px] flex-1 md:flex-initial md:my-auto mx-auto px-5 md:px-9 pt-[max(10px,env(safe-area-inset-top))] pb-[max(24px,calc(env(safe-area-inset-bottom)+14px))] md:py-7 md:rounded-[16px] md:bg-[var(--bg-elevated)] md:border md:border-[var(--border-hairline)] md:shadow-[0_20px_48px_-16px_rgba(12,18,14,0.20)] flex flex-col justify-between md:justify-start md:gap-6 relative z-10 ${
              festive.isActive ? 'md:festive-stage-card' : ''
            }`}
          >
            {/* Top bar + Pinned 5-Step Wayfinder (Swipe-down dismissable when unlocked) */}
            <div {...fullPlayerSwipeProps} className={isKidLocked ? '' : 'touch-none select-none'}>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Thu gọn trình phát"
                  disabled={isKidLocked}
                  onClick={() => setFullPlayerOpen(false)}
                  style={{ opacity: isKidLocked ? 0.3 : 1 }}
                  className="w-11 h-11 -ml-2 flex items-center justify-center rounded-[8px] hover:bg-[var(--bg-surface)] transition"
                >
                  <ChevronDownIcon size={22} />
                </button>

                <button
                  type="button"
                  aria-pressed={isKidLocked}
                  onClick={() => {
                    if (!isKidLocked) setKidLocked(true);
                  }}
                  style={{
                    backgroundColor: isKidLocked ? 'var(--accent-warm)' : 'transparent',
                    color: isKidLocked ? '#1B140A' : 'var(--text-secondary)',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="h-10 px-3.5 rounded-[8px] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  {isKidLocked ? <LockIcon size={14} /> : <UnlockIcon size={14} />}
                  <span>{isKidLocked ? 'Đã khóa chạm' : 'Khóa chạm'}</span>
                </button>

                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    aria-label="Giỏ sách tối nay"
                    disabled={isKidLocked}
                    onClick={openBasket}
                    style={{
                      color:
                        tonightItems.length > 0
                          ? 'var(--accent-warm-text)'
                          : 'var(--text-secondary)',
                      opacity: isKidLocked ? 0.3 : 1
                    }}
                    className="w-10 h-11 flex items-center justify-center relative"
                  >
                    <BasketIcon size={18} filled={tonightItems.length > 0} />
                    {tonightItems.length > 0 && (
                      <span
                        aria-hidden="true"
                        style={{
                          backgroundColor: 'var(--accent-warm)',
                          color: '#1B140A'
                        }}
                        className="min-w-[15px] h-[15px] px-1 rounded-full text-[9.5px] font-bold flex items-center justify-center absolute top-1.5 right-0.5 tabular-nums"
                      >
                        {tonightItems.length}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Đánh dấu yêu thích"
                    aria-pressed={favorites.includes(activeEpisode.id)}
                    disabled={isKidLocked}
                    onClick={() => toggleFavorite(activeEpisode.id)}
                    style={{
                      color: favorites.includes(activeEpisode.id)
                        ? 'var(--accent-berry)'
                        : 'var(--text-secondary)',
                      opacity: isKidLocked ? 0.3 : 1
                    }}
                    className="w-10 h-11 flex items-center justify-center"
                  >
                    <BookmarkIcon size={18} filled={favorites.includes(activeEpisode.id)} />
                  </button>
                  <button
                    type="button"
                    aria-label="Mở trang đọc chữ"
                    disabled={isKidLocked}
                    onClick={() => {
                      setFullPlayerOpen(false);
                      router.push(`/episodes/${activeEpisode.id}`);
                    }}
                    style={{ opacity: isKidLocked ? 0.3 : 1 }}
                    className="w-10 h-11 flex items-center justify-center"
                  >
                    <BookOpenIcon size={19} />
                  </button>
                </div>
              </div>

              {!isKidLocked && (
                <div
                  style={{ borderBottom: '1px solid var(--border-hairline)' }}
                  className="py-1.5 mt-1 flex items-center justify-center md:justify-start"
                >
                  <LibraryWayfinder
                    currentStep="episode"
                    currentHall={resolveBookHall(activeBook)}
                    currentBook={activeBook}
                    currentEpisode={activeEpisode}
                    surface="paper"
                    elevateZIndex
                    onBeforeNavigate={() => setFullPlayerOpen(false)}
                  />
                </div>
              )}
            </div>

            {/* Open-Book Body on >= 768px: Left 3:4 Cover Plate | Right Title, Voice/Jingle & Transport Controls */}
            <div className="flex-1 md:flex-initial flex flex-col justify-between md:grid md:grid-cols-[224px_1fr] md:gap-8 md:items-center">
              {/* Left Cover Plate */}
              <div className="mt-2.5 mb-1 md:my-0 flex flex-col items-center">
                <div
                  className="w-[160px] sm:w-[176px] md:w-[224px] aspect-[3/4] rounded-[10px] overflow-hidden shadow-sm"
                  style={{
                    border: '1px solid var(--border-hairline)',
                    backgroundColor: 'var(--bg-surface)'
                  }}
                >
                  <img
                    src={activeEpisode.effectiveCoverUrl}
                    alt={activeEpisode.title}
                    className="w-full h-full object-cover block"
                  />
                </div>
              </div>

              {/* Right Column: Title, Wide Voice + Jingle Row, Scrubber & Bedtime Transport */}
              <div className="min-w-0 flex-1 flex flex-col justify-between md:justify-center gap-3.5 md:gap-5">
                <div className="text-center md:text-left">
                  <h2
                    style={{ textWrap: 'pretty', lineHeight: 1.45 }}
                    className="text-[17px] md:text-[19px] font-bold font-editorial line-clamp-2"
                  >
                    {activeEpisode.title.replace(/\u00A0/g, ' ')}
                  </h2>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {activeBook.title} · Tập {activeEpisode.episodeCode}
                  </p>

                  <div
                    className="mt-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-center md:justify-start gap-2"
                    style={{ opacity: isKidLocked ? 0.35 : 1 }}
                  >
                    {activeEpisode.audioTracks.length > 1 ? (
                      <div className="min-w-0 sm:flex-1 sm:max-w-[348px]">
                        <label className="sr-only" htmlFor="player-voice-select">
                          Chọn giọng đọc
                        </label>
                        <div
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-hairline)',
                            color: 'var(--accent-primary)'
                          }}
                          className="input-shell relative w-full flex items-center gap-1.5 h-9 pl-3 pr-7 rounded-[8px] text-xs font-medium"
                        >
                          <MicIcon size={13} className="shrink-0" />
                          <select
                            id="player-voice-select"
                            disabled={isKidLocked}
                            value={activeTrack.voiceProfile.voiceKey}
                            onChange={(e) => switchVoice(e.target.value)}
                            className="w-full flex-1 min-w-0 appearance-none bg-transparent outline-none font-medium truncate cursor-pointer"
                          >
                            {activeEpisode.audioTracks.map((trk) => (
                              <option key={trk.id} value={trk.voiceProfile.voiceKey}>
                                {formatReaderVoiceLabel(
                                  trk.voiceProfile,
                                  activeEpisode.audioTracks.map((x) => x.voiceProfile)
                                )}
                              </option>
                            ))}
                          </select>
                          <ChevronDownIcon
                            size={13}
                            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 opacity-75"
                          />
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-hairline)',
                          color: 'var(--text-secondary)'
                        }}
                        className="inline-flex items-center justify-center md:justify-start gap-1.5 h-9 px-3 rounded-[8px] text-xs max-w-full"
                      >
                        <MicIcon size={13} className="shrink-0" />
                        <span className="truncate">
                          {formatReaderVoiceLabel(activeTrack.voiceProfile)}
                        </span>
                      </div>
                    )}

                    {isPlayingJingle ? (
                      <button
                        type="button"
                        disabled={isKidLocked}
                        onClick={skipJingle}
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          border: '1px solid var(--accent-warm)',
                          color: 'var(--accent-warm-text)'
                        }}
                        className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[8px] text-xs font-medium whitespace-nowrap shrink-0 transition"
                      >
                        <MusicSparkIcon size={13} className="shrink-0" />
                        <span>Nhạc hiệu · Bỏ qua</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isKidLocked}
                        aria-pressed={jingleEnabled}
                        onClick={toggleJingleEnabled}
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-hairline)',
                          color: jingleEnabled ? 'var(--accent-warm-text)' : 'var(--text-secondary)'
                        }}
                        className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[8px] text-xs whitespace-nowrap shrink-0 transition"
                      >
                        <MusicSparkIcon size={13} className="shrink-0" />
                        <span>{jingleEnabled ? 'Nhạc hiệu: Bật' : 'Nhạc hiệu: Tắt'}</span>
                      </button>
                    )}
                  </div>

                  {showInAppBrowserAudioHint && !isKidLocked && (
                    <div
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-secondary)'
                      }}
                      className="mt-2.5 px-3 py-1.5 rounded-[8px] text-[11.5px] leading-[1.45] inline-flex items-center gap-2 max-w-full"
                    >
                      <span className="truncate">
                        Mở bằng Safari hoặc Chrome để tắt màn hình không ngắt tiếng
                      </span>
                      <button
                        type="button"
                        aria-label="Đóng nhắc nhở trình duyệt"
                        onClick={dismissInAppBrowserAudioHint}
                        className="w-8 h-8 -mr-1.5 flex items-center justify-center shrink-0 opacity-75 hover:opacity-100"
                      >
                        <CloseIcon size={14} />
                      </button>
                    </div>
                  )}

                  {playerError && (
                    <div
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)'
                      }}
                      className="mt-2.5 px-3.5 py-2 rounded-[8px] text-xs flex items-center gap-2"
                    >
                      <span style={{ color: 'var(--accent-berry)' }}>{playerError}</span>
                      <button
                        type="button"
                        onClick={retryPlayback}
                        style={{ color: 'var(--accent-primary)' }}
                        className="font-semibold underline shrink-0"
                      >
                        Thử lại
                      </button>
                    </div>
                  )}
                </div>

                {/* Scrubber & Bedtime Transport Controls */}
                <div className="space-y-3.5 md:space-y-4">
                  <div style={{ opacity: isKidLocked ? 0.3 : 1 }}>
                    <input
                      type="range"
                      aria-label="Thanh thời gian"
                      disabled={isKidLocked}
                      min={0}
                      max={Math.max(1, Math.floor(duration || 1))}
                      value={Math.floor(currentTime)}
                      onChange={(e) => seekTo(Number(e.target.value))}
                      style={{ accentColor: 'var(--accent-warm)' }}
                      className="bedtime-range w-full"
                    />
                    <div
                      className="flex justify-between text-xs mt-0.5 tabular-nums"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <span>{formatClock(currentTime)}</span>
                      <span>{formatClock(duration)}</span>
                    </div>
                  </div>

                  {isKidLocked ? (
                    <div className="py-2 text-center">
                      <button
                        type="button"
                        onPointerDown={startUnlockHold}
                        onPointerUp={cancelUnlockHold}
                        onPointerLeave={cancelUnlockHold}
                        onPointerCancel={cancelUnlockHold}
                        onKeyDown={(e) => {
                          if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
                            e.preventDefault();
                            startUnlockHold();
                          }
                        }}
                        onKeyUp={(e) => {
                          if (e.key === ' ' || e.key === 'Enter') {
                            e.preventDefault();
                            cancelUnlockHold();
                          }
                        }}
                        onBlur={cancelUnlockHold}
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-hairline)'
                        }}
                        className="relative overflow-hidden px-5 h-12 rounded-[8px] text-xs font-semibold inline-flex items-center gap-2 select-none"
                      >
                        <span
                          className="absolute left-0 top-0 bottom-0 opacity-25 transition-all"
                          style={{
                            width: `${unlockProgress}%`,
                            backgroundColor: 'var(--accent-warm)'
                          }}
                        />
                        <LockIcon size={14} />
                        <span>Chạm giữ 2 giây để mở khóa</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between px-2 md:px-4">
                        <button
                          type="button"
                          aria-label="Tập trước"
                          onClick={skipPrev}
                          style={{ color: 'var(--text-secondary)' }}
                          className="w-11 h-11 flex items-center justify-center"
                        >
                          <SkipPrevIcon size={19} />
                        </button>
                        <button
                          type="button"
                          aria-label="Tua lùi 15 giây"
                          onClick={() => seekBy(-15)}
                          className="w-12 h-12 flex flex-col items-center justify-center gap-0.5"
                        >
                          <Rewind15Icon size={19} />
                          <span className="text-[10px] tabular-nums">15s</span>
                        </button>
                        <button
                          type="button"
                          aria-label={isPlaying ? 'Tạm dừng' : 'Phát'}
                          onClick={togglePlayPause}
                          style={{
                            backgroundColor: 'var(--accent-primary)',
                            color: 'var(--accent-primary-fg)'
                          }}
                          className="w-[60px] h-[60px] rounded-full flex items-center justify-center shadow-sm"
                        >
                          {isPlaying ? <PauseIcon size={22} /> : <PlayIcon size={22} />}
                        </button>
                        <button
                          type="button"
                          aria-label="Tua tới 15 giây"
                          onClick={() => seekBy(15)}
                          className="w-12 h-12 flex flex-col items-center justify-center gap-0.5"
                        >
                          <Forward15Icon size={19} />
                          <span className="text-[10px] tabular-nums">15s</span>
                        </button>
                        <button
                          type="button"
                          aria-label="Tập tiếp theo"
                          onClick={skipNext}
                          style={{ color: 'var(--text-secondary)' }}
                          className="w-11 h-11 flex items-center justify-center"
                        >
                          <SkipNextIcon size={19} />
                        </button>
                      </div>

                      {/* One-Tap Bedtime Sleep Timer Bar + Playback Speed */}
                      <div className="flex items-center gap-2 pt-0.5 text-[11.5px]">
                        <div
                          role="group"
                          aria-label="Hẹn giờ ru ngủ 1 chạm"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-hairline)'
                          }}
                          className="flex-1 h-11 rounded-[9px] p-1 flex items-center gap-1 min-w-0"
                        >
                          {sleepChoices.map((choice) => {
                            const active = activeSleepChoice === choice.key;
                            return (
                              <button
                                key={choice.key}
                                type="button"
                                aria-pressed={active}
                                onClick={() => selectSleepChoice(choice.key)}
                                style={{
                                  backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                                  color: active
                                    ? choice.key === 'continuous'
                                      ? 'var(--accent-primary)'
                                      : 'var(--accent-warm-text)'
                                    : 'var(--text-secondary)',
                                  border: active
                                    ? '1px solid var(--border-hairline)'
                                    : '1px solid transparent'
                                }}
                                className={`h-9 rounded-[7px] font-medium tabular-nums transition whitespace-nowrap ${
                                  choice.key === 'end_of_episode'
                                    ? 'px-2.5 flex-1 truncate'
                                    : 'px-2 shrink-0'
                                }`}
                              >
                                {choice.label}
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          aria-label="Đổi tốc độ đọc"
                          onClick={cyclePlaybackRate}
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            border: '1px solid var(--border-hairline)',
                            color: 'var(--text-primary)'
                          }}
                          className="px-3 h-11 rounded-[9px] font-medium tabular-nums shrink-0"
                        >
                          {playbackRate}x
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
