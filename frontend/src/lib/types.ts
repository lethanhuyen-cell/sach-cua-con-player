export type BookPreset = 'moss' | 'ochre' | 'rosewood' | 'lavender';
export type CoverFocalPoint = 'top' | 'center' | 'bottom';
export type PublishStatus = 'draft' | 'published';
export type TocMode = 'thematic' | 'sequential';
export type IngestPublishMode = 'auto_publish' | 'review_draft';

export interface PublishSettings {
  ingestPublishMode: IngestPublishMode;
  autoCloudSync: boolean;
  updatedAt: string;
}

export interface StudioBinding {
  id: string;
  studioName: string;
  bookSlug: string;
  tokenHash: string;
  tokenPreview: string;
  createdAt: string;
  lastUsedAt?: string;
}

export interface PendingEpisodeRevision {
  id: string;
  episodeId: string;
  bookId: string;
  bookSlug: string;
  episodeCode: string;
  title: string;
  titleEn?: string;
  summary: string;
  categoryTag: string;
  partId: string | null;
  coverUrl: string;
  contentMarkdown: string;
  wordCount: number;
  isBilingual?: boolean;
  contentMarkdownEn?: string;
  wordCountEn?: number;
  bilingualPayload?: BilingualStoryPayload;
  isTextOnly: boolean;
  knowledgeMeta?: KnowledgeMetadata;
  audioTracks: AudioTrack[];
  illustrations: Illustration[];
  warnings: string[];
  source: 'api' | 'cli' | 'inbox';
  submittedAt: string;
}

export interface IngestLogEntry {
  id: string;
  timestamp: string;
  source: 'api' | 'cli' | 'inbox';
  bookSlug: string;
  episodeCode: string;
  episodeId: string;
  title: string;
  finalStatus: PublishStatus;
  actionType?: 'created' | 'updated' | 'staged_revision' | 'deleted';
  warnings: string[];
  cloudSynced?: boolean;
}

export type PillarCode = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII' | 'VIII';

export type BookLineCode =
  | 'I.1'
  | 'I.2'
  | 'I.3'
  | 'I.4'
  | 'II.1'
  | 'II.2'
  | 'II.3'
  | 'II.4'
  | 'II.5'
  | 'III.1'
  | 'III.2'
  | 'III.3'
  | 'III.4'
  | 'IV.1'
  | 'IV.2'
  | 'IV.3'
  | 'IV.4'
  | 'V.1'
  | 'V.2'
  | 'V.3'
  | 'V.4'
  | 'VI.1'
  | 'VI.2'
  | 'VI.3'
  | 'VII.1'
  | 'VII.2'
  | 'VII.3'
  | 'VII.4'
  | 'VII.5'
  | 'VIII.1'
  | 'VIII.2'
  | 'VIII.3'
  | 'VIII.4';

export type AudienceBand =
  | 'foundation_8_11'
  | 'core_9_15'
  | 'mature_12_18'
  | 'cross_age'
  // Tương thích ngược dữ liệu v2.0
  | 'child_4_10'
  | 'bridge_8_12'
  | 'teen_11_15'
  | 'family_all';

export type ListeningRhythm = 'wind_down' | 'curious_evening';
export type CognitiveDensity = 'gentle' | 'balanced' | 'deep';

export type NarrativeForm =
  | 'du-ky-nhap-vai'
  | 'lich-su-phat-kien'
  | 'chan-dung-nghe-nghiep'
  | 'doi-thoai-suy-tuong'
  | 'giai-ma-doi-thuong'
  | 'van-chuong-huyen-thoai'
  | 'hai-huoc-di-dom'
  | 'trinh-tham-bi-an'
  | 'bieu-tuong-van-hoa';

export type ClassicShelfKind = 'original' | 'curated' | 'vietnam_classic' | 'world_classic';
export type LibraryLineKind = 'original' | 'curated';
export type StoryLanguageCode = 'vi' | 'en';
export type BilingualReadMode = 'vi' | 'en' | 'bilingual';

export interface BilingualAlignmentBlock {
  type: 'paragraph' | 'break' | 'heading';
  index?: number;
  code_en?: string;
  code_vi?: string;
  en: string;
  vi: string;
  words_en?: number;
  words_vi?: number;
}

export interface BilingualStoryPayload {
  book_slug?: string;
  episode_code?: string;
  title_vi?: string;
  title_en?: string;
  words_vi?: number;
  words_en?: number;
  paragraph_count?: number;
  cd014_status?: string;
  blocks: BilingualAlignmentBlock[];
}

export interface CuriosityTrailLink {
  targetEpisodeId: string;
  bridgeQuestion: string;
}

export interface KnowledgeMetadata {
  primaryPillar?: PillarCode;
  primaryLine?: BookLineCode;
  secondaryLines?: BookLineCode[];
  audienceBand?: AudienceBand;
  recommendedGrades?: number[];
  listeningRhythm?: ListeningRhythm;
  cognitiveDensity?: CognitiveDensity;
  narrativeForm?: NarrativeForm;
  crossCuttingConcepts?: string[];
  liberalCompetencies?: string[];
  curriculumAnchors?: string[];
  topicKeywords?: string[];
  curiosityTrails?: CuriosityTrailLink[];
  isRecommended?: boolean;
  recommendedNote?: string;
  recommendedOrder?: number;
  classicShelf?: ClassicShelfKind;
  readingSeason?: string;
  librarianNote?: string;
  isBilingual?: boolean;
  languages?: StoryLanguageCode[];
}

export interface VoiceProfile {
  id: string;
  voiceKey: string;
  displayName: string;
  narratorName: string;
  notes: string;
  createdAt: string;
}

export interface AudioTrack {
  id: string;
  episodeId: string;
  voiceProfileId: string;
  audioUrl: string;
  durationSeconds: number;
  fileSizeBytes: number;
  mimeType: string;
  isDefault: boolean;
  sortOrder: number;
  updatedAt: string;
}

export interface Illustration {
  id: string;
  episodeId: string;
  imageUrl: string;
  altText: string;
  sortOrder: number;
  createdAt: string;
}

/** Tập dự kiến trong Mục lục quy hoạch của một Cuốn (chưa phát hành) */
export interface PlannedEpisode {
  code: string;
  title: string;
  summary?: string;
}

export interface Part {
  id: string;
  bookId: string;
  title: string;
  description: string;
  coverUrl: string;
  sortOrder: number;
  createdAt: string;
  /** Mục lục dự kiến do Chủ thư viện quy hoạch; tập đã phát hành trùng mã sẽ tự hiện nút Đọc/Nghe */
  plannedEpisodes?: PlannedEpisode[];
}

export interface Episode {
  id: string;
  bookId: string;
  partId: string | null;
  episodeCode: string;
  title: string;
  titleEn?: string;
  summary: string;
  categoryTag: string;
  coverUrl: string;
  contentMarkdown: string;
  wordCount: number;
  isBilingual?: boolean;
  contentMarkdownEn?: string;
  wordCountEn?: number;
  bilingualPayload?: BilingualStoryPayload;
  isTextOnly: boolean;
  sortOrder: number;
  status: PublishStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  knowledgeMeta?: KnowledgeMetadata;
}

export interface Book {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  author: string;
  illustrator: string;
  ageRange: string;
  genreTag: string;
  rightsConfirmed: boolean;
  coverUrl: string;
  coverFocalPoint: CoverFocalPoint;
  themePreset: BookPreset;
  tocMode?: TocMode;
  defaultAutoNext: boolean;
  showEpisodeNumbers: boolean;
  sortOrder: number;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  knowledgeMeta?: KnowledgeMetadata;
}

export interface HydratedAudioTrack extends AudioTrack {
  voiceProfile: VoiceProfile;
}

export interface HydratedEpisode extends Episode {
  audioTracks: HydratedAudioTrack[];
  illustrations: Illustration[];
  effectiveCoverUrl: string;
}

export interface HydratedBook extends Book {
  parts: Part[];
  episodes: HydratedEpisode[];
}

export interface LibraryDatabase {
  schemaVersion: string;
  exportedAt: string;
  adminSessionVersion: number;
  voiceProfiles: VoiceProfile[];
  books: Book[];
  parts: Part[];
  episodes: Episode[];
  audioTracks: AudioTrack[];
  illustrations: Illustration[];
  orphanedMediaQueue?: { url: string; scheduledDeleteAfter: string }[];
  publishSettings?: PublishSettings;
  ingestLogs?: IngestLogEntry[];
  studioBindings?: StudioBinding[];
  pendingRevisions?: PendingEpisodeRevision[];
}

export interface LocalEpisodeProgress {
  episodeId: string;
  bookId: string;
  voiceKey: string;
  trackUpdatedAt: string;
  positionSeconds: number;
  durationSeconds: number;
  completed: boolean;
  updatedAt: number;
}

export interface LocalReadingProgress {
  episodeId: string;
  bookId: string;
  scrollPercent: number;
  completed: boolean;
  updatedAt: number;
}
