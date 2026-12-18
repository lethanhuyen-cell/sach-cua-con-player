'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BilingualAlignmentBlock,
  BilingualReadMode,
  HydratedBook,
  HydratedEpisode
} from '@/lib/types';
import { BackToTopButton, SiblingPager } from '@/components/ui/EditorialPageNav';
import { resolveBookHall } from '@/lib/halls';
import { collectEpisodeIllustrations, parseStoryMarkdown } from '@/lib/markdown';
import {
  BOOK_PRESETS,
  detectVoiceLanguage,
  formatClock,
  formatDurationShort,
  formatReaderVoiceLabel,
  isEpisodeReadingOnly
} from '@/lib/presets';
import { useLibraryPlayer } from '@/context/LibraryPlayerContext';
import { StorybookHeroStage } from '@/components/ui/StorybookHeroStage';
import { FestiveReaderPeriodicMagic } from '@/components/ui/FestiveWinterTouches';
import { LibraryMasthead } from '@/components/layout/LibraryMasthead';
import {
  ChevronDownIcon,
  CloseIcon,
  ExpandIcon,
  MicIcon,
  MoonIcon,
  PauseIcon,
  PlayIcon,
  SunIcon
} from '@/components/ui/Icons';

const BILINGUAL_READ_MODE_STORAGE_KEY = 'litibook_bilingual_read_mode_v2';
const LEGACY_BILINGUAL_READ_MODE_STORAGE_KEY = 'litibook_bilingual_read_mode_v1';

function cleanEpisodeHeading(input: string | null | undefined): string {
  return (input || '').normalize('NFC').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();
}

function formatEnglishCategoryTag(tag: string | null | undefined): string {
  const trimmed = (tag || '').trim();
  if (!trimmed) return '';
  return trimmed
    .replace(/^Quyển\s+/i, 'Book ')
    .replace(/^Phần\s+/i, 'Part ')
    .replace(/^Chương\s+/i, 'Chapter ')
    .replace(/^Mùa\s+/i, 'Season ');
}

interface EpisodeReaderClientProps {
  book: HydratedBook;
  episode: HydratedEpisode;
  prevEpisode: HydratedEpisode | null;
  nextEpisode: HydratedEpisode | null;
  isPreview?: boolean;
}

function isSingleOuterItalicWrapped(text: string): boolean {
  const s = text.trim();
  if (
    s.length < 3 ||
    !s.startsWith('*') ||
    !s.endsWith('*') ||
    s.startsWith('**') ||
    s.endsWith('**')
  ) {
    return false;
  }
  const inner = s.slice(1, -1);
  return !inner.includes('*') && inner.trim().length > 0;
}

function unwrapSingleOuterItalic(text: string): string {
  return isSingleOuterItalicWrapped(text) ? text.trim().slice(1, -1).trim() : text;
}

function renderInlineStoryText(text: string): React.ReactNode {
  if (!text || (!text.includes('*') && !text.includes('_'))) {
    return text;
  }
  const tokenRe = /(\*\*\*[^*\n]+?\*\*\*|\*\*[^*\n]+?\*\*|\*[^*\n]+?\*)/g;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    const raw = match[0];
    if (raw.startsWith('***') && raw.endsWith('***')) {
      parts.push(
        <strong key={`fmt-${keyIdx++}`}>
          <em>{raw.slice(3, -3)}</em>
        </strong>
      );
    } else if (raw.startsWith('**') && raw.endsWith('**')) {
      parts.push(<strong key={`fmt-${keyIdx++}`}>{raw.slice(2, -2)}</strong>);
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      parts.push(<em key={`fmt-${keyIdx++}`}>{raw.slice(1, -1)}</em>);
    } else {
      parts.push(raw);
    }
    lastIdx = match.index + raw.length;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }
  return parts.length > 0 ? parts : text;
}

/**
 * Màn hình 3: Giao diện Đọc Tập liền mạch (GEMINI.md Điều 1):
 * 1. Cấm tuyệt đối mọi hộp phụ cuối tập và hộp chú thích dưới tranh.
 * 2. Ưu tiên tối đa màn hình nhiều chữ liền mạch (Text-First Continuity).
 * 3. Cụm Phát & chọn Giọng đọc gom gọn trên 1 thanh ngang mảnh 38px (ẩn hoàn toàn khi Chỉ đọc chữ).
 * 4. Vi điều khiển [⏸ 05:30] tốn 0px chiều cao thêm xuất hiện trên thanh Sticky 42px khi cuộn sâu đọc bài dài.
 * 5. Tự động lưu & khôi phục vị trí cuộn cho cả sách đọc chữ (Tiểu Hạt Dẻ) lẫn sách nói.
 */
export function EpisodeReaderClient({
  book,
  episode,
  prevEpisode,
  nextEpisode,
  isPreview = false
}: EpisodeReaderClientProps) {
  const {
    isHydrated,
    isNight,
    toggleNight,
    readerFontSize,
    adjustReaderFontSize,
    markEpisodeOpened,
    readingProgressMap,
    saveReadingProgress,
    preferredVoiceKey,
    selectVoicePreference,
    activeEpisode,
    activeTrack,
    isPlaying,
    isPlayingJingle,
    currentTime,
    duration,
    playEpisode,
    skipJingle,
    switchVoice,
    setFullPlayerOpen
  } = useLibraryPlayer();

  const [viewMode, setViewMode] = useState<'story' | 'gallery'>('story');
  const [bilingualReadMode, setBilingualReadMode] = useState<BilingualReadMode>('bilingual');
  const [selectedVoiceKey, setSelectedVoiceKey] = useState<string>(() => {
    const match = episode.audioTracks.find(
      (t) => t.voiceProfile.voiceKey === preferredVoiceKey
    );
    return (
      match?.voiceProfile.voiceKey ||
      episode.audioTracks.find((t) => t.isDefault)?.voiceProfile.voiceKey ||
      episode.audioTracks[0]?.voiceProfile.voiceKey ||
      ''
    );
  });
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isAudioStripVisible, setIsAudioStripVisible] = useState(true);

  const isThisEpisodeActive = activeEpisode?.id === episode.id;
  const isThisEpisodePlaying = isThisEpisodeActive && isPlaying;
  const hasRestoredReadModeRef = useRef<string | null>(null);

  const findBestVoiceKeyForLanguage = React.useCallback(
    (targetLang: 'vi' | 'en'): string | null => {
      const langTracks = episode.audioTracks.filter(
        (t) => detectVoiceLanguage(t.voiceProfile) === targetLang
      );
      if (langTracks.length === 0) return null;
      const preferredMatch = langTracks.find(
        (t) => t.voiceProfile.voiceKey === preferredVoiceKey
      );
      if (preferredMatch) return preferredMatch.voiceProfile.voiceKey;
      const defaultMatch = langTracks.find((t) => t.isDefault);
      return (defaultMatch || langTracks[0]).voiceProfile.voiceKey;
    },
    [episode.audioTracks, preferredVoiceKey]
  );

  useEffect(() => {
    if (hasRestoredReadModeRef.current === episode.id) return;
    hasRestoredReadModeRef.current = episode.id;
    try {
      localStorage.removeItem(LEGACY_BILINGUAL_READ_MODE_STORAGE_KEY);
      const savedMode = localStorage.getItem(BILINGUAL_READ_MODE_STORAGE_KEY);
      if (savedMode === 'vi' || savedMode === 'en' || savedMode === 'bilingual') {
        setBilingualReadMode(savedMode);
        if ((savedMode === 'en' || savedMode === 'vi') && activeEpisode?.id !== episode.id) {
          const matchedKey = findBestVoiceKeyForLanguage(savedMode);
          if (matchedKey) {
            setSelectedVoiceKey(matchedKey);
          }
        }
      } else {
        setBilingualReadMode('bilingual');
      }
    } catch {}
  }, [activeEpisode?.id, episode.id, findBestVoiceKeyForLanguage]);

  const handleBilingualReadModeChange = (nextMode: BilingualReadMode) => {
    setBilingualReadMode(nextMode);
    try {
      localStorage.setItem(BILINGUAL_READ_MODE_STORAGE_KEY, nextMode);
    } catch {}

    // Tự động đồng bộ giọng đọc tương ứng khi độc giả chuyển sang tab "English" hoặc "Tiếng Việt"
    if (nextMode === 'en' || nextMode === 'vi') {
      const matchedVoiceKey = findBestVoiceKeyForLanguage(nextMode);
      if (matchedVoiceKey) {
        setSelectedVoiceKey(matchedVoiceKey);
        if (isThisEpisodeActive) {
          switchVoice(matchedVoiceKey);
        } else {
          selectVoicePreference(matchedVoiceKey);
        }
      }
    }
  };

  const audioStripRef = useRef<HTMLDivElement | null>(null);
  const articleRef = useRef<HTMLElement | null>(null);
  const hasRestoredScrollRef = useRef<string | null>(null);
  const pendingPctRef = useRef<number | null>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);
  const lightboxOpenerRef = useRef<HTMLElement | null>(null);
  const isLightboxOpen = lightboxIndex !== null;

  // Opening an episode to read automatically clears its "Mới" badge on this device
  useEffect(() => {
    if (!isPreview) {
      markEpisodeOpened(episode.id);
    }
  }, [episode.id, isPreview, markEpisodeOpened]);

  const blocks = useMemo(() => {
    const parsed = parseStoryMarkdown(episode.contentMarkdown, episode.title);
    const paraBlocks = parsed.filter((b) => b.type === 'paragraph');
    const wrappedCount = paraBlocks.filter(
      (b) => b.type === 'paragraph' && isSingleOuterItalicWrapped(b.text)
    ).length;
    if (paraBlocks.length >= 2 && wrappedCount / paraBlocks.length >= 0.5) {
      return parsed.map((b) =>
        b.type === 'paragraph' && isSingleOuterItalicWrapped(b.text)
          ? { ...b, text: unwrapSingleOuterItalic(b.text) }
          : b
      );
    }
    return parsed;
  }, [episode.contentMarkdown, episode.title]);

  const effectiveTitleEn = useMemo(
    () => (episode.titleEn || episode.bilingualPayload?.title_en || '').trim(),
    [episode.bilingualPayload?.title_en, episode.titleEn]
  );

  const bilingualBlocks = useMemo<BilingualAlignmentBlock[]>(() => {
    const normalizeBlockItalics = (
      list: BilingualAlignmentBlock[]
    ): BilingualAlignmentBlock[] => {
      const paras = list.filter((b) => b.type === 'paragraph');
      if (paras.length < 2) return list;
      const unwrapVi =
        paras.filter((b) => isSingleOuterItalicWrapped(b.vi)).length / paras.length >= 0.5;
      const unwrapEn =
        paras.filter((b) => isSingleOuterItalicWrapped(b.en)).length / paras.length >= 0.5;
      if (!unwrapVi && !unwrapEn) return list;
      return list.map((b) =>
        b.type === 'paragraph'
          ? {
              ...b,
              vi: unwrapVi ? unwrapSingleOuterItalic(b.vi) : b.vi,
              en: unwrapEn ? unwrapSingleOuterItalic(b.en) : b.en
            }
          : b
      );
    };

    const rawBlocks = episode.bilingualPayload?.blocks;
    if (Array.isArray(rawBlocks) && rawBlocks.length > 0) {
      return normalizeBlockItalics(rawBlocks);
    }
    if (episode.isBilingual && episode.contentMarkdownEn && episode.contentMarkdownEn.trim()) {
      const enParsed = parseStoryMarkdown(
        episode.contentMarkdownEn,
        effectiveTitleEn || episode.title
      );
      const viTextBlocks = blocks.filter((b) => b.type !== 'image');
      const enTextBlocks = enParsed.filter((b) => b.type !== 'image');
      if (viTextBlocks.length > 0 && viTextBlocks.length === enTextBlocks.length) {
        let pIdx = 0;
        const aligned = viTextBlocks.map((vb, i): BilingualAlignmentBlock => {
          const eb = enTextBlocks[i];
          if (vb.type === 'divider' || eb.type === 'divider') {
            return { type: 'break', code_en: '***', code_vi: '***', en: '* * *', vi: '* * *' };
          }
          if (vb.type === 'heading' && eb.type === 'heading') {
            return { type: 'heading', en: eb.text, vi: vb.text };
          }
          pIdx += 1;
          const vText = vb.type === 'paragraph' || vb.type === 'heading' ? vb.text : '';
          const eText = eb.type === 'paragraph' || eb.type === 'heading' ? eb.text : '';
          return {
            type: 'paragraph',
            index: pIdx,
            code_en: `P${String(pIdx).padStart(2, '0')}`,
            code_vi: `Đ${String(pIdx).padStart(2, '0')}`,
            en: eText,
            vi: vText
          };
        });
        return normalizeBlockItalics(aligned);
      }
    }
    return [];
  }, [
    blocks,
    effectiveTitleEn,
    episode.bilingualPayload?.blocks,
    episode.contentMarkdownEn,
    episode.isBilingual,
    episode.title
  ]);

  const englishMarkdownSource = useMemo(() => {
    if (episode.contentMarkdownEn && episode.contentMarkdownEn.trim()) {
      return episode.contentMarkdownEn;
    }
    if (bilingualBlocks.length === 0) return '';
    return bilingualBlocks
      .map((b) => (b.type === 'break' ? '* * *' : b.type === 'heading' ? `## ${b.en}` : b.en))
      .join('\n\n');
  }, [bilingualBlocks, episode.contentMarkdownEn]);

  const blocksEn = useMemo(() => {
    if (!englishMarkdownSource) return [];
    const parsed = parseStoryMarkdown(
      englishMarkdownSource,
      effectiveTitleEn || episode.title
    );
    const paraBlocks = parsed.filter((b) => b.type === 'paragraph');
    const wrappedCount = paraBlocks.filter(
      (b) => b.type === 'paragraph' && isSingleOuterItalicWrapped(b.text)
    ).length;
    if (paraBlocks.length >= 2 && wrappedCount / paraBlocks.length >= 0.5) {
      return parsed.map((b) =>
        b.type === 'paragraph' && isSingleOuterItalicWrapped(b.text)
          ? { ...b, text: unwrapSingleOuterItalic(b.text) }
          : b
      );
    }
    return parsed;
  }, [effectiveTitleEn, englishMarkdownSource, episode.title]);

  const hasBilingualAlignment = bilingualBlocks.length > 0;
  const hasEnglishText = blocksEn.length > 0;
  const isBilingualEpisode = Boolean(
    episode.isBilingual && (hasBilingualAlignment || hasEnglishText)
  );
  const activeReadMode: BilingualReadMode = !isBilingualEpisode
    ? 'vi'
    : bilingualReadMode === 'bilingual' && !hasBilingualAlignment
      ? 'vi'
      : bilingualReadMode === 'en' && !hasEnglishText
        ? 'vi'
        : bilingualReadMode;

  const hall = useMemo(() => resolveBookHall(book), [book]);
  const illustrations = useMemo(() => collectEpisodeIllustrations(episode), [episode]);

  useEffect(() => {
    if (!isLightboxOpen) return;
    lightboxOpenerRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      lightboxCloseRef.current?.focus();
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) => (i === null ? null : Math.max(0, i - 1)));
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((i) =>
          i === null ? null : Math.min(illustrations.length - 1, i + 1)
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      lightboxOpenerRef.current?.focus?.();
    };
  }, [isLightboxOpen, illustrations.length]);

  const effectiveVoiceKey = isThisEpisodeActive
    ? activeTrack?.voiceProfile.voiceKey || selectedVoiceKey
    : selectedVoiceKey;

  const hasAudio = !isEpisodeReadingOnly(episode);
  const defaultDuration =
    episode.audioTracks.find((t) => t.voiceProfile.voiceKey === effectiveVoiceKey)
      ?.durationSeconds ||
    episode.audioTracks[0]?.durationSeconds ||
    0;

  // Observe whether the top 38px audio strip is visible in viewport; show 0px micro-control in Sticky 42px when scrolled past
  useEffect(() => {
    if (!hasAudio) {
      setIsAudioStripVisible(true);
      return;
    }
    const el = audioStripRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          setIsAudioStripVisible(entries[0].isIntersecting);
        }
      },
      { threshold: 0.05, rootMargin: '-80px 0px 0px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [episode.id, hasAudio, viewMode]);

  // Restore saved reading scroll position once per episode when in story mode
  useEffect(() => {
    if (isPreview || !isHydrated || viewMode !== 'story') return;
    if (hasRestoredScrollRef.current === episode.id) return;

    const saved = readingProgressMap[episode.id];
    hasRestoredScrollRef.current = episode.id;
    if (!saved || saved.completed || saved.scrollPercent < 5 || saved.scrollPercent >= 92) {
      return;
    }

    const timer = setTimeout(() => {
      const scrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (scrollable > 120) {
        const targetY = Math.round((saved.scrollPercent / 100) * scrollable);
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [episode.id, isHydrated, isPreview, readingProgressMap, viewMode]);

  // Debounced reading progress tracking while scrolling story prose (+ short-article & SPA unmount flush)
  useEffect(() => {
    if (isPreview || viewMode !== 'story') return;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    let shortTimer: ReturnType<typeof setTimeout> | null = null;
    pendingPctRef.current = null;

    const measurePct = (): number | null => {
      const scrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (scrollable <= 80 || window.scrollY < 48) return null;
      return Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)));
    };

    const measureAndSave = () => {
      const pct = measurePct();
      pendingPctRef.current = null;
      if (pct !== null) {
        saveReadingProgress(book.id, episode.id, pct);
      }
    };

    const onScroll = () => {
      const pct = measurePct();
      if (pct !== null) {
        pendingPctRef.current = pct;
      }
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(measureAndSave, 500);
    };

    // Auto-complete short chapters/poems that fit in one screen after reader lingers 3.5s
    const checkShortTimer = setTimeout(() => {
      const scrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (scrollable <= 80) {
        shortTimer = setTimeout(() => {
          saveReadingProgress(book.id, episode.id, 100);
        }, 3500);
      }
    }, 400);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', measureAndSave);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', measureAndSave);
      clearTimeout(checkShortTimer);
      if (shortTimer) clearTimeout(shortTimer);
      if (debounceTimer) clearTimeout(debounceTimer);
      if (pendingPctRef.current !== null) {
        saveReadingProgress(book.id, episode.id, pendingPctRef.current);
        pendingPctRef.current = null;
      }
    };
  }, [book.id, episode.id, isPreview, saveReadingProgress, viewMode]);

  const handlePlayClick = () => {
    playEpisode(book, episode, effectiveVoiceKey || undefined);
  };

  const handleVoiceChange = (newVoiceKey: string) => {
    setSelectedVoiceKey(newVoiceKey);
    if (isThisEpisodeActive) {
      switchVoice(newVoiceKey);
    } else {
      playEpisode(book, episode, newVoiceKey);
    }
  };

  const openIllustrationByUrl = (url: string) => {
    const idx = illustrations.findIndex((item) => item.url === url);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  const showStickyMicroControl =
    hasAudio && !isAudioStripVisible && (isThisEpisodeActive || viewMode === 'story');

  const ownCoverUrl = (episode.coverUrl || '').trim();
  const ownFirstIllustrationUrl = useMemo(() => {
    for (const block of blocks) {
      if (block.type === 'image' && block.url.trim()) {
        return block.url.trim();
      }
    }
    for (const ill of episode.illustrations || []) {
      if (ill.imageUrl && ill.imageUrl.trim()) {
        return ill.imageUrl.trim();
      }
    }
    return '';
  }, [blocks, episode.illustrations]);
  const partCoverUrl = useMemo(() => {
    if (!episode.partId) return '';
    return (book.parts.find((p) => p.id === episode.partId)?.coverUrl || '').trim();
  }, [book.parts, episode.partId]);
  const bookCoverUrl = (book.coverUrl || '').trim();
  const heroCoverUrl =
    ownCoverUrl ||
    ownFirstIllustrationUrl ||
    partCoverUrl ||
    bookCoverUrl ||
    (episode.effectiveCoverUrl || '').trim();
  const hasEpisodeHeroCover = Boolean(heroCoverUrl);
  const preset = BOOK_PRESETS[book.themePreset] || BOOK_PRESETS.moss;
  const heroWashBg = isNight ? preset.nightWash : preset.dayWash;

  const anchoredImagesByParagraph = useMemo(() => {
    const map = new Map<number, { url: string; alt: string }[]>();
    let paraIdx = 0;
    for (const b of blocks) {
      if (b.type === 'paragraph') {
        paraIdx += 1;
      } else if (b.type === 'image') {
        if (hasEpisodeHeroCover && b.url.trim() === heroCoverUrl) {
          continue;
        }
        const list = map.get(paraIdx) || [];
        list.push({ url: b.url, alt: b.alt });
        map.set(paraIdx, list);
      }
    }
    return map;
  }, [blocks, hasEpisodeHeroCover, heroCoverUrl]);

  const blocksEnHasOwnInlineImages = useMemo(
    () => blocksEn.some((b) => b.type === 'image'),
    [blocksEn]
  );

  const renderUncaptionedIllustration = (url: string, alt: string, key: React.Key) => (
    <div key={key} className="my-5 w-full">
      <button
        type="button"
        onClick={() => openIllustrationByUrl(url)}
        aria-label="Chạm để ngắm tranh toàn màn hình"
        style={{
          border: '1px solid var(--border-hairline)',
          backgroundColor: 'var(--bg-surface)'
        }}
        className="mx-auto rounded-[8px] overflow-hidden block shadow-sm transition active:scale-[0.995]"
      >
        <img
          src={url}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="w-auto max-w-full max-h-[68dvh] mx-auto h-auto object-contain block select-none"
        />
      </button>
    </div>
  );

  const episodeHeaderContent = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span
          lang={activeReadMode === 'en' ? 'en' : undefined}
          className="vn-eyebrow truncate"
          style={{ color: 'var(--text-secondary)' }}
        >
          {activeReadMode === 'en' ? (
            <>
              Episode {episode.episodeCode}
              {episode.categoryTag
                ? ` · ${formatEnglishCategoryTag(episode.categoryTag)}`
                : ''}
            </>
          ) : (
            <>
              Tập {episode.episodeCode}
              {episode.categoryTag ? ` · ${episode.categoryTag}` : ''}
            </>
          )}
        </span>

        {illustrations.length > 1 && (
          <div
            role="tablist"
            aria-label="Chế độ đọc hoặc xem tranh"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)'
            }}
            className="inline-flex rounded-[7px] p-0.5 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'story'}
              onClick={() => setViewMode('story')}
              style={{
                backgroundColor:
                  viewMode === 'story' ? 'var(--bg-elevated)' : 'transparent',
                color:
                  viewMode === 'story' ? 'var(--text-primary)' : 'var(--text-secondary)'
              }}
              className="px-2.5 h-7 rounded-[5px] text-[11px] font-medium transition"
            >
              Đọc truyện
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'gallery'}
              onClick={() => setViewMode('gallery')}
              style={{
                backgroundColor:
                  viewMode === 'gallery' ? 'var(--bg-elevated)' : 'transparent',
                color:
                  viewMode === 'gallery' ? 'var(--text-primary)' : 'var(--text-secondary)'
              }}
              className="px-2.5 h-7 rounded-[5px] text-[11px] font-medium transition"
            >
              Xem tranh ({illustrations.length})
            </button>
          </div>
        )}
      </div>

      <h1
        lang={activeReadMode === 'en' && effectiveTitleEn ? 'en' : undefined}
        style={{ textWrap: 'pretty', lineHeight: 1.45 }}
        className="text-[20px] md:text-[19px] lg:text-[19.5px] font-bold font-editorial mt-1.5"
      >
        {activeReadMode === 'en' && effectiveTitleEn
          ? cleanEpisodeHeading(effectiveTitleEn)
          : cleanEpisodeHeading(episode.title)}
      </h1>
      {activeReadMode === 'bilingual' && effectiveTitleEn && (
        <p
          lang="en"
          style={{ color: 'var(--text-bilingual-en)', textWrap: 'pretty', lineHeight: 1.48 }}
          className="font-editorial text-[13.5px] md:text-[13px] mt-1"
        >
          {cleanEpisodeHeading(effectiveTitleEn)}
        </p>
      )}
      {activeReadMode === 'en' && effectiveTitleEn && (
        <p
          style={{ color: 'var(--text-bilingual-en)', textWrap: 'pretty', lineHeight: 1.48 }}
          className="font-editorial text-[13.5px] md:text-[13px] mt-1"
        >
          {cleanEpisodeHeading(episode.title)}
        </p>
      )}

      {/* 3. Two-Row Spacious Audio & Full-Width Voice Control Card (Hidden completely when isTextOnly) */}
      {hasAudio && (
        <div
          ref={audioStripRef}
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)'
          }}
          className="mt-2.5 p-2 rounded-[8px] space-y-1.5"
        >
          {/* Row 1: Play + Time (+ Skip Jingle) + Expand Button ↗ */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={handlePlayClick}
                style={{
                  color:
                    isThisEpisodeActive && isPlayingJingle
                      ? 'var(--accent-warm-text)'
                      : 'var(--accent-primary)'
                }}
                className="h-7 px-1.5 inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums shrink-0 rounded-[6px] hover:bg-[var(--bg-elevated)] transition cursor-pointer"
              >
                {isThisEpisodePlaying ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
                <span>
                  {isThisEpisodeActive && isPlayingJingle
                    ? 'Nhạc hiệu Đồi Mơ...'
                    : isThisEpisodeActive && duration > 0
                      ? `${formatClock(currentTime)} / ${formatClock(duration)}`
                      : `Nghe · ${formatDurationShort(defaultDuration)}`}
                </span>
              </button>
              {isThisEpisodeActive && isPlayingJingle && (
                <button
                  type="button"
                  onClick={skipJingle}
                  style={{
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border-hairline)',
                    backgroundColor: 'var(--bg-elevated)'
                  }}
                  className="h-6 px-2 rounded-[5px] text-[11px] font-medium shrink-0 transition cursor-pointer"
                >
                  Bỏ qua
                </button>
              )}
            </div>

            <button
              type="button"
              aria-label="Mở trình phát lớn"
              onClick={() => {
                if (!isThisEpisodeActive) {
                  playEpisode(book, episode, effectiveVoiceKey || undefined);
                }
                setFullPlayerOpen(true);
              }}
              style={{ color: 'var(--text-secondary)' }}
              className="w-7 h-7 rounded-[6px] flex items-center justify-center shrink-0 hover:bg-[var(--bg-elevated)] transition cursor-pointer"
            >
              <ExpandIcon size={14} />
            </button>
          </div>

          {/* Row 2: 100%-Width Voice Selector <select> */}
          {episode.audioTracks.length > 1 ? (
            <div
              style={{
                color: 'var(--text-primary)',
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-hairline)'
              }}
              className="input-shell relative w-full flex items-center gap-1.5 text-[11.5px] lg:text-xs rounded-[6px] pl-2.5 pr-7 h-8"
            >
              <MicIcon size={13} className="shrink-0 opacity-75" />
              <select
                aria-label="Chọn giọng đọc"
                value={effectiveVoiceKey}
                onChange={(e) => handleVoiceChange(e.target.value)}
                className="w-full flex-1 min-w-0 appearance-none bg-transparent outline-none text-[11.5px] lg:text-xs font-medium truncate cursor-pointer"
              >
                {episode.audioTracks.map((t) => (
                  <option key={t.id} value={t.voiceProfile.voiceKey}>
                    {formatReaderVoiceLabel(
                      t.voiceProfile,
                      episode.audioTracks.map((x) => x.voiceProfile)
                    )}
                  </option>
                ))}
              </select>
              <ChevronDownIcon
                size={13}
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 opacity-70"
              />
            </div>
          ) : (
            <div
              style={{
                color: 'var(--text-secondary)',
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-hairline)'
              }}
              className="w-full flex items-center gap-1.5 text-[11.5px] lg:text-xs rounded-[6px] px-2.5 h-8"
            >
              <MicIcon size={13} className="shrink-0 opacity-75" />
              <span className="truncate">
                {formatReaderVoiceLabel(episode.audioTracks[0]?.voiceProfile)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* 3B. Bilingual 3-Mode Segmented Control (Only rendered when isBilingual === true; 0 OS emoji) */}
      {isBilingualEpisode && viewMode === 'story' && (
        <div
          role="tablist"
          aria-label="Chọn chế độ ngôn ngữ đọc"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-hairline)'
          }}
          className="mt-2 w-full grid grid-cols-3 gap-0.5 rounded-[8px] p-0.5"
        >
          {(
            [
              { key: 'bilingual' as const, label: 'Song ngữ', enabled: hasBilingualAlignment },
              { key: 'vi' as const, label: 'Tiếng Việt', enabled: true },
              { key: 'en' as const, label: 'English', enabled: hasEnglishText }
            ] as const
          )
            .filter((opt) => opt.enabled)
            .map((opt) => {
              const selected = activeReadMode === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleBilingualReadModeChange(opt.key)}
                  style={{
                    backgroundColor: selected ? 'var(--bg-elevated)' : 'transparent',
                    color: selected ? 'var(--text-primary)' : 'var(--text-secondary)',
                    border: selected
                      ? '1px solid var(--border-hairline)'
                      : '1px solid transparent'
                  }}
                  className="h-[30px] px-1.5 rounded-[6px] text-[11.5px] font-medium transition truncate"
                >
                  {opt.label}
                </button>
              );
            })}
        </div>
      )}
    </>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <LibraryMasthead
        compactReader
        wayfinder={{
          currentStep: 'episode',
          currentHall: hall,
          currentBook: book,
          currentEpisode: episode,
          variant: 'reader'
        }}
        actions={
          <>
            {showStickyMicroControl && (
              <button
                type="button"
                onClick={handlePlayClick}
                aria-label={isThisEpisodePlaying ? 'Tạm dừng nghe' : 'Phát tiếp'}
                style={{
                  backgroundColor: isThisEpisodePlaying
                    ? 'var(--masthead-active-bg)'
                    : 'var(--masthead-icon-bg)',
                  color: isThisEpisodePlaying
                    ? 'var(--masthead-active-fg)'
                    : 'var(--masthead-fg)',
                  border: '1px solid rgba(248, 244, 236, 0.22)'
                }}
                className="h-[30px] md:h-[34px] px-2.5 rounded-full inline-flex items-center gap-1 text-[11.5px] font-bold tabular-nums"
              >
                {isThisEpisodePlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
                {isThisEpisodeActive && duration > 0 && (
                  <span className="hidden sm:inline">{formatClock(currentTime)}</span>
                )}
              </button>
            )}

            {viewMode === 'story' && (
              <>
                <button
                  type="button"
                  aria-label="Giảm cỡ chữ"
                  onClick={() => adjustReaderFontSize(-1)}
                  className="masthead-icon-btn w-[34px] h-[34px] sm:w-9 sm:h-9 md:w-[38px] md:h-[38px] rounded-[8px] text-xs md:text-[13.5px] font-semibold flex items-center justify-center"
                >
                  A-
                </button>
                <button
                  type="button"
                  aria-label="Tăng cỡ chữ"
                  onClick={() => adjustReaderFontSize(1)}
                  className="masthead-icon-btn w-[34px] h-[34px] sm:w-9 sm:h-9 md:w-[38px] md:h-[38px] rounded-[8px] text-[13px] md:text-[14px] font-bold flex items-center justify-center"
                >
                  A+
                </button>
              </>
            )}
            <button
              type="button"
              aria-label={isNight ? 'Giao diện giấy sáng' : 'Giao diện ban đêm'}
              onClick={toggleNight}
              className="masthead-icon-btn w-[34px] h-[34px] sm:w-9 sm:h-9 md:w-[38px] md:h-[38px] rounded-[8px] flex items-center justify-center"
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

      {isPreview && (
        <div
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border-hairline)',
            color: 'var(--accent-warm-text)'
          }}
          className="px-4 py-1.5 text-[11px] font-medium text-center"
        >
          Chế độ xem trước quản trị (Bản nháp chưa công khai cho người nghe)
        </div>
      )}

      <FestiveReaderPeriodicMagic />

      {/* 2–5. Open-Book Spread on >= 768px (when cover + story mode) or Centered Editorial Column */}
      <div
        className={
          hasEpisodeHeroCover && viewMode === 'story'
            ? 'flex-1 md:grid md:grid-cols-[292px_1fr] lg:grid-cols-[312px_1fr] md:gap-7 md:px-6 md:pt-4 md:items-start'
            : `flex-1 flex flex-col w-full ${
                viewMode === 'gallery' ? 'md:max-w-[820px]' : 'md:max-w-[650px]'
              } md:mx-auto`
        }
      >
        {hasEpisodeHeroCover && viewMode === 'story' ? (
          <div className="md:sticky md:top-[80px]">
            <StorybookHeroStage
              src={heroCoverUrl}
              fallbackSrc={bookCoverUrl}
              alt={episode.title}
              focalPoint={book.coverFocalPoint}
              preset={book.themePreset}
              codeLabel={book.knowledgeMeta?.primaryLine}
              washBg={heroWashBg}
              variant="bookplate-expanded"
              roundedClass="rounded-[9px]"
              paddingXClass="px-4"
            >
              <div>{episodeHeaderContent}</div>
            </StorybookHeroStage>
          </div>
        ) : (
          <div className="px-4 md:px-6 pt-3.5 md:pt-4 pb-2">{episodeHeaderContent}</div>
        )}

        <div className="min-w-0 flex-1 flex flex-col">
          {/* 4A. Long-Form Story Reader Mode (Uncaptioned 3:4 Portrait Interleaved Illustrations) */}
          {viewMode === 'story' ? (
            <article
              ref={articleRef}
              lang={activeReadMode === 'en' ? 'en' : undefined}
              style={{
                fontSize: `${readerFontSize}px`,
                fontFamily: 'var(--font-lora), Georgia, "Times New Roman", serif'
              }}
              className={`px-4 md:px-2 pt-3 md:pt-0 pb-8 story-prose ${
                activeReadMode === 'bilingual' ? '' : 'space-y-4'
              } flex-1 max-w-[650px]`}
            >
              {activeReadMode === 'bilingual' ? (
                <>
                  {(anchoredImagesByParagraph.get(0) || []).map((img, imgIdx) =>
                    renderUncaptionedIllustration(img.url, img.alt, `bi-lead-img-${imgIdx}`)
                  )}
                  {(() => {
                    let pairParaCounter = 0;
                    return bilingualBlocks.map((blk, idx) => {
                      if (blk.type === 'break') {
                        return (
                          <div
                            key={`bi-div-${idx}`}
                            aria-hidden="true"
                            style={{ color: 'var(--accent-warm)', marginBottom: '1.25em' }}
                            className="py-1.5 text-center text-sm select-none opacity-80"
                          >
                            &#10086;
                          </div>
                        );
                      }
                      if (blk.type === 'heading') {
                        return (
                          <div key={`bi-hd-${idx}`} style={{ marginBottom: '1.25em' }}>
                            <h2 className="text-[1.12em] font-semibold font-editorial pt-2">
                              {renderInlineStoryText(blk.vi)}
                            </h2>
                            {blk.en && (
                              <p
                                lang="en"
                                style={{
                                  fontSize: '0.92em',
                                  color: 'var(--text-bilingual-en)'
                                }}
                                className="font-editorial mt-0.5"
                              >
                                {renderInlineStoryText(blk.en)}
                              </p>
                            )}
                          </div>
                        );
                      }

                      pairParaCounter += 1;
                      const currentParaIdx = blk.index || pairParaCounter;
                      const anchoredIlls = anchoredImagesByParagraph.get(currentParaIdx) || [];

                      return (
                        <React.Fragment key={`bi-pair-${idx}`}>
                          <div style={{ marginBottom: '1.55em' }}>
                            <p
                              style={{
                                fontSize: '1em',
                                lineHeight: 1.8,
                                fontFamily: 'var(--font-lora), Georgia, "Times New Roman", serif',
                                color: 'var(--text-primary)'
                              }}
                            >
                              {renderInlineStoryText(blk.vi)}
                            </p>
                            <p
                              lang="en"
                              style={{
                                fontSize: '0.92em',
                                lineHeight: 1.74,
                                fontFamily: 'var(--font-lora), Georgia, "Times New Roman", serif',
                                color: 'var(--text-bilingual-en)',
                                borderLeft: '1.5px solid var(--rule-bilingual-en)',
                                paddingLeft: '12px',
                                marginTop: '0.45em'
                              }}
                            >
                              {renderInlineStoryText(blk.en)}
                            </p>
                          </div>
                          {anchoredIlls.map((img, imgIdx) =>
                            renderUncaptionedIllustration(
                              img.url,
                              img.alt,
                              `bi-img-${currentParaIdx}-${imgIdx}`
                            )
                          )}
                        </React.Fragment>
                      );
                    });
                  })()}
                </>
              ) : activeReadMode === 'en' ? (
                <>
                  {!blocksEnHasOwnInlineImages &&
                    (anchoredImagesByParagraph.get(0) || []).map((img, imgIdx) =>
                      renderUncaptionedIllustration(img.url, img.alt, `en-lead-img-${imgIdx}`)
                    )}
                  {(() => {
                    let enParaCounter = 0;
                    return blocksEn.map((block, idx) => {
                      if (block.type === 'heading') {
                        return (
                          <h2
                            key={idx}
                            className="text-[1.12em] font-semibold font-editorial pt-3"
                          >
                            {renderInlineStoryText(block.text)}
                          </h2>
                        );
                      }
                      if (block.type === 'divider') {
                        return (
                          <div
                            key={idx}
                            aria-hidden="true"
                            style={{ color: 'var(--accent-warm)' }}
                            className="py-2 text-center text-sm select-none opacity-80"
                          >
                            &#10086;
                          </div>
                        );
                      }
                      if (block.type === 'image') {
                        if (hasEpisodeHeroCover && block.url.trim() === heroCoverUrl) {
                          return null;
                        }
                        return renderUncaptionedIllustration(block.url, block.alt, idx);
                      }
                      enParaCounter += 1;
                      const anchoredIlls = !blocksEnHasOwnInlineImages
                        ? anchoredImagesByParagraph.get(enParaCounter) || []
                        : [];
                      return (
                        <React.Fragment key={idx}>
                          <p className="text-[1em]">{renderInlineStoryText(block.text)}</p>
                          {anchoredIlls.map((img, imgIdx) =>
                            renderUncaptionedIllustration(
                              img.url,
                              img.alt,
                              `en-img-${enParaCounter}-${imgIdx}`
                            )
                          )}
                        </React.Fragment>
                      );
                    });
                  })()}
                </>
              ) : (
                blocks.map((block, idx) => {
                  if (block.type === 'heading') {
                    return (
                      <h2
                        key={idx}
                        className="text-[1.12em] font-semibold font-editorial pt-3"
                      >
                        {renderInlineStoryText(block.text)}
                      </h2>
                    );
                  }
                  if (block.type === 'divider') {
                    return (
                      <div
                        key={idx}
                        aria-hidden="true"
                        style={{ color: 'var(--accent-warm)' }}
                        className="py-2 text-center text-sm select-none opacity-80"
                      >
                        &#10086;
                      </div>
                    );
                  }
                  if (block.type === 'image') {
                    if (hasEpisodeHeroCover && block.url.trim() === heroCoverUrl) {
                      return null;
                    }
                    return renderUncaptionedIllustration(block.url, block.alt, idx);
                  }
                  return (
                    <p key={idx} className="text-[1em]">
                      {renderInlineStoryText(block.text)}
                    </p>
                  );
                })
              )}
            </article>
          ) : (
            /* 4B. Gallery Mode when an episode has multiple uploaded illustrations */
            <section
              aria-label="Bộ tranh minh họa của tập truyện"
              className="px-4 md:px-6 pt-3 pb-8 grid grid-cols-1 md:grid-cols-2 gap-5 flex-1 items-start"
            >
              {illustrations.map((ill, idx) => (
                <button
                  key={`${ill.url}-${idx}`}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Xem tranh ${idx + 1} toàn màn hình`}
                  style={{
                    border: '1px solid var(--border-hairline)',
                    backgroundColor: 'var(--bg-surface)'
                  }}
                  className="w-full mx-auto rounded-[8px] overflow-hidden block shadow-sm transition active:scale-[0.995]"
                >
                  <img
                    src={ill.url}
                    alt={ill.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto block select-none"
                  />
                </button>
              ))}
            </section>
          )}

          {/* 5. Quiet Bottom Exit, Full-Title Prev/Next Episode Pager & Static Back-to-Top */}
          <footer
            style={{ borderTop: '1px solid var(--border-hairline)' }}
            className="px-4 md:px-2 py-6 space-y-4 text-xs"
          >
            <SiblingPager
              ariaLabel="Chuyển tập trước hoặc tập tiếp theo"
              prev={
                prevEpisode
                  ? {
                      eyebrow: 'Tập trước',
                      title: `Tập ${prevEpisode.episodeCode}: ${prevEpisode.title}`,
                      href: `/episodes/${prevEpisode.id}`
                    }
                  : {
                      eyebrow: 'Quay về mục lục',
                      title: book.title,
                      href: `/books/${book.slug}`
                    }
              }
              next={
                nextEpisode
                  ? {
                      eyebrow: 'Tập tiếp theo',
                      title: `Tập ${nextEpisode.episodeCode}: ${nextEpisode.title}`,
                      href: `/episodes/${nextEpisode.id}`,
                      onClick: () => {
                        if (!isPreview) saveReadingProgress(book.id, episode.id, 100);
                      }
                    }
                  : {
                      eyebrow: 'Hoàn thành',
                      title: `Về mục lục · ${book.title}`,
                      href: `/books/${book.slug}`,
                      onClick: () => {
                        if (!isPreview) saveReadingProgress(book.id, episode.id, 100);
                      }
                    }
              }
            />
            <div className="pt-1 flex flex-col items-center gap-2.5">
              <BackToTopButton />
              <p className="text-center text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                Copyright &copy; Nancy &amp; Liti
              </p>
            </div>
          </footer>
        </div>
      </div>

      {/* Fullscreen Portrait Lightbox Modal */}
      {lightboxIndex !== null && illustrations[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xem tranh toàn màn hình"
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 bg-black/90 flex flex-col justify-between px-4 pt-[max(16px,env(safe-area-inset-top))] pb-[max(16px,env(safe-area-inset-bottom))]"
        >
          <div className="flex items-center justify-between text-[#EFE9DC] text-xs">
            <span className="tabular-nums">
              Tranh {lightboxIndex + 1} / {illustrations.length}
            </span>
            <button
              ref={lightboxCloseRef}
              type="button"
              aria-label="Đóng xem tranh"
              onClick={() => setLightboxIndex(null)}
              className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center"
            >
              <CloseIcon size={18} />
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex-1 flex items-center justify-center my-2 overflow-hidden"
          >
            <img
              src={illustrations[lightboxIndex].url}
              alt={illustrations[lightboxIndex].alt}
              className="max-h-full max-w-full object-contain rounded-[6px]"
            />
          </div>

          {illustrations.length > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between text-xs text-[#EFE9DC]"
            >
              <button
                type="button"
                disabled={lightboxIndex === 0}
                onClick={() => setLightboxIndex((i) => Math.max(0, (i ?? 0) - 1))}
                className="h-10 px-4 rounded-[8px] bg-white/10 disabled:opacity-30"
              >
                &larr; Tranh trước
              </button>
              <button
                type="button"
                disabled={lightboxIndex === illustrations.length - 1}
                onClick={() =>
                  setLightboxIndex((i) =>
                    Math.min(illustrations.length - 1, (i ?? 0) + 1)
                  )
                }
                className="h-10 px-4 rounded-[8px] bg-white/10 disabled:opacity-30"
              >
                Tranh tiếp &rarr;
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
