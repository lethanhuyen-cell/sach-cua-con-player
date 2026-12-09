import React from 'react';
import { BookPreset, CoverFocalPoint } from '@/lib/types';
import { focalPointClass } from '@/lib/presets';
import { resolveThumbUrl } from '@/lib/coverThumbs.generated';

interface BookCoverProps {
  src: string;
  alt: string;
  focalPoint?: CoverFocalPoint;
  preset?: BookPreset;
  codeLabel?: string;
  subtitle?: string;
  className?: string;
}

/**
 * Clean 3:4 Botanical Paper Book Cover Frame (GEMINI.md Điều 3.1 & 3.2):
 * - 1px hairline border, subtle 7px corner radius
 * - Zero overlaid badges, stickers, or OS emojis on illustrated covers
 * - Typographic Clothbound Cotton Paper edition when artwork is pending
 */
export function BookCover({
  src,
  alt,
  focalPoint = 'center',
  preset = 'ochre',
  codeLabel,
  className = ''
}: BookCoverProps) {
  const toneClass = !src ? `cover-tone-${preset}` : '';

  return (
    <div
      style={{
        border: '1px solid var(--border-hairline)',
        backgroundColor: !src ? 'var(--cover-wash)' : 'var(--bg-surface)',
        borderLeft: !src ? '3px solid var(--cover-rule)' : undefined
      }}
      className={`aspect-[3/4] w-full rounded-[7px] overflow-hidden relative ${toneClass} ${className}`}
    >
      {src ? (
        <picture className="block w-full h-full">
          {resolveThumbUrl(src) !== src && (
            <source srcSet={resolveThumbUrl(src)} type="image/webp" />
          )}
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover block ${focalPointClass(focalPoint)}`}
          />
        </picture>
      ) : (
        <div className="w-full h-full p-2 flex flex-col">
          <div
            style={{
              border: '1px solid var(--cover-rule)',
              backgroundColor: 'var(--cover-plate)'
            }}
            className="w-full h-full rounded-[4px] px-2 py-2.5 flex flex-col items-center justify-between text-center"
          >
            {codeLabel ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: 'var(--cover-rule)' }}
                  className="w-2.5 h-[1px]"
                />
                <span
                  style={{ color: 'var(--cover-accent)' }}
                  className="text-[8.5px] font-semibold tracking-[0.12em] uppercase tabular-nums"
                >
                  {codeLabel}
                </span>
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: 'var(--cover-rule)' }}
                  className="w-2.5 h-[1px]"
                />
              </div>
            ) : (
              <span
                aria-hidden="true"
                style={{ backgroundColor: 'var(--cover-accent)', opacity: 0.55 }}
                className="w-5 h-[1.5px] rounded-full shrink-0"
              />
            )}

            <span
              style={{ color: 'var(--text-primary)' }}
              className="font-editorial font-semibold text-[11px] sm:text-[12px] leading-[1.42] line-clamp-4 px-0.5"
            >
              {alt}
            </span>

            <span
              style={{ color: 'var(--cover-accent)', opacity: 0.9 }}
              className="text-[8px] tracking-[0.14em] uppercase font-medium shrink-0"
            >
              Đồi Mơ
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
