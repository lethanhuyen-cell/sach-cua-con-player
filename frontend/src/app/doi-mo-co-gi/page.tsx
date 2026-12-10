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

function EngravedCompassCrest() {
  return (
    <span
      aria-hidden="true"
      style={{
        border: '1px solid var(--accent-warm)',
        color: 'var(--accent-warm)'
      }}
      className="w-10 h-10 sm:w-11 sm:h-11 rounded-full inline-flex items-center justify-center opacity-85"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 5.2C10.1 4.1 7.2 4 4.3 5V18.6C7.2 17.6 10.1 17.7 12 18.8M12 5.2C13.9 4.1 16.8 4 19.7 5V18.6C16.8 17.6 13.9 17.7 12 18.8M12 5.2V18.8"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7.2 8.6H9.6M7.2 11.6H9.6M14.4 8.6H16.8M14.4 11.6H16.8"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function CopperDiamondRule({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center gap-3 ${className}`}>
      <span
        style={{ backgroundColor: 'var(--accent-warm)' }}
        className="w-10 sm:w-12 h-[1px] block opacity-55"
      />
      <svg width="7" height="7" viewBox="0 0 8 8" fill="none">
        <path d="M4 0.6L7.4 4L4 7.4L0.6 4L4 0.6Z" fill="var(--accent-warm)" />
      </svg>
      <span
        style={{ backgroundColor: 'var(--accent-warm)' }}
        className="w-10 sm:w-12 h-[1px] block opacity-55"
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
        textDecorationColor: 'rgba(158, 123, 67, 0.38)'
      }}
      className={`underline underline-offset-[3px] decoration-[1px] hover:opacity-85 transition-opacity ${
        italic ? 'italic' : 'font-medium'
      }`}
    >
      {children}
    </Link>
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
    ? '1px solid rgba(212, 172, 110, 0.16)'
    : '1px solid rgba(158, 123, 67, 0.16)';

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

      <div
        style={{ background: unifiedCanvasBackground }}
        className="relative flex-1 overflow-hidden flex flex-col justify-between transition-colors duration-300"
      >
        <CottonPaperGrain isNight={isNight} />
        <TopSkyLineArt isNight={isNight} />

        <article
          aria-labelledby="guide-title"
          className="relative z-10 w-full max-w-[760px] mx-auto px-3.5 sm:px-6 pt-6 sm:pt-12 pb-6"
        >
          <div
            ref={sheetReveal.ref}
            className={`broadside-sheet relative rounded-[12px] px-6 py-8 sm:px-14 sm:py-14 md:px-[72px] md:py-16 emag-reveal ${
              sheetReveal.visible ? 'is-visible' : ''
            }`}
          >
            <BroadsideCornerMarks />

            {/* Subtle back link to the letter */}
            <div className="mb-5">
              <Link
                href="/gioi-thieu"
                style={{ color: 'var(--accent-warm-text)' }}
                className="inline-flex items-center gap-1 text-xs font-medium hover:underline underline-offset-4"
              >
                <ChevronLeftIcon size={13} strokeWidth={1.8} />
                <span>Lá thư từ Đồi Mơ</span>
              </Link>
            </div>

            <header className="flex flex-col items-center text-center">
              <EngravedCompassCrest />
              <p
                style={{ color: 'var(--accent-warm-text)' }}
                className="vn-eyebrow tracking-[0.17em] mt-3"
              >
                KHÔNG GIAN THƯ PHÒNG · DREAM HILL LIBRARY
              </p>
              <h1
                id="guide-title"
                style={{ color: 'var(--text-primary)' }}
                className="font-masthead-display font-bold text-[26px] sm:text-[34px] md:text-[38px] leading-[1.34] mt-2.5 tracking-tight"
              >
                Đồi Mơ có gì?
              </h1>
              <p
                style={{ color: 'var(--text-secondary)' }}
                className="font-editorial italic text-[15px] sm:text-[16.5px] leading-[1.72] max-w-[520px] mt-2.5"
              >
                Bức tranh khái quát về thế giới tri thức trong tám kệ sách, hành trình đồng hành
                cùng từng độ tuổi và nếp đọc – nghe văn minh mỗi tối tại Đồi Mơ.
              </p>
              <CopperDiamondRule className="mt-4 mb-8" />
            </header>

            <div
              style={{ color: 'var(--text-primary)' }}
              className="max-w-[590px] mx-auto story-prose text-[15.6px] sm:text-[16.8px] leading-[1.9] sm:leading-[1.94]"
            >
              {/* SECTION I */}
              <section aria-labelledby="guide-sec-1">
                <h2
                  id="guide-sec-1"
                  style={{ color: 'var(--accent-warm-text)' }}
                  className="font-masthead-display font-bold text-[19px] sm:text-[21px] leading-[1.45] mb-3"
                >
                  1. Tầm nhìn bao quát trong tám kệ sách
                </h2>

                <p>
                  Đồi Mơ không được làm ra như một kho truyện kể ngẫu nhiên, mà được quy hoạch thành
                  một chỉnh thể tri thức và tâm hồn toàn diện — bao quát những nền tảng cốt lõi mà
                  một con người cần bồi đắp từ thuở thiếu thời đến khi trưởng thành. Bước qua Không
                  gian chung vào <InlineEditorialLink href="/cabinets">Tủ sách</InlineEditorialLink>
                  , bạn đọc sẽ đi qua tám kệ sách lớn:{' '}
                  <InlineEditorialLink href="/halls/thien-nhien-vu-tru">
                    Thiên nhiên &amp; Vũ trụ
                  </InlineEditorialLink>
                  ,{' '}
                  <InlineEditorialLink href="/halls/dong-chay-nhan-loai">
                    Dòng chảy Nhân loại
                  </InlineEditorialLink>
                  ,{' '}
                  <InlineEditorialLink href="/halls/the-gioi-hom-nay">
                    Thế giới Hôm nay
                  </InlineEditorialLink>
                  ,{' '}
                  <InlineEditorialLink href="/halls/hieu-minh-truong-thanh">
                    Hiểu mình &amp; Trưởng thành
                  </InlineEditorialLink>
                  ,{' '}
                  <InlineEditorialLink href="/halls/doi-song-thuc-hanh">
                    Đời sống &amp; Thực hành
                  </InlineEditorialLink>
                  ,{' '}
                  <InlineEditorialLink href="/halls/tu-duy-triet-hoc">
                    Tư duy &amp; Triết học
                  </InlineEditorialLink>
                  ,{' '}
                  <InlineEditorialLink href="/halls/van-chuong-nghe-thuat">
                    Văn chương &amp; Nghệ thuật
                  </InlineEditorialLink>{' '}
                  và{' '}
                  <InlineEditorialLink href="/halls/giai-tri-ky-thu">
                    Giải trí &amp; Kỳ thú
                  </InlineEditorialLink>
                  .
                </p>

                <p className="mt-4">
                  Ở đó, những bộ sách nguyên bản được Đồi Mơ biên khảo nghiêm cẩn đứng cạnh những
                  tác phẩm kinh điển của Việt Nam và thế giới — đặt cội nguồn văn hóa Đất Việt
                  trong cuộc đối thoại rộng mở với tinh hoa nhân loại, trong đó một số tác phẩm nước
                  ngoài có cả không gian đọc và nghe song ngữ Việt – Anh đối chiếu từng đoạn. Dù là
                  khoa học, lịch sử, triết học hay chuyện kể thư giãn, mọi trang sách đều giữ chung
                  một chuẩn mực văn minh: trung thực với tri thức, nâng niu vẻ đẹp tiếng Việt, giàu
                  mỹ cảm, không giật gân hù dọa và không giáo điều áp đặt.
                </p>

                <p className="mt-4">
                  Đồi Mơ là một thư viện sống được chăm chút bền bỉ qua từng ngày: các tập thu âm
                  mới liên tục sáng đèn tại góc{' '}
                  <InlineEditorialLink href="/halls/moi-len-ke">Mới lên kệ</InlineEditorialLink>,
                  còn những bộ sách ghi dòng nhỏ <em>“Đang biên tập”</em> vẫn đang được đội ngũ gọt
                  giũa từng trang viết, bức tranh và nhịp đọc trước khi lần lượt ra mắt.
                </p>
              </section>

              {/* SECTION II */}
              <section
                aria-labelledby="guide-sec-2"
                style={{ borderTop: sectionBorder }}
                className="mt-8 pt-7"
              >
                <h2
                  id="guide-sec-2"
                  style={{ color: 'var(--accent-warm-text)' }}
                  className="font-masthead-display font-bold text-[19px] sm:text-[21px] leading-[1.45] mb-3"
                >
                  2. Hành trình cho từng độ tuổi trên cùng một ngọn đồi
                </h2>

                <p>
                  Đồng hành suốt quãng đời từ tuổi thơ bước sang niên thiếu và mở rộng tự nhiên tới
                  người lớn, mỗi chặng tuổi đều có thể tìm thấy điểm tựa tinh thần của riêng mình
                  (bạn có thể lọc nhanh theo lứa tuổi ngay trên từng kệ sách hoặc gõ tìm chủ đề
                  trong ô <em>Tìm kiếm</em> ở góc trên):
                </p>

                <p className="mt-4">
                  <strong>6–10 tuổi (Khởi mở tuổi thơ):</strong> Nuôi dưỡng trí tò mò đầu đời qua
                  đồng thoại sinh học, chuyện kể căn bếp ấm áp và bốn mùa quê hương gần gũi như{' '}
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

                <p className="mt-3.5">
                  <strong>9–14 tuổi (Tò mò và khám phá):</strong> Mở rộng chân trời ra bầu trời sao,
                  lịch sử dân tộc, chiều sâu tiếng Việt, những biến chuyển đầu tiên của tuổi đang
                  lớn và các cuộc phiêu lưu kinh điển qua{' '}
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

                <p className="mt-3.5">
                  <strong>14–18 tuổi (Suy tư và hình thành chính kiến):</strong> Bước vào những cuộc
                  đối thoại sâu sắc hơn về văn minh nhân loại, thế giới số, luật lệ xã hội, tư duy
                  phản biện và triết học nhân sinh cùng{' '}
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

                <p className="mt-3.5">
                  <strong>Cha mẹ và người trưởng thành:</strong> Những trang văn chương kinh điển,
                  huyền tích và khảo cứu văn hóa như{' '}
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
                  luôn đủ chiều sâu để người lớn tìm thấy sự đồng điệu khi ngồi nghe cùng con hoặc
                  tự giữ cho mình một khoảng tĩnh tại cuối ngày.
                </p>
              </section>

              {/* SECTION III */}
              <section
                aria-labelledby="guide-sec-3"
                style={{ borderTop: sectionBorder }}
                className="mt-8 pt-7"
              >
                <h2
                  id="guide-sec-3"
                  style={{ color: 'var(--accent-warm-text)' }}
                  className="font-masthead-display font-bold text-[19px] sm:text-[21px] leading-[1.45] mb-3"
                >
                  3. Một nếp đọc – nghe văn minh mỗi buổi tối
                </h2>

                <p>
                  Giữa thời đại số luôn tìm cách giữ ánh nhìn trên màn hình càng lâu càng tốt, Đồi
                  Mơ được chăm chút theo hướng ngược lại — đặt sự an yên, quyền riêng tư và giấc
                  ngủ lành của bạn đọc lên trước hết:
                </p>

                <p className="mt-4">
                  <strong>Mở cửa tự do, không quảng cáo, tôn trọng sự riêng tư:</strong> Bạn và gia
                  đình bước thẳng vào nghe mà không cần tạo tài khoản, không bị quảng cáo cắt ngang
                  và không bị theo dõi dữ liệu cá nhân; thiết bị vẫn tự nhớ vị trí đang nghe dở
                  cùng danh sách <em>Đã lưu</em> cho buổi tối hôm sau.
                </p>

                <p className="mt-3.5">
                  <strong>Nghe khi màn hình đã khép, hoặc đọc chậm như sách in:</strong> Chỉ một
                  chạm phát từ Không gian chung hay mục lục bộ sách là bạn có thể tắt màn hình điện
                  thoại để lắng nghe trọn vẹn; khi muốn tự đọc chậm rãi, mỗi tập đều có trang chữ
                  liền mạch kèm tranh minh họa khổ dọc (và chuyển đổi linh hoạt Việt – Anh ở các
                  tập song ngữ).
                </p>

                <p className="mt-3.5">
                  <strong>Nhịp nghỉ vừa vặn và “Hết tập dừng êm”:</strong> Bạn có thể chọn chất
                  giọng đọc hợp tai, điều chỉnh tốc độ, hẹn giờ tắt hoặc chọn trước vài tập bỏ vào{' '}
                  <em>Giỏ sách tối nay</em>. Mặc định mỗi câu chuyện luôn khép lại trọn vẹn và tự
                  dừng êm ái trong sắc <em>Đêm ấm</em> dịu mắt — đủ đầy cho một nghi thức tinh thần
                  đẹp đẽ trước khi chìm vào giấc ngủ.
                </p>
              </section>

              {/* Footer Actions */}
              <div
                style={{ borderTop: sectionBorder }}
                className="mt-9 pt-6 flex flex-wrap items-center justify-center sm:justify-start gap-2.5 sm:gap-3"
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
