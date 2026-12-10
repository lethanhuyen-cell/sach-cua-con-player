'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { HydratedBook, HydratedEpisode } from '@/lib/types';
import {
  formatCompactBookStatus,
  LIBRARY_HALLS,
  LibraryHallDefinition,
  resolveBookHall,
  resolveBookHalls
} from '@/lib/halls';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import {
  ArchDoorIcon,
  BookmarkIcon,
  BookOpenIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FeatherIcon,
  HomeIcon,
  LibraryIcon,
  SearchIcon
} from '@/components/ui/Icons';

export type WayfinderStep =
  | 'gate'
  | 'foyer'
  | 'cabinet'
  | 'about'
  | 'shelf'
  | 'book'
  | 'episode';
export type ShelfSubBranch = 'hall' | 'all_books' | 'saved';

export interface LibraryWayfinderProps {
  currentStep: WayfinderStep;
  shelfBranch?: ShelfSubBranch;
  currentHall?: LibraryHallDefinition | null;
  currentBook?: HydratedBook | null;
  currentEpisode?: HydratedEpisode | null;
  variant?: 'default' | 'reader';
  surface?: 'masthead' | 'paper';
  disabled?: boolean;
  elevateZIndex?: boolean;
  onBeforeNavigate?: () => void;
}

interface CrumbItem {
  id: WayfinderStep;
  label: string;
  href?: string;
  action?: () => void;
  isCurrent: boolean;
  maxWidthClass?: string;
}

export function LibraryWayfinder({
  currentStep,
  shelfBranch = 'hall',
  currentHall = null,
  currentBook = null,
  currentEpisode = null,
  variant = 'default',
  surface = 'masthead',
  disabled = false,
  elevateZIndex = false,
  onBeforeNavigate
}: LibraryWayfinderProps) {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const {
    books,
    activeBook,
    activeEpisode,
    continueItems,
    navigateToGate,
    navigateToFoyer,
    openUtilitySheet
  } = useLibraryPlayer();

  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname, disabled]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const resolvedHall = useMemo<LibraryHallDefinition>(() => {
    if (currentHall) return currentHall;
    if (currentBook) return resolveBookHall(currentBook);
    return LIBRARY_HALLS[1] || LIBRARY_HALLS[0];
  }, [currentBook, currentHall]);

  const resumePair = useMemo(() => {
    if (activeBook && activeEpisode) {
      return { book: activeBook, episode: activeEpisode };
    }
    if (continueItems[0]) {
      return { book: continueItems[0].book, episode: continueItems[0].episode };
    }
    return null;
  }, [activeBook, activeEpisode, continueItems]);

  const navigateToHref = (href: string) => {
    setIsOpen(false);
    onBeforeNavigate?.();
    if (pathname !== href) {
      router.push(href);
    }
  };

  const goFoyer = () => {
    setIsOpen(false);
    onBeforeNavigate?.();
    navigateToFoyer();
  };

  // Xây dựng dải điều hướng thực chứng: chỉ hiện cấp gốc (Sảnh / Tủ sách) + các cấp cha-con thực sự đang mở
  const crumbs = useMemo<CrumbItem[]>(() => {
    if (currentStep === 'foyer' || currentStep === 'gate') {
      return [
        {
          id: 'foyer',
          label: 'Sảnh',
          action: goFoyer,
          isCurrent: currentStep === 'foyer'
        },
        {
          id: 'cabinet',
          label: 'Tủ sách',
          href: '/cabinets',
          isCurrent: false
        },
        {
          id: 'about',
          label: 'Về Đồi Mơ',
          href: '/gioi-thieu',
          isCurrent: false
        }
      ];
    }

    if (currentStep === 'cabinet') {
      return [
        {
          id: 'foyer',
          label: 'Sảnh',
          action: goFoyer,
          isCurrent: false
        },
        {
          id: 'cabinet',
          label: 'Tủ sách',
          href: '/cabinets',
          isCurrent: true
        },
        {
          id: 'about',
          label: 'Về Đồi Mơ',
          href: '/gioi-thieu',
          isCurrent: false
        }
      ];
    }

    if (currentStep === 'about') {
      return [
        {
          id: 'foyer',
          label: 'Sảnh',
          action: goFoyer,
          isCurrent: false
        },
        {
          id: 'cabinet',
          label: 'Tủ sách',
          href: '/cabinets',
          isCurrent: false
        },
        {
          id: 'about',
          label: 'Về Đồi Mơ',
          href: '/gioi-thieu',
          isCurrent: true
        }
      ];
    }

    if (currentStep === 'shelf') {
      const shelfLabel =
        shelfBranch === 'all_books'
          ? 'Tất cả bộ sách'
          : shelfBranch === 'saved'
            ? 'Lưu trữ'
            : resolvedHall.shortTitle;
      const shelfHref =
        shelfBranch === 'all_books'
          ? '/books'
          : shelfBranch === 'saved'
            ? '/saved'
            : `/halls/${resolvedHall.slug}`;

      return [
        { id: 'foyer', label: 'Sảnh', action: goFoyer, isCurrent: false },
        { id: 'cabinet', label: 'Tủ sách', href: '/cabinets', isCurrent: false },
        {
          id: 'shelf',
          label: shelfLabel,
          href: shelfHref,
          isCurrent: true,
          maxWidthClass: 'max-w-[175px] sm:max-w-[260px]'
        }
      ];
    }

    if (currentStep === 'book') {
      return [
        { id: 'foyer', label: 'Sảnh', action: goFoyer, isCurrent: false },
        { id: 'cabinet', label: 'Tủ', href: '/cabinets', isCurrent: false },
        {
          id: 'shelf',
          label: resolvedHall.shortTitle,
          href: `/halls/${resolvedHall.slug}`,
          isCurrent: false,
          maxWidthClass: 'max-w-[104px] sm:max-w-[180px]'
        },
        {
          id: 'book',
          label: currentBook ? currentBook.title : 'Bộ sách',
          href: currentBook ? `/books/${currentBook.slug}` : '/cabinets',
          isCurrent: true,
          maxWidthClass: 'max-w-[128px] sm:max-w-[220px] md:max-w-[260px]'
        }
      ];
    }

    // currentStep === 'episode' (e.g. FullScreenPlayer paper wayfinder)
    return [
      { id: 'foyer', label: 'Sảnh', action: goFoyer, isCurrent: false },
      { id: 'cabinet', label: 'Tủ', href: '/cabinets', isCurrent: false },
      {
        id: 'shelf',
        label: resolvedHall.shortTitle,
        href: `/halls/${resolvedHall.slug}`,
        isCurrent: false,
        maxWidthClass: 'max-w-[92px] sm:max-w-[150px]'
      },
      ...(currentBook
        ? [
            {
              id: 'book' as const,
              label: currentBook.title,
              href: `/books/${currentBook.slug}`,
              isCurrent: false,
              maxWidthClass: 'max-w-[108px] sm:max-w-[180px]'
            }
          ]
        : []),
      {
        id: 'episode',
        label: currentEpisode ? `Tập ${currentEpisode.episodeCode}` : 'Tập',
        href: currentEpisode ? `/episodes/${currentEpisode.id}` : undefined,
        isCurrent: true
      }
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentBook, currentEpisode, currentStep, resolvedHall, shelfBranch]);

  const handleCrumbClick = (crumb: CrumbItem) => {
    if (disabled) return;
    if (crumb.isCurrent) {
      setIsOpen((prev) => !prev);
      return;
    }
    if (crumb.action) {
      crumb.action();
      return;
    }
    if (crumb.href) {
      navigateToHref(crumb.href);
    }
  };

  // Adjacent & nearby episodes for 'episode' tray
  const episodeTrayData = useMemo(() => {
    if (!currentBook || currentBook.episodes.length === 0) {
      return { prevEp: null, nextEp: null, nearby: [] as HydratedEpisode[] };
    }
    const eps = currentBook.episodes;
    const curId = currentEpisode?.id;
    const idx = curId ? eps.findIndex((e) => e.id === curId) : 0;
    const safeIdx = idx >= 0 ? idx : 0;
    const start = Math.max(0, safeIdx - 2);
    const end = Math.min(eps.length, start + 6);
    const adjustedStart = Math.max(0, end - 6);
    return {
      prevEp: safeIdx > 0 ? eps[safeIdx - 1] : null,
      nextEp: safeIdx < eps.length - 1 ? eps[safeIdx + 1] : null,
      nearby: eps.slice(adjustedStart, end)
    };
  }, [currentBook, currentEpisode?.id]);

  // Books list for 'book' tray (same hall)
  const bookTrayData = useMemo(() => {
    const sameHallBooks = books.filter((b) =>
      resolveBookHalls(b).some((h) => h.slug === resolvedHall.slug)
    );
    if (sameHallBooks.length <= 1 && books.length > 1) {
      return { heading: 'Các bộ sách trong Thư viện', items: books };
    }
    return { heading: `Cùng trên ${resolvedHall.title}`, items: sameHallBooks };
  }, [books, resolvedHall.slug, resolvedHall.title]);

  const backdropZ = elevateZIndex ? 'z-[55]' : 'z-30';
  const popoverZ = elevateZIndex ? 'z-[60]' : 'z-40';
  const popoverTop = elevateZIndex
    ? 'top-[96px] md:top-[104px]'
    : 'top-[88px] md:top-[72px]';

  const isReaderCompact = variant === 'reader' && Boolean(currentBook);
  const isMasthead = surface === 'masthead';

  return (
    <div
      className={`min-w-0 flex-1 flex items-center ${
        disabled ? 'opacity-35 pointer-events-none' : ''
      }`}
    >
      {isReaderCompact && currentBook ? (
        <nav
          aria-label="Lộ trình thoát nhanh trang đọc"
          className="flex items-center min-w-0 w-full gap-0.5"
        >
          <button
            type="button"
            disabled={disabled}
            onClick={goFoyer}
            style={{
              color: isMasthead ? 'var(--masthead-fg-muted)' : 'var(--text-secondary)',
              lineHeight: 1.45
            }}
            className="h-[30px] md:h-[36px] px-1.5 rounded-[6px] inline-flex items-center text-xs md:text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition hover:bg-white/10 hover:opacity-95"
          >
            Sảnh
          </button>

          <span
            aria-hidden="true"
            style={{
              color: isMasthead ? 'var(--masthead-divider)' : 'var(--border-hairline)'
            }}
            className="px-0.5 text-xs font-medium select-none shrink-0"
          >
            /
          </span>

          <button
            type="button"
            disabled={disabled}
            onClick={() => navigateToHref(`/books/${currentBook.slug}`)}
            style={{
              color: isMasthead ? 'var(--masthead-fg)' : 'var(--accent-primary)',
              lineHeight: 1.45
            }}
            className="h-[30px] md:h-[36px] px-1.5 rounded-[6px] inline-flex items-center text-[12.5px] md:text-[13.5px] font-semibold min-w-0 shrink overflow-hidden cursor-pointer transition hover:bg-white/10 hover:opacity-95"
          >
            <span className="min-w-0 truncate max-w-[176px] sm:max-w-[260px] md:max-w-[186px] lg:max-w-[290px] py-0.5">
              {currentBook.title}
            </span>
          </button>

          <span
            aria-hidden="true"
            style={{
              color: isMasthead ? 'var(--masthead-divider)' : 'var(--border-hairline)'
            }}
            className="px-0.5 text-xs font-medium select-none shrink-0"
          >
            /
          </span>

          <button
            type="button"
            disabled={disabled}
            aria-current="page"
            aria-expanded={isOpen}
            onClick={() => setIsOpen((prev) => !prev)}
            style={
              isMasthead
                ? {
                    backgroundColor: 'var(--masthead-active-bg)',
                    color: 'var(--masthead-active-fg)',
                    lineHeight: 1.4
                  }
                : {
                    color: 'var(--accent-primary)',
                    borderBottom: '2px solid var(--accent-warm)',
                    lineHeight: 1.45
                  }
            }
            className={
              isMasthead
                ? 'h-[27px] md:h-[32px] px-2.5 md:px-3 rounded-full inline-flex items-center gap-1 text-xs md:text-[13px] font-bold whitespace-nowrap shrink-0 shadow-sm cursor-pointer transition hover:brightness-105'
                : 'h-[36px] md:h-[40px] px-1.5 inline-flex items-center gap-1 text-xs md:text-[13px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition hover:opacity-85'
            }
          >
            <span className="py-0.5">
              {currentEpisode ? `Tập ${currentEpisode.episodeCode}` : 'Tập'}
            </span>
            <ChevronDownIcon
              size={12}
              strokeWidth={2}
              className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            />
          </button>
        </nav>
      ) : (
        <nav
          aria-label="Lộ trình thư viện"
          className="flex items-center justify-start gap-1 min-w-0 overflow-x-auto no-scrollbar"
        >
          {crumbs.map((crumb, idx) => {
            const isCurrent = crumb.isCurrent;
            return (
              <React.Fragment key={`${crumb.id}-${idx}`}>
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    style={{
                      color: isMasthead ? 'var(--masthead-divider)' : 'var(--border-hairline)'
                    }}
                    className="px-0.5 text-xs select-none shrink-0"
                  >
                    /
                  </span>
                )}
                <button
                  type="button"
                  disabled={disabled}
                  aria-current={isCurrent ? 'page' : undefined}
                  aria-expanded={isCurrent ? isOpen : undefined}
                  onClick={() => handleCrumbClick(crumb)}
                  style={
                    isMasthead
                      ? {
                          backgroundColor: isCurrent
                            ? 'var(--masthead-active-bg)'
                            : 'transparent',
                          color: isCurrent
                            ? 'var(--masthead-active-fg)'
                            : 'var(--masthead-fg)',
                          lineHeight: 1.42
                        }
                      : {
                          color: isCurrent ? 'var(--accent-primary)' : 'var(--text-secondary)',
                          borderBottom: isCurrent
                            ? '2px solid var(--accent-warm)'
                            : '2px solid transparent',
                          lineHeight: 1.45
                        }
                  }
                  className={
                    isMasthead
                      ? `inline-flex items-center gap-1 text-xs md:text-[13px] whitespace-nowrap shrink-0 cursor-pointer transition ${
                          isCurrent
                            ? 'h-[28px] md:h-[32px] px-2.5 md:px-3 rounded-full font-bold shadow-sm hover:brightness-105'
                            : 'h-[30px] md:h-[36px] px-1.5 md:px-2 rounded-[6px] font-medium hover:bg-white/10'
                        }`
                      : `h-[38px] md:h-[42px] px-1.5 inline-flex items-center gap-1 text-xs md:text-[13px] whitespace-nowrap shrink-0 cursor-pointer transition hover:opacity-85 ${
                          isCurrent ? 'font-bold' : 'font-medium'
                        }`
                  }
                >
                  <span
                    className={`py-0.5 ${
                      crumb.maxWidthClass ? `truncate ${crumb.maxWidthClass}` : ''
                    }`}
                  >
                    {crumb.label}
                  </span>
                  {isCurrent && (
                    <ChevronDownIcon
                      size={12}
                      strokeWidth={2}
                      className={`shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                </button>
              </React.Fragment>
            );
          })}
        </nav>
      )}

      {/* Khay chuyển nhanh cùng tầng */}
      {isOpen && !disabled && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
            className={`fixed inset-0 ${backdropZ} bg-black/20`}
          />
          <div
            role="dialog"
            aria-label="Chọn nhanh trong tầng hiện tại"
            className={`fixed left-0 right-0 ${popoverTop} ${popoverZ} ${
              elevateZIndex
                ? 'max-w-[480px] md:max-w-[820px]'
                : 'max-w-[480px] md:max-w-[1040px]'
            } mx-auto px-3 md:px-6`}
          >
            <div
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--text-primary)'
              }}
              className={`rounded-[11px] p-3.5 shadow-lg space-y-2.5 ${
                elevateZIndex ? 'md:max-w-[420px] md:mx-auto' : 'md:max-w-[420px]'
              }`}
            >
              {currentStep === 'foyer' && (
                <>
                  <p
                    className="text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Lối tắt Thư viện
                  </p>
                  {resumePair && (
                    <button
                      type="button"
                      onClick={() => navigateToHref(`/episodes/${resumePair.episode.id}`)}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)'
                      }}
                      className="w-full px-3 py-2.5 rounded-[8px] flex items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p
                          className="text-[11px] truncate"
                          style={{ color: 'var(--accent-primary)' }}
                        >
                          {resumePair.book.title}
                        </p>
                        <p className="text-xs font-semibold font-editorial leading-[1.45] truncate">
                          Tập {resumePair.episode.episodeCode}: {resumePair.episode.title}
                        </p>
                      </div>
                      <ChevronRightIcon size={14} className="shrink-0 opacity-70" />
                    </button>
                  )}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => navigateToHref('/books')}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-primary)'
                      }}
                      className="h-9 px-3 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookOpenIcon size={13} />
                      <span>Tất cả bộ sách ({books.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateToHref('/saved')}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-primary)'
                      }}
                      className="h-9 px-3 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookmarkIcon size={13} />
                      <span>Lưu trữ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        onBeforeNavigate?.();
                        openUtilitySheet('search');
                      }}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-primary)'
                      }}
                      className="h-9 px-3 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <SearchIcon size={13} />
                      <span>Tìm kiếm</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateToHref('/gioi-thieu')}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-primary)'
                      }}
                      className="h-9 px-3 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <FeatherIcon size={13} />
                      <span>Về Đồi Mơ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        onBeforeNavigate?.();
                        navigateToGate();
                      }}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--accent-warm-text)'
                      }}
                      className="h-9 px-3 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArchDoorIcon size={13} />
                      <span>Ra Cổng Đồi Mơ</span>
                    </button>
                  </div>
                </>
              )}

              {currentStep === 'about' && (
                <>
                  <p
                    className="text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Lối tắt Thư viện
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {pathname === '/doi-mo-co-gi' ? (
                      <button
                        type="button"
                        onClick={() => navigateToHref('/gioi-thieu')}
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-hairline)',
                          color: 'var(--accent-warm-text)'
                        }}
                        className="h-9 px-3 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <FeatherIcon size={13} />
                        <span>Lá thư Đồi Mơ</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigateToHref('/doi-mo-co-gi')}
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-hairline)',
                          color: 'var(--accent-warm-text)'
                        }}
                        className="h-9 px-3 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <BookOpenIcon size={13} />
                        <span>Đồi Mơ có gì?</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={goFoyer}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-primary)'
                      }}
                      className="h-9 px-3 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <HomeIcon size={13} />
                      <span>Không gian chung</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateToHref('/cabinets')}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-primary)'
                      }}
                      className="h-9 px-3 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <LibraryIcon size={13} />
                      <span>Tủ sách 8 Kệ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateToHref('/books')}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-primary)'
                      }}
                      className="h-9 px-3 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookOpenIcon size={13} />
                      <span>Tất cả bộ sách ({books.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        onBeforeNavigate?.();
                        navigateToGate();
                      }}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--accent-warm-text)'
                      }}
                      className="h-9 px-3 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArchDoorIcon size={13} />
                      <span>Ra Cổng Đồi Mơ</span>
                    </button>
                  </div>
                </>
              )}

              {(currentStep === 'cabinet' || currentStep === 'shelf') && (
                <>
                  <p
                    className="text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Chuyển nhanh giữa các Kệ sách
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {LIBRARY_HALLS.map((h) => {
                      const isActiveHall =
                        currentStep === 'shelf' &&
                        shelfBranch === 'hall' &&
                        h.slug === resolvedHall.slug;
                      return (
                        <button
                          key={h.slug}
                          type="button"
                          onClick={() => navigateToHref(`/halls/${h.slug}`)}
                          style={{
                            backgroundColor: isActiveHall
                              ? 'var(--accent-primary)'
                              : 'var(--bg-surface)',
                            color: isActiveHall
                              ? 'var(--accent-primary-fg)'
                              : 'var(--text-primary)',
                            border: '1px solid var(--border-hairline)'
                          }}
                          className="h-8 px-2.5 rounded-[7px] text-xs font-medium cursor-pointer"
                        >
                          {h.shortTitle}
                        </button>
                      );
                    })}
                  </div>
                  <div
                    style={{ borderTop: '1px solid var(--border-hairline)' }}
                    className="pt-2 flex flex-wrap items-center gap-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => navigateToHref('/books')}
                      style={{
                        backgroundColor:
                          currentStep === 'shelf' && shelfBranch === 'all_books'
                            ? 'var(--accent-primary)'
                            : 'var(--bg-surface)',
                        color:
                          currentStep === 'shelf' && shelfBranch === 'all_books'
                            ? 'var(--accent-primary-fg)'
                            : 'var(--text-secondary)',
                        border: '1px solid var(--border-hairline)'
                      }}
                      className="h-8 px-2.5 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookOpenIcon size={13} />
                      <span>Tất cả bộ sách ({books.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateToHref('/saved')}
                      style={{
                        backgroundColor:
                          currentStep === 'shelf' && shelfBranch === 'saved'
                            ? 'var(--accent-primary)'
                            : 'var(--bg-surface)',
                        color:
                          currentStep === 'shelf' && shelfBranch === 'saved'
                            ? 'var(--accent-primary-fg)'
                            : 'var(--text-secondary)',
                        border: '1px solid var(--border-hairline)'
                      }}
                      className="h-8 px-2.5 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <BookmarkIcon size={13} />
                      <span>Lưu trữ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateToHref('/gioi-thieu')}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-secondary)',
                        border: '1px solid var(--border-hairline)'
                      }}
                      className="h-8 px-2.5 rounded-[7px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <FeatherIcon size={13} />
                      <span>Về Đồi Mơ</span>
                    </button>
                  </div>
                </>
              )}

              {currentStep === 'book' && (
                <>
                  <p
                    className="text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {bookTrayData.heading}
                  </p>
                  <div className="max-h-[240px] overflow-y-auto space-y-1">
                    {bookTrayData.items.map((b) => {
                      const isCurBook = currentBook?.id === b.id;
                      const st = formatCompactBookStatus(b);
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => navigateToHref(`/books/${b.slug}`)}
                          style={{
                            backgroundColor: isCurBook
                              ? 'var(--bg-surface)'
                              : 'transparent',
                            border: isCurBook
                              ? '1px solid var(--border-hairline)'
                              : '1px solid transparent'
                          }}
                          className="w-full px-2.5 py-2 rounded-[7px] flex items-center justify-between gap-2 text-left cursor-pointer"
                        >
                          <span className="text-xs font-semibold font-editorial leading-[1.45] truncate">
                            {b.title}
                          </span>
                          <span
                            className="text-[11px] shrink-0 tabular-nums"
                            style={{
                              color: isCurBook
                                ? 'var(--accent-warm-text)'
                                : st.isUpcoming
                                  ? 'var(--text-upcoming)'
                                  : 'var(--text-secondary)'
                            }}
                          >
                            {isCurBook ? 'Đang xem' : st.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div
                    style={{ borderTop: '1px solid var(--border-hairline)' }}
                    className="pt-2 flex justify-end"
                  >
                    <button
                      type="button"
                      onClick={() => navigateToHref('/cabinets')}
                      style={{ color: 'var(--accent-primary)' }}
                      className="text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Về Tủ sách ({books.length} bộ)</span>
                      <ChevronRightIcon size={13} />
                    </button>
                  </div>
                </>
              )}

              {currentStep === 'episode' && currentBook && (
                <>
                  <p
                    className="text-[11px] font-medium leading-[1.45] truncate"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {currentBook.title}
                  </p>
                  <div className="flex items-center justify-between gap-1.5">
                    {episodeTrayData.prevEp ? (
                      <button
                        type="button"
                        onClick={() =>
                          navigateToHref(`/episodes/${episodeTrayData.prevEp!.id}`)
                        }
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-hairline)',
                          color: 'var(--text-primary)'
                        }}
                        className="h-8 px-2.5 rounded-[7px] text-xs font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <ChevronLeftIcon size={12} />
                        <span>Tập {episodeTrayData.prevEp.episodeCode}</span>
                      </button>
                    ) : (
                      <span />
                    )}

                    <button
                      type="button"
                      onClick={() => navigateToHref(`/books/${currentBook.slug}`)}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--accent-primary)'
                      }}
                      className="h-8 px-2.5 rounded-[7px] text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <BookOpenIcon size={12} />
                      <span>Mục lục ({currentBook.episodes.length} tập)</span>
                    </button>

                    {episodeTrayData.nextEp ? (
                      <button
                        type="button"
                        onClick={() =>
                          navigateToHref(`/episodes/${episodeTrayData.nextEp!.id}`)
                        }
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          border: '1px solid var(--border-hairline)',
                          color: 'var(--accent-primary)'
                        }}
                        className="h-8 px-2.5 rounded-[7px] text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <span>Tập {episodeTrayData.nextEp.episodeCode}</span>
                        <ChevronRightIcon size={12} />
                      </button>
                    ) : (
                      <span />
                    )}
                  </div>

                  <div className="max-h-[210px] overflow-y-auto space-y-1 pt-0.5">
                    {episodeTrayData.nearby.map((ep) => {
                      const isCurEp = currentEpisode?.id === ep.id;
                      return (
                        <button
                          key={ep.id}
                          type="button"
                          onClick={() => navigateToHref(`/episodes/${ep.id}`)}
                          style={{
                            backgroundColor: isCurEp
                              ? 'var(--bg-surface)'
                              : 'transparent',
                            border: isCurEp
                              ? '1px solid var(--border-hairline)'
                              : '1px solid transparent'
                          }}
                          className="w-full px-2.5 py-2 rounded-[7px] flex items-center justify-between gap-2 text-left cursor-pointer"
                        >
                          <span className="text-xs leading-[1.45] truncate">
                            <span
                              className="font-semibold mr-1 tabular-nums"
                              style={{
                                color: isCurEp
                                  ? 'var(--accent-warm-text)'
                                  : 'var(--accent-primary)'
                              }}
                            >
                              Tập {ep.episodeCode}:
                            </span>
                            <span className="font-editorial">{ep.title}</span>
                          </span>
                          <span
                            className="text-[11px] shrink-0"
                            style={{
                              color: isCurEp
                                ? 'var(--accent-warm-text)'
                                : 'var(--text-secondary)'
                            }}
                          >
                            {isCurEp ? 'Đang mở' : 'Mở'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
