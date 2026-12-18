'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { HydratedBook, HydratedEpisode, VoiceProfile } from '@/lib/types';
import {
  formatBookDisplayGenre,
  getClassicEditionBadge,
  resolveBookHall,
  resolveBookHalls,
  sortBooksAudioFirst
} from '@/lib/halls';
import {
  BOOK_PRESETS,
  detectVoiceLanguage,
  focalPointClass,
  formatReaderVoiceLabel,
  getEpisodeDurationLabel,
  isEpisodeReadingOnly
} from '@/lib/presets';
import {
  getBookLineByCode,
  getConceptBySlug,
  matchesEpisodeKnowledgeQuery
} from '@/lib/knowledge';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { BookCover } from '@/components/ui/BookCover';
import { resolveThumbUrl } from '@/lib/coverThumbs.generated';
import { SiblingNavItem, SiblingPager, SmartBackBar } from '@/components/ui/EditorialPageNav';
import { StorybookHeroStage } from '@/components/ui/StorybookHeroStage';
import { LibraryMasthead } from '@/components/layout/LibraryMasthead';
import { FestiveSubpageRibbon } from '@/components/ui/FestiveWinterTouches';
import { BookPlannedOutline, hasPlannedOutline } from '@/components/library/BookPlannedOutline';
import { SemanticTitle, vnFlow } from '@/lib/vietnameseTypography';
import {
  BasketIcon,
  BookmarkIcon,
  BookOpenIcon,
  ChevronDownIcon,
  CloseIcon,
  MicIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  SearchIcon,
  SunIcon
} from '@/components/ui/Icons';

// Progressive Disclosure threshold: books up to 25 episodes render continuously without splitting chunks
const CHUNK_SIZE = 25;

interface CollectionGroup {
  key: string;
  label: string;
  episodes: HydratedEpisode[];
}

export function BookDetailClient({ book }: { book: HydratedBook }) {
  const {
    books,
    isNight,
    toggleNight,
    favorites,
    toggleFavorite,
    savedBookIds,
    toggleSavedBook,
    tonightEpisodeIds,
    tonightItems,
    openBasket,
    openUtilitySheet,
    toggleEpisodeInTonight,
    toggleBookInTonight,
    isBookInTonight,
    progressMap,
    readingProgressMap,
    isEpisodeNew,
    preferredVoiceKey,
    selectVoicePreference,
    activeEpisode,
    activeTrack,
    isPlaying,
    playEpisode
  } = useLibraryPlayer();

  const [showIntro, setShowIntro] = useState(() => book.episodes.length === 0);
  const [isSearchOpen, setIsSearchOpen] = useState(book.episodes.length > 15);
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<'none' | 'new' | 'saved'>('none');
  const [activeCollectionKey, setActiveCollectionKey] = useState<string>('ALL');
  const [isCollectionPickerOpen, setIsCollectionPickerOpen] = useState<boolean>(false);
  const [expandedPartDescIds, setExpandedPartDescIds] = useState<Record<string, boolean>>({});
  const [chunkIndex, setChunkIndex] = useState<number>(0);

  const preset = BOOK_PRESETS[book.themePreset] || BOOK_PRESETS.moss;
  const hall = useMemo(() => resolveBookHall(book), [book]);
  const classicEditionBadge = useMemo(() => getClassicEditionBadge(book), [book]);
  const librarianNote = (book.knowledgeMeta?.librarianNote || '').trim();
  const washBg = isNight ? preset.nightWash : preset.dayWash;
  const accentColor = isNight ? preset.nightAccent : preset.dayAccent;
  const accentTextOnSolid = isNight ? '#111613' : '#F8F5EE';

  // Available Voice Profiles across this book
  const availableVoices = useMemo<VoiceProfile[]>(() => {
    const map = new Map<string, VoiceProfile>();
    for (const ep of book.episodes) {
      for (const trk of ep.audioTracks) {
        if (!map.has(trk.voiceProfile.voiceKey)) {
          map.set(trk.voiceProfile.voiceKey, trk.voiceProfile);
        }
      }
    }
    return Array.from(map.values());
  }, [book.episodes]);

  const effectiveSelectedVoice = useMemo(() => {
    if (
      activeEpisode &&
      book.episodes.some((e) => e.id === activeEpisode.id) &&
      activeTrack
    ) {
      return activeTrack.voiceProfile.voiceKey;
    }
    if (availableVoices.some((v) => v.voiceKey === preferredVoiceKey)) {
      return preferredVoiceKey;
    }
    return availableVoices[0]?.voiceKey || '';
  }, [activeEpisode, activeTrack, availableVoices, book.episodes, preferredVoiceKey]);

  const isThematicMode = (book.tocMode || 'thematic') === 'thematic';

  // Build thematic collections from Parts or distinct episode categoryTags
  const collections = useMemo<CollectionGroup[]>(() => {
    if (!isThematicMode) return [];

    if (book.parts.length > 0) {
      return book.parts
        .map((part) => ({
          key: `part:${part.id}`,
          label: part.title,
          episodes: book.episodes.filter((ep) => ep.partId === part.id)
        }))
        .filter((g) => g.episodes.length > 0);
    }

    const catMap = new Map<string, HydratedEpisode[]>();
    for (const ep of book.episodes) {
      const cat = (ep.categoryTag || 'Chung').trim();
      const arr = catMap.get(cat) || [];
      arr.push(ep);
      catMap.set(cat, arr);
    }
    if (catMap.size <= 1) return [];

    return Array.from(catMap.entries()).map(([cat, eps]) => ({
      key: `cat:${cat}`,
      label: cat,
      episodes: eps
    }));
  }, [book.episodes, book.parts, isThematicMode]);

  // Primary CTA target for audio books
  const primaryAudioTarget = useMemo(() => {
    const audioEpisodes = book.episodes.filter((e) => !isEpisodeReadingOnly(e));
    if (audioEpisodes.length === 0) return null;

    const inProg = audioEpisodes.find((e) => {
      const p = progressMap[e.id];
      return p && p.positionSeconds > 0 && !p.completed;
    });
    if (inProg) return { episode: inProg, resume: true };

    const firstUnheard = audioEpisodes.find((e) => !progressMap[e.id]?.completed);
    return { episode: firstUnheard || audioEpisodes[0], resume: false };
  }, [book.episodes, progressMap]);

  // Primary CTA target for text-only books
  const primaryReadingTarget = useMemo(() => {
    if (book.episodes.length === 0) return null;
    const inProg = book.episodes.find((e) => {
      const rp = readingProgressMap[e.id];
      return rp && rp.scrollPercent > 0 && !rp.completed;
    });
    if (inProg) {
      return {
        episode: inProg,
        resume: true,
        scrollPercent: readingProgressMap[inProg.id].scrollPercent
      };
    }
    const firstUnread = book.episodes.find((e) => !readingProgressMap[e.id]?.completed);
    return {
      episode: firstUnread || book.episodes[0],
      resume: false,
      scrollPercent: 0
    };
  }, [book.episodes, readingProgressMap]);

  const completedAudioCount = useMemo(
    () => book.episodes.filter((ep) => progressMap[ep.id]?.completed).length,
    [book.episodes, progressMap]
  );

  const completedReadCount = useMemo(
    () => book.episodes.filter((ep) => readingProgressMap[ep.id]?.completed).length,
    [book.episodes, readingProgressMap]
  );

  const unreadNewCount = useMemo(
    () => book.episodes.filter((ep) => isEpisodeNew(ep)).length,
    [book.episodes, isEpisodeNew]
  );

  const savedInBookCount = useMemo(
    () => book.episodes.filter((ep) => favorites.includes(ep.id)).length,
    [book.episodes, favorites]
  );

  const filteredEpisodes = useMemo(() => {
    const q = searchQuery.normalize('NFC').trim().toLowerCase();

    if (q) {
      return book.episodes.filter((ep) => matchesEpisodeKnowledgeQuery(ep, q));
    }

    if (quickFilter === 'new') {
      return book.episodes.filter((ep) => isEpisodeNew(ep));
    }
    if (quickFilter === 'saved') {
      return book.episodes.filter((ep) => favorites.includes(ep.id));
    }

    if (activeCollectionKey !== 'ALL' && collections.length > 0) {
      const found = collections.find((c) => c.key === activeCollectionKey);
      if (found) return found.episodes;
    }

    return book.episodes;
  }, [
    activeCollectionKey,
    book.episodes,
    collections,
    favorites,
    isEpisodeNew,
    quickFilter,
    searchQuery
  ]);

  useEffect(() => {
    if (searchQuery.trim() || quickFilter !== 'none') {
      setChunkIndex(0);
      return;
    }
    const targetId =
      activeEpisode?.id || primaryAudioTarget?.episode.id || primaryReadingTarget?.episode.id;
    if (!targetId || filteredEpisodes.length <= CHUNK_SIZE) {
      setChunkIndex(0);
      return;
    }
    const idx = filteredEpisodes.findIndex((e) => e.id === targetId);
    setChunkIndex(idx >= 0 ? Math.floor(idx / CHUNK_SIZE) : 0);
  }, [
    activeCollectionKey,
    activeEpisode?.id,
    filteredEpisodes,
    primaryAudioTarget?.episode.id,
    primaryReadingTarget?.episode.id,
    quickFilter,
    searchQuery
  ]);

  const totalChunks = Math.ceil(filteredEpisodes.length / CHUNK_SIZE);
  const safeChunkIndex = Math.min(chunkIndex, Math.max(0, totalChunks - 1));

  const displayedEpisodes = useMemo(() => {
    if (searchQuery.trim()) {
      return filteredEpisodes.slice(0, 30);
    }
    const start = safeChunkIndex * CHUNK_SIZE;
    return filteredEpisodes.slice(start, start + CHUNK_SIZE);
  }, [filteredEpisodes, safeChunkIndex, searchQuery]);

  const chunkLabels = useMemo(() => {
    if (totalChunks <= 1 || searchQuery.trim()) return [];
    const list: { index: number; label: string }[] = [];
    for (let i = 0; i < totalChunks; i++) {
      const slice = filteredEpisodes.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
      if (slice.length === 0) continue;
      const firstCode = slice[0].episodeCode;
      const lastCode = slice[slice.length - 1].episodeCode;
      list.push({
        index: i,
        label: firstCode === lastCode ? firstCode : `${firstCode}–${lastCode}`
      });
    }
    return list;
  }, [filteredEpisodes, searchQuery, totalChunks]);

  const bookKnowledgeSummary = useMemo(() => {
    const primaryLine = getBookLineByCode(book.knowledgeMeta?.primaryLine);
    const secondaryLines = (book.knowledgeMeta?.secondaryLines || [])
      .map((code) => getBookLineByCode(code))
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
    const concepts = (book.knowledgeMeta?.crossCuttingConcepts || [])
      .map((slug) => getConceptBySlug(slug)?.label || slug)
      .filter(Boolean);
    return { primaryLine, secondaryLines, concepts };
  }, [book.knowledgeMeta]);

  const resolvedCuriosityTrails = useMemo(() => {
    const episodeLookup = new Map<
      string,
      { targetBook: HydratedBook; targetEpisode: HydratedEpisode }
    >();
    for (const b of books) {
      for (const ep of b.episodes) {
        episodeLookup.set(ep.id, { targetBook: b, targetEpisode: ep });
      }
    }

    const items: {
      sourceEpisode: HydratedEpisode;
      bridgeQuestion: string;
      targetBook: HydratedBook;
      targetEpisode: HydratedEpisode;
    }[] = [];

    for (const ep of book.episodes) {
      for (const trail of ep.knowledgeMeta?.curiosityTrails || []) {
        const found = episodeLookup.get(trail.targetEpisodeId);
        if (found) {
          items.push({
            sourceEpisode: ep,
            bridgeQuestion: trail.bridgeQuestion,
            targetBook: found.targetBook,
            targetEpisode: found.targetEpisode
          });
        }
      }
    }
    return items.slice(0, 4);
  }, [book.episodes, books]);

  const hasAudioBook = Boolean(primaryAudioTarget);

  const { prevBookNav, nextBookNav } = useMemo<{
    prevBookNav: SiblingNavItem;
    nextBookNav: SiblingNavItem;
  }>(() => {
    const sameHallBooks = sortBooksAudioFirst(
      books.filter((b) => resolveBookHalls(b).some((h) => h.slug === hall.slug))
    );
    const curIdx = sameHallBooks.findIndex((b) => b.id === book.id);

    const prevItem: SiblingNavItem =
      curIdx > 0
        ? {
            eyebrow: 'Bộ trước cùng kệ',
            title: sameHallBooks[curIdx - 1].title,
            href: `/books/${sameHallBooks[curIdx - 1].slug}`
          }
        : {
            eyebrow: 'Quay về kệ',
            title: hall.title,
            href: `/halls/${hall.slug}`
          };

    const nextItem: SiblingNavItem =
      curIdx >= 0 && curIdx < sameHallBooks.length - 1
        ? {
            eyebrow: 'Bộ tiếp cùng kệ',
            title: sameHallBooks[curIdx + 1].title,
            href: `/books/${sameHallBooks[curIdx + 1].slug}`
          }
        : {
            eyebrow: 'Xem trọn kệ',
            title: hall.title,
            href: `/halls/${hall.slug}`
          };

    return { prevBookNav: prevItem, nextBookNav: nextItem };
  }, [book.id, books, hall.slug, hall.title]);
  const summaryStats =
    book.episodes.length === 0
      ? 'Sắp lên kệ tập đầu tiên'
      : hasAudioBook
        ? completedAudioCount > 0
          ? `${completedAudioCount}/${book.episodes.length} đã nghe`
          : `${book.episodes.length} tập`
        : completedReadCount > 0
          ? `${completedReadCount}/${book.episodes.length} đã đọc`
          : `${book.episodes.length} tập · Đọc chữ`;

  return (
    <div className="pb-6">
      <LibraryMasthead
        wayfinder={{ currentStep: 'book', currentHall: hall, currentBook: book }}
        actions={
          <>
            {book.episodes.length <= 15 && (
              <button
                type="button"
                aria-pressed={isSearchOpen}
                onClick={() => {
                  setIsSearchOpen((v) => !v);
                  if (isSearchOpen) setSearchQuery('');
                }}
                aria-label="Tìm tập trong bộ sách"
                style={
                  isSearchOpen
                    ? {
                        backgroundColor: 'var(--masthead-active-bg)',
                        color: 'var(--masthead-active-fg)'
                      }
                    : undefined
                }
                className="masthead-icon-btn w-9 h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center"
              >
                <SearchIcon
                  size={18}
                  strokeWidth={1.7}
                  className="w-[17px] h-[17px] md:w-[18px] md:h-[18px]"
                />
              </button>
            )}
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
              className="masthead-icon-btn w-9 h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center relative"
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
                  favorites.length + savedBookIds.length > 0
                    ? 'var(--masthead-icon-active)'
                    : 'var(--masthead-fg)'
              }}
              className="masthead-icon-btn w-9 h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center relative"
            >
              <BookmarkIcon
                size={18}
                strokeWidth={1.7}
                filled={favorites.length + savedBookIds.length > 0}
                className="w-[17px] h-[17px] md:w-[18px] md:h-[18px]"
              />
              {favorites.length + savedBookIds.length > 0 && (
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: 'var(--masthead-active-bg)' }}
                  className="w-1.5 h-1.5 rounded-full absolute top-1.5 right-1.5"
                />
              )}
            </button>
            <button
              type="button"
              onClick={toggleNight}
              aria-label={isNight ? 'Giao diện sáng' : 'Giao diện đêm'}
              className="masthead-icon-btn w-9 h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center"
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

      <div className="px-3.5 md:px-6 pt-3.5 md:pt-4 space-y-2">
        <SmartBackBar fallbackHref={`/halls/${hall.slug}`} fallbackLabel={`Về ${hall.title}`} />
        <FestiveSubpageRibbon compact />
      </div>

      <div className="md:grid md:grid-cols-[268px_1fr] lg:grid-cols-[288px_1fr] md:gap-6 md:px-6 md:pt-2 md:items-start">
        {/* Editorial Book Showcase Stage (Centered Cover Hero on Mobile, Left Page on >= 768px) */}
        <div className="md:sticky md:top-[78px]">
          <StorybookHeroStage
            src={book.coverUrl}
            alt={book.title}
            focalPoint={book.coverFocalPoint}
            preset={book.themePreset}
            codeLabel={book.knowledgeMeta?.primaryLine}
            washBg={washBg}
            variant="showcase"
            roundedClass="rounded-[8px]"
          >
        <div className="text-center md:text-left">
          {classicEditionBadge && (
            <p
              className="text-[10.5px] font-bold uppercase tracking-wider mb-1"
              style={{ color: 'var(--accent-warm-text)' }}
            >
              {classicEditionBadge}
            </p>
          )}
          <h1
            className="text-[20px] sm:text-[22px] md:text-[18.5px] font-bold font-editorial leading-[1.38]"
            style={{ color: 'var(--text-primary)' }}
          >
            <SemanticTitle text={book.title} />
          </h1>
          <p
            className="text-[12.5px] leading-relaxed mt-1 max-w-[330px] mx-auto md:mx-0 tabular-nums"
            style={{ color: 'var(--text-secondary)' }}
          >
            {vnFlow(
              `${book.subtitle || book.author || formatBookDisplayGenre(book)} · ${summaryStats}`
            )}
          </p>

          {/* Row 1: Primary Play/Read CTA + Basket + Bookmark */}
          <div className="mt-3 flex flex-wrap items-center justify-center md:justify-start gap-2">
            {primaryAudioTarget ? (
              <button
                type="button"
                onClick={() =>
                  playEpisode(
                    book,
                    primaryAudioTarget.episode,
                    effectiveSelectedVoice || undefined
                  )
                }
                style={{
                  backgroundColor: accentColor,
                  color: accentTextOnSolid
                }}
                className="h-[38px] px-5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap shrink-0 shadow-sm transition hover:opacity-95 active:scale-[0.98]"
              >
                {activeEpisode?.id === primaryAudioTarget.episode.id && isPlaying ? (
                  <PauseIcon size={12} />
                ) : (
                  <PlayIcon size={12} />
                )}
                <span>
                  {activeEpisode?.id === primaryAudioTarget.episode.id && isPlaying
                    ? 'Đang phát'
                    : primaryAudioTarget.resume
                      ? `Tiếp tục Tập ${primaryAudioTarget.episode.episodeCode}`
                      : `Nghe Tập ${primaryAudioTarget.episode.episodeCode}`}
                </span>
              </button>
            ) : (
              primaryReadingTarget && (
                <Link
                  href={`/episodes/${primaryReadingTarget.episode.id}`}
                  style={{
                    backgroundColor: accentColor,
                    color: accentTextOnSolid
                  }}
                  className="h-[38px] px-5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap shrink-0 shadow-sm transition hover:opacity-95 active:scale-[0.98]"
                >
                  <BookOpenIcon size={13} />
                  <span>
                    {primaryReadingTarget.resume
                      ? `Đọc tiếp Tập ${primaryReadingTarget.episode.episodeCode} (${primaryReadingTarget.scrollPercent}%)`
                      : `Đọc Tập ${primaryReadingTarget.episode.episodeCode}`}
                  </span>
                </Link>
              )
            )}

            {primaryAudioTarget && (
              <button
                type="button"
                aria-label={
                  isBookInTonight(book.id)
                    ? 'Bỏ bộ sách khỏi giỏ tối nay'
                    : 'Thêm vào giỏ sách tối nay'
                }
                aria-pressed={isBookInTonight(book.id)}
                onClick={() => toggleBookInTonight(book)}
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: isBookInTonight(book.id)
                    ? '1px solid var(--accent-warm)'
                    : '1px solid var(--border-hairline)',
                  color: isBookInTonight(book.id)
                    ? 'var(--accent-warm-text)'
                    : 'var(--text-primary)'
                }}
                className="w-[38px] h-[38px] rounded-full inline-flex items-center justify-center shrink-0 transition hover:opacity-85"
              >
                <BasketIcon size={15} filled={isBookInTonight(book.id)} />
              </button>
            )}

            <button
              type="button"
              aria-label={
                savedBookIds.includes(book.id) ? 'Bỏ lưu bộ sách' : 'Lưu bộ sách để dành'
              }
              aria-pressed={savedBookIds.includes(book.id)}
              onClick={() => toggleSavedBook(book.id)}
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
                color: savedBookIds.includes(book.id)
                  ? 'var(--accent-berry)'
                  : 'var(--text-primary)'
              }}
              className="w-[38px] h-[38px] rounded-full inline-flex items-center justify-center shrink-0 transition hover:opacity-85"
            >
              <BookmarkIcon size={15} filled={savedBookIds.includes(book.id)} />
            </button>
          </div>

          {/* Row 2: Clean Male/Female Voice Selector (or Full-Width Bilingual Selector) + Collapsible Intro */}
          {(availableVoices.length > 0 || book.description || librarianNote) && (
            <div className="mt-2.5 flex flex-wrap items-center justify-center md:justify-start gap-2">
              {availableVoices.length === 2 &&
              !availableVoices.some((v) => detectVoiceLanguage(v) === 'en') ? (
                <div
                  role="group"
                  aria-label="Chọn giọng đọc Nam hoặc Nữ"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="h-[32px] p-0.5 rounded-full inline-flex items-center gap-0.5 shrink-0"
                >
                  {availableVoices.map((vp) => {
                    const isSelected = vp.voiceKey === effectiveSelectedVoice;
                    const label = formatReaderVoiceLabel(vp, availableVoices);
                    return (
                      <button
                        key={vp.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => selectVoicePreference(vp.voiceKey)}
                        style={{
                          backgroundColor: isSelected ? 'var(--bg-elevated)' : 'transparent',
                          color: isSelected ? accentColor : 'var(--text-secondary)',
                          border: isSelected
                            ? '1px solid var(--border-hairline)'
                            : '1px solid transparent'
                        }}
                        className={`h-[26px] px-2.5 rounded-full text-[11.5px] inline-flex items-center gap-1 transition ${
                          isSelected ? 'font-semibold shadow-sm' : 'font-medium hover:opacity-85'
                        }`}
                      >
                        {isSelected && <MicIcon size={10} className="shrink-0" />}
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              ) : availableVoices.length >= 2 ? (
                <div
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                    color: 'var(--text-primary)'
                  }}
                  className="input-shell relative w-full h-[34px] pl-3 pr-7 rounded-[8px] flex items-center gap-1.5 text-[11.5px] font-medium"
                >
                  <MicIcon size={12} className="shrink-0 opacity-80" />
                  <select
                    aria-label="Chọn giọng kể"
                    value={effectiveSelectedVoice}
                    onChange={(e) => selectVoicePreference(e.target.value)}
                    className="w-full flex-1 min-w-0 appearance-none bg-transparent outline-none cursor-pointer text-[11.5px] font-medium truncate"
                  >
                    {availableVoices.map((vp) => (
                      <option key={vp.id} value={vp.voiceKey}>
                        {formatReaderVoiceLabel(vp, availableVoices)}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon
                    size={13}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 opacity-70"
                  />
                </div>
              ) : availableVoices.length === 1 ? (
                <span
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-hairline)',
                    color: 'var(--text-secondary)'
                  }}
                  className="h-[32px] px-3 rounded-full inline-flex items-center gap-1 text-[11.5px] font-medium shrink-0"
                >
                  <MicIcon size={11} className="shrink-0" />
                  <span>{formatReaderVoiceLabel(availableVoices[0])}</span>
                </span>
              ) : null}

              {(book.description || librarianNote) && (
                <button
                  type="button"
                  aria-expanded={showIntro}
                  onClick={() => setShowIntro((v) => !v)}
                  style={{
                    color: 'var(--text-primary)',
                    backgroundColor: showIntro ? 'var(--bg-surface)' : 'transparent',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="h-[32px] px-3 rounded-full inline-flex items-center gap-1 text-[11.5px] font-medium whitespace-nowrap shrink-0 transition hover:bg-[var(--bg-surface)]"
                >
                  <span>Giới thiệu</span>
                  <ChevronDownIcon
                    size={12}
                    className={`transition-transform ${showIntro ? 'rotate-180' : ''}`}
                  />
                </button>
              )}
            </div>
          )}

          {showIntro && (book.description || librarianNote) && book.slug !== 'lim-va-me-vacci' && (
            <div
              style={{ borderTop: '1px solid var(--border-hairline)' }}
              className="mt-3.5 pt-3 text-left text-xs leading-relaxed space-y-1.5"
            >
              {librarianNote && (
                <p
                  className="font-editorial italic"
                  style={{ color: 'var(--accent-warm-text)' }}
                >
                  {vnFlow(`Lời Người Thủ Thư: “${librarianNote}”`)}
                </p>
              )}
              {book.description && <p>{vnFlow(book.description)}</p>}
              {book.author && (
                <p style={{ color: 'var(--text-secondary)' }}>
                  Tác giả: {book.author} · Độ tuổi: {book.ageRange}
                </p>
              )}
              {bookKnowledgeSummary.primaryLine && (
                <p style={{ color: 'var(--text-secondary)' }}>
                  {vnFlow(
                    `Dòng sách: ${bookKnowledgeSummary.primaryLine.title}${
                      bookKnowledgeSummary.secondaryLines.length > 0
                        ? ` · Giao thoa: ${bookKnowledgeSummary.secondaryLines
                            .map((l) => l.title)
                            .join(', ')}`
                        : ''
                    }`
                  )}
                </p>
              )}
              {bookKnowledgeSummary.concepts.length > 0 && (
                <div className="pt-0.5 flex flex-wrap gap-1">
                  {bookKnowledgeSummary.concepts.map((label) => (
                    <span
                      key={label}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-hairline)',
                        color: 'var(--text-secondary)'
                      }}
                      className="px-2 py-0.5 rounded-[5px] text-[11px]"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </StorybookHeroStage>
        </div>

        {/* Progressive Disclosure Table of Contents (Right Page on >= 768px) */}
        <section aria-label="Mục lục tập truyện" className="px-3.5 md:px-0 pt-3 md:pt-0 space-y-2.5 min-w-0">
        {showIntro && (book.description || librarianNote) && book.slug === 'lim-va-me-vacci' && (
          <article
            aria-label="Giới thiệu bộ truyện Lim và Vacci"
            style={{
              backgroundColor: '#FCF9F2',
              color: '#222923',
              border: isNight ? '1.5px solid rgba(196, 159, 94, 0.58)' : '1.5px solid #C6AD7E',
              boxShadow: isNight
                ? '0 14px 36px rgba(0, 0, 0, 0.48)'
                : '0 8px 24px rgba(46, 35, 18, 0.08)',
              filter: isNight ? 'brightness(0.93)' : 'none'
            }}
            className="rounded-[11px] overflow-hidden relative transition-all duration-300"
          >
            <img
              src="/images/books/lim-vacci-frame/left.webp"
              alt=""
              aria-hidden="true"
              decoding="async"
              className="absolute left-0 top-[14%] bottom-[14%] w-[26px] sm:w-[42px] h-[72%] object-fill pointer-events-none select-none opacity-95"
            />
            <img
              src="/images/books/lim-vacci-frame/right.webp"
              alt=""
              aria-hidden="true"
              decoding="async"
              className="absolute right-0 top-[14%] bottom-[14%] w-[20px] sm:w-[34px] h-[72%] object-fill pointer-events-none select-none opacity-95"
            />
            <img
              src="/images/books/lim-vacci-frame/top.webp"
              alt="Lim và Mẹ Vacci bên nhành dâu dại"
              decoding="async"
              className="w-full h-auto block relative z-10 pointer-events-none select-none"
            />
            <div className="relative z-10 px-7 sm:px-12 -mt-1 pb-1 text-left text-[13.5px] sm:text-[14.5px] leading-[1.78] space-y-2.5">
              <p
                style={{ color: '#6E5023' }}
                className="text-[11px] uppercase tracking-[0.16em] font-semibold text-center"
              >
                Giới thiệu bộ truyện
              </p>
              {librarianNote && (
                <p className="font-editorial italic" style={{ color: '#6E5023' }}>
                  {vnFlow(`“${librarianNote}”`)}
                </p>
              )}
              {book.description && (
                <p className="story-prose" style={{ color: '#222923' }}>
                  {vnFlow(book.description)}
                </p>
              )}
              {book.author && (
                <p className="text-xs pt-1" style={{ color: '#4B554D' }}>
                  Tác giả: {book.author} · Độ tuổi: {book.ageRange}
                </p>
              )}
            </div>
            <img
              src="/images/books/lim-vacci-frame/bottom.webp"
              alt="Thảm rêu miền dâu dại, cuốn sổ thực vật và bạn Sóc Nâu"
              decoding="async"
              className="w-full h-auto block -mt-1 relative z-10 pointer-events-none select-none"
            />
          </article>
        )}
        {/* 1. Search Bar (collapsible when <= 15 episodes) + New / Saved quick filters */}
        {(isSearchOpen || unreadNewCount > 0 || savedInBookCount > 0 || quickFilter !== 'none') && (
          <div className="flex items-center gap-1.5">
            {isSearchOpen ? (
              <div
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-hairline)'
                }}
                className="input-shell flex-1 h-10 px-3 rounded-[8px] flex items-center gap-2 min-w-0"
              >
                <SearchIcon size={14} className="shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm số tập hoặc tên tập..."
                  className="flex-1 bg-transparent outline-none text-base sm:text-xs min-w-0"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Xóa tìm kiếm"
                    onClick={() => setSearchQuery('')}
                    className="w-8 h-8 -mr-1 flex items-center justify-center"
                  >
                    <CloseIcon size={14} />
                  </button>
                )}
              </div>
            ) : (
              <div className="flex-1 text-xs font-semibold font-editorial" style={{ color: 'var(--text-primary)' }}>
                Mục lục ({book.episodes.length} tập)
              </div>
            )}

            {(unreadNewCount > 0 || quickFilter === 'new') && (
              <button
                type="button"
                aria-pressed={quickFilter === 'new'}
                onClick={() =>
                  setQuickFilter((prev) => (prev === 'new' ? 'none' : 'new'))
                }
                style={{
                  backgroundColor:
                    quickFilter === 'new' ? 'var(--accent-warm)' : 'var(--bg-surface)',
                  color:
                    quickFilter === 'new' ? '#1B140A' : 'var(--accent-warm-text)',
                  border: '1px solid var(--border-hairline)'
                }}
                className="h-9 px-2.5 rounded-[8px] text-xs font-semibold shrink-0 tabular-nums"
              >
                Mới ({unreadNewCount})
              </button>
            )}

            {(savedInBookCount > 0 || quickFilter === 'saved') && (
              <button
                type="button"
                aria-label="Lọc tập đã lưu"
                aria-pressed={quickFilter === 'saved'}
                onClick={() =>
                  setQuickFilter((prev) => (prev === 'saved' ? 'none' : 'saved'))
                }
                style={{
                  backgroundColor:
                    quickFilter === 'saved' ? 'var(--accent-berry)' : 'var(--bg-surface)',
                  color:
                    quickFilter === 'saved' ? '#F8F5EE' : 'var(--text-secondary)',
                  border: '1px solid var(--border-hairline)'
                }}
                className="h-9 px-2.5 rounded-[8px] text-xs font-medium inline-flex items-center gap-1 shrink-0 tabular-nums"
              >
                <BookmarkIcon size={13} filled={quickFilter === 'saved'} />
                <span>{savedInBookCount}</span>
              </button>
            )}
          </div>
        )}

        {/* 2. Full-Title Expandable Part / Volume Selector (Zero Truncated Tabs) */}
        {collections.length > 0 && !searchQuery.trim() && quickFilter === 'none' && (
          <div
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-hairline)'
            }}
            className="rounded-[10px] overflow-hidden"
          >
            {(() => {
              const selectedCol =
                activeCollectionKey === 'ALL'
                  ? null
                  : collections.find((c) => c.key === activeCollectionKey) || null;
              const currentLabel = selectedCol ? selectedCol.label : 'Tất cả các phần';
              const currentCount = selectedCol ? selectedCol.episodes.length : book.episodes.length;

              return (
                <>
                  <button
                    type="button"
                    aria-expanded={isCollectionPickerOpen}
                    onClick={() => setIsCollectionPickerOpen((v) => !v)}
                    className="w-full px-3 py-2.5 flex items-start justify-between gap-2.5 text-left transition hover:bg-[var(--bg-surface)]"
                  >
                    <span className="flex-1 min-w-0">
                      <span
                        className="block text-[10.5px] font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Chọn phần / chương
                      </span>
                      <span
                        className="block text-[13.5px] font-semibold font-editorial mt-0.5"
                        style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}
                      >
                        {vnFlow(currentLabel)}
                      </span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0 pt-2">
                      <span
                        className="text-[11.5px] font-semibold tabular-nums"
                        style={{ color: accentColor }}
                      >
                        {currentCount} tập
                      </span>
                      <ChevronDownIcon
                        size={14}
                        className={`transition-transform ${
                          isCollectionPickerOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </span>
                  </button>

                  {isCollectionPickerOpen && (
                    <div
                      style={{ borderTop: '1px solid var(--border-hairline)' }}
                      className="divide-y divide-[var(--border-hairline)] bg-[var(--bg-canvas)]/50"
                    >
                      <button
                        type="button"
                        aria-pressed={activeCollectionKey === 'ALL'}
                        onClick={() => {
                          setActiveCollectionKey('ALL');
                          setChunkIndex(0);
                          setIsCollectionPickerOpen(false);
                        }}
                        style={{
                          backgroundColor:
                            activeCollectionKey === 'ALL' ? 'var(--bg-surface)' : 'transparent'
                        }}
                        className="w-full px-3 py-2.5 flex items-start justify-between gap-2 text-left transition hover:bg-[var(--bg-surface)]"
                      >
                        <span
                          className="text-[13px] font-semibold font-editorial"
                          style={{
                            color:
                              activeCollectionKey === 'ALL' ? accentColor : 'var(--text-primary)',
                            lineHeight: 1.45
                          }}
                        >
                          Tất cả các phần
                        </span>
                        <span
                          className="text-[11.5px] font-medium tabular-nums shrink-0 pt-0.5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {book.episodes.length} tập
                        </span>
                      </button>

                      {collections.map((col) => {
                        const active = activeCollectionKey === col.key;
                        return (
                          <button
                            key={col.key}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setActiveCollectionKey(col.key);
                              setChunkIndex(0);
                              setIsCollectionPickerOpen(false);
                            }}
                            style={{
                              backgroundColor: active ? 'var(--bg-surface)' : 'transparent'
                            }}
                            className="w-full px-3 py-2.5 flex items-start justify-between gap-2 text-left transition hover:bg-[var(--bg-surface)]"
                          >
                            <span
                              className="flex-1 min-w-0 text-[13px] font-semibold font-editorial"
                              style={{
                                color: active ? accentColor : 'var(--text-primary)',
                                lineHeight: 1.45
                              }}
                            >
                              {vnFlow(col.label)}
                            </span>
                            <span
                              className="text-[11.5px] font-medium tabular-nums shrink-0 pt-0.5"
                              style={{
                                color: active ? accentColor : 'var(--text-secondary)'
                              }}
                            >
                              {col.episodes.length} tập
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        )}

        {/* 3. 25-Episode Range Chunks (Hidden for <= 25 episodes) */}
        {chunkLabels.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {chunkLabels.map((chunk) => {
              const active = safeChunkIndex === chunk.index;
              return (
                <button
                  key={chunk.index}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setChunkIndex(chunk.index)}
                  style={{
                    backgroundColor: active ? 'var(--text-primary)' : 'transparent',
                    color: active ? 'var(--bg-canvas)' : 'var(--text-secondary)',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="h-8 px-2.5 rounded-[6px] text-[11px] font-semibold shrink-0 tabular-nums"
                >
                  {chunk.label}
                </button>
              );
            })}
          </div>
        )}

        {/* 4. Minimalist High-Density Episode List */}
        {book.episodes.length === 0 ? (
          <div className="space-y-3">
            <div
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-hairline)',
                color: 'var(--text-secondary)'
              }}
              className="rounded-[10px] p-4 space-y-1.5"
            >
              <p className="text-xs font-semibold font-editorial" style={{ color: 'var(--text-primary)' }}>
                Sách mới mở kệ
              </p>
              <p className="text-xs leading-relaxed">
                Các tập đầu tiên của bộ sách đang được biên tập và chuẩn bị lên kệ.
              </p>
            </div>

            {hasPlannedOutline(book) ? (
              <BookPlannedOutline book={book} accentColor={accentColor} />
            ) : book.parts.length > 0 && (
              <div className="space-y-2">
                <h2 className="vn-eyebrow" style={{ color: 'var(--text-primary)' }}>
                  Các phần trong bộ sách ({book.parts.length} phần)
                </h2>
                <div
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="rounded-[10px] divide-y divide-[var(--border-hairline)] overflow-hidden"
                >
                  {book.parts.map((part, idx) => {
                    const isDescOpen = Boolean(expandedPartDescIds[part.id]);
                    return (
                      <div key={part.id} className="px-3 py-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className="text-[13.5px] font-semibold font-editorial"
                            style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}
                          >
                            {idx + 1}. {vnFlow(part.title)}
                          </p>
                          {part.description && (
                            <button
                              type="button"
                              aria-label={
                                isDescOpen
                                  ? `Ẩn giới thiệu ${part.title}`
                                  : `Xem giới thiệu ${part.title}`
                              }
                              aria-expanded={isDescOpen}
                              onClick={() =>
                                setExpandedPartDescIds((prev) => ({
                                  ...prev,
                                  [part.id]: !prev[part.id]
                                }))
                              }
                              className="w-7 h-7 -my-1 -mr-1 rounded-[6px] flex items-center justify-center shrink-0 hover:bg-[var(--bg-surface)]"
                            >
                              <ChevronDownIcon
                                size={13}
                                className={`transition-transform ${isDescOpen ? 'rotate-180' : ''}`}
                              />
                            </button>
                          )}
                        </div>
                        {part.description && isDescOpen && (
                          <p
                            className="text-[12px] leading-relaxed mt-1.5"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {vnFlow(part.description)}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : displayedEpisodes.length === 0 ? (
          <div
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--text-secondary)'
            }}
            className="rounded-[10px] p-5 text-center space-y-2"
          >
            <p className="text-xs font-editorial">
              Không có tập nào trong mục lọc hiện tại.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setQuickFilter('none');
                setActiveCollectionKey('ALL');
              }}
              style={{ color: accentColor }}
              className="text-xs font-semibold underline"
            >
              Hiển thị lại toàn bộ danh sách
            </button>
          </div>
        ) : (
          <div
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-hairline)'
            }}
            className="rounded-[10px] divide-y divide-[var(--border-hairline)] overflow-hidden"
          >
            {displayedEpisodes.map((ep) => {
              const prog = progressMap[ep.id];
              const readProg = readingProgressMap[ep.id];
              const isEpActive = activeEpisode?.id === ep.id;
              const isEpPlaying = isEpActive && isPlaying;
              const isSaved = favorites.includes(ep.id);
              const isNew = isEpisodeNew(ep);
              const audioPct =
                prog && prog.durationSeconds > 0
                  ? Math.min(
                      99,
                      Math.round((prog.positionSeconds / prog.durationSeconds) * 100)
                    )
                  : 0;

              const preferredTrack =
                ep.audioTracks.find(
                  (t) => t.voiceProfile.voiceKey === effectiveSelectedVoice
                ) || ep.audioTracks[0];
              const durationText = getEpisodeDurationLabel(ep, {
                preferredDurationSeconds: preferredTrack?.durationSeconds
              });

              return (
                <div
                  key={ep.id}
                  style={{
                    backgroundColor: isEpActive ? washBg : 'transparent'
                  }}
                  className="px-3 py-2.5 flex items-start gap-2.5 transition"
                >
                  {/* Episode Number */}
                  {book.showEpisodeNumbers && (
                    <Link
                      href={`/episodes/${ep.id}`}
                      style={{
                        color: isEpActive ? accentColor : 'var(--text-primary)'
                      }}
                      className="w-4 pt-1 text-xs font-semibold tabular-nums shrink-0 text-left"
                    >
                      {ep.episodeCode}
                    </Link>
                  )}

                  {/* Miniature 32×42px (3:4) Clean Watercolor Thumbnail */}
                  <Link
                    href={`/episodes/${ep.id}`}
                    aria-label={`Đọc ${ep.title}`}
                    style={{
                      border: '1px solid var(--border-hairline)',
                      backgroundColor: 'var(--bg-surface)'
                    }}
                    className="w-[34px] h-[45px] mt-0.5 rounded-[4px] overflow-hidden shrink-0 block"
                  >
                    <picture className="block w-full h-full">
                      {resolveThumbUrl(ep.effectiveCoverUrl) !== ep.effectiveCoverUrl && (
                        <source srcSet={resolveThumbUrl(ep.effectiveCoverUrl)} type="image/webp" />
                      )}
                      <img
                        src={ep.effectiveCoverUrl}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className={`w-full h-full object-cover block ${focalPointClass(
                          book.coverFocalPoint
                        )}`}
                      />
                    </picture>
                  </Link>

                  {/* Full Episode / Chapter Title (Fills Line 1 completely before wrapping) */}
                  <Link href={`/episodes/${ep.id}`} className="flex-1 min-w-0 py-0.5">
                    <h3
                      style={{
                        color: isEpActive ? accentColor : 'var(--text-primary)',
                        lineHeight: 1.46
                      }}
                      className="text-[13.5px] md:text-[14px] font-semibold font-editorial"
                    >
                      {vnFlow(ep.title)}
                    </h3>
                    <div
                      className="text-[11.5px] tabular-nums flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <span>{durationText}</span>
                      {isNew && (
                        <span
                          style={{ color: 'var(--accent-warm-text)' }}
                          className="font-semibold"
                        >
                          &middot; Mới
                        </span>
                      )}
                      {prog?.completed ? (
                        <span style={{ color: accentColor }} className="font-medium">
                          &middot; Đã nghe
                        </span>
                      ) : audioPct > 0 ? (
                        <span style={{ color: 'var(--accent-warm-text)' }} className="font-medium">
                          &middot; Nghe {audioPct}%
                        </span>
                      ) : readProg?.completed ? (
                        <span style={{ color: accentColor }} className="font-medium">
                          &middot; Đã đọc
                        </span>
                      ) : readProg && readProg.scrollPercent > 3 ? (
                        <span style={{ color: 'var(--accent-warm-text)' }} className="font-medium">
                          &middot; Đọc {readProg.scrollPercent}%
                        </span>
                      ) : null}
                    </div>
                  </Link>

                  {/* Accessible 36×36px Tonight Basket + Bookmark + Play Buttons */}
                  <div className="flex items-center gap-1 shrink-0 pt-0.5">
                    {!isEpisodeReadingOnly(ep) && (
                      <button
                        type="button"
                        aria-label={
                          tonightEpisodeIds.includes(ep.id)
                            ? `Bỏ ${ep.title} khỏi giỏ tối nay`
                            : `Thêm ${ep.title} vào giỏ tối nay`
                        }
                        aria-pressed={tonightEpisodeIds.includes(ep.id)}
                        onClick={() => toggleEpisodeInTonight(ep.id)}
                        style={{
                          color: tonightEpisodeIds.includes(ep.id)
                            ? 'var(--accent-warm-text)'
                            : 'var(--text-secondary)'
                        }}
                        className="w-9 h-9 rounded-[8px] flex items-center justify-center hover:bg-[var(--bg-surface)] transition cursor-pointer"
                      >
                        <BasketIcon
                          size={15}
                          filled={tonightEpisodeIds.includes(ep.id)}
                        />
                      </button>
                    )}

                    <button
                      type="button"
                      aria-label={isSaved ? 'Bỏ lưu' : 'Lưu tập'}
                      aria-pressed={isSaved}
                      onClick={() => toggleFavorite(ep.id)}
                      style={{
                        color: isSaved ? 'var(--accent-berry)' : 'var(--text-secondary)'
                      }}
                      className="w-9 h-9 rounded-[8px] flex items-center justify-center hover:bg-[var(--bg-surface)] transition cursor-pointer"
                    >
                      <BookmarkIcon size={15} filled={isSaved} />
                    </button>

                    {!isEpisodeReadingOnly(ep) && (
                      <button
                        type="button"
                        aria-label={isEpPlaying ? `Tạm dừng ${ep.title}` : `Phát ${ep.title}`}
                        onClick={() =>
                          playEpisode(book, ep, effectiveSelectedVoice || undefined)
                        }
                        style={{
                          backgroundColor: isEpPlaying
                            ? accentColor
                            : 'var(--bg-surface)',
                          color: isEpPlaying ? accentTextOnSolid : accentColor,
                          border: '1px solid var(--border-hairline)'
                        }}
                        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition hover:opacity-90"
                      >
                        {isEpPlaying ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Chunk Switcher when > 25 episodes */}
        {chunkLabels.length > 1 && (
          <div className="pt-1 flex items-center justify-between text-xs">
            <button
              type="button"
              disabled={safeChunkIndex === 0}
              onClick={() => {
                setChunkIndex((i) => Math.max(0, i - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              style={{ color: 'var(--text-secondary)' }}
              className="h-9 px-3 rounded-[7px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] disabled:opacity-35 tabular-nums"
            >
              &larr; Chặng trước
            </button>
            <span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              Chặng {safeChunkIndex + 1} / {totalChunks}
            </span>
            <button
              type="button"
              disabled={safeChunkIndex >= totalChunks - 1}
              onClick={() => {
                setChunkIndex((i) => Math.min(totalChunks - 1, i + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              style={{ color: accentColor }}
              className="h-9 px-3 rounded-[7px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-semibold disabled:opacity-35 tabular-nums"
            >
              Chặng tiếp &rarr;
            </button>
          </div>
        )}

        {/* 4b. Planned outline (Cuốn -> Tập dự kiến) when the book already has live episodes */}
        {book.episodes.length > 0 &&
          hasPlannedOutline(book) &&
          !searchQuery.trim() &&
          quickFilter === 'none' && (
            <div className="pt-3">
              <BookPlannedOutline
                book={book}
                accentColor={accentColor}
                collapsibleWrapper={true}
              />
            </div>
          )}

        {/* 5. Cross-Disciplinary Curiosity Trails (Only on Book TOC, never on Episode Reader) */}
        {resolvedCuriosityTrails.length > 0 && !searchQuery.trim() && quickFilter === 'none' && (
          <div className="pt-3 space-y-2">
            <h2 className="vn-eyebrow" style={{ color: 'var(--text-secondary)' }}>
              Mạch kết nối liên ngành
            </h2>
            <div className="space-y-2">
              {resolvedCuriosityTrails.map((trail, idx) => (
                <Link
                  key={`${trail.sourceEpisode.id}-${trail.targetEpisode.id}-${idx}`}
                  href={`/episodes/${trail.targetEpisode.id}`}
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-hairline)'
                  }}
                  className="block rounded-[10px] p-3 space-y-1 transition hover:opacity-90"
                >
                  <p className="text-xs font-editorial leading-relaxed">
                    {vnFlow(trail.bridgeQuestion)}
                  </p>
                  <p
                    className="text-[11px] font-medium truncate tabular-nums"
                    style={{ color: accentColor }}
                  >
                    Từ Tập {trail.sourceEpisode.episodeCode} &rarr; {trail.targetBook.title} · Tập{' '}
                    {trail.targetEpisode.episodeCode}: {trail.targetEpisode.title}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div
          style={{ borderTop: '1px solid var(--border-hairline)' }}
          className="pt-4"
        >
          <SiblingPager
            prev={prevBookNav}
            next={nextBookNav}
            ariaLabel="Chuyển bộ sách cùng kệ"
          />
        </div>
        </section>
      </div>
    </div>
  );
}
