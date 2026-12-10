'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { LibraryMasthead } from '@/components/layout/LibraryMasthead';
import {
  BasketIcon,
  BookmarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MoonIcon,
  SearchIcon,
  SunIcon
} from '@/components/ui/Icons';

function useEmagReveal() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setVisible(true);
      return;
    }

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

function EngravedLibraryAstrolabe() {
  return (
    <span
      aria-hidden="true"
      style={{
        border: '1px solid var(--accent-warm)',
        color: 'var(--accent-warm)',
        boxShadow: 'inset 0 0 0 3px transparent, inset 0 0 0 3.75px rgba(158, 123, 67, 0.22)'
      }}
      className="w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full inline-flex items-center justify-center opacity-90"
    >
      <svg
        width="23"
        height="23"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 5.4C10.1 4.3 7.2 4.2 4.3 5.2V18.6C7.2 17.6 10.1 17.7 12 18.8M12 5.4C13.9 4.3 16.8 4.2 19.7 5.2V18.6C16.8 17.6 13.9 17.7 12 18.8M12 5.4V18.8"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 1.9V3.5M9.5 2.7L10.1 3.7M14.5 2.7L13.9 3.7"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <path
          d="M7 9H9.5M7 12H9.5M14.5 9H17M14.5 12H17"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function BotanicalScrollRule({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-2.5 sm:gap-3.5 w-full ${className}`}
    >
      <span
        style={{
          background: 'linear-gradient(90deg, transparent 0%, var(--accent-warm) 100%)'
        }}
        className="flex-1 max-w-[74px] sm:max-w-[96px] h-[1px] opacity-55"
      />
      <svg
        width="44"
        height="14"
        viewBox="0 0 44 14"
        fill="none"
        style={{ color: 'var(--accent-warm)' }}
        className="opacity-85 shrink-0"
      >
        <path
          d="M2 7C9 7 13 3.2 17.5 3.2C20.2 3.2 21.2 5.2 22 7C22.8 8.8 23.8 10.8 26.5 10.8C31 10.8 35 7 42 7"
          stroke="currentColor"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          d="M22 2.4L24.4 7L22 11.6L19.6 7L22 2.4Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="1"
        />
        <circle cx="9.5" cy="7" r="1.1" fill="currentColor" />
        <circle cx="34.5" cy="7" r="1.1" fill="currentColor" />
      </svg>
      <span
        style={{
          background: 'linear-gradient(90deg, var(--accent-warm) 0%, transparent 100%)'
        }}
        className="flex-1 max-w-[74px] sm:max-w-[96px] h-[1px] opacity-55"
      />
    </div>
  );
}

function BroadsideCornerMarks() {
  const strokeColor = 'var(--accent-warm)';
  const baseClass = 'absolute w-3 h-3 pointer-events-none opacity-65';

  return (
    <>
      <svg aria-hidden="true" className={`${baseClass} top-3 left-3`} viewBox="0 0 12 12" fill="none">
        <path d="M1 11V1H11" stroke={strokeColor} strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" className={`${baseClass} top-3 right-3`} viewBox="0 0 12 12" fill="none">
        <path d="M11 11V1H1" stroke={strokeColor} strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" className={`${baseClass} bottom-3 left-3`} viewBox="0 0 12 12" fill="none">
        <path d="M1 1V11H11" stroke={strokeColor} strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      <svg aria-hidden="true" className={`${baseClass} bottom-3 right-3`} viewBox="0 0 12 12" fill="none">
        <path d="M11 1V11H1" stroke={strokeColor} strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </>
  );
}

function CottonPaperGrain({ isNight }: { isNight: boolean }) {
  const filterId = useId().replace(/:/g, '');
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
      style={{ opacity: isNight ? 0.035 : 0.026 }}
    >
      <filter id={`guide-cotton-grain-${filterId}`}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.78"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#guide-cotton-grain-${filterId})`} />
    </svg>
  );
}

function TopSkyLineArt({ isNight }: { isNight: boolean }) {
  const glowColor = isNight ? 'rgba(212, 172, 110, 0.14)' : 'rgba(212, 172, 110, 0.20)';
  const stroke = isNight ? 'rgba(223, 185, 126, 0.24)' : 'rgba(158, 123, 67, 0.24)';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[340px] overflow-hidden"
    >
      <div
        style={{
          background: `radial-gradient(ellipse 70% 260px at 50% 0%, ${glowColor}, transparent 76%)`
        }}
        className="absolute inset-0"
      />
      <svg
        className="w-full h-[210px] opacity-[0.18]"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M-40 168C260 64 510 26 720 26C930 26 1180 64 1480 168"
          stroke={stroke}
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        <path
          d="M60 198C320 96 540 58 720 58C900 58 1120 96 1380 198"
          stroke={stroke}
          strokeWidth="0.9"
        />
      </svg>
      <svg
        className="absolute top-6 left-[8%] w-4 h-4 opacity-[0.22]"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path d="M12 2V22M2 12H22" stroke="var(--accent-warm)" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      <svg
        className="absolute top-8 right-[10%] w-4 h-4 opacity-[0.22]"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path d="M12 2V22M2 12H22" stroke="var(--accent-warm)" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function DreamHillMistyHorizon({ isNight }: { isNight: boolean }) {
  const uid = useId().replace(/:/g, '');
  const stops = isNight
    ? {
        h1Top: 'rgba(27, 40, 32, 0.45)',
        h1Bot: 'rgba(17, 26, 21, 0.85)',
        h2Top: 'rgba(23, 35, 28, 0.68)',
        h2Bot: 'rgba(15, 23, 18, 0.95)',
        h3Top: 'rgba(21, 32, 25, 0.86)',
        h3Bot: 'rgba(14, 22, 18, 1)',
        h4Top: 'rgba(16, 25, 20, 0.96)',
        h4Bot: 'rgba(13, 20, 16, 1)',
        ridgeLine: 'rgba(212, 172, 110, 0.16)'
      }
    : {
        h1Top: 'rgba(216, 222, 201, 0.45)',
        h1Bot: 'rgba(216, 222, 201, 0.85)',
        h2Top: 'rgba(196, 207, 184, 0.62)',
        h2Bot: 'rgba(196, 207, 184, 0.90)',
        h3Top: 'rgba(174, 190, 163, 0.72)',
        h3Bot: 'rgba(174, 190, 163, 0.96)',
        h4Top: 'rgba(163, 180, 151, 0.82)',
        h4Bot: 'rgba(156, 173, 144, 0.98)',
        ridgeLine: 'rgba(158, 123, 67, 0.14)'
      };

  return (
    <div
      aria-hidden="true"
      className="relative w-full h-[136px] sm:h-[184px] -mt-5 sm:-mt-6 pointer-events-none select-none overflow-hidden"
    >
      <svg
        className="w-full h-full block"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <linearGradient id={`ghill-1-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stops.h1Top} />
            <stop offset="100%" stopColor={stops.h1Bot} />
          </linearGradient>
          <linearGradient id={`ghill-2-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stops.h2Top} />
            <stop offset="100%" stopColor={stops.h2Bot} />
          </linearGradient>
          <linearGradient id={`ghill-3-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stops.h3Top} />
            <stop offset="100%" stopColor={stops.h3Bot} />
          </linearGradient>
          <linearGradient id={`ghill-4-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stops.h4Top} />
            <stop offset="100%" stopColor={stops.h4Bot} />
          </linearGradient>
        </defs>

        <path
          d="M0 128C220 92 430 68 710 82C990 96 1210 62 1440 94V220H0V128Z"
          fill={`url(#ghill-1-${uid})`}
        />
        <path
          d="M0 144C280 112 500 132 760 104C1020 76 1230 114 1440 128V220H0V144Z"
          fill={`url(#ghill-2-${uid})`}
        />
        <path
          d="M0 168C260 146 490 104 720 104C950 104 1180 148 1440 162V220H0V168Z"
          fill={`url(#ghill-3-${uid})`}
        />
        <path
          d="M180 156C390 136 560 104 720 104C880 104 1050 136 1260 156"
          stroke={stops.ridgeLine}
          strokeWidth="1"
        />
        <path
          d="M0 184C310 162 560 174 840 154C1120 134 1280 166 1440 174V220H0V184Z"
          fill={`url(#ghill-4-${uid})`}
        />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-24 h-24 -mt-3 sm:-mt-5 flex items-center justify-center">
          <div
            style={{
              background:
                'radial-gradient(circle, rgba(245, 212, 139, 0.78) 0%, rgba(245, 212, 139, 0.24) 42%, rgba(245, 212, 139, 0) 74%)'
            }}
            className="lantern-aura w-14 h-14 sm:w-16 sm:h-16 rounded-full"
          />
          <span
            style={{
              backgroundColor: '#F5D48B',
              boxShadow: '0 0 10px rgba(245, 212, 139, 0.9)'
            }}
            className="absolute w-2 h-2 rounded-full"
          />
        </div>
      </div>

      {isNight && (
        <>
          <span
            style={{ backgroundColor: '#F5D48B', animationDelay: '0.2s' }}
            className="firefly-dot absolute bottom-[44%] left-[31%] w-1.5 h-1.5 rounded-full"
          />
          <span
            style={{ backgroundColor: '#F5D48B', animationDelay: '1.7s' }}
            className="firefly-dot absolute bottom-[52%] right-[29%] w-1 h-1 rounded-full"
          />
          <span
            style={{ backgroundColor: '#F5D48B', animationDelay: '2.9s' }}
            className="firefly-dot absolute bottom-[36%] left-[63%] w-1.5 h-1.5 rounded-full"
          />
        </>
      )}
    </div>
  );
}

function InlineEditorialLink({
  href,
  children,
  italic = false
}: {
  href: string;
  children: React.ReactNode;
  italic?: boolean;
}) {
  return (
    <Link
      href={href}
      style={{
        color: 'var(--accent-warm-text)',
        textDecorationColor: 'rgba(158, 123, 67, 0.42)'
      }}
      className={`underline underline-offset-[3px] decoration-[1px] hover:opacity-80 transition-opacity ${
        italic ? 'italic' : 'font-medium'
      }`}
    >
      {children}
    </Link>
  );
}

function SectionChapterHeader({
  roman,
  id,
  title,
  isNight
}: {
  roman: string;
  id: string;
  title: string;
  isNight: boolean;
}) {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2.5 mb-2">
        <span
          aria-hidden="true"
          style={{
            color: 'var(--accent-warm-text)',
            border: isNight
              ? '1px solid rgba(212, 172, 110, 0.34)'
              : '1px solid rgba(158, 123, 67, 0.34)',
            backgroundColor: isNight
              ? 'rgba(212, 172, 110, 0.08)'
              : 'rgba(158, 123, 67, 0.07)'
          }}
          className="px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-[0.18em] uppercase"
        >
          Phần {roman}
        </span>
        <span
          aria-hidden="true"
          style={{
            background: isNight
              ? 'linear-gradient(90deg, rgba(212, 172, 110, 0.28) 0%, transparent 100%)'
              : 'linear-gradient(90deg, rgba(158, 123, 67, 0.28) 0%, transparent 100%)'
          }}
          className="flex-1 max-w-[140px] h-[1px]"
        />
      </div>
      <h2
        id={id}
        style={{ color: 'var(--text-primary)' }}
        className="font-masthead-display font-bold text-[20px] sm:text-[23px] leading-[1.42] tracking-tight"
      >
        {title}
      </h2>
    </div>
  );
}

const EIGHT_SHELF_DOORS = [
  { roman: 'I', label: 'Thiên nhiên & Vũ trụ', href: '/halls/thien-nhien-vu-tru' },
  { roman: 'II', label: 'Dòng chảy Nhân loại', href: '/halls/dong-chay-nhan-loai' },
  { roman: 'III', label: 'Thế giới Hôm nay', href: '/halls/the-gioi-hom-nay' },
  { roman: 'IV', label: 'Hiểu mình & Trưởng thành', href: '/halls/hieu-minh-truong-thanh' },
  { roman: 'V', label: 'Đời sống & Thực hành', href: '/halls/doi-song-thuc-hanh' },
  { roman: 'VI', label: 'Tư duy & Triết học', href: '/halls/tu-duy-triet-hoc' },
  { roman: 'VII', label: 'Văn chương & Nghệ thuật', href: '/halls/van-chuong-nghe-thuat' },
  { roman: 'VIII', label: 'Giải trí & Kỳ thú', href: '/halls/giai-tri-ky-thu' }
] as const;

function AgeMilestoneIcon({ kind }: { kind: 'seed' | 'star' | 'compass' | 'hearth' }) {
  if (kind === 'seed') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 20V11M12 11C12 7 8.5 4.5 4.5 5C4.5 9 7.5 11.5 12 11ZM12 13.5C12 9.8 15.3 7.3 19.5 7.8C19.2 11.6 16.2 13.8 12 13.5Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === 'star') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3L14.3 9.2L20.8 10L15.8 14.2L17.3 20.6L12 17.2L6.7 20.6L8.2 14.2L3.2 10L9.7 9.2L12 3Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === 'compass') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.35" />
        <path
          d="M15.6 8.4L13.5 13.5L8.4 15.6L10.5 10.5L15.6 8.4Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 6.5C10.2 5.4 7.4 5.3 4.5 6.3V18.3C7.4 17.3 10.2 17.4 12 18.5M12 6.5C13.8 5.4 16.6 5.3 19.5 6.3V18.3C16.6 17.3 13.8 17.4 12 18.5M12 6.5V18.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RitualMedallionIcon({ kind }: { kind: 'door' | 'listen' | 'moon' }) {
  if (kind === 'door') {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
        <path
          d="M6 20V9.5C6 6.2 8.7 3.5 12 3.5C15.3 3.5 18 6.2 18 9.5V20M4 20H20"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="14.6" cy="12.5" r="0.9" fill="currentColor" />
      </svg>
    );
  }
  if (kind === 'listen') {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
        <path
          d="M4.5 13.5V12A7.5 7.5 0 0 1 19.5 12V13.5"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <rect x="3.5" y="13" width="3.5" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.35" />
        <rect x="17" y="13" width="3.5" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.35" />
      </svg>
    );
  }
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <path
        d="M19.5 14.5A7.8 7.8 0 0 1 9.5 4.5A7.8 7.8 0 1 0 19.5 14.5Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path d="M16.5 5.2V7.6M15.3 6.4H17.7" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}

export default function WhatIsInDreamHillPage() {
  const {
    isNight,
    toggleNight,
    favorites,
    savedBookIds,
    tonightItems,
    openBasket,
    openUtilitySheet,
    navigateToFoyer
  } = useLibraryPlayer();

  const [readProgress, setReadProgress] = useState(0);
  const sheetReveal = useEmagReveal();

  useEffect(() => {
    const updateProgress = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      setReadProgress(pct);
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  const totalSavedCount = favorites.length + savedBookIds.length;

  const unifiedCanvasBackground = isNight
    ? 'linear-gradient(180deg, #0D1410 0%, #121A15 18%, #141D17 58%, #17221B 84%, #0E1612 100%)'
    : 'linear-gradient(180deg, #ECE5D5 0%, #F6F2E7 16%, #FAF7F0 56%, #F1EBDD 84%, #E3DEC9 100%)';

  const sectionBorder = isNight
    ? '1px solid rgba(212, 172, 110, 0.18)'
    : '1px solid rgba(158, 123, 67, 0.18)';

  const cardSurface = isNight ? 'rgba(26, 36, 30, 0.46)' : 'rgba(253, 251, 246, 0.56)';
  const cardBorder = isNight
    ? '1px solid rgba(212, 172, 110, 0.20)'
    : '1px solid rgba(158, 123, 67, 0.20)';
  const pillSurface = isNight ? 'rgba(28, 39, 32, 0.65)' : 'rgba(253, 251, 246, 0.78)';
  const quoteRailColor = isNight ? 'rgba(212, 172, 110, 0.40)' : 'rgba(158, 123, 67, 0.44)';

  return (
    <div className="flex-1 flex flex-col">
      <LibraryMasthead
        wayfinder={{ currentStep: 'about' }}
        actions={
          <>
            <button
              type="button"
              onClick={() => openUtilitySheet('search')}
              aria-label="Tìm kiếm"
              className="masthead-icon-btn w-9 h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center cursor-pointer"
            >
              <SearchIcon
                size={18}
                strokeWidth={1.7}
                className="w-[17px] h-[17px] md:w-[18px] md:h-[18px]"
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
              className="masthead-icon-btn w-9 h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center relative cursor-pointer"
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
              onClick={() => openUtilitySheet('saved')}
              aria-label="Đã lưu"
              style={{
                color:
                  totalSavedCount > 0 ? 'var(--masthead-icon-active)' : 'var(--masthead-fg)'
              }}
              className="masthead-icon-btn w-9 h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center relative cursor-pointer"
            >
              <BookmarkIcon
                size={18}
                strokeWidth={1.7}
                filled={totalSavedCount > 0}
                className="w-[17px] h-[17px] md:w-[18px] md:h-[18px]"
              />
              {totalSavedCount > 0 && (
                <span
                  aria-hidden="true"
                  style={{
                    backgroundColor: 'var(--masthead-active-bg)',
                    color: 'var(--masthead-active-fg)'
                  }}
                  className="min-w-[15px] h-[15px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center absolute -top-1 -right-1 tabular-nums"
                >
                  {totalSavedCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={toggleNight}
              aria-label={isNight ? 'Giao diện ban ngày' : 'Giao diện ban đêm'}
              className="masthead-icon-btn w-9 h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center shrink-0 cursor-pointer"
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

      {/* Reading Progress Hairline */}
      <div
        aria-hidden="true"
        style={{ backgroundColor: 'var(--bg-surface)' }}
        className="sticky top-[80px] md:top-[62px] z-10 h-[2px] w-full pointer-events-none"
      >
        <div
          style={{
            width: `${readProgress}%`,
            backgroundColor: 'var(--accent-warm)'
          }}
          className="h-full transition-[width] duration-150 ease-out"
        />
      </div>

      {/* ====================================================================
          UNIFIED ATMOSPHERIC BROADSIDE CANVAS
         ==================================================================== */}
      <div
        style={{ background: unifiedCanvasBackground }}
        className="relative flex-1 overflow-hidden flex flex-col justify-between transition-colors duration-300"
      >
        <CottonPaperGrain isNight={isNight} />
        <TopSkyLineArt isNight={isNight} />

        <article
          aria-labelledby="guide-title"
          className="relative z-10 w-full max-w-[780px] mx-auto px-3.5 sm:px-6 pt-6 sm:pt-12 pb-6"
        >
          <div
            ref={sheetReveal.ref}
            className={`broadside-sheet relative rounded-[12px] px-5 py-8 sm:px-14 sm:py-14 md:px-[68px] md:py-16 emag-reveal ${
              sheetReveal.visible ? 'is-visible' : ''
            }`}
          >
            <BroadsideCornerMarks />

            {/* Top Editorial Navigation Bar: Return to Letter + Quick Anchor Index */}
            <div
              style={{ borderBottom: sectionBorder }}
              className="pb-3.5 mb-7 flex flex-wrap items-center justify-between gap-2"
            >
              <Link
                href="/gioi-thieu"
                style={{ color: 'var(--accent-warm-text)' }}
                className="inline-flex items-center gap-1 text-xs font-medium hover:underline underline-offset-4"
              >
                <ChevronLeftIcon size={13} strokeWidth={1.85} />
                <span>Lá thư từ Đồi Mơ</span>
              </Link>

              <nav
                aria-label="Mục lục nhanh trên trang"
                className="flex flex-wrap items-center gap-1.5 text-[11px]"
              >
                <a
                  href="#guide-sec-1"
                  style={{ color: 'var(--text-secondary)' }}
                  className="hover:underline underline-offset-4"
                >
                  I · Tám kệ sách
                </a>
                <span aria-hidden="true" style={{ color: 'var(--border-hairline)' }}>
                  ·
                </span>
                <a
                  href="#guide-sec-2"
                  style={{ color: 'var(--text-secondary)' }}
                  className="hover:underline underline-offset-4"
                >
                  II · Độ tuổi
                </a>
                <span aria-hidden="true" style={{ color: 'var(--border-hairline)' }}>
                  ·
                </span>
                <a
                  href="#guide-sec-3"
                  style={{ color: 'var(--text-secondary)' }}
                  className="hover:underline underline-offset-4"
                >
                  III · Nếp đọc – nghe
                </a>
              </nav>
            </div>

            {/* Broadside Masthead */}
            <header className="flex flex-col items-center text-center">
              <EngravedLibraryAstrolabe />
              <p
                style={{ color: 'var(--accent-warm-text)' }}
                className="vn-eyebrow tracking-[0.17em] mt-3.5"
              >
                KHÔNG GIAN THƯ PHÒNG · DREAM HILL LIBRARY
              </p>
              <h1
                id="guide-title"
                style={{ color: 'var(--text-primary)' }}
                className="font-masthead-display font-bold text-[27px] sm:text-[35px] md:text-[39px] leading-[1.34] mt-2 tracking-tight"
              >
                Đồi Mơ có gì?
              </h1>
              <p
                style={{ color: 'var(--text-secondary)' }}
                className="font-editorial italic text-[15px] sm:text-[16.8px] leading-[1.76] max-w-[530px] mt-2.5"
              >
                Bức tranh khái quát về thế giới tri thức trong tám kệ sách, hành trình đồng hành
                cùng từng độ tuổi và nếp đọc – nghe văn minh mỗi tối tại Đồi Mơ.
              </p>
              <BotanicalScrollRule className="mt-5 mb-8" />
            </header>

            <div
              style={{ color: 'var(--text-primary)' }}
              className="max-w-[610px] mx-auto story-prose text-[15.5px] sm:text-[16.8px] leading-[1.9] sm:leading-[1.94]"
            >
              {/* ============================================================
                  SECTION I — TẦM NHÌN BAO QUÁT TRONG TÁM KỆ SÁCH
                 ============================================================ */}
              <section aria-labelledby="guide-sec-1" className="scroll-mt-24">
                <SectionChapterHeader
                  roman="I"
                  id="guide-sec-1"
                  title="Tầm nhìn bao quát trong tám kệ sách"
                  isNight={isNight}
                />

                <p className="letter-drop-cap">Đồi Mơ không được làm ra như một kho truyện kể ngẫu nhiên, mà được quy hoạch thành một chỉnh thể tri thức và tâm hồn toàn diện — bao quát những nền tảng cốt lõi mà một con người cần bồi đắp từ thuở thiếu thời đến khi trưởng thành. Bước qua Không gian chung vào{' '}
                  <InlineEditorialLink href="/cabinets">Tủ sách</InlineEditorialLink>, bạn đọc sẽ đi
                  qua tám kệ sách lớn:
                </p>

                {/* Tactile 8-Shelf Bookplate Grid — exact 8 shelf names as clickable copperplate doorways */}
                <div className="my-5 grid grid-cols-1 sm:grid-cols-2 gap-2 not-italic font-sans">
                  {EIGHT_SHELF_DOORS.map((shelf) => (
                    <Link
                      key={shelf.href}
                      href={shelf.href}
                      style={{
                        backgroundColor: pillSurface,
                        border: cardBorder,
                        color: 'var(--text-primary)'
                      }}
                      className="group h-10 px-3.5 rounded-[8px] flex items-center justify-between gap-2 transition hover:brightness-[1.02] active:scale-[0.99]"
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <span
                          style={{ color: 'var(--accent-warm-text)' }}
                          className="font-masthead-display font-bold text-[11px] tracking-wider w-7 shrink-0"
                        >
                          {shelf.roman}.
                        </span>
                        <span className="text-[13.5px] font-medium truncate">{shelf.label}</span>
                      </span>
                      <ChevronRightIcon
                        size={13}
                        strokeWidth={1.75}
                        className="shrink-0 opacity-45 group-hover:opacity-90 group-hover:translate-x-0.5 transition-all"
                      />
                    </Link>
                  ))}
                </div>

                <p>
                  Ở đó, những bộ sách nguyên bản được Đồi Mơ biên khảo nghiêm cẩn đứng cạnh những
                  tác phẩm kinh điển của Việt Nam và thế giới — đặt cội nguồn văn hóa Đất Việt
                  trong cuộc đối thoại rộng mở với tinh hoa nhân loại, trong đó một số tác phẩm nước
                  ngoài có cả không gian đọc và nghe song ngữ Việt – Anh đối chiếu từng đoạn. Dù là
                  khoa học, lịch sử, triết học hay chuyện kể thư giãn, mọi trang sách đều giữ chung
                  một chuẩn mực văn minh: trung thực với tri thức, nâng niu vẻ đẹp tiếng Việt, giàu
                  mỹ cảm, không giật gân hù dọa và không giáo điều áp đặt.
                </p>

                {/* Living Library Callout Band */}
                <div
                  style={{
                    backgroundColor: cardSurface,
                    border: cardBorder
                  }}
                  className="mt-5 rounded-[10px] px-4 py-3.5 sm:px-5 sm:py-4 text-[14.8px] sm:text-[15.6px] leading-[1.82]"
                >
                  <p className="m-0">
                    Đồi Mơ là một thư viện sống được chăm chút bền bỉ qua từng ngày: các tập thu âm
                    mới liên tục sáng đèn tại góc{' '}
                    <InlineEditorialLink href="/halls/moi-len-ke">Mới lên kệ</InlineEditorialLink>,
                    còn những bộ sách ghi dòng nhỏ <em>“Đang biên tập”</em> vẫn đang được đội ngũ
                    gọt giũa từng trang viết, bức tranh và nhịp đọc trước khi lần lượt ra mắt.
                  </p>
                </div>
              </section>

              {/* Delicate Wild Strawberry Blossom Watercolor Divider */}
              <div
                aria-hidden="true"
                className="my-7 flex items-center justify-center gap-3.5 select-none pointer-events-none"
              >
                <span
                  style={{
                    background: 'linear-gradient(90deg, transparent 0%, var(--accent-warm) 100%)'
                  }}
                  className="w-16 sm:w-24 h-[1px] opacity-35"
                />
                <img
                  src="/images/home/guide-spot-blossom.webp"
                  alt=""
                  decoding="async"
                  className="spot-watercolor h-[54px] sm:h-[62px] w-auto block"
                />
                <span
                  style={{
                    background: 'linear-gradient(90deg, var(--accent-warm) 0%, transparent 100%)'
                  }}
                  className="w-16 sm:w-24 h-[1px] opacity-35"
                />
              </div>

              {/* ============================================================
                  SECTION II — HÀNH TRÌNH CHO TỪNG ĐỘ TUỔI TRÊN CÙNG MỘT NGỌN ĐỒI
                 ============================================================ */}
              <section aria-labelledby="guide-sec-2" className="scroll-mt-24">
                <SectionChapterHeader
                  roman="II"
                  id="guide-sec-2"
                  title="Hành trình cho từng độ tuổi trên cùng một ngọn đồi"
                  isNight={isNight}
                />

                <p>
                  Đồng hành suốt quãng đời từ tuổi thơ bước sang niên thiếu và mở rộng tự nhiên tới
                  người lớn, mỗi chặng tuổi đều có thể tìm thấy điểm tựa tinh thần của riêng mình
                  (bạn có thể lọc nhanh theo lứa tuổi ngay trên từng kệ sách hoặc gõ tìm chủ đề
                  trong ô <em>Tìm kiếm</em> ở góc trên):
                </p>

                {/* Vertical Copper-Thread Growth Timeline */}
                <div className="relative mt-6 pl-4 sm:pl-6 space-y-3.5">
                  <span
                    aria-hidden="true"
                    style={{
                      background: isNight
                        ? 'linear-gradient(180deg, rgba(212,172,110,0.45) 0%, rgba(212,172,110,0.22) 85%, transparent 100%)'
                        : 'linear-gradient(180deg, rgba(158,123,67,0.45) 0%, rgba(158,123,67,0.22) 85%, transparent 100%)'
                    }}
                    className="absolute left-[5px] sm:left-[7px] top-3 bottom-3 w-[1px]"
                  />

                  {/* Age Band 1: 6–10 tuổi */}
                  <div
                    style={{ backgroundColor: cardSurface, border: cardBorder }}
                    className="relative rounded-[10px] p-4 sm:p-5"
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        border: '1.5px solid var(--accent-warm)'
                      }}
                      className="absolute -left-[15px] sm:-left-[21px] top-5 w-2.5 h-2.5 rounded-full"
                    />
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div
                        style={{ color: 'var(--accent-warm-text)' }}
                        className="inline-flex items-center gap-1.5 font-sans text-[12px] sm:text-[12.5px] font-semibold tracking-wide uppercase"
                      >
                        <AgeMilestoneIcon kind="seed" />
                        <span>6–10 tuổi · Khởi mở tuổi thơ</span>
                      </div>
                      <img
                        src="/images/home/guide-spot-frog.webp"
                        alt=""
                        aria-hidden="true"
                        decoding="async"
                        className="spot-watercolor w-[78px] sm:w-[92px] h-auto block -mt-1.5 -mr-4 sm:-mr-5 shrink-0 select-none pointer-events-none"
                      />
                    </div>
                    <p className="m-0 text-[15px] sm:text-[16px] leading-[1.85]">
                      Nuôi dưỡng trí tò mò đầu đời qua đồng thoại sinh học, chuyện kể căn bếp ấm áp
                      và bốn mùa quê hương gần gũi như{' '}
                      <InlineEditorialLink href="/books/lim-va-me-vacci" italic>
                        Lim và Vacci trong thế giới diệu kỳ
                      </InlineEditorialLink>
                      ,{' '}
                      <InlineEditorialLink href="/books/tieu-hat-de-thich-an-vung" italic>
                        Tiểu Hạt Dẻ Thích Ăn Vụng
                      </InlineEditorialLink>{' '}
                      hay{' '}
                      <InlineEditorialLink href="/books/den-long-ke-chuyen-dat-viet" italic>
                        Đèn Lồng Kể Chuyện Đất Việt
                      </InlineEditorialLink>
                      .
                    </p>
                  </div>

                  {/* Age Band 2: 9–14 tuổi */}
                  <div
                    style={{ backgroundColor: cardSurface, border: cardBorder }}
                    className="relative rounded-[10px] p-4 sm:p-5"
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        border: '1.5px solid var(--accent-warm)'
                      }}
                      className="absolute -left-[15px] sm:-left-[21px] top-5 w-2.5 h-2.5 rounded-full"
                    />
                    <div
                      style={{ color: 'var(--accent-warm-text)' }}
                      className="inline-flex items-center gap-1.5 font-sans text-[12px] sm:text-[12.5px] font-semibold tracking-wide uppercase mb-1.5"
                    >
                      <AgeMilestoneIcon kind="star" />
                      <span>9–14 tuổi · Tò mò và khám phá</span>
                    </div>
                    <p className="m-0 text-[15px] sm:text-[16px] leading-[1.85]">
                      Mở rộng chân trời ra bầu trời sao, lịch sử dân tộc, chiều sâu tiếng Việt,
                      những biến chuyển đầu tiên của tuổi đang lớn và các cuộc phiêu lưu kinh điển
                      qua{' '}
                      <InlineEditorialLink href="/books/nhung-ngon-den-ben-kia-bau-troi" italic>
                        Những Ngọn Đèn Bên Kia Bầu Trời
                      </InlineEditorialLink>
                      ,{' '}
                      <InlineEditorialLink href="/books/mua-cay-thay-la-moi" italic>
                        Mùa Cây Thay Lá Mới
                      </InlineEditorialLink>
                      ,{' '}
                      <InlineEditorialLink href="/books/hat-giong-trong-tung-tieng-noi" italic>
                        Hạt Giống Trong Từng Tiếng Nói
                      </InlineEditorialLink>
                      ,{' '}
                      <InlineEditorialLink href="/books/la-co-theu-sau-chu-vang" italic>
                        Lá Cờ Thêu Sáu Chữ Vàng
                      </InlineEditorialLink>{' '}
                      hay{' '}
                      <InlineEditorialLink href="/books/hai-van-dam-duoi-day-bien" italic>
                        Hai Vạn Dặm Dưới Đáy Biển
                      </InlineEditorialLink>
                      .
                    </p>
                  </div>

                  {/* Age Band 3: 14–18 tuổi */}
                  <div
                    style={{ backgroundColor: cardSurface, border: cardBorder }}
                    className="relative rounded-[10px] p-4 sm:p-5"
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        border: '1.5px solid var(--accent-warm)'
                      }}
                      className="absolute -left-[15px] sm:-left-[21px] top-5 w-2.5 h-2.5 rounded-full"
                    />
                    <div
                      style={{ color: 'var(--accent-warm-text)' }}
                      className="inline-flex items-center gap-1.5 font-sans text-[12px] sm:text-[12.5px] font-semibold tracking-wide uppercase mb-1.5"
                    >
                      <AgeMilestoneIcon kind="compass" />
                      <span>14–18 tuổi · Suy tư và hình thành chính kiến</span>
                    </div>
                    <p className="m-0 text-[15px] sm:text-[16px] leading-[1.85]">
                      Bước vào những cuộc đối thoại sâu sắc hơn về văn minh nhân loại, thế giới số,
                      luật lệ xã hội, tư duy phản biện và triết học nhân sinh cùng{' '}
                      <InlineEditorialLink href="/books/1001-chuyen-de-nghi" italic>
                        1001 Chuyện Để Nghĩ
                      </InlineEditorialLink>
                      ,{' '}
                      <InlineEditorialLink href="/books/giai-ma-cac-nen-van-minh" italic>
                        Giải Mã Các Nền Văn Minh
                      </InlineEditorialLink>
                      ,{' '}
                      <InlineEditorialLink href="/books/chiec-la-ban-giua-rung-thong-tin" italic>
                        Chiếc La Bàn Giữa Rừng Thông Tin
                      </InlineEditorialLink>{' '}
                      hay{' '}
                      <InlineEditorialLink href="/books/chiec-kinh-lup-cua-tri-oc" italic>
                        Bẫy Tư Duy &amp; Ngụy Biện
                      </InlineEditorialLink>
                      .
                    </p>
                  </div>

                  {/* Age Band 4: Cha mẹ và người trưởng thành */}
                  <div
                    style={{ backgroundColor: cardSurface, border: cardBorder }}
                    className="relative rounded-[10px] p-4 sm:p-5"
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        border: '1.5px solid var(--accent-warm)'
                      }}
                      className="absolute -left-[15px] sm:-left-[21px] top-5 w-2.5 h-2.5 rounded-full"
                    />
                    <div
                      style={{ color: 'var(--accent-warm-text)' }}
                      className="inline-flex items-center gap-1.5 font-sans text-[12px] sm:text-[12.5px] font-semibold tracking-wide uppercase mb-1.5"
                    >
                      <AgeMilestoneIcon kind="hearth" />
                      <span>Cha mẹ và người trưởng thành</span>
                    </div>
                    <p className="m-0 text-[15px] sm:text-[16px] leading-[1.85]">
                      Những trang văn chương kinh điển, huyền tích và khảo cứu văn hóa như{' '}
                      <InlineEditorialLink href="/books/den-khuya-doc-truyen-kinh-dien" italic>
                        Tuyển Tập Truyện Ngắn Kinh Điển
                      </InlineEditorialLink>
                      ,{' '}
                      <InlineEditorialLink href="/books/linh-nam-chich-quai" italic>
                        Lĩnh Nam Chích Quái
                      </InlineEditorialLink>{' '}
                      hay{' '}
                      <InlineEditorialLink href="/books/ba-ga-cung-thuyen" italic>
                        Ba Gã Cùng Thuyền
                      </InlineEditorialLink>{' '}
                      luôn đủ chiều sâu để người lớn tìm thấy sự đồng điệu khi ngồi nghe cùng con
                      hoặc tự giữ cho mình một khoảng tĩnh tại cuối ngày.
                    </p>
                  </div>
                </div>
              </section>

              {/* ============================================================
                  SECTION III — MỘT NẾP ĐỌC – NGHE VĂN MINH MỖI BUỔI TỐI
                 ============================================================ */}
              <section
                aria-labelledby="guide-sec-3"
                style={{ borderTop: sectionBorder }}
                className="mt-9 pt-8 scroll-mt-24"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <SectionChapterHeader
                      roman="III"
                      id="guide-sec-3"
                      title="Một nếp đọc – nghe văn minh mỗi buổi tối"
                      isNight={isNight}
                    />
                  </div>
                  <img
                    src="/images/home/guide-spot-moon.webp"
                    alt=""
                    aria-hidden="true"
                    decoding="async"
                    className="spot-watercolor w-[34px] sm:w-[40px] h-auto block shrink-0 mt-0.5 select-none pointer-events-none"
                  />
                </div>

                {/* Editorial Pull-Quote on Digital Civilization */}
                <blockquote
                  style={{
                    borderLeft: `2px solid ${quoteRailColor}`,
                    color: 'var(--text-primary)'
                  }}
                  className="my-4 pl-4 sm:pl-5 font-editorial italic text-[16px] sm:text-[17.5px] leading-[1.82]"
                >
                  Giữa thời đại số luôn tìm cách giữ ánh nhìn trên màn hình càng lâu càng tốt, Đồi
                  Mơ được chăm chút theo hướng ngược lại — đặt sự an yên, quyền riêng tư và giấc ngủ
                  lành của bạn đọc lên trước hết:
                </blockquote>

                {/* 3 Civilized Evening Ritual Rows */}
                <div className="mt-5 divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                  <div className="py-4 flex items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      style={{
                        border: cardBorder,
                        backgroundColor: pillSurface,
                        color: 'var(--accent-warm-text)'
                      }}
                      className="w-9 h-9 rounded-full shrink-0 inline-flex items-center justify-center mt-0.5"
                    >
                      <RitualMedallionIcon kind="door" />
                    </span>
                    <p className="m-0 text-[15px] sm:text-[16.2px] leading-[1.86]">
                      <strong>Mở cửa tự do, không quảng cáo, tôn trọng sự riêng tư:</strong> Bạn và
                      gia đình bước thẳng vào nghe mà không cần tạo tài khoản, không bị quảng cáo
                      cắt ngang và không bị theo dõi dữ liệu cá nhân; thiết bị vẫn tự nhớ vị trí
                      đang nghe dở cùng danh sách <em>Đã lưu</em> cho buổi tối hôm sau.
                    </p>
                  </div>

                  <div
                    style={{ borderTop: sectionBorder }}
                    className="py-4 flex items-start gap-3.5"
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        border: cardBorder,
                        backgroundColor: pillSurface,
                        color: 'var(--accent-warm-text)'
                      }}
                      className="w-9 h-9 rounded-full shrink-0 inline-flex items-center justify-center mt-0.5"
                    >
                      <RitualMedallionIcon kind="listen" />
                    </span>
                    <p className="m-0 text-[15px] sm:text-[16.2px] leading-[1.86]">
                      <strong>Nghe khi màn hình đã khép, hoặc đọc chậm như sách in:</strong> Chỉ một
                      chạm phát từ Không gian chung hay mục lục bộ sách là bạn có thể tắt màn hình
                      điện thoại để lắng nghe trọn vẹn; khi muốn tự đọc chậm rãi, mỗi tập đều có
                      trang chữ liền mạch kèm tranh minh họa khổ dọc (và chuyển đổi linh hoạt Việt –
                      Anh ở các tập song ngữ).
                    </p>
                  </div>

                  <div
                    style={{ borderTop: sectionBorder }}
                    className="py-4 flex items-start gap-3.5"
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        border: cardBorder,
                        backgroundColor: pillSurface,
                        color: 'var(--accent-warm-text)'
                      }}
                      className="w-9 h-9 rounded-full shrink-0 inline-flex items-center justify-center mt-0.5"
                    >
                      <RitualMedallionIcon kind="moon" />
                    </span>
                    <p className="m-0 text-[15px] sm:text-[16.2px] leading-[1.86]">
                      <strong>Nhịp nghỉ vừa vặn và “Hết tập dừng êm”:</strong> Bạn có thể chọn chất
                      giọng đọc hợp tai, điều chỉnh tốc độ, hẹn giờ tắt hoặc chọn trước vài tập bỏ
                      vào <em>Giỏ sách tối nay</em>. Mặc định mỗi câu chuyện luôn khép lại trọn vẹn
                      và tự dừng êm ái trong sắc <em>Đêm ấm</em> dịu mắt — đủ đầy cho một nghi thức
                      tinh thần đẹp đẽ trước khi chìm vào giấc ngủ.
                    </p>
                  </div>
                </div>
              </section>

              {/* Footer Actions */}
              <div
                style={{ borderTop: sectionBorder }}
                className="mt-8 pt-6 flex flex-wrap items-center justify-center sm:justify-start gap-2.5 sm:gap-3 font-sans"
              >
                <button
                  type="button"
                  onClick={navigateToFoyer}
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary-fg)',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="h-10 px-5 rounded-full text-xs sm:text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm transition hover:brightness-105 active:scale-[0.98] cursor-pointer"
                >
                  <span>Bước vào Không gian chung</span>
                  <ChevronRightIcon size={14} strokeWidth={1.85} />
                </button>

                <Link
                  href="/cabinets"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="h-10 px-5 rounded-full text-xs sm:text-[13px] font-medium inline-flex items-center justify-center transition hover:opacity-90 active:scale-[0.98]"
                >
                  Khám phá 8 Kệ sách
                </Link>

                <Link
                  href="/gioi-thieu"
                  style={{ color: 'var(--accent-warm-text)' }}
                  className="h-10 px-3 text-xs sm:text-[13px] font-medium inline-flex items-center justify-center hover:underline underline-offset-4"
                >
                  ← Về Lá thư Đồi Mơ
                </Link>
              </div>
            </div>
          </div>
        </article>

        <DreamHillMistyHorizon isNight={isNight} />
      </div>
    </div>
  );
}
