import fs from 'fs';
import path from 'path';
import type {
  HydratedAudioTrack,
  HydratedBook,
  HydratedEpisode,
  LibraryDatabase,
  VoiceProfile
} from './types';

function readLibraryDb(): LibraryDatabase {
  const candidates = [
    path.resolve(process.cwd(), 'data', 'library_db.json'),
    path.resolve(process.cwd(), '..', 'data', 'library_db.json')
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(raw) as LibraryDatabase;
    }
  }
  return {
    schemaVersion: '2.0',
    exportedAt: new Date().toISOString(),
    adminSessionVersion: 1,
    voiceProfiles: [],
    books: [],
    parts: [],
    episodes: [],
    audioTracks: [],
    illustrations: []
  };
}

function hydratePublished(db: LibraryDatabase): HydratedBook[] {
  const voiceMap = new Map<string, VoiceProfile>(
    (db.voiceProfiles || []).map((v) => [v.id, v])
  );

  return (db.books || [])
    .filter((b) => !b.deletedAt && b.status === 'published')
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((book) => {
      const parts = (db.parts || [])
        .filter((p) => p.bookId === book.id)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const partMap = new Map(parts.map((p) => [p.id, p]));

      const episodes: HydratedEpisode[] = (db.episodes || [])
        .filter((ep) => ep.bookId === book.id && !ep.deletedAt && ep.status === 'published')
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((ep) => {
          const tracks: HydratedAudioTrack[] = (db.audioTracks || [])
            .filter((t) => t.episodeId === ep.id)
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((t) => ({
              ...t,
              voiceProfile: voiceMap.get(t.voiceProfileId) || {
                id: t.voiceProfileId,
                voiceKey: 'default',
                displayName: 'Giọng đọc',
                narratorName: '',
                notes: '',
                createdAt: t.updatedAt
              }
            }));

          const illustrations = (db.illustrations || [])
            .filter((ill) => ill.episodeId === ep.id)
            .sort((a, b) => a.sortOrder - b.sortOrder);

          const ownEpisodeCover = (ep.coverUrl || '').trim();
          const firstIllustrationCover = (illustrations[0]?.imageUrl || '').trim();
          const partCover = (ep.partId ? partMap.get(ep.partId)?.coverUrl || '' : '').trim();
          const bookCover = (book.coverUrl || '').trim();
          const effectiveCoverUrl =
            ownEpisodeCover ||
            firstIllustrationCover ||
            partCover ||
            bookCover ||
            '/images/books/lim-vacci-cover.jpg';

          return {
            ...ep,
            audioTracks: tracks,
            illustrations,
            effectiveCoverUrl
          };
        });

      return { ...book, parts, episodes };
    });
}

export function getPublishedLibraryLocal(): HydratedBook[] {
  return hydratePublished(readLibraryDb()).filter(
    (b) =>
      b.episodes.length > 0 ||
      b.parts.some((p) => (p.plannedEpisodes || []).length > 0) ||
      Boolean(b.description?.trim())
  );
}

export function getEpisodeWithContextLocal(episodeId: string): {
  book: HydratedBook;
  episode: HydratedEpisode;
  prevEpisode: HydratedEpisode | null;
  nextEpisode: HydratedEpisode | null;
  isPreview: boolean;
} | null {
  const books = hydratePublished(readLibraryDb());
  for (const book of books) {
    const idx = book.episodes.findIndex((e) => e.id === episodeId);
    if (idx !== -1) {
      return {
        book,
        episode: book.episodes[idx],
        prevEpisode: idx > 0 ? book.episodes[idx - 1] : null,
        nextEpisode: idx < book.episodes.length - 1 ? book.episodes[idx + 1] : null,
        isPreview: false
      };
    }
  }
  return null;
}
