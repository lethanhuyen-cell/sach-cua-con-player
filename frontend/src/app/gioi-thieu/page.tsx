'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { LibraryMasthead } from '@/components/layout/LibraryMasthead';
import {
  BasketIcon,
  BookmarkIcon,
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
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

function EngravedCrest() {
  return (
    <span
      aria-hidden="true"
      style={{
        border: '1px solid var(--accent-warm)',
        color: 'var(--accent-warm)'
      }}
      className="w-11 h-11 rounded-full inline-flex items-center justify-center opacity-85"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M9.1 4.1A3.1 3.1 0 1 0 12.6 7.6A2.45 2.45 0 0 1 9.1 4.1Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16.5 4.2V6.6M15.3 5.4H17.7"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M3.5 13.4C6.4 10.7 10.1 10.3 13.4 11.7C15.9 12.7 18.3 12.6 20.5 11.6"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M12 14.3C10.2 13.3 7.4 13.2 4.6 14.1V19.4C7.4 18.5 10.2 18.6 12 19.7M12 14.3C13.8 13.3 16.6 13.2 19.4 14.1V19.4C16.6 18.5 13.8 18.6 12 19.7M12 14.3V19.7"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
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
      <filter id={`cotton-grain-${filterId}`}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.78"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#cotton-grain-${filterId})`} />
    </svg>
  );
}

function TopSkyLineArt({ isNight }: { isNight: boolean }) {
  const glowColor = isNight ? 'rgba(212, 172, 110, 0.14)' : 'rgba(212, 172, 110, 0.20)';
  const stroke = isNight ? 'rgba(223, 185, 126, 0.24)' : 'rgba(158, 123, 67, 0.24)';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[360px] overflow-hidden"
    >
      <div
        style={{
          background: `radial-gradient(ellipse 70% 280px at 50% 0%, ${glowColor}, transparent 76%)`
        }}
        className="absolute inset-0"
      />
      <svg
        className="w-full h-[220px] opacity-[0.18]"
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

      {/* Corner delicate 4-point evening stars */}
      <svg
        className="absolute top-6 left-[8%] w-4 h-4 opacity-[0.22]"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path d="M12 2V22M2 12H22" stroke="var(--accent-warm)" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      <svg
        className="absolute top-14 left-[15%] w-2.5 h-2.5 opacity-[0.18]"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path d="M12 3V21M3 12H21" stroke="var(--accent-warm)" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <svg
        className="absolute top-8 right-[10%] w-4 h-4 opacity-[0.22]"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path d="M12 2V22M2 12H22" stroke="var(--accent-warm)" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      <svg
        className="absolute top-16 right-[18%] w-2.5 h-2.5 opacity-[0.18]"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path d="M12 3V21M3 12H21" stroke="var(--accent-warm)" strokeWidth="1.4" strokeLinecap="round" />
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
      className="relative w-full h-[140px] sm:h-[185px] -mt-6 pointer-events-none select-none overflow-hidden"
    >
      {/* 4-Plane Atmospheric Misty Hills */}
      <svg
        className="w-full h-full block"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <linearGradient id={`hill-1-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stops.h1Top} />
            <stop offset="100%" stopColor={stops.h1Bot} />
          </linearGradient>
          <linearGradient id={`hill-2-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stops.h2Top} />
            <stop offset="100%" stopColor={stops.h2Bot} />
          </linearGradient>
          <linearGradient id={`hill-3-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stops.h3Top} />
            <stop offset="100%" stopColor={stops.h3Bot} />
          </linearGradient>
          <linearGradient id={`hill-4-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stops.h4Top} />
            <stop offset="100%" stopColor={stops.h4Bot} />
          </linearGradient>
        </defs>

        {/* Plane 1 — Distant mist ridge */}
        <path
          d="M0 128C220 92 430 68 710 82C990 96 1210 62 1440 94V220H0V128Z"
          fill={`url(#hill-1-${uid})`}
        />
        {/* Plane 2 — Rolling midground hill */}
        <path
          d="M0 144C280 112 500 132 760 104C1020 76 1230 114 1440 128V220H0V144Z"
          fill={`url(#hill-2-${uid})`}
        />
        {/* Plane 3 — Central Dream Hill crest */}
        <path
          d="M0 168C260 146 490 104 720 104C950 104 1180 148 1440 162V220H0V168Z"
          fill={`url(#hill-3-${uid})`}
        />
        <path
          d="M180 156C390 136 560 104 720 104C880 104 1050 136 1260 156"
          stroke={stops.ridgeLine}
          strokeWidth="1"
        />
        {/* Plane 4 — Foreground calm slope */}
        <path
          d="M0 184C310 162 560 174 840 154C1120 134 1280 166 1440 174V220H0V184Z"
          fill={`url(#hill-4-${uid})`}
        />
      </svg>

      {/* Unstretched centered lantern glow on the hill crest */}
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

      {/* Gentle fireflies at dusk/night */}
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

export default function AboutDreamHillPage() {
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
          UNIFIED ATMOSPHERIC BROADSIDE CANVAS (NỀN ĐỒNG NHẤT TỪ ĐỈNH ĐẾN CHÂN)
         ==================================================================== */}
      <div
        style={{ background: unifiedCanvasBackground }}
        className="relative flex-1 overflow-hidden flex flex-col justify-between transition-colors duration-300"
      >
        <CottonPaperGrain isNight={isNight} />
        <TopSkyLineArt isNight={isNight} />

        {/* Single Unbroken Literary Stream */}
        <article
          aria-labelledby="about-letter-title"
          className="relative z-10 w-full max-w-[760px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-6"
        >
          <div
            ref={sheetReveal.ref}
            className={`broadside-sheet relative rounded-[12px] px-6 py-9 sm:px-14 sm:py-14 md:px-[76px] md:py-16 emag-reveal ${
              sheetReveal.visible ? 'is-visible' : ''
            }`}
          >
            <BroadsideCornerMarks />

            {/* Masthead / Broadside Title Cluster */}
            <header className="flex flex-col items-center text-center">
              <EngravedCrest />
              <p
                style={{ color: 'var(--accent-warm-text)' }}
                className="vn-eyebrow tracking-[0.18em] mt-3"
              >
                LÁ THƯ TỪ ĐỒI MƠ · DREAM HILL LIBRARY
              </p>
              <h1
                id="about-letter-title"
                style={{ color: 'var(--text-primary)' }}
                className="font-masthead-display font-bold text-[26px] sm:text-[33px] md:text-[37px] leading-[1.34] editorial-balance mt-2.5 tracking-tight"
              >
                Ngọn đồi nhỏ của những giấc mơ
              </h1>
              <CopperDiamondRule className="mt-4 mb-8" />
            </header>

            {/* Unbroken Letter Body */}
            <div className="max-w-[590px] mx-auto">
              <p
                style={{ color: 'var(--accent-warm-text)', lineHeight: 1.65 }}
                className="font-editorial italic text-[16.5px] sm:text-[18px] mb-5"
              >
                Bạn đọc thân mến,
              </p>

              <div
                style={{ color: 'var(--text-primary)' }}
                className="story-prose text-[16px] sm:text-[17px] leading-[1.94] space-y-5"
              >
                <p className="text-[17px] sm:text-[18.5px] leading-[1.9] letter-drop-cap">Mỗi giấc mơ thời thơ ấu đều cần một khoảng đồi cao và yên tĩnh để phóng tầm mắt ra thế giới. Thư viện đọc và nghe nhỏ bé Đồi Mơ (<em>Dream Hill Library</em>) đã ra đời từ hình ảnh giản dị ấy.</p>

                <p>
                  Được khởi dựng từ tình yêu dành cho tuổi thơ và khát vọng về một nền giáo dục
                  khai phóng, Đồi Mơ mong muốn trở thành một không gian tinh thần giàu tri thức,
                  đẹp đẽ về thẩm mỹ, sâu sắc về tư tưởng và rộng mở trước những khác biệt. Nơi trí
                  tò mò được nâng niu, trí tưởng tượng không có biên giới, những câu hỏi được trân
                  trọng không kém những câu trả lời, và sự trưởng thành không bị đo bằng những khuôn
                  mẫu có sẵn.
                </p>

                <p>
                  Bên trong thư viện Đồi Mơ, bên cạnh những bộ sách nguyên bản được biên soạn cẩn
                  trọng từ nguồn tư liệu xác thực là những tác phẩm kinh điển và các dòng sách quý
                  của Việt Nam cùng thế giới mà chúng tôi chọn lọc để giới thiệu. Từng câu chữ,
                  từng nhịp đọc đều được chăm chút chậm rãi bằng lòng yêu tiếng Việt — mong sao đủ
                  trong trẻo với tuổi lên tám, đủ suy tư cho tuổi mười lăm, mười tám, và đủ gần gũi
                  để cha mẹ có thể ngồi nghe cùng con.
                </p>

                <p>
                  Khi ngày dài khép lại và màn hình đã tắt, Đồi Mơ chỉ mong là một góc nhỏ khẽ
                  sáng đèn lúc cuối ngày — bầu bạn mười lăm phút thảnh thơi rồi dừng lại êm ái để
                  trả về cho bạn giấc ngủ lành.
                </p>

                <p>
                  Đồi Mơ tin rằng những điều đẹp đẽ được gieo vào tâm trí trong những năm tháng đầu
                  đời có thể âm thầm làm nên tầm vóc tinh thần của một con người, có chiều sâu hiểu
                  biết, có năng lực cảm nhận cái đẹp, có sự độc lập trong tư tưởng và lòng thiết
                  tha với thế giới mình đang sống.
                </p>
              </div>

              {/* Breath pause & Poetic Closing */}
              <div
                aria-hidden="true"
                style={{ backgroundColor: 'var(--accent-warm)' }}
                className="w-10 h-[1px] my-6 opacity-55"
              />

              <p
                style={{ color: 'var(--text-primary)' }}
                className="font-editorial italic text-[17px] sm:text-[18.5px] leading-[1.86]"
              >
                Mỗi đêm, một trang sách, một câu chuyện, một chân trời mới. Để từ ngọn đồi nhỏ bé
                ấy, những giấc mơ có thể đi xa hơn rất nhiều nơi chúng đã bắt đầu...
              </p>

              {/* Benediction, Signature & Quiet Entry */}
              <p
                style={{ color: 'var(--text-secondary)', lineHeight: 1.65 }}
                className="font-editorial italic text-[15px] sm:text-[15.5px] mt-8"
              >
                Chúc bạn những buổi tối thật bình yên,
              </p>

              <p
                style={{ color: 'var(--accent-warm-text)', lineHeight: 1.45 }}
                className="font-masthead-display font-bold text-[19px] sm:text-[21px] mt-2 tracking-wide"
              >
                Thư viện Đồi Mơ
              </p>
              <p
                style={{ color: 'var(--text-secondary)' }}
                className="font-editorial italic text-xs mt-0.5"
              >
                Dream Hill Library
              </p>

              <div
                style={{
                  borderTop: isNight
                    ? '1px solid rgba(212, 172, 110, 0.18)'
                    : '1px solid rgba(158, 123, 67, 0.18)'
                }}
                className="mt-8 pt-6 flex flex-wrap items-center justify-center sm:justify-start gap-3"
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
              </div>
            </div>
          </div>
        </article>

        {/* Bottom 4-Plane Atmospheric Misty Horizon */}
        <DreamHillMistyHorizon isNight={isNight} />
      </div>
    </div>
  );
}
