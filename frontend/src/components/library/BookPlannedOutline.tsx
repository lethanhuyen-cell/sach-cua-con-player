'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { HydratedBook, HydratedEpisode } from '@/lib/types';
import { ChevronDownIcon } from '@/components/ui/Icons';

/**
 * Mục lục quy hoạch của Bộ sách (Cuốn -> Tập dự kiến).
 * - Tập đã phát hành (trùng mã tập trong cùng Bộ sách) tự hiện liên kết Đọc/Nghe.
 * - Tập chưa phát hành hiện nhãn mảnh "Đang biên tập", không chiếm thêm hộp phụ.
 */
function normalizeCode(code: string): string {
  const c = (code || '').normalize('NFC').trim().toUpperCase();
  return c.replace(/^0+(?=\d)/, '');
}

export function hasPlannedOutline(book: Pick<HydratedBook, 'parts'>): boolean {
  return book.parts.some((p) => (p.plannedEpisodes || []).length > 0);
}

export function BookPlannedOutline({
  book,
  accentColor,
  collapsibleWrapper = false
}: {
  book: HydratedBook;
  accentColor: string;
  collapsibleWrapper?: boolean;
}) {
  const liveByCode = useMemo(() => {
    const map = new Map<string, HydratedEpisode>();
    for (const ep of book.episodes) {
      map.set(normalizeCode(ep.episodeCode), ep);
    }
    return map;
  }, [book.episodes]);

  const groups = useMemo(
    () =>
      book.parts
        .filter((p) => (p.plannedEpisodes || []).length > 0)
        .map((p) => {
          const items = (p.plannedEpisodes || []).map((pe) => ({
            ...pe,
            live: liveByCode.get(normalizeCode(pe.code))
          }));
          return {
            part: p,
            items,
            liveCount: items.filter((i) => i.live).length
          };
        }),
    [book.parts, liveByCode]
  );

  if (groups.length === 0) return null;

  const total = groups.reduce((sum, g) => sum + g.items.length, 0);
  const live = groups.reduce((sum, g) => sum + g.liveCount, 0);

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="vn-eyebrow" style={{ color: 'var(--text-secondary)' }}>
          Mục lục bộ sách
        </h2>
        <span className="text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
          {live}/{total} tập đã lên kệ
        </span>
      </div>

      <div
        style={{
          backgroundColor: 'var(--bg-elevated)',
          border: '1px solid var(--border-hairline)'
        }}
        className="rounded-[10px] divide-y divide-[var(--border-hairline)] overflow-hidden"
      >
        {groups.map(({ part, items, liveCount }) => (
          <details key={part.id} className="group">
            <summary className="list-none cursor-pointer px-3 py-2.5 flex items-start gap-2.5 [&::-webkit-details-marker]:hidden">
              {part.coverUrl && (
                <span
                  style={{
                    border: '1px solid var(--border-hairline)',
                    backgroundColor: 'var(--bg-surface)'
                  }}
                  className="w-[44px] h-[58px] rounded-[6px] overflow-hidden shrink-0 block"
                >
                  <img
                    src={part.coverUrl}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover block"
                  />
                </span>
              )}
              <span className="flex-1 min-w-0 space-y-0.5">
                <span
                  className="block text-[13px] font-semibold font-editorial"
                  style={{ lineHeight: 1.45 }}
                >
                  {part.title}
                </span>
                {part.description && (
                  <span
                    className="block text-[11.5px] leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {part.description}
                  </span>
                )}
              </span>
              <span
                className="text-[11px] tabular-nums shrink-0 pt-0.5"
                style={{ color: liveCount > 0 ? accentColor : 'var(--text-secondary)' }}
              >
                {liveCount}/{items.length}
              </span>
              <span
                className="shrink-0 pt-0.5 transition-transform group-open:rotate-180"
                style={{ color: 'var(--text-secondary)' }}
                aria-hidden="true"
              >
                <ChevronDownIcon size={14} />
              </span>
            </summary>

            <ol className="pb-1.5">
              {items.map((item) => {
                const content = (
                  <>
                    <span
                      className="w-7 text-[11.5px] font-medium tabular-nums shrink-0"
                      style={{ color: item.live ? accentColor : 'var(--text-secondary)' }}
                    >
                      {item.code}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span
                        className="block text-[12.5px] font-editorial line-clamp-2"
                        style={{
                          lineHeight: 1.5,
                          color: item.live ? 'var(--text-primary)' : 'var(--text-secondary)'
                        }}
                      >
                        {item.title}
                      </span>
                      {item.summary && (
                        <span
                          className="block text-[11px] leading-snug line-clamp-2 mt-0.5"
                          style={{ color: 'var(--text-secondary)', opacity: 0.82 }}
                        >
                          {item.summary}
                        </span>
                      )}
                    </span>
                    <span
                      className="text-[10.5px] shrink-0 pt-0.5"
                      style={{
                        color: item.live ? accentColor : 'var(--text-secondary)',
                        opacity: item.live ? 1 : 0.75
                      }}
                    >
                      {item.live ? 'Đọc' : 'Đang biên tập'}
                    </span>
                  </>
                );
                return (
                  <li key={`${part.id}-${item.code}`}>
                    {item.live ? (
                      <Link
                        href={`/episodes/${item.live.id}`}
                        className="px-3 py-1.5 flex items-start gap-2 hover:opacity-85"
                      >
                        {content}
                      </Link>
                    ) : (
                      <div className="px-3 py-1.5 flex items-start gap-2">{content}</div>
                    )}
                  </li>
                );
              })}
            </ol>
          </details>
        ))}
      </div>
    </div>
  );
}
