'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { HydratedBook } from '@/lib/types';
import { getHallBySlug } from '@/lib/halls';
import { ArrowUpIcon, ChevronLeftIcon, ChevronRightIcon } from '@/components/ui/Icons';
import { vnFlow } from '@/lib/vietnameseTypography';

export interface NavHistoryEntry {
  pathname: string;
  href: string;
  label: string;
}

const NAV_STACK_KEY = 'litibook_nav_stack_v1';
const MAX_NAV_STACK = 12;

export function resolveRouteDisplayLabel(
  pathname: string,
  books: HydratedBook[]
): string {
  if (pathname === '/') return 'Sảnh';
  if (pathname === '/cabinets') return 'Tủ sách';
  if (pathname === '/gioi-thieu') return 'Về Đồi Mơ';
  if (pathname === '/doi-mo-co-gi') return 'Đồi Mơ có gì?';
  if (pathname === '/books') return 'Tất cả bộ sách';
  if (pathname === '/saved') return 'Lưu trữ';

  if (pathname.startsWith('/halls/')) {
    const slug = pathname.slice('/halls/'.length).split('/')[0];
    const hall = getHallBySlug(slug);
    return hall ? hall.title : 'Kệ sách';
  }

  if (pathname.startsWith('/books/')) {
    const slug = pathname.slice('/books/'.length).split('/')[0];
    const book = books.find((b) => b.slug === slug);
    return book ? book.title : 'Bộ sách';
  }

  if (pathname.startsWith('/episodes/')) {
    const epId = pathname.slice('/episodes/'.length).split('/')[0];
    for (const b of books) {
      const ep = b.episodes.find((e) => e.id === epId);
      if (ep) return `Tập ${ep.episodeCode}`;
    }
    return 'Tập truyện';
  }

  return 'Trang trước';
}

function readNavStack(): NavHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(NAV_STACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeNavStack(stack: NavHistoryEntry[]) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(NAV_STACK_KEY, JSON.stringify(stack.slice(-MAX_NAV_STACK)));
  } catch {}
}

/**
 * Ghi nhận lộ trình thực tế người đọc đi qua trong phiên (tự cắt vòng lặp khi lùi trang).
 */
export function useTrackLibraryRoute(books: HydratedBook[]) {
  const pathname = usePathname() || '/';

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const href = `${pathname}${search}`;
    const label = resolveRouteDisplayLabel(pathname, books);
    const stack = readNavStack();

    if (stack.length === 0) {
      writeNavStack([{ pathname, href, label }]);
      return;
    }

    const top = stack[stack.length - 1];
    if (top.pathname === pathname) {
      stack[stack.length - 1] = { pathname, href, label };
      writeNavStack(stack);
      return;
    }

    // Nếu người đọc quay lại đúng một trang đã đi qua gần đó -> cắt đuôi ngăn xếp để không kẹt vòng lặp A <-> B
    const existingIdx = stack.findIndex((item) => item.pathname === pathname);
    if (existingIdx !== -1) {
      const trimmed = stack.slice(0, existingIdx + 1);
      trimmed[trimmed.length - 1] = { pathname, href, label };
      writeNavStack(trimmed);
      return;
    }

    stack.push({ pathname, href, label });
    writeNavStack(stack);
    window.dispatchEvent(new Event('litibook-nav-updated'));
  }, [books, pathname]);
}

export function SmartBackBar({
  fallbackHref,
  fallbackLabel,
  className = ''
}: {
  fallbackHref: string;
  fallbackLabel: string;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const [backTarget, setBackTarget] = useState<{ href: string; label: string } | null>(null);

  useEffect(() => {
    const syncTarget = () => {
      const stack = readNavStack();
      let idx = stack.length - 1;
      while (idx >= 0 && stack[idx].pathname === pathname) {
        idx -= 1;
      }
      // Tránh nút "Quay lại Tập XX" khi đang ở trang Mục lục Bộ sách mà vừa từ Tập thoát ra
      if (
        idx >= 0 &&
        pathname.startsWith('/books/') &&
        stack[idx].pathname.startsWith('/episodes/')
      ) {
        idx -= 1;
      }
      if (idx >= 0) {
        setBackTarget({ href: stack[idx].href, label: stack[idx].label });
      } else {
        setBackTarget(null);
      }
    };

    syncTarget();
    window.addEventListener('litibook-nav-updated', syncTarget);
    return () => window.removeEventListener('litibook-nav-updated', syncTarget);
  }, [pathname]);

  const targetHref = backTarget ? backTarget.href : fallbackHref;
  const displayText = backTarget ? `Quay lại ${backTarget.label}` : fallbackLabel;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const stack = readNavStack();
    if (backTarget && stack.length >= 2) {
      const prevIdx = stack.findIndex((item) => item.href === backTarget.href);
      if (prevIdx !== -1) {
        writeNavStack(stack.slice(0, prevIdx + 1));
      }
    }
    router.push(targetHref);
  };

  return (
    <div className={`flex items-center ${className}`}>
      <a
        href={targetHref}
        onClick={handleClick}
        style={{ color: 'var(--text-secondary)' }}
        className="group min-h-[34px] pr-2.5 inline-flex items-center gap-1 text-xs font-medium max-w-full cursor-pointer transition hover:opacity-85"
      >
        <ChevronLeftIcon
          size={15}
          strokeWidth={1.75}
          className="shrink-0 transition-transform group-hover:-translate-x-0.5"
        />
        <span className="truncate group-hover:underline decoration-[var(--border-hairline)] underline-offset-4">
          {vnFlow(displayText)}
        </span>
      </a>
    </div>
  );
}

export interface SiblingNavItem {
  eyebrow: string;
  title: string;
  href: string;
  onClick?: () => void;
}

/**
 * Thẻ chuyển tiếp 2 chiều "← Trước | Kế tiếp →" ở chân các tầng Tập truyện, Bộ sách, Kệ sách.
 */
export function SiblingPager({
  prev,
  next,
  ariaLabel = 'Điều hướng mục trước và mục tiếp theo',
  className = ''
}: {
  prev?: SiblingNavItem | null;
  next?: SiblingNavItem | null;
  ariaLabel?: string;
  className?: string;
}) {
  if (!prev && !next) return null;

  return (
    <nav
      aria-label={ariaLabel}
      className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 ${className}`}
    >
      {prev ? (
        <Link
          href={prev.href}
          onClick={prev.onClick}
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-hairline)'
          }}
          className="group rounded-[10px] px-3.5 py-2.5 flex items-center gap-2.5 text-left transition hover:bg-[var(--bg-surface)] active:scale-[0.99]"
        >
          <ChevronLeftIcon
            size={16}
            strokeWidth={1.7}
            className="shrink-0 opacity-75 transition-transform group-hover:-translate-x-0.5"
          />
          <div className="min-w-0 flex-1">
            <span
              className="block text-[11px] font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              {prev.eyebrow}
            </span>
            <span
              className="block text-[13.5px] font-semibold font-editorial truncate"
              style={{ color: 'var(--text-primary)', lineHeight: 1.46 }}
            >
              {vnFlow(prev.title)}
            </span>
          </div>
        </Link>
      ) : (
        <div className="hidden sm:block" aria-hidden="true" />
      )}

      {next ? (
        <Link
          href={next.href}
          onClick={next.onClick}
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-hairline)'
          }}
          className="group rounded-[10px] px-3.5 py-2.5 flex items-center justify-between gap-2.5 transition hover:bg-[var(--bg-surface)] active:scale-[0.99]"
        >
          <div className="min-w-0 flex-1 text-left sm:text-right">
            <span
              className="block text-[11px] font-semibold"
              style={{ color: 'var(--accent-warm-text)' }}
            >
              {next.eyebrow}
            </span>
            <span
              className="block text-[13.5px] font-semibold font-editorial truncate"
              style={{ color: 'var(--text-primary)', lineHeight: 1.46 }}
            >
              {vnFlow(next.title)}
            </span>
          </div>
          <ChevronRightIcon
            size={16}
            strokeWidth={1.7}
            className="shrink-0 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      ) : (
        <div className="hidden sm:block" aria-hidden="true" />
      )}
    </nav>
  );
}

/**
 * Nút tĩnh "↑ Về đầu trang" đặt gọn ở chân cuối trang (không bay nổi đè lên nội dung hay Mini-Player).
 */
export function BackToTopButton({ className = '' }: { className?: string }) {
  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-hairline)',
        color: 'var(--text-secondary)'
      }}
      className={`min-h-[36px] px-3.5 rounded-full inline-flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer transition hover:opacity-85 active:scale-[0.98] ${className}`}
    >
      <ArrowUpIcon size={13} strokeWidth={1.65} />
      <span>Về đầu trang</span>
    </button>
  );
}
