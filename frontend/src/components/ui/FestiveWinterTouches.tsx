'use client';

import React, { useEffect, useState } from 'react';
import { useFestiveSeason } from '@/lib/seasonal';

/**
 * BỘ TRANG TRÍ MÙA ĐÔNG – GIÁNG SINH (NOEL) & NĂM MỚI ẤM ÁP — THƯ VIỆN ĐỒI MƠ
 * - Phong cách: Ấn bản Sách Cổ Điển Mùa Lễ Hội (Storybook Winter & Noel Edition).
 * - 100% SVG minh họa thủ công sắc sảo (0 OS emoji): Cây thông Noel thắp đèn vàng ấm,
 *   Giàn cành thông phủ tuyết – dây đèn lồng – nơ nhung đỏ – chuông đồng – quả nhựa ruồi,
 *   Vòng nguyệt quế Giáng sinh và Bông tuyết 6 nhánh đa tầng.
 */

export function HollySprigOrnament({
  size = 16,
  surface = 'paper',
  className = ''
}: {
  size?: number;
  surface?: 'paper' | 'masthead' | 'gate';
  className?: string;
}) {
  const leafFill =
    surface === 'paper'
      ? 'rgba(53, 94, 67, 0.22)'
      : 'rgba(130, 180, 142, 0.28)';
  const leafStroke =
    surface === 'paper'
      ? 'var(--accent-primary)'
      : '#9EC8A8';
  const twigStroke =
    surface === 'paper'
      ? 'var(--accent-warm)'
      : '#EAC67A';
  const berryFill =
    surface === 'paper'
      ? '#B84335'
      : '#DF5645';
  const berryRim =
    surface === 'paper'
      ? 'rgba(255, 248, 236, 0.72)'
      : 'rgba(255, 243, 214, 0.78)';

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 22 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      {/* Left scalloped holly leaf */}
      <path
        d="M10.4 12.2C7.4 12.4 4.5 10.7 3.1 7.6C5.9 7.2 8.7 8.4 10.6 11.1Z"
        fill={leafFill}
        stroke={leafStroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right scalloped holly leaf */}
      <path
        d="M11.6 11.2C13.7 8.3 16.5 7.1 19.1 7.7C17.8 10.7 15.1 12.3 11.9 12.1Z"
        fill={leafFill}
        stroke={leafStroke}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Pine needles & golden stem */}
      <path
        d="M11 14.5V6.2M8.7 7.6L11 9.6L13.3 7.6"
        stroke={twigStroke}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Cluster of 3 plump red Noel holly berries */}
      <circle cx="9.6" cy="13.2" r="2.05" fill={berryFill} stroke={berryRim} strokeWidth="0.65" />
      <circle cx="12.6" cy="13.3" r="2.05" fill={berryFill} stroke={berryRim} strokeWidth="0.65" />
      <circle cx="11.1" cy="11.3" r="2.15" fill={berryFill} stroke={berryRim} strokeWidth="0.65" />
    </svg>
  );
}

export function WinterStarOrnament({
  size = 15,
  surface = 'paper',
  className = ''
}: {
  size?: number;
  surface?: 'paper' | 'masthead' | 'gate';
  className?: string;
}) {
  const primaryColor = surface === 'paper' ? '#C4923E' : '#F2D184';
  const fillGlow =
    surface === 'paper' ? 'rgba(226, 178, 94, 0.24)' : 'rgba(248, 219, 148, 0.32)';

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M10 1.6L11.65 8.35L18.4 10L11.65 11.65L10 18.4L8.35 11.65L1.6 10L8.35 8.35L10 1.6Z"
        fill={fillGlow}
        stroke={primaryColor}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M5.2 5.2L7.4 7.4M14.8 5.2L12.6 7.4M5.2 14.8L7.4 12.6M14.8 14.8L12.6 12.6"
        stroke={primaryColor}
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.82"
      />
    </svg>
  );
}

/**
 * Biểu tượng Cây Thông Noel Cổ Điển Thắp Đèn Vàng Ấm & Phủ Tuyết Trắng (46×52px)
 * Dùng trên Thiệp chào mùa lễ hội tại Sảnh chính và tiêu đề mục.
 */
export function NoelTreeIllustration({
  size = 46,
  className = ''
}: {
  size?: number;
  className?: string;
}) {
  const height = Math.round(size * 1.12);
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={height}
      viewBox="0 0 48 54"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      {/* Warm golden candlelit aura behind tree */}
      <circle cx="24" cy="28" r="20" fill="url(#noelTreeGlow)" />

      {/* Tree trunk & snow mound */}
      <rect x="21" y="42" width="6" height="6.5" rx="1" fill="#7A5234" stroke="#5A3A22" strokeWidth="1.1" />
      <path
        d="M10 49.2C14.5 47.4 19.2 47 24 47C28.8 47 33.5 47.4 38 49.2"
        stroke="#DCE6EE"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Tiny crimson gift box with gold ribbon under tree */}
      <rect x="13.5" y="43.2" width="6.2" height="5.2" rx="0.9" fill="#B83F32" stroke="#F4D38A" strokeWidth="0.9" />
      <path d="M16.6 43.2V48.4M13.5 45.8H19.7" stroke="#F4D38A" strokeWidth="0.9" />

      {/* Bottom evergreen pine tier */}
      <path
        d="M24 24L8.5 42.5H39.5L24 24Z"
        fill="#274B35"
        stroke="#1B3525"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Snow tips on bottom tier */}
      <path
        d="M11.2 42.3C13.6 40.8 15.8 41.8 18 42.3M30.2 42.3C32.5 41.6 34.8 40.9 37 42.3"
        stroke="#F6F9FC"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Middle evergreen pine tier */}
      <path
        d="M24 15.5L11.5 32.5H36.5L24 15.5Z"
        fill="#2E593F"
        stroke="#1D3A28"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Snow tips on middle tier */}
      <path
        d="M13.8 32.2C16.2 31 18.4 31.8 20.4 32.2M28.2 32.2C30.4 31.4 32.4 31 34.4 32.2"
        stroke="#F6F9FC"
        strokeWidth="1.85"
        strokeLinecap="round"
      />

      {/* Top evergreen pine tier */}
      <path
        d="M24 8.5L14.8 22.5H33.2L24 8.5Z"
        fill="#366749"
        stroke="#1F3E2B"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M16.8 22.2C19 21.3 20.6 21.9 22.2 22.2M26.2 22.2C28 21.4 29.8 21.3 31.3 22.2"
        stroke="#F6F9FC"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      {/* Golden fairy light garland strings draped across tree */}
      <path
        d="M17.2 19.5C21.2 21.6 26.2 21.4 30.4 18.8"
        stroke="#F4D284"
        strokeWidth="1.05"
        strokeDasharray="1.5 1.8"
        strokeLinecap="round"
      />
      <path
        d="M14.2 29.2C20.2 32.2 27.6 31.8 33.6 28.3"
        stroke="#F4D284"
        strokeWidth="1.1"
        strokeDasharray="1.6 1.9"
        strokeLinecap="round"
      />
      <path
        d="M11.6 39.2C19.5 42.6 28.8 42.2 36.4 38.4"
        stroke="#F4D284"
        strokeWidth="1.1"
        strokeDasharray="1.6 2"
        strokeLinecap="round"
      />

      {/* Crimson baubles & warm glowing amber candle bulbs */}
      <circle cx="20.5" cy="18.2" r="1.75" fill="#D44B3C" stroke="#FCE8B8" strokeWidth="0.6" />
      <circle cx="27.2" cy="26.8" r="1.95" fill="#D44B3C" stroke="#FCE8B8" strokeWidth="0.6" />
      <circle cx="17.8" cy="36.6" r="2.05" fill="#D44B3C" stroke="#FCE8B8" strokeWidth="0.6" />
      <circle cx="30.6" cy="37.2" r="1.95" fill="#D44B3C" stroke="#FCE8B8" strokeWidth="0.6" />

      <circle cx="26.5" cy="17.4" r="1.45" fill="#FFE39E" />
      <circle cx="19.4" cy="27.6" r="1.55" fill="#FFE39E" />
      <circle cx="24.2" cy="35.6" r="1.65" fill="#FFE39E" />

      {/* Top Bethlehem Golden Star */}
      <path
        d="M24 1.8L25.45 6.05L29.8 7.5L25.45 8.95L24 13.2L22.55 8.95L18.2 7.5L22.55 6.05L24 1.8Z"
        fill="#F8D889"
        stroke="#C99235"
        strokeWidth="0.95"
        strokeLinejoin="round"
      />

      <defs>
        <radialGradient id="noelTreeGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(24 27) scale(21)">
          <stop offset="0%" stopColor="#F5C96B" stopOpacity="0.38" />
          <stop offset="65%" stopColor="#E6A94E" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#E6A94E" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/**
 * Biểu tượng Vòng Nguyệt Quế Thông & Nơ Nhung Đỏ Nhỏ (dùng cho tiêu đề kệ/mục & huy hiệu)
 */
export function NoelWreathBadge({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 22 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      {/* Evergreen pine ring */}
      <circle
        cx="11"
        cy="11.5"
        r="7.2"
        stroke="#2E5B40"
        strokeWidth="3.1"
        strokeDasharray="3.2 1.1"
      />
      <circle
        cx="11"
        cy="11.5"
        r="7.2"
        stroke="#78A887"
        strokeWidth="1.1"
        strokeDasharray="1.6 2.7"
      />
      {/* Holly berries around the wreath */}
      <circle cx="5.2" cy="11.5" r="1.25" fill="#CF493A" />
      <circle cx="16.8" cy="11.5" r="1.25" fill="#CF493A" />
      <circle cx="8.1" cy="17.4" r="1.2" fill="#E8C272" />
      <circle cx="13.9" cy="17.4" r="1.2" fill="#E8C272" />
      {/* Top crimson velvet ribbon bow */}
      <path
        d="M11 4.6C9.1 2.9 6.9 3.3 7.2 5.2C7.4 6.5 9.3 6.2 11 4.9ZM11 4.6C12.9 2.9 15.1 3.3 14.8 5.2C14.6 6.5 12.7 6.2 11 4.9Z"
        fill="#C93F31"
        stroke="#F6D78E"
        strokeWidth="0.55"
      />
      <path
        d="M10.2 5.3L8.7 8.4M11.8 5.3L13.3 8.4"
        stroke="#C93F31"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="11" cy="4.9" r="1.15" fill="#F2CD7E" />
    </svg>
  );
}

/**
 * GIÀN CÀNH THÔNG PHỦ TUYẾT, DÂY ĐÈN LỒNG VÀNG ẤM, NƠ NHUNG ĐỎ & TRÁI CHÂU GIÁNG SINH
 * Treo duyên dáng ngay dưới chân Măng sét (LibraryMasthead) ở Sảnh, Tủ, Kệ, Bộ sách.
 */
export function FestivePineGarlandValance() {
  return (
    <div
      aria-hidden="true"
      className="w-full h-full overflow-hidden pointer-events-none select-none"
      style={{
        filter: 'drop-shadow(0 3px 5px rgba(10, 16, 12, 0.34))'
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 960 34"
        preserveAspectRatio="xMidYMin slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="garlandBulbHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE69E" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#F5BF5B" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#F5BF5B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="pineBoughGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E3929" />
            <stop offset="100%" stopColor="#2F593F" />
          </linearGradient>
        </defs>

        {/* Repeating scalloped evergreen pine swags across 960px */}
        {[0, 160, 320, 480, 640, 800].map((x, idx) => (
          <g key={`swag-${x}`}>
            {/* Deep pine bough swag */}
            <path
              d={`M${x - 8} 0 Q${x + 80} 23 ${x + 168} 0 L${x + 168} 0 L${x - 8} 0 Z`}
              fill="url(#pineBoughGrad)"
            />
            {/* Layered botanical fir needle texture */}
            <path
              d={`M${x} 2 Q${x + 40} 15 ${x + 80} 14 Q${x + 120} 15 ${x + 160} 2`}
              stroke="#4C7D5D"
              strokeWidth="2.2"
              strokeDasharray="4 2.5"
              strokeLinecap="round"
            />
            {/* Delicate white snow frosting along the pine bough */}
            <path
              d={`M${x + 14} 3.5 Q${x + 46} 11 ${x + 76} 10.5 M${x + 92} 10.2 Q${x + 122} 10.8 ${x + 146} 3.5`}
              stroke="#F3F7FA"
              strokeWidth="1.65"
              strokeOpacity="0.82"
              strokeLinecap="round"
            />
            {/* Golden fairy wire */}
            <path
              d={`M${x} 3 Q${x + 80} 25 ${x + 160} 3`}
              stroke="#DFB564"
              strokeWidth="0.95"
              strokeOpacity="0.85"
            />

            {/* Hanging Warm Amber Fairy Lantern at center of swag */}
            <circle
              cx={x + 80}
              cy={19}
              r="9.5"
              fill="url(#garlandBulbHalo)"
              className="lantern-aura"
              style={{ animationDelay: `${(idx % 3) * 1.1}s` }}
            />
            <line x1={x + 80} y1={12} x2={x + 80} y2={16} stroke="#E5BE70" strokeWidth="1" />
            <circle cx={x + 80} cy={18.8} r="3.1" fill="#FFF0BE" stroke="#E0A84B" strokeWidth="0.8" />

            {/* Side small warm fairy lights */}
            <circle cx={x + 38} cy={12.5} r="5.5" fill="url(#garlandBulbHalo)" />
            <circle cx={x + 38} cy={12.5} r="1.9" fill="#FFEAA8" />
            <circle cx={x + 122} cy={12.5} r="5.5" fill="url(#garlandBulbHalo)" />
            <circle cx={x + 122} cy={12.5} r="1.9" fill="#FFEAA8" />

            {/* Knot junction between swags: Crimson Velvet Bow + Holly Berries + Hanging Bauble */}
            <g transform={`translate(${x + 160}, 4)`}>
              {/* Hanging bauble ornament thread */}
              <line x1="0" y1="3" x2="0" y2="14" stroke="#E5BE70" strokeWidth="0.95" />
              {idx % 2 === 0 ? (
                /* Crimson & Gold Noel Bauble */
                <g>
                  <circle cx="0" cy="17.5" r="4.2" fill="#C63E31" stroke="#F4D388" strokeWidth="0.85" />
                  <path d="M-3.2 17.5H3.2" stroke="#F4D388" strokeWidth="0.75" />
                  <circle cx="-1.3" cy="16.1" r="0.9" fill="#FFE9DF" fillOpacity="0.75" />
                </g>
              ) : (
                /* Brushed Gold Holiday Bell */
                <g>
                  <path
                    d="M-3.4 19.8C-2.9 16.3 -2.1 14.2 0 14.2C2.1 14.2 2.9 16.3 3.4 19.8H-3.4Z"
                    fill="#E9C16C"
                    stroke="#A6782B"
                    strokeWidth="0.75"
                    strokeLinejoin="round"
                  />
                  <circle cx="0" cy="20.6" r="1.2" fill="#C83E31" />
                </g>
              )}
              {/* Crimson Ribbon Bow */}
              <path
                d="M0 2.5C-3.2 -0.4 -6.4 0.4 -5.8 3.2C-5.4 5 -2.6 4.5 0 2.8ZM0 2.5C3.2 -0.4 6.4 0.4 5.8 3.2C5.4 5 2.6 4.5 0 2.8Z"
                fill="#C83D30"
                stroke="#F7D994"
                strokeWidth="0.55"
              />
              <circle cx="-1.4" cy="4.4" r="1.45" fill="#DF4E3E" />
              <circle cx="1.5" cy="4.4" r="1.45" fill="#DF4E3E" />
              <circle cx="0" cy="2.6" r="1.4" fill="#F5D386" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function SnowCrystalMotif({
  size = 13,
  className = ''
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M9 1.5V16.5M2.5 5.25L15.5 12.75M15.5 5.25L2.5 12.75"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M7.3 3.1L9 4.6L10.7 3.1M7.3 14.9L9 13.4L10.7 14.9M3.6 7.5L5.5 7L4.9 5.1M14.4 10.5L12.5 11L13.1 12.9M4.9 12.9L5.5 11L3.6 10.5M13.1 5.1L12.5 7L14.4 7.5"
        stroke="currentColor"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="9" r="1.35" fill="currentColor" fillOpacity="0.35" />
    </svg>
  );
}

interface SnowParticleSpec {
  left: string;
  size: number;
  duration: string;
  delay: string;
  driftPx: number;
  kind: 'flake' | 'crystal' | 'warm_spark';
  maxOpacity: number;
}

const VIEWPORT_PARTICLES: SnowParticleSpec[] = [
  { left: '3%', size: 13, duration: '19s', delay: '-2s', driftPx: 22, kind: 'crystal', maxOpacity: 0.78 },
  { left: '8%', size: 5.5, duration: '15s', delay: '-9s', driftPx: -16, kind: 'flake', maxOpacity: 0.75 },
  { left: '13%', size: 4.5, duration: '21s', delay: '-5s', driftPx: 14, kind: 'warm_spark', maxOpacity: 0.72 },
  { left: '18%', size: 15, duration: '23s', delay: '-14s', driftPx: -24, kind: 'crystal', maxOpacity: 0.74 },
  { left: '24%', size: 6, duration: '16.5s', delay: '-3.5s', driftPx: 18, kind: 'flake', maxOpacity: 0.78 },
  { left: '29%', size: 11, duration: '20s', delay: '-11s', driftPx: -15, kind: 'crystal', maxOpacity: 0.68 },
  { left: '35%', size: 5, duration: '14.5s', delay: '-7s', driftPx: 16, kind: 'flake', maxOpacity: 0.74 },
  { left: '41%', size: 4.5, duration: '18.5s', delay: '-15s', driftPx: -12, kind: 'warm_spark', maxOpacity: 0.7 },
  { left: '47%', size: 14, duration: '22s', delay: '-4s', driftPx: 21, kind: 'crystal', maxOpacity: 0.75 },
  { left: '53%', size: 6.5, duration: '16s', delay: '-12s', driftPx: -18, kind: 'flake', maxOpacity: 0.8 },
  { left: '59%', size: 12, duration: '24s', delay: '-6s', driftPx: 17, kind: 'crystal', maxOpacity: 0.7 },
  { left: '65%', size: 5, duration: '15.5s', delay: '-10s', driftPx: -14, kind: 'flake', maxOpacity: 0.75 },
  { left: '71%', size: 4.5, duration: '19.5s', delay: '-1.5s', driftPx: 15, kind: 'warm_spark', maxOpacity: 0.72 },
  { left: '76%', size: 15, duration: '21.5s', delay: '-13s', driftPx: -22, kind: 'crystal', maxOpacity: 0.76 },
  { left: '82%', size: 6, duration: '17s', delay: '-8s', driftPx: 19, kind: 'flake', maxOpacity: 0.78 },
  { left: '88%', size: 12, duration: '22.5s', delay: '-3s', driftPx: -16, kind: 'crystal', maxOpacity: 0.72 },
  { left: '93%', size: 5.5, duration: '16s', delay: '-11.5s', driftPx: 13, kind: 'flake', maxOpacity: 0.75 },
  { left: '97%', size: 4.5, duration: '20s', delay: '-6.5s', driftPx: -11, kind: 'warm_spark', maxOpacity: 0.68 }
];

const FOYER_STAGE_PARTICLES: SnowParticleSpec[] = [
  { left: '6%', size: 12, duration: '10s', delay: '-1s', driftPx: 14, kind: 'crystal', maxOpacity: 0.86 },
  { left: '16%', size: 5, duration: '8.5s', delay: '-4s', driftPx: -11, kind: 'flake', maxOpacity: 0.85 },
  { left: '27%', size: 4.5, duration: '9.5s', delay: '-2.5s', driftPx: 10, kind: 'warm_spark', maxOpacity: 0.88 },
  { left: '39%', size: 14, duration: '11.5s', delay: '-6.5s', driftPx: -15, kind: 'crystal', maxOpacity: 0.82 },
  { left: '51%', size: 5.5, duration: '9s', delay: '-3s', driftPx: 12, kind: 'flake', maxOpacity: 0.85 },
  { left: '63%', size: 12, duration: '10.5s', delay: '-7.5s', driftPx: -13, kind: 'crystal', maxOpacity: 0.82 },
  { left: '75%', size: 4.5, duration: '9.2s', delay: '-1.8s', driftPx: 11, kind: 'warm_spark', maxOpacity: 0.88 },
  { left: '86%', size: 13, duration: '11s', delay: '-5.2s', driftPx: -14, kind: 'crystal', maxOpacity: 0.84 },
  { left: '94%', size: 5, duration: '8.8s', delay: '-3.8s', driftPx: 9, kind: 'flake', maxOpacity: 0.82 }
];

/**
 * Màn tuyết mùa đông đa tầng rơi êm trên Cổng Đồi Mơ, Khung tranh Sảnh và toàn không gian Thư viện.
 * Hiển thị rõ nét trên cả nền Đêm ấm (#111613) lẫn nền Giấy Cotton ban ngày (#F8F5EE).
 */
export function FestiveSnowfallOverlay({
  variant = 'foyer'
}: {
  variant?: 'gate' | 'foyer' | 'viewport';
}) {
  const particles =
    variant === 'foyer' ? FOYER_STAGE_PARTICLES : VIEWPORT_PARTICLES;
  const fallDistance = variant === 'foyer' ? '260px' : '104dvh';
  const containerClass =
    variant === 'viewport'
      ? 'festive-snow-stage fixed inset-0 overflow-hidden pointer-events-none select-none z-[24]'
      : 'festive-snow-stage absolute inset-0 overflow-hidden pointer-events-none select-none z-[6]';

  return (
    <div aria-hidden="true" className={containerClass}>
      {particles.map((p, idx) => {
        const style: React.CSSProperties & Record<string, string | number> = {
          left: p.left,
          '--snow-duration': p.duration,
          '--snow-delay': p.delay,
          '--snow-drift': `${p.driftPx}px`,
          '--snow-fall': fallDistance,
          '--snow-opacity': p.maxOpacity
        };

        if (p.kind === 'crystal') {
          return (
            <span
              key={`festive-snow-${variant}-${idx}`}
              style={style}
              className="festive-snow-particle festive-snow-crystal absolute -top-5"
            >
              <SnowCrystalMotif size={p.size} />
            </span>
          );
        }

        const isWarm = p.kind === 'warm_spark';
        return (
          <span
            key={`festive-snow-${variant}-${idx}`}
            style={{
              ...style,
              width: p.size,
              height: p.size
            }}
            className={`festive-snow-particle absolute -top-3 rounded-full ${
              isWarm ? 'festive-warm-spark' : 'festive-snow-dot'
            }`}
          />
        );
      })}
    </div>
  );
}

/**
 * Hoa văn Măng sét mùa lễ hội: Vòng nguyệt quế nhỏ & Nhánh nhựa ruồi đỏ thắm bên tên Thư Viện Đồi Mơ
 */
export function FestiveMastheadRule({
  compactOnMobile = false
}: {
  compactOnMobile?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center gap-1.5 ml-1.5 shrink-0 ${
        compactOnMobile ? 'hidden min-[390px]:inline-flex' : ''
      }`}
    >
      <span
        style={{
          background: 'linear-gradient(90deg, #F0CA7A 0%, rgba(240,202,122,0.22) 100%)'
        }}
        className="w-2.5 sm:w-4 h-[1px] block"
      />
      <NoelWreathBadge size={17} />
    </span>
  );
}

/**
 * Viền tuyết đọng mềm & nhánh nhựa ruồi góc trên mỗi Kệ sách (8 Kệ chủ đề tại Sảnh chính)
 */
export function FestiveShelfCardGarnish() {
  return (
    <>
      {/* Frosted snowdrift cap resting on top edge of shelf picture */}
      <span
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(180deg, rgba(250, 253, 255, 0.78) 0%, rgba(240, 247, 252, 0.25) 55%, rgba(255, 255, 255, 0) 100%)'
        }}
        className="absolute inset-x-0 top-0 h-2.5 pointer-events-none z-[2]"
      />
      {/* Corner holly & red berries badge */}
      <span
        aria-hidden="true"
        style={{
          backgroundColor: 'rgba(20, 33, 25, 0.62)',
          border: '1px solid rgba(242, 206, 132, 0.48)'
        }}
        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full backdrop-blur-sm flex items-center justify-center pointer-events-none z-[3] shadow-sm"
      >
        <HollySprigOrnament size={14} surface="masthead" />
      </span>
    </>
  );
}

/**
 * Họa tiết Góc Cành Thông – Nhựa Ruồi & Tuyết Đọng cho Khung Trưng Bày Sách / Kệ (StorybookHeroStage)
 * Đặt ngoài khung bìa 3:4 để bìa sách luôn sạch tuyệt đối theo Điều 3.2 GEMINI.md.
 */
export function FestiveStageCorners() {
  return (
    <>
      <span
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.72) 50%, transparent 100%)'
        }}
        className="absolute inset-x-5 top-0 h-[2px] pointer-events-none z-[2]"
      />
      <span
        aria-hidden="true"
        className="absolute top-2 left-2.5 pointer-events-none z-[3] opacity-90"
      >
        <HollySprigOrnament size={17} surface="paper" />
      </span>
      <span
        aria-hidden="true"
        className="absolute top-2 right-2.5 pointer-events-none z-[3] opacity-90"
      >
        <NoelWreathBadge size={17} />
      </span>
    </>
  );
}

/**
 * Dải Thiệp Chào Mùa Lễ Hội Gọn Ấm Trên Mọi Trang Con (Tủ sách, Kệ sách, Bộ sách, Đã lưu, Giới thiệu...)
 */
export function FestiveSubpageRibbon({
  compact = false,
  className = ''
}: {
  compact?: boolean;
  className?: string;
}) {
  const festive = useFestiveSeason();
  if (!festive.isActive) return null;

  return (
    <div
      className={`festive-noel-card rounded-[11px] ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
      } flex items-center justify-between gap-2.5 relative overflow-hidden ${className}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <NoelTreeIllustration size={compact ? 26 : 32} />
        <div className="min-w-0">
          <p
            className="text-[12px] sm:text-[12.5px] font-semibold font-editorial truncate"
            style={{ color: 'var(--text-primary)', lineHeight: 1.46 }}
          >
            {festive.foyerHeadline}
          </p>
          {!compact && (
            <p
              className="text-[11px] hidden sm:block truncate"
              style={{ color: 'var(--text-secondary)', lineHeight: 1.45 }}
            >
              {festive.foyerSubline}
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={festive.toggleSnow}
        aria-pressed={festive.snowEnabled}
        aria-label={festive.snowEnabled ? 'Tắt tuyết rơi' : 'Bật tuyết rơi'}
        style={{
          backgroundColor: festive.snowEnabled
            ? 'var(--accent-primary)'
            : 'var(--bg-surface)',
          color: festive.snowEnabled
            ? 'var(--accent-primary-fg)'
            : 'var(--text-secondary)',
          border: '1px solid var(--border-hairline)'
        }}
        className="h-7 px-2.5 rounded-full text-[10.5px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer transition hover:opacity-90 active:scale-[0.97]"
      >
        <SnowCrystalMotif size={11} />
        <span>{festive.snowEnabled ? 'Tuyết' : 'Tắt'}</span>
      </button>
    </div>
  );
}

/**
 * Minh họa Đoàn Tuần Lộc Kéo Cỗ Xe Giáng Sinh Chở Sách & Đèn Lồng Ấm (Khắc nét đồng cổ điển 220×54px)
 */
export function ReindeerSleighSvg({ width = 216 }: { width?: number }) {
  const height = Math.round(width * 0.26);
  return (
    <svg
      aria-hidden="true"
      width={width}
      height={height}
      viewBox="0 0 240 62"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Shimmering Stardust Trail & 4-Point Winter Stars behind the Sleigh */}
      <path
        d="M4 44C20 46 38 44 56 39"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeDasharray="2 3.5"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M14 36V41M11.5 38.5H16.5M30 43V47M28 45H32M45 34V38M43 36H47"
        stroke="#ECC675"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <circle cx="8" cy="43" r="1.2" fill="#F5D386" opacity="0.7" />
      <circle cx="22" cy="42" r="1.4" fill="#F5D386" opacity="0.8" />
      <circle cx="38" cy="39" r="1.3" fill="#F5D386" opacity="0.85" />

      {/* Antique Curved Wooden Sleigh Runners */}
      <path
        d="M52 46.5H104C111 46.5 116 42.5 117.5 37.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M62 46.5V40.5M88 46.5V40.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Classic Curved Sleigh Carriage Body */}
      <path
        d="M55 31C55 37.5 60 40.5 67 40.5H96C102 40.5 106.5 36.8 109 30.5C103.5 31.2 99.5 33.2 95.5 33.2H71C65.5 33.2 60.5 29.2 55 31Z"
        fill="currentColor"
        fillOpacity="0.84"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* Gift & Storybook Sack tucked in back of sleigh */}
      <path
        d="M60 31.5C59.5 25.2 64 21.8 69.5 22.8C74.2 23.6 76.2 27.5 75.5 32.5"
        fill="#B94133"
        fillOpacity="0.88"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      {/* Friendly Winter Storyteller Driver in Cloak & Cap */}
      <circle cx="84.5" cy="21.5" r="3.6" fill="currentColor" />
      <path
        d="M81 20.5C82.5 16.5 87 16.2 89.2 19.2L91.5 20.2"
        fill="#B94133"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeLinecap="round"
      />
      <circle cx="92" cy="20.3" r="1.25" fill="#FAF5E8" />
      <path
        d="M78.5 33C79.2 27.2 82.2 24.8 86.5 25.2C90.2 25.6 92.6 28.6 93.4 33"
        fill="currentColor"
      />
      {/* Warm Glowing Lantern hung at front of sleigh */}
      <circle cx="109.5" cy="29.5" r="5.2" fill="#F8D584" fillOpacity="0.35" />
      <circle cx="109.5" cy="29.5" r="2" fill="#FFE8A6" />

      {/* Golden Harness Reins linking Sleigh to Reindeer Pair */}
      <path
        d="M93 28.5C112 31.5 132 30.5 151 25.5M109 30C138 33.5 168 31.5 198 24.5"
        stroke="#E5BD6B"
        strokeWidth="1.1"
        strokeDasharray="2.5 1.5"
        strokeLinecap="round"
      />

      {/* Second Reindeer (Mid-Stride) */}
      <g transform="translate(132, 13)">
        {/* Body & Neck */}
        <ellipse cx="16" cy="18" rx="10.5" ry="5.2" transform="rotate(-6 16 18)" fill="currentColor" />
        <path d="M23 15.5L28.5 7.5L34.5 8.8L27 18.2Z" fill="currentColor" />
        {/* Antlers */}
        <path
          d="M29.2 7.5L27.5 1.8M28.2 4.6L25.2 3.4M30.5 7.2L32.2 2.2M31.4 4.5L34.2 3.5"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        {/* Leaping Forelegs & Hindlegs */}
        <path
          d="M8 20.5L1.5 28.5M11 21.5L6.5 29.5M23.5 20L30.5 26.8M25.5 19L34.2 23.5"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
        />
        {/* Little Tail */}
        <path d="M5.5 16.8L2.5 14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* Lead Reindeer (Bounding High with Glowing Warm Nose/Lantern Spark) */}
      <g transform="translate(182, 9)">
        <ellipse cx="16" cy="18" rx="11" ry="5.4" transform="rotate(-9 16 18)" fill="currentColor" />
        <path d="M23.5 15L29.5 6.8L36 8.2L27.8 18Z" fill="currentColor" />
        {/* Antlers */}
        <path
          d="M30 6.8L28.2 1M29 4L25.8 2.8M31.5 6.6L33.5 1.4M32.5 4L35.4 3"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        {/* Bounding Legs */}
        <path
          d="M7.5 20.5L0.5 27.8M11 21.5L5.8 29.2M24 19.5L32 25.5M26 18.2L36 21.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path d="M5.2 16.5L2 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        {/* Glowing Warm Beacon Nose */}
        <circle cx="36.8" cy="8.5" r="3.8" fill="#F8C868" fillOpacity="0.45" />
        <circle cx="36.8" cy="8.5" r="1.55" fill="#DF4C3C" />
      </g>
    </svg>
  );
}

const READER_BRIEF_SNOW_FLAKES: SnowParticleSpec[] = [
  { left: '4%', size: 13, duration: '6.2s', delay: '0s', driftPx: 14, kind: 'crystal', maxOpacity: 0.72 },
  { left: '9%', size: 5.5, duration: '5.8s', delay: '0.4s', driftPx: -10, kind: 'flake', maxOpacity: 0.68 },
  { left: '15%', size: 11, duration: '6.4s', delay: '0.8s', driftPx: 12, kind: 'crystal', maxOpacity: 0.62 },
  { left: '22%', size: 4.5, duration: '5.9s', delay: '0.2s', driftPx: -9, kind: 'warm_spark', maxOpacity: 0.65 },
  { left: '36%', size: 11, duration: '6.3s', delay: '0.6s', driftPx: 11, kind: 'crystal', maxOpacity: 0.42 },
  { left: '64%', size: 11, duration: '6.1s', delay: '0.5s', driftPx: -11, kind: 'crystal', maxOpacity: 0.42 },
  { left: '78%', size: 4.5, duration: '6.0s', delay: '0.3s', driftPx: 10, kind: 'warm_spark', maxOpacity: 0.65 },
  { left: '85%', size: 12, duration: '6.4s', delay: '0.7s', driftPx: -13, kind: 'crystal', maxOpacity: 0.64 },
  { left: '91%', size: 5.5, duration: '5.7s', delay: '0.1s', driftPx: 9, kind: 'flake', maxOpacity: 0.68 },
  { left: '96%', size: 13, duration: '6.3s', delay: '0.5s', driftPx: -14, kind: 'crystal', maxOpacity: 0.72 }
];

/**
 * PHÉP MÀU 30 GIÂY TRÊN TRANG ĐỌC CHỮ (/episodes/[id]):
 * Giữ trang đọc hoàn toàn yên tĩnh để đọc sâu; cứ mỗi 30 giây mới lướt nhẹ qua 1 lần (~6.8 giây)
 * luân phiên giữa:
 *   (1) Đoàn tuần lộc kéo cỗ xe Giáng sinh lướt êm qua khoảng trời đầu trang, hoặc
 *   (2) Một đợt bông tuyết nhỏ lất phất hai bên lề trang sách rồi tan êm.
 */
export function FestiveReaderPeriodicMagic() {
  const festive = useFestiveSeason();
  const [activeEvent, setActiveEvent] = useState<{
    id: number;
    kind: 'sleigh' | 'snow';
  } | null>(null);

  useEffect(() => {
    if (!festive.isActive || !festive.snowEnabled) {
      setActiveEvent(null);
      return;
    }

    let step = 0;
    let clearTimer: ReturnType<typeof setTimeout> | null = null;

    const triggerOnce = () => {
      const kind: 'sleigh' | 'snow' = step % 2 === 0 ? 'sleigh' : 'snow';
      step += 1;
      setActiveEvent({ id: Date.now(), kind });
      if (clearTimer) clearTimeout(clearTimer);
      clearTimer = setTimeout(() => {
        setActiveEvent(null);
      }, 7000);
    };

    // Lần chào nhẹ đầu tiên sau 12 giây khi bạn đọc vừa mở trang, sau đó đều đặn mỗi 30 giây
    const firstTimer = setTimeout(() => {
      triggerOnce();
    }, 12000);

    const intervalTimer = setInterval(() => {
      triggerOnce();
    }, 30000);

    return () => {
      clearTimeout(firstTimer);
      clearInterval(intervalTimer);
      if (clearTimer) clearTimeout(clearTimer);
    };
  }, [festive.isActive, festive.snowEnabled]);

  if (!festive.isActive || !festive.snowEnabled || !activeEvent) {
    return null;
  }

  return (
    <div
      key={activeEvent.id}
      aria-hidden="true"
      className="festive-reader-interlude fixed inset-0 overflow-hidden pointer-events-none select-none z-[26]"
    >
      {activeEvent.kind === 'sleigh' ? (
        <div className="reindeer-sleigh-runner reindeer-sleigh-tone absolute top-[62px] md:top-[76px] left-0">
          <ReindeerSleighSvg width={212} />
        </div>
      ) : (
        READER_BRIEF_SNOW_FLAKES.map((p, idx) => {
          const style: React.CSSProperties & Record<string, string | number> = {
            left: p.left,
            '--snow-duration': p.duration,
            '--snow-delay': p.delay,
            '--snow-drift': `${p.driftPx}px`,
            '--snow-opacity': p.maxOpacity
          };

          if (p.kind === 'crystal') {
            return (
              <span
                key={`reader-flake-${idx}`}
                style={style}
                className="reader-periodic-flake festive-snow-crystal absolute -top-4"
              >
                <SnowCrystalMotif size={p.size} />
              </span>
            );
          }

          const isWarm = p.kind === 'warm_spark';
          return (
            <span
              key={`reader-flake-${idx}`}
              style={{
                ...style,
                width: p.size,
                height: p.size
              }}
              className={`reader-periodic-flake absolute -top-3 rounded-full ${
                isWarm ? 'festive-warm-spark' : 'festive-snow-dot'
              }`}
            />
          );
        })
      )}
    </div>
  );
}
