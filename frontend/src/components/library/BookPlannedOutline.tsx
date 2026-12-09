'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { HydratedBook, HydratedEpisode } from '@/lib/types';
import { ChevronDownIcon } from '@/components/ui/Icons';
import { vnFlow } from '@/lib/vietnameseTypography';

/**
 * Mục lục bộ sách rút gọn 2 tầng (Progressive Disclosure):
 * - Mặc định (khi bộ sách đã có tập lên kệ): thu gọn thành 1 thanh bấm mở ở cuối trang.
 * - Tầng 1 (Phần / Quyển): mặc định chỉ hiển thị Tên Phần đầy đủ rõ nét, ẩn mô tả Phần.
 * - Tầng 2 (Chương / Tập): khi mở Phần, Tên chương/tập trải hết trọn chiều ngang dòng 1 rồi phần dư mới xuống dòng 2
 *   (100% --text-primary đậm rõ). Nhãn nhỏ gọn "Sắp lên kệ" (10px) đặt gọn dưới chân Tên tập, không chiếm cột ngang.
 * - Bạn đọc bấm mũi tên ▾ ở từng Phần hoặc từng Tập mới xổ đoạn giới thiệu nội dung của mục đó.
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
  const [isWrapperOpen, setIsWrapperOpen] = useState(!collapsibleWrapper);
  const [openPartIds, setOpenPartIds] = useState<Record<string, boolean>>({});
  const [openPartIntroIds, setOpenPartIntroIds] = useState<Record<string, boolean>>({});
  const [openEpisodeSummaryKeys, setOpenEpisodeSummaryKeys] = useState<Record<string, boolean>>({});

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

  const togglePart = (partId: string) => {
    setOpenPartIds((prev) => ({ ...prev, [partId]: !prev[partId] }));
  };

  const togglePartIntro = (partId: string) => {
    setOpenPartIntroIds((prev) => ({ ...prev, [partId]: !prev[partId] }));
  };

  const toggleEpisodeSummary = (key: string) => {
    setOpenEpisodeSummaryKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const partsListElement = (
    <div
      style={{
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border-hairline)'
      }}
      className="rounded-[10px] divide-y divide-[var(--border-hairline)] overflow-hidden"
    >
      {groups.map(({ part, items, liveCount }) => {
        const isPartOpen = Boolean(openPartIds[part.id]);
        const isPartIntroOpen = Boolean(openPartIntroIds[part.id]);

        return (
          <div key={part.id}>
            <div className="px-3 py-2.5 flex items-start gap-2">
              <button
                type="button"
                aria-expanded={isPartOpen}
                onClick={() => togglePart(part.id)}
                className="flex-1 min-w-0 flex items-start justify-between gap-2 text-left"
              >
                <span
                  className="text-[13.5px] font-semibold font-editorial"
                  style={{ color: 'var(--text-primary)', lineHeight: 1.46 }}
                >
                  {vnFlow(part.title)}
                </span>
                <span className="flex items-center gap-1.5 shrink-0 pt-0.5">
                  <span
                    className="text-[11px] font-medium tabular-nums"
                    style={{ color: liveCount > 0 ? accentColor : 'var(--text-secondary)' }}
                  >
                    {liveCount}/{items.length}
                  </span>
                  <ChevronDownIcon
                    size={13}
                    className={`transition-transform ${isPartOpen ? 'rotate-180' : ''}`}
                  />
                </span>
              </button>
            </div>

            {isPartOpen && (
              <div
                style={{ borderTop: '1px solid var(--border-hairline)' }}
                className="bg-[var(--bg-canvas)]/45"
              >
                {part.description && (
                  <div
                    style={{ borderBottom: '1px solid var(--border-hairline)' }}
                    className="px-3 py-1.5"
                  >
                    <button
                      type="button"
                      aria-expanded={isPartIntroOpen}
                      onClick={() => togglePartIntro(part.id)}
                      style={{ color: 'var(--accent-warm-text)' }}
                      className="inline-flex items-center gap-1 text-[11.5px] font-semibold py-0.5"
                    >
                      <span>Giới thiệu phần này</span>
                      <ChevronDownIcon
                        size={12}
                        className={`transition-transform ${isPartIntroOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isPartIntroOpen && (
                      <p
                        className="text-[12px] leading-relaxed mt-1 pb-0.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {vnFlow(part.description)}
                      </p>
                    )}
                  </div>
                )}

                <ol className="divide-y divide-[var(--border-hairline)]">
                  {items.map((item) => {
                    const summaryKey = `${part.id}-${item.code}`;
                    const isSummaryOpen = Boolean(openEpisodeSummaryKeys[summaryKey]);
                    const hasSummary = Boolean(item.summary && item.summary.trim());

                    const titleBlock = (
                      <>
                        <span
                          className="w-6 text-[12px] font-semibold tabular-nums shrink-0 pt-[2px]"
                          style={{ color: item.live ? accentColor : 'var(--text-secondary)' }}
                        >
                          {item.code}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span
                            className="block text-[13px] font-medium font-editorial"
                            style={{
                              lineHeight: 1.46,
                              color: 'var(--text-primary)'
                            }}
                          >
                            {vnFlow(item.title)}
                          </span>
                          <span
                            className={`block text-[11px] mt-0.5 tracking-[0.01em] ${
                              item.live ? 'font-semibold' : 'italic font-normal'
                            }`}
                            style={{
                              color: item.live ? accentColor : 'var(--text-upcoming)'
                            }}
                          >
                            {item.live ? 'Đã lên kệ · Chạm để mở' : 'Sắp lên kệ'}
                          </span>
                        </span>
                      </>
                    );

                    return (
                      <li key={summaryKey} className="px-3 py-2">
                        <div className="flex items-start gap-1.5">
                          {item.live ? (
                            <Link
                              href={`/episodes/${item.live.id}`}
                              className="flex-1 min-w-0 flex items-start gap-2 hover:opacity-85"
                            >
                              {titleBlock}
                            </Link>
                          ) : (
                            <div
                              onClick={
                                hasSummary ? () => toggleEpisodeSummary(summaryKey) : undefined
                              }
                              className={`flex-1 min-w-0 flex items-start gap-2 ${
                                hasSummary ? 'cursor-pointer' : ''
                              }`}
                            >
                              {titleBlock}
                            </div>
                          )}

                          {hasSummary && (
                            <button
                              type="button"
                              aria-label={
                                isSummaryOpen
                                  ? `Ẩn giới thiệu tập ${item.code}`
                                  : `Xem giới thiệu tập ${item.code}`
                              }
                              aria-expanded={isSummaryOpen}
                              onClick={() => toggleEpisodeSummary(summaryKey)}
                              style={{
                                color: 'var(--text-primary)',
                                backgroundColor: isSummaryOpen
                                  ? 'var(--bg-surface)'
                                  : 'transparent'
                              }}
                              className="w-8 h-8 -mr-1.5 -mt-0.5 rounded-[7px] flex items-center justify-center shrink-0 hover:bg-[var(--bg-surface)] transition cursor-pointer"
                            >
                              <ChevronDownIcon
                                size={13}
                                className={`transition-transform ${
                                  isSummaryOpen ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          )}
                        </div>

                        {hasSummary && isSummaryOpen && (
                          <p
                            className="pl-8 pr-1 pt-1.5 text-[12px] leading-relaxed"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {vnFlow(item.summary)}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  if (collapsibleWrapper) {
    return (
      <div className="space-y-2">
        <button
          type="button"
          aria-expanded={isWrapperOpen}
          onClick={() => setIsWrapperOpen((v) => !v)}
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-hairline)',
            color: 'var(--text-primary)'
          }}
          className="w-full rounded-[10px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition hover:bg-[var(--bg-surface)]"
        >
          <span className="text-[13px] font-semibold font-editorial">
            Mục lục toàn bộ sách
          </span>
          <span className="flex items-center gap-2 shrink-0">
            <span
              className="text-[11.5px] font-medium tabular-nums"
              style={{ color: 'var(--text-secondary)' }}
            >
              {live}/{total} tập đã lên kệ
            </span>
            <ChevronDownIcon
              size={14}
              className={`transition-transform ${isWrapperOpen ? 'rotate-180' : ''}`}
            />
          </span>
        </button>

        {isWrapperOpen && partsListElement}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="vn-eyebrow" style={{ color: 'var(--text-primary)' }}>
          Mục lục bộ sách
        </h2>
        <span
          className="text-[11.5px] font-medium tabular-nums"
          style={{ color: 'var(--text-secondary)' }}
        >
          {live}/{total} tập đã lên kệ
        </span>
      </div>
      {partsListElement}
    </div>
  );
}
