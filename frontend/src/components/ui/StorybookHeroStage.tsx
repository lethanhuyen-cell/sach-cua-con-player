'use client';

import React, { useEffect, useRef, useState } from 'react';
import { BookPreset, CoverFocalPoint } from '@/lib/types';
import { focalPointClass } from '@/lib/presets';
import { BookCover } from '@/components/ui/BookCover';
import {
  FestiveShelfCardGarnish,
  FestiveSnowfallOverlay,
  FestiveStageCorners
} from '@/components/ui/FestiveWinterTouches';
import { CloseIcon } from '@/components/ui/Icons';
import { useFestiveSeason } from '@/lib/seasonal';

export type HeroStageVariant = 'immersive' | 'bookplate' | 'bookplate-expanded' | 'showcase';

interface StorybookHeroStageProps {
  src?: string | null;
  fallbackSrc?: string | null;
  alt: string;
  focalPoint?: CoverFocalPoint;
  objectPositionClass?: string;
  preset?: BookPreset;
  codeLabel?: string;
  washBg?: string;
  variant?: HeroStageVariant;
  roundedClass?: string;
  paddingXClass?: string;
  children?: React.ReactNode;
}

/**
 * Sân Khấu Tranh Mở Đầu Đa Tầng & Sách Tranh Mở Đôi (GEMINI.md — Botanical Paper Edition):
 * - Điện thoại (< 768px):
 *   + `immersive` (Sảnh, Kệ, Tủ sách): Tranh tràn sát hai mép khung, chân tranh tan sương đón thẻ nổi.
 *   + `showcase` (Trang chi tiết Bộ sách): Sân khấu Bìa Sách Trung Tâm Nổi Bật (~188px 3:4 có chiều sâu sách in trên nền giấy wash dịu).
 *   + `bookplate` (Tập truyện): Khung ấn bản bo viền giấy kem 6px ôm liền tranh & tiêu đề.
 * - Máy tính & iPad (>= 768px):
 *   + Tự động định hình thành Trang Trái của cuốn sách mở đôi đặt song song cùng Trang Phải.
 */
export function StorybookHeroStage({
  src,
  fallbackSrc,
  alt,
  focalPoint = 'center',
  objectPositionClass,
  preset,
  codeLabel,
  washBg,
  variant = 'bookplate',
  roundedClass = 'rounded-[9px]',
  paddingXClass = 'px-3.5',
  children
}: StorybookHeroStageProps) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const primarySrc = (src || '').trim();
  const secondarySrc = (fallbackSrc || '').trim();
  const [failedPrimary, setFailedPrimary] = useState(false);
  const [failedSecondary, setFailedSecondary] = useState(false);
  const festive = useFestiveSeason();
  const isFestiveStage = festive.isActive && variant !== 'bookplate-expanded';
  const zoomCloseRef = useRef<HTMLButtonElement | null>(null);
  const zoomOpenerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setFailedPrimary(false);
    setFailedSecondary(false);
  }, [primarySrc, secondarySrc]);

  useEffect(() => {
    if (!isZoomOpen) return;
    zoomOpenerRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      zoomCloseRef.current?.focus();
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsZoomOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      zoomOpenerRef.current?.focus?.();
    };
  }, [isZoomOpen]);

  const activeSrc =
    primarySrc && !failedPrimary
      ? primarySrc
      : secondarySrc && !failedSecondary
        ? secondarySrc
        : '';
  const hasValidImage = Boolean(activeSrc);

  const handleImgError = () => {
    if (primarySrc && !failedPrimary) {
      setFailedPrimary(true);
      if (!secondarySrc || secondarySrc === primarySrc) {
        setFailedSecondary(true);
      }
    } else {
      setFailedSecondary(true);
    }
  };

  return (
    <>
      {variant === 'immersive' ? (
        <section className="pb-0.5 md:pb-0">
          <div
            className={`md:rounded-[12px] md:p-2 md:bg-[var(--bg-elevated)] md:border md:border-[var(--border-hairline)] md:shadow-sm relative ${
              isFestiveStage ? 'md:festive-stage-card' : ''
            }`}
          >
            <div className="relative w-full">
              {hasValidImage ? (
                <button
                  type="button"
                  onClick={() => setIsZoomOpen(true)}
                  aria-label={`Chạm để xem toàn màn hình: ${alt}`}
                  style={{ backgroundColor: washBg || 'var(--bg-surface)' }}
                  className="block relative w-full h-[138px] sm:h-[154px] md:h-auto md:aspect-[3/4] overflow-hidden select-none md:rounded-[8px] md:border md:border-[var(--border-hairline)] transition active:scale-[0.99]"
                >
                  <img
                    src={activeSrc}
                    alt={alt}
                    fetchPriority="high"
                    decoding="async"
                    onError={handleImgError}
                    className={`w-full h-full object-cover ${objectPositionClass || focalPointClass(focalPoint)} block select-none`}
                  />
                  {isFestiveStage && festive.snowEnabled && (
                    <FestiveSnowfallOverlay variant="foyer" />
                  )}
                  {isFestiveStage && <FestiveShelfCardGarnish />}
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(0,0,0,0) 56%, var(--bg-canvas) 100%)'
                    }}
                    className="absolute inset-0 pointer-events-none md:hidden"
                  />
                </button>
              ) : (
                <div className={`${paddingXClass} md:px-0 max-w-[140px] md:max-w-none`}>
                  <BookCover
                    src={activeSrc}
                    alt={alt}
                    focalPoint={focalPoint}
                    preset={preset}
                    codeLabel={codeLabel}
                    className="rounded-[10px] md:rounded-[8px]"
                  />
                </div>
              )}
            </div>

            {children && (
              <div
                className={`px-3.5 ${
                  hasValidImage ? '-mt-5' : 'mt-2.5'
                } relative z-10 md:mt-0 md:px-1.5 md:pt-2.5 md:pb-1`}
              >
                <div
                  className={`rounded-[10px] px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] shadow-sm md:rounded-none md:p-0 md:bg-transparent md:border-0 md:shadow-none ${
                    isFestiveStage ? 'festive-noel-card md:bg-none md:border-0 md:shadow-none' : ''
                  }`}
                >
                  {children}
                </div>
              </div>
            )}
          </div>
        </section>
      ) : variant === 'bookplate-expanded' ? (
        <section className={`relative ${paddingXClass} pt-4 sm:pt-5 pb-1.5 md:p-0`}>
          {washBg && (
            <div
              aria-hidden="true"
              style={{
                background: `linear-gradient(180deg, ${washBg} 0%, var(--bg-canvas) 100%)`
              }}
              className="absolute inset-0 pointer-events-none md:hidden"
            />
          )}
          <div className="relative z-10 w-full rounded-[14px] md:rounded-[12px] p-1.5 md:p-2 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] shadow-[0_10px_28px_-8px_rgba(20,26,22,0.10)] md:shadow-sm">
            {hasValidImage ? (
              <button
                type="button"
                onClick={() => setIsZoomOpen(true)}
                aria-label={`Chạm để xem toàn màn hình: ${alt}`}
                className={`block w-full aspect-[3/4] ${roundedClass} md:rounded-[8px] overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-hairline)] transition active:scale-[0.99]`}
              >
                <img
                  src={activeSrc}
                  alt={alt}
                  fetchPriority="high"
                  decoding="async"
                  onError={handleImgError}
                  className={`w-full h-full object-cover ${objectPositionClass || focalPointClass(focalPoint)} block select-none`}
                />
              </button>
            ) : (
              <BookCover
                src={activeSrc}
                alt={alt}
                focalPoint={focalPoint}
                preset={preset}
                codeLabel={codeLabel}
                className={roundedClass}
              />
            )}

            {children && (
              <div className="px-2.5 pt-3 pb-2 md:px-1.5 md:pt-2.5 md:pb-1">
                {children}
              </div>
            )}
          </div>
        </section>
      ) : variant === 'showcase' ? (
        <section className={`relative ${paddingXClass} pt-3.5 pb-1.5 md:p-0`}>
          {washBg && (
            <div
              aria-hidden="true"
              style={{
                background: `linear-gradient(180deg, ${washBg} 0%, var(--bg-canvas) 100%)`
              }}
              className="absolute inset-x-0 top-0 h-[240px] pointer-events-none md:hidden"
            />
          )}
          <div
            className={`relative z-10 w-full rounded-[14px] md:rounded-[12px] px-4 pt-4 pb-3.5 md:p-2.5 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] shadow-[0_10px_28px_-12px_rgba(20,26,22,0.12)] md:shadow-sm overflow-hidden ${
              isFestiveStage ? 'festive-stage-card' : ''
            }`}
          >
            {isFestiveStage && <FestiveStageCorners />}
            {isFestiveStage && festive.snowEnabled && (
              <FestiveSnowfallOverlay variant="foyer" />
            )}
            {washBg && (
              <div
                aria-hidden="true"
                style={{
                  background: `linear-gradient(180deg, ${washBg} 0%, transparent 100%)`
                }}
                className="absolute inset-x-0 top-0 h-[176px] opacity-90 pointer-events-none md:hidden"
              />
            )}

            <div className="relative z-10 w-[186px] sm:w-[202px] md:w-full mx-auto">
              {hasValidImage ? (
                <button
                  type="button"
                  onClick={() => setIsZoomOpen(true)}
                  aria-label={`Chạm để xem toàn màn hình: ${alt}`}
                  style={{
                    boxShadow:
                      '0 16px 32px -10px rgba(20, 28, 22, 0.28), 0 2px 6px rgba(20, 28, 22, 0.10)'
                  }}
                  className="block relative w-full aspect-[3/4] rounded-[8px] overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-hairline)] transition active:scale-[0.99]"
                >
                  <img
                    src={activeSrc}
                    alt={alt}
                    fetchPriority="high"
                    decoding="async"
                    onError={handleImgError}
                    className={`w-full h-full object-cover ${objectPositionClass || focalPointClass(focalPoint)} block select-none`}
                  />
                  <span
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 4%, rgba(0,0,0,0.06) 6%, rgba(0,0,0,0) 12%)'
                    }}
                    className="absolute inset-0 pointer-events-none"
                  />
                </button>
              ) : (
                <div
                  style={{
                    boxShadow:
                      '0 14px 28px -10px rgba(20, 28, 22, 0.20), 0 2px 6px rgba(20, 28, 22, 0.06)'
                  }}
                  className="rounded-[8px]"
                >
                  <BookCover
                    src={activeSrc}
                    alt={alt}
                    focalPoint={focalPoint}
                    preset={preset}
                    codeLabel={codeLabel}
                    className="rounded-[8px]"
                  />
                </div>
              )}
            </div>

            {children && (
              <div className="relative z-10 pt-3.5 md:px-1 md:pt-3 md:pb-0.5">{children}</div>
            )}
          </div>
        </section>
      ) : (
        <section className={`relative ${paddingXClass} pt-2.5 pb-1 md:p-0`}>
          {washBg && (
            <div
              aria-hidden="true"
              style={{
                background: `linear-gradient(180deg, ${washBg} 0%, var(--bg-canvas) 100%)`
              }}
              className="absolute inset-0 pointer-events-none md:hidden"
            />
          )}
          <div className="relative z-10 w-full rounded-[12px] p-2.5 md:p-2 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] shadow-sm flex gap-3 items-start md:block">
            <div className="w-[82px] sm:w-[92px] md:w-full shrink-0">
              {hasValidImage ? (
                <button
                  type="button"
                  onClick={() => setIsZoomOpen(true)}
                  aria-label={`Chạm để xem toàn màn hình: ${alt}`}
                  className={`block w-full aspect-[3/4] ${roundedClass} md:rounded-[8px] overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-hairline)] transition active:scale-[0.99]`}
                >
                  <img
                    src={activeSrc}
                    alt={alt}
                    fetchPriority="high"
                    decoding="async"
                    onError={handleImgError}
                    className={`w-full h-full object-cover ${objectPositionClass || focalPointClass(focalPoint)} block select-none`}
                  />
                </button>
              ) : (
                <BookCover
                  src={activeSrc}
                  alt={alt}
                  focalPoint={focalPoint}
                  preset={preset}
                  codeLabel={codeLabel}
                  className={roundedClass}
                />
              )}
            </div>

            {children && (
              <div className="flex-1 min-w-0 py-0.5 md:px-1.5 md:pt-2.5 md:pb-1">
                {children}
              </div>
            )}
          </div>
        </section>
      )}

      {isZoomOpen && hasValidImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setIsZoomOpen(false)}
          style={{ backgroundColor: 'rgba(12, 16, 14, 0.94)' }}
          className="fixed inset-0 z-50 flex flex-col justify-between px-4 pt-[max(16px,env(safe-area-inset-top))] pb-[max(16px,env(safe-area-inset-bottom))]"
        >
          <div className="flex items-center justify-end">
            <button
              ref={zoomCloseRef}
              type="button"
              aria-label="Đóng xem tranh"
              onClick={() => setIsZoomOpen(false)}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#EFE9DC] bg-white/10"
            >
              <CloseIcon size={18} />
            </button>
          </div>

          <div
            className="flex-1 flex items-center justify-center overflow-hidden py-2"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeSrc}
              alt={alt}
              onClick={() => setIsZoomOpen(false)}
              className="max-h-[84dvh] max-w-full object-contain rounded-[8px] cursor-zoom-out select-none"
            />
          </div>

          <div className="h-4" aria-hidden="true" />
        </div>
      )}
    </>
  );
}
