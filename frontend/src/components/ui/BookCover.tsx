import React from 'react';
import { CoverFocalPoint } from '@/lib/types';
import { focalPointClass } from '@/lib/presets';

interface BookCoverProps {
  src: string;
  alt: string;
  focalPoint?: CoverFocalPoint;
  className?: string;
}

/**
 * Clean 3:4 Botanical Paper Book Cover Frame (GEMINI.md Điều 3.1 & 3.2):
 * - 1px hairline border, subtle 7px corner radius
 * - Zero overlaid badges, stickers, or OS emojis
 */
export function BookCover({
  src,
  alt,
  focalPoint = 'center',
  className = ''
}: BookCoverProps) {
  return (
    <div
      style={{
        border: '1px solid var(--border-hairline)',
        backgroundColor: 'var(--bg-surface)'
      }}
      className={`aspect-[3/4] w-full rounded-[7px] overflow-hidden relative ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={`w-full h-full object-cover block ${focalPointClass(focalPoint)}`}
        />
      ) : (
        <div
          style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          className="w-full h-full p-2 flex flex-col"
        >
          <div
            style={{ border: '1px solid var(--border-hairline)', backgroundColor: 'var(--bg-elevated)' }}
            className="w-full h-full rounded-[4px] px-2 py-2.5 flex flex-col items-center justify-between text-center"
          >
            <span
              aria-hidden="true"
              style={{ backgroundColor: 'var(--accent-warm)', opacity: 0.55 }}
              className="w-5 h-[1.5px] rounded-full shrink-0"
            />
            <span className="font-editorial font-semibold text-[11px] sm:text-[12px] leading-[1.42] line-clamp-4 px-0.5">
              {alt}
            </span>
            <span
              style={{ color: 'var(--accent-warm-text)', opacity: 0.85 }}
              className="text-[8.5px] tracking-[0.12em] uppercase font-medium shrink-0"
            >
              Đồi Mơ
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
