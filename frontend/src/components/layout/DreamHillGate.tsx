'use client';

import React, { useMemo, useState } from 'react';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import {
  FestiveSnowfallOverlay,
  HollySprigOrnament,
  NoelWreathBadge,
  SnowCrystalMotif
} from '@/components/ui/FestiveWinterTouches';
import { ChevronRightIcon, MoonIcon, PlayIcon, SunIcon } from '@/components/ui/Icons';
import { isEpisodeReadingOnly } from '@/lib/presets';
import { useFestiveSeason } from '@/lib/seasonal';

/**
 * LỚP 1: CỔNG ĐỒI MƠ (Full-bleed 100vw × 100dvh)
 * Luôn đón tất cả bạn đọc và phụ huynh tại Cổng trước khi bước vào Sảnh (Không gian chung)
 * mỗi khi mở trang Web hoặc khởi chạy Ứng dụng (PWA).
 */
export function DreamHillGate() {
  const {
    isHydrated,
    isNight,
    toggleNight,
    playEpisode,
    continueItems,
    enterLibraryFromGate
  } = useLibraryPlayer();

  const [isOpeningGate, setIsOpeningGate] = useState(false);
  const festive = useFestiveSeason();

  const primaryAudioResume = useMemo(
    () =>
      continueItems.find((item) => item.mode === 'audio' && !isEpisodeReadingOnly(item.episode)) ||
      null,
    [continueItems]
  );

  const handleOpenGate = () => {
    if (isOpeningGate) return;
    setIsOpeningGate(true);
    setTimeout(() => {
      enterLibraryFromGate();
      setIsOpeningGate(false);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    }, 480);
  };

  const gateArtSrc = festive.isActive
    ? isNight
      ? festive.gateArt.night
      : festive.gateArt.day
    : isNight
      ? '/images/home/doi-mo-night.jpg'
      : '/images/home/doi-mo-day.jpg';

  return (
    <div
      className={`relative w-full h-[100dvh] max-h-[100dvh] overflow-hidden select-none bg-[#101612] transition-all duration-500 ${
        isOpeningGate ? 'opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
      }`}
    >
      {/* Chỉ tải đúng 1 bức tranh Cổng (Ngày/Đêm × Thường nhật/Lễ hội) ngay khi Hydrate để không chớp ảnh ban ngày lúc ban đêm */}
      {isHydrated && (
        <>
          {/* Ambient full-bleed watercolor wash on widescreen Desktop so full vertical scene never crops canopy or signpost */}
          <img
            src={gateArtSrc}
            alt=""
            aria-hidden="true"
            className="hidden lg:block absolute inset-0 w-full h-full object-cover object-center scale-110 blur-2xl opacity-80 pointer-events-none select-none"
          />

          <div className="relative w-full h-full flex items-center justify-center">
            <img
              src={gateArtSrc}
              alt="Thư viện Đồi Mơ"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover object-[47%_50%] sm:object-[50%_50%] lg:w-[min(100vw,100dvh)] lg:object-[50%_52%] block select-none lg:[mask-image:linear-gradient(90deg,transparent_0%,black_10%,black_90%,transparent_100%)] lg:[-webkit-mask-image:linear-gradient(90deg,transparent_0%,black_10%,black_90%,transparent_100%)]"
            />
          </div>
        </>
      )}

      {/* Subtle Top Vignette for Day/Night Toggle Clarity */}
      <div
        aria-hidden="true"
        style={{
          background: 'linear-gradient(180deg, rgba(10,14,11,0.34) 0%, rgba(10,14,11,0) 100%)'
        }}
        className="absolute inset-x-0 top-0 h-24 pointer-events-none"
      />

      <button
        type="button"
        onClick={toggleNight}
        aria-label={isNight ? 'Giao diện ban ngày' : 'Giao diện ban đêm'}
        style={{
          backgroundColor: 'rgba(18, 24, 20, 0.52)',
          border: '1px solid rgba(248, 245, 238, 0.30)',
          color: '#F8F5EE'
        }}
        className="w-9 h-9 md:w-10 md:h-10 rounded-full backdrop-blur-md flex items-center justify-center absolute top-[max(14px,env(safe-area-inset-top))] right-4 md:top-5 md:right-6 z-20 shadow-sm transition hover:scale-105 cursor-pointer"
      >
        {isNight ? (
          <SunIcon size={18} strokeWidth={1.85} />
        ) : (
          <MoonIcon size={18} strokeWidth={1.85} />
        )}
      </button>

      {isHydrated && festive.isActive && (
        <button
          type="button"
          onClick={festive.toggleSnow}
          aria-pressed={festive.snowEnabled}
          aria-label={festive.snowEnabled ? 'Tắt hiệu ứng tuyết rơi' : 'Bật hiệu ứng tuyết rơi'}
          style={{
            backgroundColor: 'rgba(18, 24, 20, 0.56)',
            border: '1px solid rgba(242, 210, 139, 0.38)',
            color: festive.snowEnabled ? '#F7DF9C' : 'rgba(248, 245, 238, 0.65)'
          }}
          className="h-9 md:h-10 px-3 rounded-full backdrop-blur-md inline-flex items-center gap-1.5 text-xs font-medium absolute top-[max(14px,env(safe-area-inset-top))] left-4 md:top-5 md:left-6 z-20 shadow-sm transition hover:scale-105 cursor-pointer"
        >
          <SnowCrystalMotif size={13} />
          <span>{festive.snowEnabled ? 'Tuyết rơi' : 'Tuyết: Tắt'}</span>
        </button>
      )}

      {isHydrated && festive.isActive && festive.snowEnabled && (
        <FestiveSnowfallOverlay variant="gate" />
      )}

      {isHydrated && isNight && (
        <>
          <div
            aria-hidden="true"
            style={{ backgroundColor: '#F3D289' }}
            className="firefly-dot absolute bottom-[34%] left-[28%] w-1.5 h-1.5 rounded-full"
          />
          <div
            aria-hidden="true"
            style={{ backgroundColor: '#F3D289', animationDelay: '2.1s' }}
            className="firefly-dot absolute bottom-[39%] right-[24%] w-1.5 h-1.5 rounded-full"
          />
        </>
      )}

      {/* Bottom 1/3 Cinematic Scrim + Centered Title, Subtitle & "Mời vào!" CTA */}
      <div
        style={{
          background:
            'linear-gradient(180deg, rgba(10,14,11,0) 0%, rgba(10,14,11,0.58) 44%, rgba(9,13,10,0.90) 100%)'
        }}
        className="absolute inset-x-0 bottom-0 pt-16 md:pt-20 pb-[max(24px,calc(env(safe-area-inset-bottom)+16px))] md:pb-9 px-6 flex flex-col items-center text-center z-10"
      >
        {isHydrated && festive.isActive && (
          <div
            style={{
              background:
                'linear-gradient(135deg, rgba(132, 38, 30, 0.72) 0%, rgba(22, 38, 28, 0.82) 55%, rgba(110, 78, 30, 0.72) 100%)',
              border: '1px solid rgba(244, 212, 138, 0.55)',
              color: '#FCF3DF'
            }}
            className="mb-2.5 px-3.5 py-1.5 rounded-full backdrop-blur-md inline-flex items-center gap-2 shadow-[0_4px_16px_rgba(0,0,0,0.35)]"
          >
            <NoelWreathBadge size={17} />
            <span
              className="text-[12px] sm:text-[13px] font-editorial italic font-medium tracking-wide"
              style={{ lineHeight: 1.48 }}
            >
              {festive.gateBadgeText}
            </span>
            <HollySprigOrnament size={15} surface="gate" />
          </div>
        )}

        <h1 className="text-[24px] sm:text-[28px] md:text-[34px] font-bold font-editorial text-[#F8F5EE] leading-snug tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
          Thư viện Đồi Mơ
        </h1>
        <p className="text-[13px] sm:text-[14px] md:text-[15.5px] mt-1 text-[#EFE9DC]/90 font-medium tracking-wide drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)]">
          Thư viện nghe và đọc trước giờ đi ngủ
        </p>

        <button
          type="button"
          onClick={handleOpenGate}
          style={{
            backgroundColor: '#354F3E',
            color: '#F8F5EE',
            border: '1px solid rgba(248, 245, 238, 0.32)'
          }}
          className="mt-4 md:mt-5 h-[42px] md:h-[44px] px-7 md:px-9 rounded-full text-[13.5px] md:text-[14.5px] font-semibold inline-flex items-center justify-center gap-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.36)] transition hover:brightness-110 active:scale-[0.98] cursor-pointer"
        >
          <span>Mời vào!</span>
          <ChevronRightIcon size={17} strokeWidth={1.85} />
        </button>

        {isHydrated && primaryAudioResume && (
          <button
            type="button"
            onClick={() => {
              enterLibraryFromGate();
              playEpisode(primaryAudioResume.book, primaryAudioResume.episode);
            }}
            style={{
              backgroundColor: 'rgba(18, 24, 20, 0.62)',
              color: '#EFE9DC',
              border: '1px solid rgba(239, 233, 220, 0.28)'
            }}
            className="mt-2.5 h-9 px-4 rounded-full backdrop-blur-md text-xs font-medium inline-flex items-center gap-1.5 max-w-[320px] sm:max-w-[400px] transition hover:bg-black/70 active:scale-[0.98] cursor-pointer"
          >
            <PlayIcon size={12} className="shrink-0 text-[#ECCB82]" />
            <span className="truncate">
              Nghe tiếp Tập {primaryAudioResume.episode.episodeCode}:{' '}
              {primaryAudioResume.episode.title}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
