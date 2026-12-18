'use client';

import React from 'react';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import {
  LibraryWayfinder,
  LibraryWayfinderProps
} from '@/components/layout/LibraryWayfinder';
import { useFestiveSeason } from '@/lib/seasonal';
import {
  FestiveMastheadRule,
  FestivePineGarlandValance,
  NoelWreathBadge
} from '@/components/ui/FestiveWinterTouches';

interface LibraryMastheadProps {
  wayfinder: LibraryWayfinderProps;
  actions?: React.ReactNode;
  compactReader?: boolean;
}

/**
 * Huy hiệu Khắc Đồng Vàng Thư viện Đồi Mơ (Bespoke Copperplate SVG Crest — 1.3px fine strokes):
 * Khung vòm ấn bản cổ điển ôm cuốn sách mở trên sườn đồi và trăng lưỡi liềm + sao đêm.
 */
function DreamHillCrest({
  size = 30,
  festive = false
}: {
  size?: number;
  festive?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        background: 'linear-gradient(180deg, #1D3024 0%, #142219 100%)',
        border: '1px solid #D9B267',
        boxShadow:
          'inset 0 0 0 1.5px rgba(246, 226, 179, 0.16), 0 1px 4px rgba(8, 14, 10, 0.45)'
      }}
      className="relative rounded-[8px] inline-flex items-center justify-center shrink-0"
    >
      <svg
        width={Math.round(size * 0.74)}
        height={Math.round(size * 0.74)}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Crescent Moon in upper-left sky */}
        <path
          d="M9.1 4.1A3.1 3.1 0 1 0 12.6 7.6A2.45 2.45 0 0 1 9.1 4.1Z"
          stroke="#F2D28B"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Tiny 4-point Evening / Bethlehem Winter Star */}
        <path
          d={
            festive
              ? 'M17 3.5V7.3M15.1 5.4H18.9M15.8 4.2L18.2 6.6M18.2 4.2L15.8 6.6'
              : 'M16.5 4.2V6.6M15.3 5.4H17.7'
          }
          stroke="#F7E4B4"
          strokeWidth={festive ? '1.15' : '1.3'}
          strokeLinecap="round"
        />
        {/* Gentle Rolling Dream Hill curve */}
        <path
          d="M3.5 13.4C6.4 10.7 10.1 10.3 13.4 11.7C15.9 12.7 18.3 12.6 20.5 11.6"
          stroke="#DFB86C"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        {/* Open Literary Book resting at the base */}
        <path
          d="M12 14.3C10.2 13.3 7.4 13.2 4.6 14.1V19.4C7.4 18.5 10.2 18.6 12 19.7M12 14.3C13.8 13.3 16.6 13.2 19.4 14.1V19.4C16.6 18.5 13.8 18.6 12 19.7M12 14.3V19.7"
          stroke="#F7E4B4"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {festive && (
        <span
          aria-hidden="true"
          style={{
            backgroundColor: '#C95A49',
            boxShadow: '0 0 0 1px #F2D28B, 0 1px 2px rgba(8, 14, 10, 0.5)'
          }}
          className="w-[5px] h-[5px] rounded-full absolute -top-[1.5px] -right-[1.5px]"
        />
      )}
    </span>
  );
}

function GildedDiamondRule({ compactOnMobile = false }: { compactOnMobile?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center gap-1 ml-1.5 shrink-0 opacity-90 ${
        compactOnMobile ? 'hidden min-[410px]:inline-flex' : ''
      }`}
    >
      <span
        style={{
          background: 'linear-gradient(90deg, #E5C178 0%, rgba(229,193,120,0.18) 100%)'
        }}
        className="w-3 sm:w-5 h-[1px] block"
      />
      <svg width="6" height="6" viewBox="0 0 8 8" fill="none">
        <path d="M4 0.6L7.4 4L4 7.4L0.6 4L4 0.6Z" fill="#E6C278" />
      </svg>
    </span>
  );
}

/**
 * Măng sét Cố định Chính thức — Phong cách Bìa Vải Ép Nhũ Vàng Cổ Điển:
 * - Tải phông trưng bày Playfair Display (subset tiếng Việt) ánh kim Vàng Đồng (#FCF3D9 -> #ECCB82 -> #CFA14E)
 * - Huy hiệu Sách mở & Đồi trăng khắc đồng bên trái + đường kẻ chỉ đôi mạ đồng dưới chân Măng sét.
 */
export function LibraryMasthead({
  wayfinder,
  actions,
  compactReader = false
}: LibraryMastheadProps) {
  const { navigateToFoyer } = useLibraryPlayer();
  const festive = useFestiveSeason();
  // Giữ trang đọc chữ (compactReader) tuyệt đối tĩnh tại theo Điều 1.3 GEMINI.md
  const showFestiveTouch = festive.isActive && !compactReader;

  return (
    <header
      className={`library-masthead ${
        showFestiveTouch ? 'is-festive-masthead' : ''
      } sticky top-0 z-20 pt-[env(safe-area-inset-top)]`}
    >
      {/* Desktop (>= 768px): Single Regal Clothbound Masthead Row (62px) */}
      <div className="hidden md:flex h-[62px] px-6 items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <button
            type="button"
            disabled={wayfinder.disabled}
            onClick={() => {
              wayfinder.onBeforeNavigate?.();
              navigateToFoyer();
            }}
            className="inline-flex items-center gap-2.5 shrink-0 text-left group transition hover:brightness-110 disabled:opacity-45"
          >
            <DreamHillCrest size={34} festive={festive.isActive} />
            <span className="inline-flex items-center">
              <span
                className="gilded-masthead-title text-[21.5px] font-bold tracking-[0.015em] whitespace-nowrap py-0.5"
                style={{ lineHeight: 1.45 }}
              >
                Thư Viện Đồi Mơ
              </span>
              {showFestiveTouch ? <FestiveMastheadRule /> : <GildedDiamondRule />}
            </span>
          </button>

          <span
            aria-hidden="true"
            style={{
              background:
                'linear-gradient(180deg, rgba(236,203,130,0.08) 0%, rgba(236,203,130,0.5) 50%, rgba(236,203,130,0.08) 100%)'
            }}
            className="w-[1px] h-6 shrink-0"
          />

          <div className="min-w-0 flex-1 flex items-center">
            <LibraryWayfinder {...wayfinder} surface="masthead" />
          </div>
        </div>

        {actions && <div className="flex items-center gap-1.5 shrink-0">{actions}</div>}
      </div>

      {/* Mobile (< 768px): 2-Tier Gilded Clothbound Masthead */}
      <div className="md:hidden">
        {/* Tier 1: Engraved Crest + Gilded Playfair Display Title + Bold Action Icons */}
        <div
          className={`${
            compactReader ? 'h-[44px]' : 'h-[46px]'
          } px-2.5 min-[390px]:px-3 flex items-center justify-between gap-1`}
        >
          <button
            type="button"
            disabled={wayfinder.disabled}
            onClick={() => {
              wayfinder.onBeforeNavigate?.();
              navigateToFoyer();
            }}
            className="inline-flex items-center gap-1.5 min-[390px]:gap-2 min-w-0 text-left transition active:opacity-85 disabled:opacity-45"
          >
            <DreamHillCrest size={compactReader ? 26 : 28} festive={festive.isActive} />
            <span className="inline-flex items-center min-w-0">
              <span
                className={`gilded-masthead-title ${
                  compactReader
                    ? 'text-[15.5px] min-[375px]:text-[16.5px] min-[390px]:text-[17.5px]'
                    : 'text-[16px] min-[375px]:text-[17px] min-[390px]:text-[18px] sm:text-[19.5px]'
                } font-bold tracking-[0.01em] whitespace-nowrap truncate py-0.5`}
                style={{ lineHeight: 1.45 }}
              >
                Thư Viện Đồi Mơ
              </span>
              {showFestiveTouch ? (
                <>
                  <span className="ml-1 shrink-0 hidden min-[360px]:inline-flex min-[390px]:hidden">
                    <NoelWreathBadge size={15} />
                  </span>
                  <FestiveMastheadRule compactOnMobile />
                </>
              ) : (
                <>
                  <svg
                    aria-hidden="true"
                    width="6"
                    height="6"
                    viewBox="0 0 8 8"
                    fill="none"
                    className="ml-1.5 shrink-0 opacity-90 hidden min-[385px]:block min-[410px]:hidden"
                  >
                    <path d="M4 0.6L7.4 4L4 7.4L0.6 4L4 0.6Z" fill="#E6C278" />
                  </svg>
                  <GildedDiamondRule compactOnMobile />
                </>
              )}
            </span>
          </button>

          {actions && (
            <div className="flex items-center gap-0.5 min-[385px]:gap-1 shrink-0">{actions}</div>
          )}
        </div>

        {/* Fine Gilded Inner Divider + Tier 2 Full-Width 5-Step Wayfinder */}
        <div
          style={{
            borderTop: '1px solid rgba(230, 194, 120, 0.24)',
            backgroundColor: 'rgba(12, 20, 15, 0.16)'
          }}
          className={`${
            compactReader ? 'h-[33px]' : 'h-[35px]'
          } px-2.5 min-[390px]:px-3 flex items-center`}
        >
          <LibraryWayfinder {...wayfinder} surface="masthead" />
        </div>
      </div>

      {/* Festive Pine Bough, Red Velvet Bow, Bauble & Warm Amber Fairy-Lantern Valance */}
      {showFestiveTouch && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-full h-[22px] md:h-[27px] pointer-events-none select-none z-[19]"
        >
          <FestivePineGarlandValance />
        </div>
      )}
    </header>
  );
}
