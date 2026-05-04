import { convertFileSrc, invoke, isTauri } from '@tauri-apps/api/core';
import { create } from 'zustand';
import { mockSongs } from '../data/mockSongs';
import type { Song, SongLyrics } from '../types/music';
import { parseLrc } from '../utils/lrc';
import { LOCAL_MUSIC_ACCENT, LOCAL_MUSIC_COVER } from '../utils/localMusic';
import { logger } from '../utils/logger';

type LibrarySongRecord = Omit<Song, 'audioUrl' | 'accent'> & {
  filePath: string;
  metadataError?: string | null;
};

type SongLyricsRecord = Omit<SongLyrics, 'filePath'> & {
  filePath?: string | null;
};

export type SaveImportedSongsResult = {
  saved: number;
  skipped: number;
  parseFailed: number;
  songs: Song[];
};

export type Playlist = {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  createdAt: string;
  updatedAt: string;
  songCount: number;
};

export type PlaylistSong = Song & {
  playlistAddedAt: string;
  sortOrder: number;
};

export type AddSongToPlaylistResult = {
  ok: boolean;
  status: 'added' | 'already_exists' | 'error';
  message: string;
  playlist?: Playlist;
};

export type ScanProgress = {
  isScanning: boolean;
  folderPath: string | null;
  currentPath: string | null;
  totalFiles: number;
  processed: number;
  imported: number;
  skipped: number;
  parseFailed: number;
  missingOrNoAccess: number;
  message: string | null;
};

export type LibraryStats = {
  localSongCount: number;
  demoSongCount: number;
  missingSongCount: number;
  playlistCount: number;
  totalDuration: number;
};

export type AppDataInfo = {
  appDataDir: string;
  databasePath: string;
};

export type DesktopSettings = {
  closeToTray: boolean;
  showTrayIcon: boolean;
  rememberWindowState: boolean;
};

export type AppearanceTheme = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';
export type AccentColor = 'rose' | 'violet' | 'blue' | 'emerald' | 'amber';

export type AppearanceSettings = {
  theme: AppearanceTheme;
  accentColor: AccentColor;
};

export type LibraryView = 'songs' | 'albums' | 'artists' | 'liked' | 'recent' | 'playlists' | 'settings';
export type LibrarySortBy = 'addedAt' | 'title' | 'artist' | 'album' | 'duration' | 'playCount' | 'lastPlayedAt';
export type SortDirection = 'asc' | 'desc';
export type PlaybackMode = 'sequence' | 'repeat_all' | 'repeat_one' | 'shuffle';

export type FolderScanResult = Omit<ScanProgress, 'isScanning' | 'currentPath' | 'message'> & {
  folderPath: string;
  songs: Song[];
};

type LibrarySettingsRecord = {
  defaultMusicFolder: string | null;
};

type AppearanceSettingsRecord = Partial<AppearanceSettings>;

type FolderScanResultRecord = Omit<FolderScanResult, 'songs'> & {
  songs: LibrarySongRecord[];
};

type PlaybackStateRecord = {
  queueIds: string[];
  currentSongId: string | null;
  currentTime: number;
  volume: number;
  muted: boolean;
  playbackMode: PlaybackMode;
  updatedAt: string;
};

type PlaylistSongRecord = {
  song: LibrarySongRecord;
  addedAt: string;
  sortOrder: number;
};

type PlaylistDetailRecord = {
  playlist: Playlist;
  songs: PlaylistSongRecord[];
};

type LocalPlaylistSongRecord = {
  songId: string;
  addedAt: string;
  sortOrder: number;
};

type LocalPlaylistStorage = {
  playlists: Playlist[];
  playlistSongs: Record<string, LocalPlaylistSongRecord[]>;
};

type PlaybackPreferences = {
  restoreQueue: boolean;
  restoreProgress: boolean;
};

type PlayerState = {
  songs: Song[];
  importedSongs: Song[];
  playlists: Playlist[];
  selectedPlaylistId: string | null;
  selectedPlaylistSongs: PlaylistSong[];
  playlistError: string | null;
  queue: Song[];
  currentIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  seekTo: number;
  seekNonce: number;
  pendingAutoPlay: boolean;
  playbackError: string | null;
  libraryLoaded: boolean;
  libraryError: string | null;
  defaultMusicFolder: string | null;
  libraryStats: LibraryStats | null;
  appDataInfo: AppDataInfo | null;
  desktopSettings: DesktopSettings;
  appearanceTheme: AppearanceTheme;
  resolvedTheme: ResolvedTheme;
  accentColor: AccentColor;
  settingsError: string | null;
  currentLyrics: SongLyrics | null;
  lyricsLoading: boolean;
  lyricsError: string | null;
  scanProgress: ScanProgress | null;
  isScanning: boolean;
  scanError: string | null;
  libraryView: LibraryView;
  searchQuery: string;
  sortBy: LibrarySortBy;
  sortDirection: SortDirection;
  selectedAlbum: string | null;
  selectedArtist: string | null;
  playbackMode: PlaybackMode;
  restorePlaybackQueue: boolean;
  restorePlaybackProgress: boolean;
  queueFallbackToLibrary: boolean;
  shuffleHistory: string[];
  playbackStateLoaded: boolean;
  currentSong: () => Song | undefined;
  getLikedSongs: () => Song[];
  loadLibrary: () => Promise<void>;
  loadLibrarySettings: () => Promise<void>;
  saveImportedSongs: (songs: Song[]) => Promise<SaveImportedSongsResult>;
  scanLibraryFolder: (folderPath?: string, saveAsDefault?: boolean) => Promise<FolderScanResult | null>;
  rescanLibrary: () => Promise<FolderScanResult | null>;
  clearDefaultMusicFolder: () => Promise<void>;
  loadLibraryStats: () => Promise<void>;
  loadAppDataInfo: () => Promise<void>;
  resetLibrary: () => Promise<void>;
  clearRecentlyPlayed: () => Promise<void>;
  exportLibraryJson: () => Promise<string>;
  loadDesktopSettings: () => Promise<void>;
  updateDesktopSettings: (patch: Partial<DesktopSettings>) => Promise<void>;
  loadAppearanceSettings: () => Promise<void>;
  setAppearanceTheme: (theme: AppearanceTheme) => Promise<void>;
  setAccentColor: (accentColor: AccentColor) => Promise<void>;
  applyTheme: () => void;
  loadLyricsForSong: (songId: string | null | undefined) => Promise<void>;
  importLyricsForCurrentSong: () => Promise<void>;
  clearLyricsForCurrentSong: () => Promise<void>;
  loadPlaylists: () => Promise<void>;
  createPlaylist: (name: string, description?: string) => Promise<Playlist | null>;
  updatePlaylist: (playlistId: string, patch: Partial<Pick<Playlist, 'name' | 'description' | 'coverUrl'>>) => Promise<Playlist | null>;
  deletePlaylist: (playlistId: string) => Promise<boolean>;
  selectPlaylist: (playlistId: string | null) => Promise<void>;
  addSongToPlaylist: (playlistId: string, songId: string) => Promise<AddSongToPlaylistResult>;
  removeSongFromPlaylist: (playlistId: string, songId: string) => Promise<void>;
  clearPlaylist: (playlistId: string) => Promise<void>;
  playPlaylist: (playlistId?: string) => Promise<void>;
  clearPlaylistError: () => void;
  removeSongFromLibrary: (songId: string) => Promise<boolean>;
  markSongMissing: (songId: string, missing?: boolean) => Promise<void>;
  toggleSongLiked: (songId: string) => Promise<void>;
  recordSongPlayed: (songId: string) => Promise<void>;
  playSong: (songId: string, contextSongs?: Song[], fallbackToLibrary?: boolean) => void;
  playAlbum: (album: string) => void;
  togglePlay: () => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setPendingAutoPlay: (pendingAutoPlay: boolean) => void;
  playNext: (song?: Song | string) => void;
  playPrevious: () => void;
  seek: (seconds: number) => void;
  setCurrentTime: (seconds: number) => void;
  setDuration: (seconds: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setPlaybackError: (message: string | null) => void;
  updateSongDuration: (songId: string, duration: number) => void;
  addToQueue: (song: Song | string) => void;
  removeFromQueue: (songIdOrIndex: string | number) => void;
  clearQueue: () => void;
  selectQueueIndex: (index: number) => void;
  setPlaybackMode: (mode: PlaybackMode) => void;
  togglePlaybackMode: () => void;
  setRestorePlaybackQueue: (enabled: boolean) => void;
  setRestorePlaybackProgress: (enabled: boolean) => void;
  restorePlaybackState: () => Promise<void>;
  savePlaybackState: () => Promise<void>;
  setLibraryView: (view: LibraryView) => void;
  setSearchQuery: (query: string) => void;
  setSortBy: (sortBy: LibrarySortBy) => void;
  setSortDirection: (sortDirection: SortDirection) => void;
  selectAlbum: (album: string | null) => void;
  selectArtist: (artist: string | null) => void;
};

const initialSong = mockSongs[0];
const missingFileMessage = 'File missing or permission expired. Rescan the library or remove this record.';
const desktopOnlyScanMessage = 'Folder scanning is only available in the desktop app.';
const desktopDemoLyricsMessage = 'Lyrics for demo songs are not persisted in desktop mode.';
const playbackStateStorageKey = 'luma-music-player.playback-state';
const playlistStorageKey = 'luma-music-player.playlists';
const lyricsStorageKey = 'luma-music-player.lyrics';
const playbackPreferencesStorageKey = 'luma-music-player.playback-preferences';
const appearanceStorageKey = 'luma-music-player.appearance';
const playbackModes: PlaybackMode[] = ['sequence', 'repeat_all', 'repeat_one', 'shuffle'];
const appearanceThemes: AppearanceTheme[] = ['dark', 'light', 'system'];
const accentColors: AccentColor[] = ['rose', 'violet', 'blue', 'emerald', 'amber'];
let playbackStateSaveTimer: ReturnType<typeof setTimeout> | undefined;

const defaultDesktopSettings: DesktopSettings = {
  closeToTray: true,
  showTrayIcon: true,
  rememberWindowState: true,
};

const defaultAppearanceSettings: AppearanceSettings = {
  theme: 'dark',
  accentColor: 'rose',
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const patchSongDuration = (songs: Song[], songId: string, duration: number) =>
  songs.map((song) => (song.id === songId ? { ...song, duration } : song));
const patchSong = (songs: Song[], songId: string, patch: Partial<Song>) =>
  songs.map((song) => (song.id === songId ? { ...song, ...patch } : song));
const mergeByFilePath = (existingSongs: Song[], newSongs: Song[]) => {
  const knownPaths = new Set(existingSongs.map((song) => song.filePath).filter(Boolean));
  const uniqueNewSongs = newSongs.filter((song) => song.filePath && !knownPaths.has(song.filePath));
  return [...existingSongs, ...uniqueNewSongs];
};

function buildMockSongs(currentSongs: Song[] = mockSongs): Song[] {
  const currentById = new Map(currentSongs.map((song) => [song.id, song]));

  return mockSongs.map((song) => {
    const current = currentById.get(song.id);

    return current
      ? {
          ...song,
          liked: current.liked,
          playCount: current.playCount,
          lastPlayedAt: current.lastPlayedAt,
        }
      : song;
  });
}

const buildLibrary = (importedSongs: Song[], currentSongs?: Song[]) => [...importedSongs, ...buildMockSongs(currentSongs)];

function normalizeLocalSong(song: LibrarySongRecord | Song): Song {
  const typedSong = song as Partial<Song> & LibrarySongRecord;
  const filePath = typedSong.filePath;

  return {
    id: typedSong.id,
    title: typedSong.title,
    artist: typedSong.artist,
    album: typedSong.album,
    coverUrl: typedSong.coverUrl || LOCAL_MUSIC_COVER,
    duration: Number.isFinite(typedSong.duration) ? typedSong.duration : 0,
    audioUrl: typedSong.audioUrl || (isTauri() ? convertFileSrc(filePath) : filePath),
    accent: typedSong.accent || LOCAL_MUSIC_ACCENT,
    source: 'local',
    addedAt: typedSong.addedAt,
    extension: typedSong.extension,
    fileSize: typedSong.fileSize,
    liked: typedSong.liked ?? false,
    playCount: typedSong.playCount ?? 0,
    lastPlayedAt: typedSong.lastPlayedAt ?? null,
    missing: typedSong.missing ?? false,
    filePath,
    metadataError: typedSong.metadataError ?? undefined,
  };
}

function normalizePlaylist(playlist: Playlist): Playlist {
  return {
    id: playlist.id,
    name: playlist.name,
    description: playlist.description ?? '',
    coverUrl: playlist.coverUrl || LOCAL_MUSIC_COVER,
    createdAt: playlist.createdAt,
    updatedAt: playlist.updatedAt,
    songCount: Number.isFinite(playlist.songCount) ? playlist.songCount : 0,
  };
}

function normalizePlaylistDetail(detail: PlaylistDetailRecord): { playlist: Playlist; songs: PlaylistSong[] } {
  return {
    playlist: normalizePlaylist(detail.playlist),
    songs: detail.songs.map((entry) => ({
      ...normalizeLocalSong(entry.song),
      playlistAddedAt: entry.addedAt,
      sortOrder: entry.sortOrder,
    })),
  };
}

function emptyLocalPlaylistStorage(): LocalPlaylistStorage {
  return { playlists: [], playlistSongs: {} };
}

function loadLocalPlaylistStorage(): LocalPlaylistStorage {
  try {
    const rawValue = localStorage.getItem(playlistStorageKey);
    if (!rawValue) {
      return emptyLocalPlaylistStorage();
    }

    const parsed = JSON.parse(rawValue) as Partial<LocalPlaylistStorage>;
    return {
      playlists: Array.isArray(parsed.playlists) ? parsed.playlists.map(normalizePlaylist) : [],
      playlistSongs: parsed.playlistSongs && typeof parsed.playlistSongs === 'object' ? parsed.playlistSongs : {},
    };
  } catch (error) {
    logger.error('Failed to load playlists from localStorage', error);
    return emptyLocalPlaylistStorage();
  }
}

function saveLocalPlaylistStorage(storage: LocalPlaylistStorage) {
  try {
    localStorage.setItem(playlistStorageKey, JSON.stringify(storage));
  } catch (error) {
    logger.error('Failed to save playlists to localStorage', error);
  }
}

function normalizeSongLyrics(record: SongLyricsRecord | SongLyrics): SongLyrics {
  const lines = Array.isArray(record.lines)
    ? record.lines
        .map((line) => ({
          time: Number(line.time),
          text: typeof line.text === 'string' ? line.text : '',
        }))
        .filter((line) => Number.isFinite(line.time) && line.time >= 0 && line.text.trim())
        .sort((left, right) => left.time - right.time)
    : [];
  const now = new Date().toISOString();

  return {
    id: record.id,
    songId: record.songId,
    source: record.source,
    filePath: record.filePath ?? null,
    rawText: typeof record.rawText === 'string' ? record.rawText : '',
    parsedJson: record.parsedJson,
    lines,
    createdAt: record.createdAt || now,
    updatedAt: record.updatedAt || now,
  };
}

function loadLocalLyricsStorage(): Record<string, SongLyrics> {
  try {
    const rawValue = localStorage.getItem(lyricsStorageKey);
    if (!rawValue) {
      return {};
    }

    const parsed = JSON.parse(rawValue) as Record<string, SongLyricsRecord>;
    const storage: Record<string, SongLyrics> = {};

    for (const [songId, lyrics] of Object.entries(parsed)) {
      const normalized = normalizeSongLyrics(lyrics);
      if (normalized.songId) {
        storage[songId] = normalized;
      }
    }

    return storage;
  } catch (error) {
    logger.error('Failed to load lyrics from localStorage', error);
    return {};
  }
}

function saveLocalLyricsStorage(storage: Record<string, SongLyrics>) {
  try {
    localStorage.setItem(lyricsStorageKey, JSON.stringify(storage));
  } catch (error) {
    logger.error('Failed to save lyrics to localStorage', error);
  }
}

function readBrowserLrcFile(): Promise<{ fileName: string; rawText: string } | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    let settled = false;

    const settle = (value: { fileName: string; rawText: string } | null) => {
      if (settled) {
        return;
      }

      settled = true;
      window.removeEventListener('focus', handleFocus);
      input.remove();
      resolve(value);
    };

    const handleFocus = () => {
      window.setTimeout(() => {
        if (!settled && !input.files?.length) {
          settle(null);
        }
      }, 500);
    };

    input.type = 'file';
    input.accept = '.lrc,text/plain';
    input.style.display = 'none';
    input.addEventListener('cancel', () => settle(null));
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) {
        settle(null);
        return;
      }

      file
        .text()
        .then((rawText) => settle({ fileName: file.name, rawText }))
        .catch((error: unknown) => {
          window.removeEventListener('focus', handleFocus);
          input.remove();
          reject(error);
        });
    });

    window.addEventListener('focus', handleFocus);
    document.body.appendChild(input);
    input.click();
  });
}

function songsForLocalPlaylist(storage: LocalPlaylistStorage, playlistId: string, songs: Song[]): PlaylistSong[] {
  const songsById = new Map(songs.map((song) => [song.id, song]));

  return (storage.playlistSongs[playlistId] ?? [])
    .slice()
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map((entry) => {
      const song = songsById.get(entry.songId);
      return song
        ? {
            ...song,
            playlistAddedAt: entry.addedAt,
            sortOrder: entry.sortOrder,
          }
        : null;
    })
    .filter((song): song is PlaylistSong => Boolean(song));
}

function updatePlaylistList(playlists: Playlist[], playlist: Playlist): Playlist[] {
  const normalizedPlaylist = normalizePlaylist(playlist);
  const exists = playlists.some((item) => item.id === normalizedPlaylist.id);
  const nextPlaylists = exists
    ? playlists.map((item) => (item.id === normalizedPlaylist.id ? normalizedPlaylist : item))
    : [normalizedPlaylist, ...playlists];

  return nextPlaylists.sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt));
}

function hasPlaylistName(playlists: Playlist[], name: string, excludePlaylistId?: string): boolean {
  const normalizedName = name.trim().toLocaleLowerCase();

  return playlists.some(
    (playlist) =>
      playlist.id !== excludePlaylistId && playlist.name.trim().toLocaleLowerCase() === normalizedName,
  );
}

function playlistAddResultError(message: string): AddSongToPlaylistResult {
  return {
    ok: false,
    status: 'error',
    message,
  };
}

function isPlayable(song: Song | undefined): boolean {
  return Boolean(song && !song.missing);
}

function emptyScanProgress(folderPath: string | null, message: string | null): ScanProgress {
  return {
    isScanning: false,
    folderPath,
    currentPath: null,
    totalFiles: 0,
    processed: 0,
    imported: 0,
    skipped: 0,
    parseFailed: 0,
    missingOrNoAccess: 0,
    message,
  };
}

function normalizeScanResult(result: FolderScanResultRecord): FolderScanResult {
  return {
    folderPath: result.folderPath,
    totalFiles: result.totalFiles,
    processed: result.processed,
    imported: result.imported,
    skipped: result.skipped,
    parseFailed: result.parseFailed,
    missingOrNoAccess: result.missingOrNoAccess,
    songs: result.songs.map(normalizeLocalSong),
  };
}

function findSong(state: PlayerState, songOrId: Song | string): Song | undefined {
  if (typeof songOrId !== 'string') {
    return songOrId;
  }

  return state.songs.find((song) => song.id === songOrId) ?? state.queue.find((song) => song.id === songOrId);
}

function refreshQueueSongs(queue: Song[], librarySongs: Song[]): Song[] {
  const librarySongsById = new Map(librarySongs.map((song) => [song.id, song]));
  return queue.map((song) => librarySongsById.get(song.id) ?? song);
}

function playbackStateFromState(state: PlayerState): PlaybackStateRecord {
  const currentSong = state.queue[state.currentIndex];

  return {
    queueIds: state.queue.map((song) => song.id),
    currentSongId: currentSong?.id ?? null,
    currentTime: Number.isFinite(state.currentTime) ? Math.max(0, state.currentTime) : 0,
    volume: clamp(state.volume, 0, 1),
    muted: state.muted,
    playbackMode: state.playbackMode,
    updatedAt: new Date().toISOString(),
  };
}

function normalizePlaybackMode(value: unknown): PlaybackMode {
  return playbackModes.includes(value as PlaybackMode) ? (value as PlaybackMode) : 'sequence';
}

function normalizeAppearanceTheme(value: unknown): AppearanceTheme {
  return appearanceThemes.includes(value as AppearanceTheme) ? (value as AppearanceTheme) : defaultAppearanceSettings.theme;
}

function normalizeAccentColor(value: unknown): AccentColor {
  return accentColors.includes(value as AccentColor) ? (value as AccentColor) : defaultAppearanceSettings.accentColor;
}

function normalizeAppearanceSettings(settings: AppearanceSettingsRecord | null | undefined): AppearanceSettings {
  return {
    theme: normalizeAppearanceTheme(settings?.theme),
    accentColor: normalizeAccentColor(settings?.accentColor),
  };
}

function resolveAppearanceTheme(theme: AppearanceTheme): ResolvedTheme {
  if (theme !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
    return theme === 'light' ? 'light' : 'dark';
  }

  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function applyDocumentAppearance(theme: AppearanceTheme, accentColor: AccentColor): ResolvedTheme {
  const resolvedTheme = resolveAppearanceTheme(theme);

  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.dataset.appearanceTheme = theme;
    root.dataset.theme = resolvedTheme;
    root.dataset.accent = accentColor;
    root.style.colorScheme = resolvedTheme;
  }

  return resolvedTheme;
}

function loadLocalAppearanceSettings(): AppearanceSettings {
  try {
    const rawValue = localStorage.getItem(appearanceStorageKey);
    const parsed = rawValue ? (JSON.parse(rawValue) as AppearanceSettingsRecord) : null;
    return normalizeAppearanceSettings(parsed);
  } catch (error) {
    logger.error('Failed to load appearance settings from localStorage', error);
    return defaultAppearanceSettings;
  }
}

function saveLocalAppearanceSettings(settings: AppearanceSettings) {
  try {
    localStorage.setItem(appearanceStorageKey, JSON.stringify(settings));
  } catch (error) {
    logger.error('Failed to save appearance settings to localStorage', error);
  }
}

function normalizeDesktopSettings(settings: Partial<DesktopSettings> | null | undefined): DesktopSettings {
  const normalized = {
    closeToTray: settings?.closeToTray ?? defaultDesktopSettings.closeToTray,
    showTrayIcon: settings?.showTrayIcon ?? defaultDesktopSettings.showTrayIcon,
    rememberWindowState: settings?.rememberWindowState ?? defaultDesktopSettings.rememberWindowState,
  };

  if (!normalized.showTrayIcon) {
    normalized.closeToTray = false;
  }

  return normalized;
}

function normalizePlaybackState(value: unknown): PlaybackStateRecord | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const record = value as Partial<PlaybackStateRecord>;

  return {
    queueIds: Array.isArray(record.queueIds) ? record.queueIds.filter((item): item is string => typeof item === 'string') : [],
    currentSongId: typeof record.currentSongId === 'string' ? record.currentSongId : null,
    currentTime: Number.isFinite(record.currentTime) ? Math.max(0, Number(record.currentTime)) : 0,
    volume: Number.isFinite(record.volume) ? clamp(Number(record.volume), 0, 1) : 0.78,
    muted: Boolean(record.muted),
    playbackMode: normalizePlaybackMode(record.playbackMode),
    updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : new Date().toISOString(),
  };
}

function loadPlaybackStateFromLocalStorage(): PlaybackStateRecord | null {
  try {
    const rawValue = localStorage.getItem(playbackStateStorageKey);
    return rawValue ? normalizePlaybackState(JSON.parse(rawValue)) : null;
  } catch (error) {
    logger.error('Failed to load playback state from localStorage', error);
    return null;
  }
}

function savePlaybackStateToLocalStorage(state: PlaybackStateRecord) {
  try {
    localStorage.setItem(playbackStateStorageKey, JSON.stringify(state));
  } catch (error) {
    logger.error('Failed to save playback state to localStorage', error);
  }
}

function buildLibraryStats(songs: Song[], playlists: Playlist[]): LibraryStats {
  return {
    localSongCount: songs.filter((song) => song.source === 'local').length,
    demoSongCount: songs.filter((song) => song.source === 'mock').length,
    missingSongCount: songs.filter((song) => song.missing).length,
    playlistCount: playlists.length,
    totalDuration: songs.reduce((total, song) => total + (Number.isFinite(song.duration) ? song.duration : 0), 0),
  };
}

function mergeDesktopStats(record: LibraryStats, songs: Song[]): LibraryStats {
  const demoSongs = songs.filter((song) => song.source === 'mock');
  return {
    ...record,
    demoSongCount: demoSongs.length,
    totalDuration:
      record.totalDuration +
      demoSongs.reduce((total, song) => total + (Number.isFinite(song.duration) ? song.duration : 0), 0),
  };
}

function clearPlaybackHistory(songs: Song[]): Song[] {
  return songs.map((song) => ({ ...song, playCount: 0, lastPlayedAt: null }));
}

function loadPlaybackPreferences(): PlaybackPreferences {
  try {
    const rawValue = localStorage.getItem(playbackPreferencesStorageKey);
    const parsed = rawValue ? (JSON.parse(rawValue) as Partial<PlaybackPreferences>) : {};
    return {
      restoreQueue: parsed.restoreQueue ?? true,
      restoreProgress: parsed.restoreProgress ?? true,
    };
  } catch (error) {
    logger.error('Failed to load playback preferences from localStorage', error);
    return { restoreQueue: true, restoreProgress: true };
  }
}

function savePlaybackPreferences(preferences: PlaybackPreferences) {
  try {
    localStorage.setItem(playbackPreferencesStorageKey, JSON.stringify(preferences));
  } catch (error) {
    logger.error('Failed to save playback preferences to localStorage', error);
  }
}

function exportLocalLibraryJson(state: PlayerState): string {
  const storage = loadLocalPlaylistStorage();
  const lyrics = Object.values(loadLocalLyricsStorage());
  const playlistSongs = Object.entries(storage.playlistSongs).flatMap(([playlistId, songs]) =>
    songs.map((song) => ({
      playlistId,
      songId: song.songId,
      addedAt: song.addedAt,
      sortOrder: song.sortOrder,
    })),
  );
  const settings = {
    playbackState: loadPlaybackStateFromLocalStorage(),
    playbackPreferences: {
      restoreQueue: state.restorePlaybackQueue,
      restoreProgress: state.restorePlaybackProgress,
    },
    desktopSettings: state.desktopSettings,
    appearanceSettings: {
      theme: state.appearanceTheme,
      resolvedTheme: state.resolvedTheme,
      accentColor: state.accentColor,
    },
  };

  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      songs: state.songs,
      lyrics,
      playlists: state.playlists,
      playlistSongs,
      settings,
    },
    null,
    2,
  );
}

function schedulePlaybackStateSave(get: () => PlayerState, delay = 500) {
  if (!get().playbackStateLoaded) {
    return;
  }

  if (playbackStateSaveTimer) {
    clearTimeout(playbackStateSaveTimer);
  }

  playbackStateSaveTimer = setTimeout(() => {
    playbackStateSaveTimer = undefined;
    void get().savePlaybackState();
  }, delay);
}

function randomPlayableIndex(queue: Song[], currentIndex: number): number {
  const candidates = queue
    .map((song, index) => ({ song, index }))
    .filter(({ song, index }) => !song.missing && index !== currentIndex);

  if (candidates.length === 0) {
    return currentIndex;
  }

  return candidates[Math.floor(Math.random() * candidates.length)].index;
}

function playableSongsFrom(songs: Song[]): Song[] {
  return songs.filter((song) => isPlayable(song));
}

function resolvePlaybackQueue(
  state: PlayerState,
  songId: string,
  contextSongs?: Song[],
): { targetSong: Song; queue: Song[]; currentIndex: number } | null {
  const targetSong =
    contextSongs?.find((song) => song.id === songId) ??
    state.songs.find((song) => song.id === songId) ??
    state.queue.find((song) => song.id === songId);

  if (!targetSong) {
    return null;
  }

  if (!isPlayable(targetSong)) {
    return {
      targetSong,
      queue: [],
      currentIndex: -1,
    };
  }

  const contextQueue = contextSongs ? playableSongsFrom(contextSongs) : [];
  const contextIndex = contextQueue.findIndex((song) => song.id === songId);

  if (contextIndex >= 0) {
    return {
      targetSong: contextQueue[contextIndex],
      queue: contextQueue,
      currentIndex: contextIndex,
    };
  }

  const libraryQueue = playableSongsFrom(state.songs);
  const libraryIndex = libraryQueue.findIndex((song) => song.id === songId);

  if (libraryIndex >= 0) {
    return {
      targetSong: libraryQueue[libraryIndex],
      queue: libraryQueue,
      currentIndex: libraryIndex,
    };
  }

  return {
    targetSong,
    queue: [targetSong],
    currentIndex: 0,
  };
}

function libraryFallbackQueue(state: PlayerState): { queue: Song[]; currentIndex: number } | null {
  if (!state.queueFallbackToLibrary) {
    return null;
  }

  const playableQueueCount = state.queue.filter((song) => isPlayable(song)).length;

  if (playableQueueCount > 1) {
    return null;
  }

  const currentSong = state.queue[state.currentIndex];
  const libraryQueue = playableSongsFrom(state.songs);

  if (!currentSong || libraryQueue.length <= 1) {
    return null;
  }

  const currentIndex = libraryQueue.findIndex((song) => song.id === currentSong.id);

  if (currentIndex < 0) {
    return null;
  }

  return { queue: libraryQueue, currentIndex };
}

function nextPlayableIndex(queue: Song[], currentIndex: number, playbackMode: PlaybackMode): number | null {
  if (queue.length === 0) {
    return null;
  }

  if (playbackMode === 'repeat_one') {
    return isPlayable(queue[currentIndex]) ? currentIndex : null;
  }

  if (playbackMode === 'shuffle') {
    const nextIndex = randomPlayableIndex(queue, currentIndex);
    return isPlayable(queue[nextIndex]) ? nextIndex : null;
  }

  for (let index = currentIndex + 1; index < queue.length; index += 1) {
    if (isPlayable(queue[index])) {
      return index;
    }
  }

  if (playbackMode !== 'repeat_all') {
    return null;
  }

  for (let index = 0; index <= currentIndex; index += 1) {
    if (isPlayable(queue[index])) {
      return index;
    }
  }

  return null;
}

function previousPlayableIndex(queue: Song[], currentIndex: number, playbackMode: PlaybackMode): number | null {
  if (queue.length === 0) {
    return null;
  }

  if (playbackMode === 'repeat_one') {
    return isPlayable(queue[currentIndex]) ? currentIndex : null;
  }

  for (let index = currentIndex - 1; index >= 0; index -= 1) {
    if (isPlayable(queue[index])) {
      return index;
    }
  }

  if (playbackMode !== 'repeat_all') {
    return null;
  }

  for (let index = queue.length - 1; index >= currentIndex; index -= 1) {
    if (isPlayable(queue[index])) {
      return index;
    }
  }

  return null;
}

function applyCurrentSongPatch(state: PlayerState, patch: Partial<PlayerState>): Partial<PlayerState> {
  const nextQueue = patch.queue ?? state.queue;
  const nextIndex = patch.currentIndex ?? state.currentIndex;
  const nextSong = nextQueue[nextIndex];

  return {
    ...patch,
    duration: patch.duration ?? nextSong?.duration ?? 0,
    playbackError: patch.playbackError ?? (nextSong?.missing ? missingFileMessage : null),
  };
}

const initialPlaybackPreferences = loadPlaybackPreferences();

export const usePlayerStore = create<PlayerState>((set, get) => ({
  songs: mockSongs,
  importedSongs: [],
  playlists: [],
  selectedPlaylistId: null,
  selectedPlaylistSongs: [],
  playlistError: null,
  queue: mockSongs,
  currentIndex: 0,
  isPlaying: false,
  currentTime: 0,
  duration: initialSong?.duration ?? 0,
  volume: 0.78,
  muted: false,
  seekTo: 0,
  seekNonce: 0,
  pendingAutoPlay: false,
  playbackError: null,
  libraryLoaded: false,
  libraryError: null,
  defaultMusicFolder: null,
  libraryStats: null,
  appDataInfo: null,
  desktopSettings: defaultDesktopSettings,
  appearanceTheme: defaultAppearanceSettings.theme,
  resolvedTheme: resolveAppearanceTheme(defaultAppearanceSettings.theme),
  accentColor: defaultAppearanceSettings.accentColor,
  settingsError: null,
  currentLyrics: null,
  lyricsLoading: false,
  lyricsError: null,
  scanProgress: null,
  isScanning: false,
  scanError: null,
  libraryView: 'songs',
  searchQuery: '',
  sortBy: 'addedAt',
  sortDirection: 'desc',
  selectedAlbum: null,
  selectedArtist: null,
  playbackMode: 'sequence',
  restorePlaybackQueue: initialPlaybackPreferences.restoreQueue,
  restorePlaybackProgress: initialPlaybackPreferences.restoreProgress,
  queueFallbackToLibrary: true,
  shuffleHistory: [],
  playbackStateLoaded: false,
  currentSong: () => get().queue[get().currentIndex],
  getLikedSongs: () => get().songs.filter((song) => song.liked),
  loadLibrary: async () => {
    if (!isTauri()) {
      set((state) => ({
        importedSongs: [],
        songs: buildLibrary([], state.songs),
        libraryLoaded: true,
        libraryError: null,
        defaultMusicFolder: null,
      }));
      logger.info('SQLite music library skipped outside Tauri runtime');
      await get().loadPlaylists();
      await get().loadLibraryStats();
      await get().loadAppDataInfo();
      await get().loadDesktopSettings();
      await get().loadAppearanceSettings();
      await get().restorePlaybackState();
      return;
    }

    try {
      const records = await invoke<LibrarySongRecord[]>('load_library');
      const importedSongs = records.map(normalizeLocalSong);
      set((state) => {
        const songs = buildLibrary(importedSongs, state.songs);
        return {
          importedSongs,
          songs,
          queue: refreshQueueSongs(state.queue, songs),
          libraryLoaded: true,
          libraryError: null,
        };
      });
      logger.info('SQLite music library loaded', { count: importedSongs.length });
      await get().loadLibrarySettings();
      await get().loadPlaylists();
      await get().loadLibraryStats();
      await get().loadAppDataInfo();
      await get().loadDesktopSettings();
      await get().loadAppearanceSettings();
      await get().restorePlaybackState();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.error('Failed to load SQLite music library', error);
      set({
        libraryLoaded: true,
        libraryError: message || 'Unable to load the local music library.',
      });
      await get().restorePlaybackState();
    }
  },
  loadLibrarySettings: async () => {
    if (!isTauri()) {
      set({ defaultMusicFolder: null });
      return;
    }

    try {
      const settings = await invoke<LibrarySettingsRecord>('load_library_settings');
      set({ defaultMusicFolder: settings.defaultMusicFolder ?? null });
    } catch (error) {
      logger.error('Failed to load library settings', error);
    }
  },
  saveImportedSongs: async (songs) => {
    const localSongs = songs.filter((song) => song.source === 'local' && song.filePath);

    if (!isTauri() || localSongs.length === 0) {
      return { saved: 0, skipped: 0, parseFailed: 0, songs: [] };
    }

    try {
      const result = await invoke<Omit<SaveImportedSongsResult, 'songs'> & { songs: LibrarySongRecord[] }>(
        'save_imported_songs',
        { songs: localSongs },
      );
      const savedSongs = result.songs.map(normalizeLocalSong);

      set((state) => {
        const importedSongs = mergeByFilePath(state.importedSongs, savedSongs);
        const librarySongs = buildLibrary(importedSongs, state.songs);

        return {
          importedSongs,
          songs: librarySongs,
          queue: refreshQueueSongs(state.queue, librarySongs),
        };
      });
      schedulePlaybackStateSave(get);
      void get().loadLibraryStats();

      logger.info('Imported songs persisted to SQLite', {
        saved: result.saved,
        skipped: result.skipped,
        parseFailed: result.parseFailed,
      });

      return { ...result, songs: savedSongs };
    } catch (error) {
      logger.error('Failed to persist imported songs', error);
      set({
        playbackError: error instanceof Error ? error.message : 'Music import failed.',
      });
      return { saved: 0, skipped: 0, parseFailed: localSongs.length, songs: [] };
    }
  },
  scanLibraryFolder: async (folderPath, saveAsDefault = true) => {
    if (!isTauri()) {
      set({
        scanError: desktopOnlyScanMessage,
        scanProgress: emptyScanProgress(null, desktopOnlyScanMessage),
        isScanning: false,
      });
      logger.info('Folder scan ignored outside Tauri runtime');
      return null;
    }

    let selectedFolder = folderPath;

    if (!selectedFolder) {
      const { open } = await import('@tauri-apps/plugin-dialog');
      const selected = await open({
        directory: true,
        multiple: false,
      });

      if (!selected || Array.isArray(selected)) {
        return null;
      }

      selectedFolder = selected;
    }

    const initialProgress = {
      ...emptyScanProgress(selectedFolder, 'Scanning music folder...'),
      isScanning: true,
    };
    set({
      isScanning: true,
      scanError: null,
      scanProgress: initialProgress,
    });

    const { listen } = await import('@tauri-apps/api/event');
    const unlisten = await listen<ScanProgress>('library-scan-progress', (event) => {
      set({
        scanProgress: event.payload,
        isScanning: event.payload.isScanning,
      });
    });

    try {
      const rawResult = await invoke<FolderScanResultRecord>('scan_music_folder', {
        folderPath: selectedFolder,
        saveAsDefault,
      });
      const result = normalizeScanResult(rawResult);

      set((state) => {
        const librarySongs = buildLibrary(result.songs, state.songs);

        return {
          importedSongs: result.songs,
          songs: librarySongs,
          queue: refreshQueueSongs(state.queue, librarySongs),
          defaultMusicFolder: saveAsDefault ? result.folderPath : state.defaultMusicFolder,
          isScanning: false,
          scanError: null,
          scanProgress: {
            isScanning: false,
            folderPath: result.folderPath,
            currentPath: null,
            totalFiles: result.totalFiles,
            processed: result.processed,
            imported: result.imported,
            skipped: result.skipped,
            parseFailed: result.parseFailed,
            missingOrNoAccess: result.missingOrNoAccess,
            message: 'Scan complete.',
          },
        };
      });
      schedulePlaybackStateSave(get);
      void get().loadLibraryStats();
      logger.info('Music folder scan completed', result);
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.error('Music folder scan failed', error);
      set({
        isScanning: false,
        scanError: message || 'Music folder scan failed.',
        scanProgress: {
          ...emptyScanProgress(selectedFolder, message || 'Music folder scan failed.'),
          isScanning: false,
        },
      });
      return null;
    } finally {
      unlisten();
    }
  },
  rescanLibrary: async () => {
    const folderPath = get().defaultMusicFolder;

    if (!folderPath) {
      return get().scanLibraryFolder();
    }

    return get().scanLibraryFolder(folderPath, true);
  },
  clearDefaultMusicFolder: async () => {
    if (!isTauri()) {
      set({ defaultMusicFolder: null });
      return;
    }

    try {
      await invoke<LibrarySettingsRecord>('clear_default_music_folder');
      set({ defaultMusicFolder: null });
    } catch (error) {
      logger.error('Failed to clear default music folder', error);
      set({
        scanError: error instanceof Error ? error.message : 'Failed to clear the default music folder.',
      });
    }
  },
  loadLibraryStats: async () => {
    if (!isTauri()) {
      set((state) => ({
        libraryStats: buildLibraryStats(state.songs, state.playlists),
        settingsError: null,
      }));
      return;
    }

    try {
      const stats = await invoke<LibraryStats>('get_library_stats');
      set((state) => ({
        libraryStats: mergeDesktopStats(stats, state.songs),
        settingsError: null,
      }));
    } catch (error) {
      logger.error('Failed to load library stats', error);
      set((state) => ({
        libraryStats: buildLibraryStats(state.songs, state.playlists),
        settingsError: error instanceof Error ? error.message : 'Failed to load library stats',
      }));
    }
  },
  loadAppDataInfo: async () => {
    if (!isTauri()) {
      set({
        appDataInfo: {
          appDataDir: 'Web/Demo mode',
          databasePath: 'SQLite is not available outside the Tauri desktop app',
        },
        settingsError: null,
      });
      return;
    }

    try {
      const appDataInfo = await invoke<AppDataInfo>('get_app_data_info');
      set({ appDataInfo, settingsError: null });
    } catch (error) {
      logger.error('Failed to load app data info', error);
      set({ settingsError: error instanceof Error ? error.message : 'Failed to load app data info' });
    }
  },
  resetLibrary: async () => {
    const restorePlaybackQueue = get().restorePlaybackQueue;
    const restorePlaybackProgress = get().restorePlaybackProgress;

    if (isTauri()) {
      try {
        await invoke('reset_library');
      } catch (error) {
        logger.error('Failed to reset SQLite library', error);
        set({ settingsError: error instanceof Error ? error.message : 'Failed to reset library' });
        return;
      }
    } else {
      localStorage.removeItem(playlistStorageKey);
      localStorage.removeItem(lyricsStorageKey);
      localStorage.removeItem(playbackStateStorageKey);
      localStorage.removeItem(playbackPreferencesStorageKey);
    }

    const demoSongs = buildMockSongs([]);
    set({
      importedSongs: [],
      songs: demoSongs,
      playlists: [],
      selectedPlaylistId: null,
      selectedPlaylistSongs: [],
      queue: [],
      currentIndex: 0,
      currentTime: 0,
      duration: 0,
      isPlaying: false,
      pendingAutoPlay: false,
      playbackError: null,
      playlistError: null,
      libraryError: null,
      scanProgress: null,
      scanError: null,
      shuffleHistory: [],
      playbackStateLoaded: true,
      restorePlaybackQueue,
      restorePlaybackProgress,
      settingsError: null,
      currentLyrics: null,
      lyricsLoading: false,
      lyricsError: null,
    });
    await get().loadLibraryStats();
    await get().loadPlaylists();
  },
  clearRecentlyPlayed: async () => {
    if (isTauri()) {
      try {
        await invoke<boolean>('clear_recently_played');
      } catch (error) {
        logger.error('Failed to clear recently played data', error);
        set({ settingsError: error instanceof Error ? error.message : 'Failed to clear recently played data' });
        return;
      }
    }

    set((state) => ({
      importedSongs: clearPlaybackHistory(state.importedSongs),
      songs: clearPlaybackHistory(state.songs),
      queue: clearPlaybackHistory(state.queue),
      selectedPlaylistSongs: clearPlaybackHistory(state.selectedPlaylistSongs) as PlaylistSong[],
      settingsError: null,
    }));
    schedulePlaybackStateSave(get);
    await get().loadLibraryStats();
  },
  exportLibraryJson: async () => {
    if (!isTauri()) {
      return exportLocalLibraryJson(get());
    }

    try {
      set({ settingsError: null });
      return await invoke<string>('export_library_json');
    } catch (error) {
      logger.error('Failed to export library JSON', error);
      const message = error instanceof Error ? error.message : 'Failed to export library JSON';
      set({ settingsError: message });
      return exportLocalLibraryJson(get());
    }
  },
  loadDesktopSettings: async () => {
    if (!isTauri()) {
      set({ desktopSettings: defaultDesktopSettings, settingsError: null });
      return;
    }

    try {
      const desktopSettings = normalizeDesktopSettings(await invoke<DesktopSettings>('load_desktop_settings'));
      set({ desktopSettings, settingsError: null });
    } catch (error) {
      logger.error('Failed to load desktop settings', error);
      set({ settingsError: error instanceof Error ? error.message : 'Failed to load desktop settings' });
    }
  },
  updateDesktopSettings: async (patch) => {
    const nextSettings = normalizeDesktopSettings({
      ...get().desktopSettings,
      ...patch,
    });

    if (!isTauri()) {
      set({ desktopSettings: nextSettings, settingsError: null });
      return;
    }

    try {
      const desktopSettings = normalizeDesktopSettings(
        await invoke<DesktopSettings>('update_desktop_settings', {
          settings: nextSettings,
        }),
      );
      set({ desktopSettings, settingsError: null });
    } catch (error) {
      logger.error('Failed to update desktop settings', error);
      set({ settingsError: error instanceof Error ? error.message : 'Failed to update desktop settings' });
    }
  },
  loadAppearanceSettings: async () => {
    if (!isTauri()) {
      const appearanceSettings = loadLocalAppearanceSettings();
      const resolvedTheme = applyDocumentAppearance(appearanceSettings.theme, appearanceSettings.accentColor);
      set({
        appearanceTheme: appearanceSettings.theme,
        resolvedTheme,
        accentColor: appearanceSettings.accentColor,
        settingsError: null,
      });
      return;
    }

    try {
      const appearanceSettings = normalizeAppearanceSettings(
        await invoke<AppearanceSettingsRecord>('load_appearance_settings'),
      );
      const resolvedTheme = applyDocumentAppearance(appearanceSettings.theme, appearanceSettings.accentColor);
      set({
        appearanceTheme: appearanceSettings.theme,
        resolvedTheme,
        accentColor: appearanceSettings.accentColor,
        settingsError: null,
      });
    } catch (error) {
      logger.error('Failed to load appearance settings', error);
      const appearanceSettings = defaultAppearanceSettings;
      const resolvedTheme = applyDocumentAppearance(appearanceSettings.theme, appearanceSettings.accentColor);
      set({
        appearanceTheme: appearanceSettings.theme,
        resolvedTheme,
        accentColor: appearanceSettings.accentColor,
        settingsError: error instanceof Error ? error.message : 'Failed to load appearance settings',
      });
    }
  },
  setAppearanceTheme: async (theme) => {
    const appearanceSettings = normalizeAppearanceSettings({
      theme,
      accentColor: get().accentColor,
    });
    const resolvedTheme = applyDocumentAppearance(appearanceSettings.theme, appearanceSettings.accentColor);
    set({
      appearanceTheme: appearanceSettings.theme,
      resolvedTheme,
      accentColor: appearanceSettings.accentColor,
      settingsError: null,
    });

    if (!isTauri()) {
      saveLocalAppearanceSettings(appearanceSettings);
      return;
    }

    try {
      const savedSettings = normalizeAppearanceSettings(
        await invoke<AppearanceSettingsRecord>('save_appearance_settings', {
          settings: appearanceSettings,
        }),
      );
      const savedResolvedTheme = applyDocumentAppearance(savedSettings.theme, savedSettings.accentColor);
      set({
        appearanceTheme: savedSettings.theme,
        resolvedTheme: savedResolvedTheme,
        accentColor: savedSettings.accentColor,
        settingsError: null,
      });
    } catch (error) {
      logger.error('Failed to save appearance theme', error);
      set({ settingsError: error instanceof Error ? error.message : 'Failed to save appearance theme' });
    }
  },
  setAccentColor: async (accentColor) => {
    const appearanceSettings = normalizeAppearanceSettings({
      theme: get().appearanceTheme,
      accentColor,
    });
    const resolvedTheme = applyDocumentAppearance(appearanceSettings.theme, appearanceSettings.accentColor);
    set({
      appearanceTheme: appearanceSettings.theme,
      resolvedTheme,
      accentColor: appearanceSettings.accentColor,
      settingsError: null,
    });

    if (!isTauri()) {
      saveLocalAppearanceSettings(appearanceSettings);
      return;
    }

    try {
      const savedSettings = normalizeAppearanceSettings(
        await invoke<AppearanceSettingsRecord>('save_appearance_settings', {
          settings: appearanceSettings,
        }),
      );
      const savedResolvedTheme = applyDocumentAppearance(savedSettings.theme, savedSettings.accentColor);
      set({
        appearanceTheme: savedSettings.theme,
        resolvedTheme: savedResolvedTheme,
        accentColor: savedSettings.accentColor,
        settingsError: null,
      });
    } catch (error) {
      logger.error('Failed to save accent color', error);
      set({ settingsError: error instanceof Error ? error.message : 'Failed to save accent color' });
    }
  },
  applyTheme: () => {
    const state = get();
    const resolvedTheme = applyDocumentAppearance(state.appearanceTheme, state.accentColor);
    set({ resolvedTheme });
  },
  loadLyricsForSong: async (songId) => {
    if (!songId) {
      set({ currentLyrics: null, lyricsLoading: false, lyricsError: null });
      return;
    }

    const song = get().songs.find((item) => item.id === songId) ?? get().queue.find((item) => item.id === songId);

    set({ currentLyrics: null, lyricsLoading: true, lyricsError: null });

    if (isTauri() && song?.source !== 'local') {
      set({ currentLyrics: null, lyricsLoading: false, lyricsError: desktopDemoLyricsMessage });
      return;
    }

    if (!isTauri()) {
      const lyrics = loadLocalLyricsStorage()[songId] ?? null;
      if (get().currentSong()?.id === songId) {
        set({ currentLyrics: lyrics, lyricsLoading: false, lyricsError: null });
      }
      return;
    }

    try {
      const lyrics = await invoke<SongLyricsRecord | null>('get_song_lyrics', { songId });
      if (get().currentSong()?.id !== songId) {
        return;
      }

      set({
        currentLyrics: lyrics ? normalizeSongLyrics(lyrics) : null,
        lyricsLoading: false,
        lyricsError: null,
      });
    } catch (error) {
      logger.error('Failed to load song lyrics', error);
      if (get().currentSong()?.id === songId) {
        set({
          currentLyrics: null,
          lyricsLoading: false,
          lyricsError: error instanceof Error ? error.message : 'Failed to load lyrics.',
        });
      }
    }
  },
  importLyricsForCurrentSong: async () => {
    const song = get().currentSong();

    if (!song) {
      set({ currentLyrics: null, lyricsLoading: false, lyricsError: 'No song selected.' });
      return;
    }

    if (isTauri() && song.source !== 'local') {
      set({ currentLyrics: null, lyricsLoading: false, lyricsError: desktopDemoLyricsMessage });
      return;
    }

    set({ lyricsLoading: true, lyricsError: null });

    if (!isTauri()) {
      try {
        const selected = await readBrowserLrcFile();
        if (!selected) {
          set({ lyricsLoading: false });
          return;
        }

        if (!selected.fileName.toLowerCase().endsWith('.lrc')) {
          set({ lyricsLoading: false, lyricsError: 'Only .lrc lyric files are supported.' });
          return;
        }

        const parsed = parseLrc(selected.rawText);
        const storage = loadLocalLyricsStorage();
        const now = new Date().toISOString();
        const lyrics = normalizeSongLyrics({
          id: `lyrics-${song.id}`,
          songId: song.id,
          source: 'demo_local',
          filePath: selected.fileName,
          rawText: selected.rawText,
          parsedJson: JSON.stringify(parsed.lines),
          lines: parsed.lines,
          createdAt: storage[song.id]?.createdAt ?? now,
          updatedAt: now,
        });

        storage[song.id] = lyrics;
        saveLocalLyricsStorage(storage);
        set({ currentLyrics: lyrics, lyricsLoading: false, lyricsError: null });
      } catch (error) {
        logger.error('Failed to import browser lyrics', error);
        set({
          currentLyrics: null,
          lyricsLoading: false,
          lyricsError: error instanceof Error ? error.message : 'Failed to import lyrics.',
        });
      }
      return;
    }

    try {
      const { open } = await import('@tauri-apps/plugin-dialog');
      const selected = await open({
        directory: false,
        multiple: false,
        filters: [{ name: 'LRC lyrics', extensions: ['lrc'] }],
      });

      if (!selected || Array.isArray(selected)) {
        set({ lyricsLoading: false });
        return;
      }

      const lyrics = normalizeSongLyrics(
        await invoke<SongLyricsRecord>('import_lrc_lyrics', {
          songId: song.id,
          filePath: selected,
        }),
      );

      if (get().currentSong()?.id === song.id) {
        set({ currentLyrics: lyrics, lyricsLoading: false, lyricsError: null });
      }
    } catch (error) {
      logger.error('Failed to import .lrc lyrics', error);
      set({
        lyricsLoading: false,
        lyricsError: error instanceof Error ? error.message : 'Failed to import .lrc lyrics.',
      });
    }
  },
  clearLyricsForCurrentSong: async () => {
    const song = get().currentSong();

    if (!song) {
      set({ currentLyrics: null, lyricsLoading: false, lyricsError: 'No song selected.' });
      return;
    }

    if (isTauri() && song.source !== 'local') {
      set({ currentLyrics: null, lyricsLoading: false, lyricsError: desktopDemoLyricsMessage });
      return;
    }

    set({ lyricsLoading: true, lyricsError: null });

    if (!isTauri()) {
      const storage = loadLocalLyricsStorage();
      delete storage[song.id];
      saveLocalLyricsStorage(storage);
      set({ currentLyrics: null, lyricsLoading: false, lyricsError: null });
      return;
    }

    try {
      await invoke<boolean>('clear_song_lyrics', { songId: song.id });
      if (get().currentSong()?.id === song.id) {
        set({ currentLyrics: null, lyricsLoading: false, lyricsError: null });
      }
    } catch (error) {
      logger.error('Failed to clear song lyrics', error);
      set({
        lyricsLoading: false,
        lyricsError: error instanceof Error ? error.message : 'Failed to clear lyrics.',
      });
    }
  },
  loadPlaylists: async () => {
    if (!isTauri()) {
      const storage = loadLocalPlaylistStorage();
      const playlists = storage.playlists.map((playlist) =>
        normalizePlaylist({
          ...playlist,
          songCount: storage.playlistSongs[playlist.id]?.length ?? 0,
        }),
      );

      set((state) => ({
        playlists,
        selectedPlaylistSongs: state.selectedPlaylistId
          ? songsForLocalPlaylist(storage, state.selectedPlaylistId, state.songs)
          : state.selectedPlaylistSongs,
        playlistError: null,
      }));
      return;
    }

    try {
      const playlists = await invoke<Playlist[]>('list_playlists');
      set({ playlists: playlists.map(normalizePlaylist), playlistError: null });
    } catch (error) {
      logger.error('Failed to load playlists', error);
      set({ playlistError: error instanceof Error ? error.message : 'Failed to load playlists' });
    }
  },
  createPlaylist: async (name, description = '') => {
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      set({ playlistError: 'Playlist name is required' });
      return null;
    }

    if (!isTauri()) {
      const storage = loadLocalPlaylistStorage();
      if (hasPlaylistName(storage.playlists, trimmedName)) {
        set({ playlistError: 'A playlist with this name already exists' });
        return null;
      }

      const now = new Date().toISOString();
      const playlist = normalizePlaylist({
        id: `playlist-${Date.now()}`,
        name: trimmedName,
        description: trimmedDescription,
        coverUrl: LOCAL_MUSIC_COVER,
        createdAt: now,
        updatedAt: now,
        songCount: 0,
      });
      const nextStorage = {
        playlists: [playlist, ...storage.playlists],
        playlistSongs: { ...storage.playlistSongs, [playlist.id]: [] },
      };
      saveLocalPlaylistStorage(nextStorage);
      set({
        playlists: nextStorage.playlists,
        selectedPlaylistId: playlist.id,
        selectedPlaylistSongs: [],
        playlistError: null,
      });
      void get().loadLibraryStats();
      return playlist;
    }

    if (hasPlaylistName(get().playlists, trimmedName)) {
      set({ playlistError: 'A playlist with this name already exists' });
      return null;
    }

    try {
      const playlist = normalizePlaylist(
        await invoke<Playlist>('create_playlist', {
          name: trimmedName,
          description: trimmedDescription,
        }),
      );
      set((state) => ({
        playlists: updatePlaylistList(state.playlists, playlist),
        selectedPlaylistId: playlist.id,
        selectedPlaylistSongs: [],
        playlistError: null,
      }));
      void get().loadLibraryStats();
      return playlist;
    } catch (error) {
      logger.error('Failed to create playlist', error);
      set({ playlistError: error instanceof Error ? error.message : 'Failed to create playlist' });
      return null;
    }
  },
  updatePlaylist: async (playlistId, patch) => {
    const name = patch.name?.trim();
    const description = patch.description?.trim();
    const coverUrl = patch.coverUrl?.trim();

    if (patch.name !== undefined && !name) {
      set({ playlistError: 'Playlist name is required' });
      return null;
    }

    if (!isTauri()) {
      const storage = loadLocalPlaylistStorage();
      if (name && hasPlaylistName(storage.playlists, name, playlistId)) {
        set({ playlistError: 'A playlist with this name already exists' });
        return null;
      }

      const now = new Date().toISOString();
      let updatedPlaylist: Playlist | null = null;
      const playlists = storage.playlists.map((playlist) => {
        if (playlist.id !== playlistId) {
          return playlist;
        }

        updatedPlaylist = normalizePlaylist({
          ...playlist,
          name: name ?? playlist.name,
          description: description ?? playlist.description,
          coverUrl: coverUrl || playlist.coverUrl,
          updatedAt: now,
          songCount: storage.playlistSongs[playlist.id]?.length ?? playlist.songCount,
        });
        return updatedPlaylist;
      });

      if (!updatedPlaylist) {
        set({ playlistError: 'Playlist not found' });
        return null;
      }

      const nextStorage = { ...storage, playlists };
      saveLocalPlaylistStorage(nextStorage);
      set({ playlists, playlistError: null });
      return updatedPlaylist;
    }

    if (name && hasPlaylistName(get().playlists, name, playlistId)) {
      set({ playlistError: 'A playlist with this name already exists' });
      return null;
    }

    try {
      const playlist = normalizePlaylist(
        await invoke<Playlist>('update_playlist', {
          id: playlistId,
          name,
          description,
          coverUrl,
        }),
      );
      set((state) => ({
        playlists: updatePlaylistList(state.playlists, playlist),
        playlistError: null,
      }));
      return playlist;
    } catch (error) {
      logger.error('Failed to update playlist', error);
      set({ playlistError: error instanceof Error ? error.message : 'Failed to update playlist' });
      return null;
    }
  },
  deletePlaylist: async (playlistId) => {
    if (!isTauri()) {
      const storage = loadLocalPlaylistStorage();
      const playlists = storage.playlists.filter((playlist) => playlist.id !== playlistId);
      const playlistSongs = { ...storage.playlistSongs };
      delete playlistSongs[playlistId];
      saveLocalPlaylistStorage({ playlists, playlistSongs });
      set((state) => ({
        playlists,
        selectedPlaylistId: state.selectedPlaylistId === playlistId ? null : state.selectedPlaylistId,
        selectedPlaylistSongs: state.selectedPlaylistId === playlistId ? [] : state.selectedPlaylistSongs,
        playlistError: null,
      }));
      void get().loadLibraryStats();
      return true;
    }

    try {
      const deleted = await invoke<boolean>('delete_playlist', { id: playlistId });
      if (!deleted) {
        return false;
      }

      set((state) => ({
        playlists: state.playlists.filter((playlist) => playlist.id !== playlistId),
        selectedPlaylistId: state.selectedPlaylistId === playlistId ? null : state.selectedPlaylistId,
        selectedPlaylistSongs: state.selectedPlaylistId === playlistId ? [] : state.selectedPlaylistSongs,
        playlistError: null,
      }));
      void get().loadLibraryStats();
      return true;
    } catch (error) {
      logger.error('Failed to delete playlist', error);
      set({ playlistError: error instanceof Error ? error.message : 'Failed to delete playlist' });
      return false;
    }
  },
  selectPlaylist: async (playlistId) => {
    if (!playlistId) {
      set({ selectedPlaylistId: null, selectedPlaylistSongs: [], playlistError: null });
      return;
    }

    if (!isTauri()) {
      const storage = loadLocalPlaylistStorage();
      set((state) => ({
        selectedPlaylistId: playlistId,
        selectedPlaylistSongs: songsForLocalPlaylist(storage, playlistId, state.songs),
        playlistError: null,
      }));
      return;
    }

    try {
      const detail = await invoke<PlaylistDetailRecord | null>('get_playlist_detail', { id: playlistId });
      if (!detail) {
        set({ selectedPlaylistId: null, selectedPlaylistSongs: [], playlistError: 'Playlist not found' });
        await get().loadPlaylists();
        return;
      }

      const normalized = normalizePlaylistDetail(detail);
      set((state) => ({
        playlists: updatePlaylistList(state.playlists, normalized.playlist),
        selectedPlaylistId: normalized.playlist.id,
        selectedPlaylistSongs: normalized.songs,
        playlistError: null,
      }));
    } catch (error) {
      logger.error('Failed to load playlist detail', error);
      set({ playlistError: error instanceof Error ? error.message : 'Failed to load playlist' });
    }
  },
  addSongToPlaylist: async (playlistId, songId) => {
    const song = get().songs.find((item) => item.id === songId);
    const targetPlaylist = get().playlists.find((playlist) => playlist.id === playlistId);

    if (!targetPlaylist) {
      const message = 'Playlist not found';
      set({ playlistError: message });
      return playlistAddResultError(message);
    }

    if (isTauri() && (!song || song.source !== 'local')) {
      const message = 'Demo songs cannot be added to desktop playlists. Add local library songs instead.';
      set({ playlistError: message });
      return playlistAddResultError(message);
    }

    if (!isTauri()) {
      const storage = loadLocalPlaylistStorage();

      if (!song) {
        const message = 'Song not found';
        set({ playlistError: message });
        return playlistAddResultError(message);
      }

      const currentSongs = storage.playlistSongs[playlistId] ?? [];
      if (currentSongs.some((entry) => entry.songId === songId)) {
        set({ playlistError: null });
        return {
          ok: true,
          status: 'already_exists',
          message: 'Already in playlist',
          playlist: targetPlaylist,
        };
      }

      const now = new Date().toISOString();
      const playlistSongs = {
        ...storage.playlistSongs,
        [playlistId]: [
          ...currentSongs,
          {
            songId,
            addedAt: now,
            sortOrder: currentSongs.length,
          },
        ],
      };
      const playlists = storage.playlists.map((playlist) =>
        playlist.id === playlistId
          ? normalizePlaylist({
              ...playlist,
              coverUrl: playlist.coverUrl === LOCAL_MUSIC_COVER ? song.coverUrl : playlist.coverUrl,
              updatedAt: now,
              songCount: playlistSongs[playlistId].length,
            })
          : playlist,
      );
      saveLocalPlaylistStorage({ playlists, playlistSongs });
      set((state) => ({
        playlists,
        selectedPlaylistSongs:
          state.selectedPlaylistId === playlistId
            ? songsForLocalPlaylist({ playlists, playlistSongs }, playlistId, state.songs)
            : state.selectedPlaylistSongs,
        playlistError: null,
      }));
      return {
        ok: true,
        status: 'added',
        message: 'Added to playlist',
        playlist: playlists.find((playlist) => playlist.id === playlistId) ?? targetPlaylist,
      };
    }

    try {
      const currentDetail = await invoke<PlaylistDetailRecord | null>('get_playlist_detail', { id: playlistId });

      if (!currentDetail) {
        const message = 'Playlist not found';
        set({ playlistError: message });
        return playlistAddResultError(message);
      }

      const currentPlaylistDetail = normalizePlaylistDetail(currentDetail);
      if (currentPlaylistDetail.songs.some((playlistSong) => playlistSong.id === songId)) {
        set((state) => ({
          playlists: updatePlaylistList(state.playlists, currentPlaylistDetail.playlist),
          selectedPlaylistSongs:
            state.selectedPlaylistId === playlistId ? currentPlaylistDetail.songs : state.selectedPlaylistSongs,
          playlistError: null,
        }));
        return {
          ok: true,
          status: 'already_exists',
          message: 'Already in playlist',
          playlist: currentPlaylistDetail.playlist,
        };
      }

      const detail = normalizePlaylistDetail(
        await invoke<PlaylistDetailRecord>('add_song_to_playlist', {
          playlistId,
          songId,
        }),
      );
      const status = detail.songs.length > currentPlaylistDetail.songs.length ? 'added' : 'already_exists';
      set((state) => ({
        playlists: updatePlaylistList(state.playlists, detail.playlist),
        selectedPlaylistSongs: state.selectedPlaylistId === playlistId ? detail.songs : state.selectedPlaylistSongs,
        playlistError: null,
      }));
      return {
        ok: true,
        status,
        message: status === 'added' ? 'Added to playlist' : 'Already in playlist',
        playlist: detail.playlist,
      };
    } catch (error) {
      logger.error('Failed to add song to playlist', error);
      const message = error instanceof Error ? error.message : 'Failed to add song to playlist';
      set({ playlistError: message });
      return playlistAddResultError(message);
    }
  },
  removeSongFromPlaylist: async (playlistId, songId) => {
    if (!isTauri()) {
      const storage = loadLocalPlaylistStorage();
      const now = new Date().toISOString();
      const playlistSongs = {
        ...storage.playlistSongs,
        [playlistId]: (storage.playlistSongs[playlistId] ?? [])
          .filter((entry) => entry.songId !== songId)
          .map((entry, index) => ({ ...entry, sortOrder: index })),
      };
      const playlists = storage.playlists.map((playlist) =>
        playlist.id === playlistId
          ? normalizePlaylist({
              ...playlist,
              updatedAt: now,
              songCount: playlistSongs[playlistId].length,
            })
          : playlist,
      );
      saveLocalPlaylistStorage({ playlists, playlistSongs });
      set((state) => ({
        playlists,
        selectedPlaylistSongs:
          state.selectedPlaylistId === playlistId
            ? songsForLocalPlaylist({ playlists, playlistSongs }, playlistId, state.songs)
            : state.selectedPlaylistSongs,
        playlistError: null,
      }));
      return;
    }

    try {
      const detail = normalizePlaylistDetail(
        await invoke<PlaylistDetailRecord>('remove_song_from_playlist', {
          playlistId,
          songId,
        }),
      );
      set((state) => ({
        playlists: updatePlaylistList(state.playlists, detail.playlist),
        selectedPlaylistSongs: state.selectedPlaylistId === playlistId ? detail.songs : state.selectedPlaylistSongs,
        playlistError: null,
      }));
    } catch (error) {
      logger.error('Failed to remove song from playlist', error);
      set({ playlistError: error instanceof Error ? error.message : 'Failed to remove song from playlist' });
    }
  },
  clearPlaylist: async (playlistId) => {
    if (!isTauri()) {
      const storage = loadLocalPlaylistStorage();
      const now = new Date().toISOString();
      const playlistSongs = { ...storage.playlistSongs, [playlistId]: [] };
      const playlists = storage.playlists.map((playlist) =>
        playlist.id === playlistId
          ? normalizePlaylist({
              ...playlist,
              updatedAt: now,
              songCount: 0,
            })
          : playlist,
      );
      saveLocalPlaylistStorage({ playlists, playlistSongs });
      set((state) => ({
        playlists,
        selectedPlaylistSongs: state.selectedPlaylistId === playlistId ? [] : state.selectedPlaylistSongs,
        playlistError: null,
      }));
      return;
    }

    try {
      const detail = normalizePlaylistDetail(
        await invoke<PlaylistDetailRecord>('reorder_playlist_songs', {
          playlistId,
          songIds: [],
        }),
      );
      set((state) => ({
        playlists: updatePlaylistList(state.playlists, detail.playlist),
        selectedPlaylistSongs: state.selectedPlaylistId === playlistId ? [] : state.selectedPlaylistSongs,
        playlistError: null,
      }));
    } catch (error) {
      logger.error('Failed to clear playlist', error);
      set({ playlistError: error instanceof Error ? error.message : 'Failed to clear playlist' });
    }
  },
  playPlaylist: async (playlistId) => {
    const targetPlaylistId = playlistId ?? get().selectedPlaylistId;

    if (!targetPlaylistId) {
      return;
    }

    if (get().selectedPlaylistId !== targetPlaylistId) {
      await get().selectPlaylist(targetPlaylistId);
    }

    const playableSongs = get().selectedPlaylistSongs.filter((song) => !song.missing);

    if (playableSongs.length === 0) {
      set({ playlistError: 'Playlist has no playable songs' });
      return;
    }

    set((state) =>
      applyCurrentSongPatch(state, {
        queue: playableSongs,
        currentIndex: 0,
        currentTime: 0,
        seekTo: 0,
        seekNonce: state.seekNonce + 1,
        duration: playableSongs[0].duration,
        isPlaying: true,
        pendingAutoPlay: true,
        playbackError: null,
        queueFallbackToLibrary: false,
        shuffleHistory: [],
      }),
    );
    schedulePlaybackStateSave(get);
  },
  clearPlaylistError: () => set({ playlistError: null }),
  removeSongFromLibrary: async (songId) => {
    if (!isTauri()) {
      return false;
    }

    try {
      const removed = await invoke<boolean>('remove_song_from_library', { id: songId });

      if (!removed) {
        return false;
      }

      set((state) => {
        const importedSongs = state.importedSongs.filter((song) => song.id !== songId);
        const librarySongs = buildLibrary(importedSongs, state.songs);
        const removedCurrent = state.queue[state.currentIndex]?.id === songId;
        const queueWithoutSong = state.queue.filter((song) => song.id !== songId);
        const queue = queueWithoutSong.length > 0 ? refreshQueueSongs(queueWithoutSong, librarySongs) : buildMockSongs(state.songs);
        const currentIndex = Math.min(state.currentIndex, queue.length - 1);
        const currentSong = queue[currentIndex];

        return {
          importedSongs,
          songs: librarySongs,
          queue,
          currentIndex,
          currentTime: removedCurrent ? 0 : state.currentTime,
          seekTo: removedCurrent ? 0 : state.seekTo,
          seekNonce: removedCurrent ? state.seekNonce + 1 : state.seekNonce,
          duration: removedCurrent ? currentSong?.duration ?? 0 : state.duration,
          isPlaying: removedCurrent ? false : state.isPlaying,
          pendingAutoPlay: removedCurrent ? false : state.pendingAutoPlay,
          playbackError: removedCurrent ? null : state.playbackError,
          selectedPlaylistSongs: state.selectedPlaylistSongs.filter((song) => song.id !== songId),
        };
      });
      schedulePlaybackStateSave(get);
      await get().loadPlaylists();
      if (get().selectedPlaylistId) {
        await get().selectPlaylist(get().selectedPlaylistId);
      }

      logger.info('Removed song record from SQLite library', { songId });
      return true;
    } catch (error) {
      logger.error('Failed to remove song record from SQLite library', error);
      set({
        playbackError: error instanceof Error ? error.message : 'Failed to remove the library record.',
      });
      return false;
    }
  },
  markSongMissing: async (songId, missing = true) => {
    if (isTauri()) {
      try {
        await invoke<boolean>('mark_song_missing', { id: songId, missing });
      } catch (error) {
        logger.error('Failed to persist missing state', { songId, missing, error });
      }
    }

    set((state) => ({
      importedSongs: patchSong(state.importedSongs, songId, { missing }),
      songs: patchSong(state.songs, songId, { missing }),
      queue: patchSong(state.queue, songId, { missing }),
      playbackError: state.queue[state.currentIndex]?.id === songId && missing ? missingFileMessage : state.playbackError,
    }));
    schedulePlaybackStateSave(get);
  },
  toggleSongLiked: async (songId) => {
    const song = get().songs.find((item) => item.id === songId);

    if (!song) {
      return;
    }

    const liked = !song.liked;

    if (isTauri() && song.source === 'local') {
      try {
        await invoke<boolean>('update_song_liked', { songId, liked });
      } catch (error) {
        logger.error('Failed to persist liked state', { songId, liked, error });
        set({
          playbackError: error instanceof Error ? error.message : 'Failed to save liked state.',
        });
        return;
      }
    }

    set((state) => ({
      importedSongs: patchSong(state.importedSongs, songId, { liked }),
      songs: patchSong(state.songs, songId, { liked }),
      queue: patchSong(state.queue, songId, { liked }),
    }));
  },
  recordSongPlayed: async (songId) => {
    const song = get().songs.find((item) => item.id === songId) ?? get().queue.find((item) => item.id === songId);

    if (!song || song.missing) {
      return;
    }

    const playedAt = new Date().toISOString();

    if (isTauri() && song.source === 'local') {
      try {
        await invoke<boolean>('record_song_played', { id: songId, playedAt });
      } catch (error) {
        logger.error('Failed to record local song playback', { songId, error });
      }
    }

    const incrementPlayCount = (songs: Song[]) =>
      songs.map((item) =>
        item.id === songId
          ? {
              ...item,
              playCount: item.playCount + 1,
              lastPlayedAt: playedAt,
              missing: false,
            }
          : item,
      );

    set((state) => ({
      importedSongs: incrementPlayCount(state.importedSongs),
      songs: incrementPlayCount(state.songs),
      queue: incrementPlayCount(state.queue),
    }));
  },
  playSong: (songId, contextSongs, fallbackToLibrary = true) => {
    const state = get();
    const resolved = resolvePlaybackQueue(state, songId, contextSongs);

    if (!resolved) {
      logger.warn('Play request ignored because song was not found', { songId });
      return;
    }

    if (!isPlayable(resolved.targetSong)) {
      logger.info('Play request ignored because song is not playable', {
        songId,
        title: resolved.targetSong.title,
        missing: resolved.targetSong.missing,
      });
      set({ isPlaying: false, pendingAutoPlay: false, playbackError: missingFileMessage });
      return;
    }

    set((currentState) =>
      applyCurrentSongPatch(currentState, {
        queue: resolved.queue,
        currentIndex: resolved.currentIndex,
        currentTime: 0,
        seekTo: 0,
        seekNonce: currentState.seekNonce + 1,
        duration: resolved.targetSong.duration,
        isPlaying: true,
        pendingAutoPlay: true,
        playbackError: null,
        queueFallbackToLibrary: fallbackToLibrary,
        shuffleHistory: [],
      }),
    );
    schedulePlaybackStateSave(get);
  },
  playAlbum: (album) => {
    const albumSongs = get().songs.filter((song) => song.album === album && !song.missing);

    if (albumSongs.length === 0) {
      return;
    }

    set((state) =>
      applyCurrentSongPatch(state, {
        queue: albumSongs,
        currentIndex: 0,
        currentTime: 0,
        seekTo: 0,
        seekNonce: state.seekNonce + 1,
        duration: albumSongs[0].duration,
        isPlaying: true,
        pendingAutoPlay: true,
        playbackError: null,
        queueFallbackToLibrary: false,
        shuffleHistory: [],
      }),
    );
    schedulePlaybackStateSave(get);
  },
  togglePlay: () => {
    const song = get().currentSong();

    if (!song) {
      return;
    }

    if (song.missing) {
      set({ isPlaying: false, pendingAutoPlay: false, playbackError: missingFileMessage });
      return;
    }

    set((state) => ({
      isPlaying: !state.isPlaying,
      pendingAutoPlay: state.isPlaying ? false : state.pendingAutoPlay,
    }));
    schedulePlaybackStateSave(get);
  },
  setIsPlaying: (isPlaying) =>
    set((state) => ({
      isPlaying,
      pendingAutoPlay: isPlaying ? state.pendingAutoPlay : false,
    })),
  setPendingAutoPlay: (pendingAutoPlay) => set({ pendingAutoPlay }),
  playNext: (songOrId) => {
    if (songOrId) {
      const state = get();
      const song = findSong(state, songOrId);

      if (!song) {
        logger.warn('Play next ignored because song was not found', { songOrId });
        return;
      }

      if (!isPlayable(song)) {
        logger.info('Play next ignored because song is not playable', {
          songId: song.id,
          title: song.title,
          missing: song.missing,
        });
        set({ playbackError: missingFileMessage });
        return;
      }

      const insertIndex = Math.max(0, state.currentIndex + 1);
      set((currentState) => ({
        queue: [
          ...currentState.queue.slice(0, insertIndex),
          song,
          ...currentState.queue.slice(insertIndex),
        ],
        playbackError: song.missing ? missingFileMessage : currentState.playbackError,
      }));
      schedulePlaybackStateSave(get);
      return;
    }

    const state = get();
    const { playbackMode } = state;
    const shouldAutoPlay = state.isPlaying;
    const fallback = playbackMode === 'repeat_one' ? null : libraryFallbackQueue(state);
    const queue = fallback?.queue ?? state.queue;
    const currentIndex = fallback?.currentIndex ?? state.currentIndex;

    if (queue.length === 0) {
      logger.info('Next track ignored because the queue is empty');
      return;
    }

    if (playbackMode === 'repeat_one') {
      set((currentState) => ({
        queue,
        currentIndex,
        currentTime: 0,
        seekTo: 0,
        seekNonce: currentState.seekNonce + 1,
        isPlaying: shouldAutoPlay && !queue[currentIndex]?.missing,
        pendingAutoPlay: shouldAutoPlay && !queue[currentIndex]?.missing,
        playbackError: queue[currentIndex]?.missing ? missingFileMessage : null,
      }));
      schedulePlaybackStateSave(get);
      return;
    }

    const nextIndex = nextPlayableIndex(queue, currentIndex, playbackMode);
    let shuffleHistory = state.shuffleHistory;

    if (playbackMode === 'shuffle') {
      shuffleHistory = [...state.shuffleHistory, queue[currentIndex]?.id].filter(Boolean).slice(-50);
    }

    if (nextIndex === null) {
      logger.info('No next playable track available', {
        queueLength: queue.length,
        currentIndex,
        playbackMode,
        fallbackToLibrary: state.queueFallbackToLibrary,
      });
      set({
        queue,
        currentIndex,
        currentTime: state.duration,
        isPlaying: false,
        pendingAutoPlay: false,
        playbackError: null,
      });
      schedulePlaybackStateSave(get);
      return;
    }

    const nextSong = queue[nextIndex];

    set((currentState) =>
      applyCurrentSongPatch(currentState, {
        currentIndex: nextIndex,
        currentTime: 0,
        seekTo: 0,
        seekNonce: currentState.seekNonce + 1,
        duration: nextSong.duration,
        isPlaying: shouldAutoPlay && !nextSong.missing,
        pendingAutoPlay: shouldAutoPlay && !nextSong.missing,
        playbackError: null,
        shuffleHistory,
      }),
    );
    schedulePlaybackStateSave(get);
  },
  playPrevious: () => {
    const state = get();
    const { currentTime, playbackMode, shuffleHistory } = state;
    const shouldAutoPlay = state.isPlaying;
    const fallback = playbackMode === 'repeat_one' ? null : libraryFallbackQueue(state);
    const queue = fallback?.queue ?? state.queue;
    const currentIndex = fallback?.currentIndex ?? state.currentIndex;

    if (queue.length === 0) {
      logger.info('Previous track ignored because the queue is empty');
      return;
    }

    if (currentTime > 5) {
      set((state) => ({
        currentTime: 0,
        seekTo: 0,
        seekNonce: state.seekNonce + 1,
      }));
      schedulePlaybackStateSave(get);
      return;
    }

    let previousIndex: number | null = previousPlayableIndex(queue, currentIndex, playbackMode);
    let nextShuffleHistory = shuffleHistory;

    if (playbackMode === 'repeat_one') {
      previousIndex = currentIndex;
    } else if (playbackMode === 'shuffle' && shuffleHistory.length > 0) {
      const previousSongId = shuffleHistory[shuffleHistory.length - 1];
      const historyIndex = queue.findIndex((song) => song.id === previousSongId);
      previousIndex = historyIndex >= 0 && isPlayable(queue[historyIndex]) ? historyIndex : randomPlayableIndex(queue, currentIndex);
      nextShuffleHistory = shuffleHistory.slice(0, -1);
    }

    if (previousIndex === null) {
      logger.info('No previous playable track available', {
        queueLength: queue.length,
        currentIndex,
        playbackMode,
        fallbackToLibrary: state.queueFallbackToLibrary,
      });
      set({
        queue,
        currentIndex,
        currentTime: 0,
        seekTo: 0,
        seekNonce: state.seekNonce + 1,
        pendingAutoPlay: false,
        playbackError: null,
      });
      schedulePlaybackStateSave(get);
      return;
    }

    const previousSong = queue[previousIndex];

    set((state) =>
      applyCurrentSongPatch(state, {
        currentIndex: previousIndex,
        currentTime: 0,
        seekTo: 0,
        seekNonce: state.seekNonce + 1,
        duration: previousSong.duration,
        isPlaying: shouldAutoPlay && !previousSong.missing,
        pendingAutoPlay: shouldAutoPlay && !previousSong.missing,
        playbackError: null,
        shuffleHistory: nextShuffleHistory,
      }),
    );
    schedulePlaybackStateSave(get);
  },
  seek: (seconds) => {
    const duration = get().duration;
    const boundedSeconds = Math.min(Math.max(seconds, 0), duration || seconds);
    set((state) => ({
      currentTime: boundedSeconds,
      seekTo: boundedSeconds,
      seekNonce: state.seekNonce + 1,
    }));
    schedulePlaybackStateSave(get);
  },
  setCurrentTime: (seconds) => {
    set({ currentTime: seconds });
    schedulePlaybackStateSave(get, 4000);
  },
  setDuration: (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) {
      return;
    }

    set({ duration: seconds });
  },
  setVolume: (volume) => {
    set({ volume: clamp(volume, 0, 1), muted: false });
    schedulePlaybackStateSave(get);
  },
  toggleMute: () => {
    set((state) => ({ muted: !state.muted }));
    schedulePlaybackStateSave(get);
  },
  setPlaybackError: (message) => set({ playbackError: message }),
  updateSongDuration: (songId, duration) => {
    if (!Number.isFinite(duration) || duration <= 0) {
      return;
    }

    set((state) => {
      const currentSong = state.queue[state.currentIndex];
      return {
        importedSongs: patchSongDuration(state.importedSongs, songId, duration),
        songs: patchSongDuration(state.songs, songId, duration),
        queue: patchSongDuration(state.queue, songId, duration),
        duration: currentSong?.id === songId ? duration : state.duration,
      };
    });
  },
  addToQueue: (songOrId) => {
    const state = get();
    const song = findSong(state, songOrId);

    if (!song) {
      return;
    }

    if (!isPlayable(song)) {
      logger.info('Add to queue ignored because song is not playable', {
        songId: song.id,
        title: song.title,
        missing: song.missing,
      });
      set({ playbackError: missingFileMessage });
      return;
    }

    set((currentState) => ({
      queue: [...currentState.queue, song],
      playbackError: currentState.playbackError,
    }));
    schedulePlaybackStateSave(get);
  },
  removeFromQueue: (songIdOrIndex) => {
    const state = get();
    const index =
      typeof songIdOrIndex === 'number' ? songIdOrIndex : state.queue.findIndex((song) => song.id === songIdOrIndex);

    if (index < 0 || index >= state.queue.length) {
      return;
    }

    const removedCurrent = index === state.currentIndex;
    const nextQueue = state.queue.filter((_, itemIndex) => itemIndex !== index);

    if (nextQueue.length === 0) {
      set({
        queue: [],
        currentIndex: 0,
        currentTime: 0,
        seekTo: 0,
        seekNonce: state.seekNonce + 1,
        duration: 0,
        isPlaying: false,
        pendingAutoPlay: false,
        playbackError: null,
        shuffleHistory: [],
      });
      schedulePlaybackStateSave(get);
      return;
    }

    const nextIndex =
      index < state.currentIndex
        ? state.currentIndex - 1
        : Math.min(state.currentIndex, nextQueue.length - 1);
    const nextSong = nextQueue[nextIndex];

    set((currentState) =>
      applyCurrentSongPatch(currentState, {
        queue: nextQueue,
        currentIndex: nextIndex,
        currentTime: removedCurrent ? 0 : currentState.currentTime,
        seekTo: removedCurrent ? 0 : currentState.seekTo,
        seekNonce: removedCurrent ? currentState.seekNonce + 1 : currentState.seekNonce,
        duration: nextSong.duration,
        isPlaying: removedCurrent ? !nextSong.missing : currentState.isPlaying,
        pendingAutoPlay: removedCurrent ? currentState.isPlaying && !nextSong.missing : currentState.pendingAutoPlay,
        playbackError: nextSong.missing ? missingFileMessage : removedCurrent ? null : currentState.playbackError,
      }),
    );
    schedulePlaybackStateSave(get);
  },
  clearQueue: () => {
    const currentSong = get().currentSong();

    if (!currentSong) {
      set({
        queue: [],
        currentIndex: 0,
        currentTime: 0,
        duration: 0,
        isPlaying: false,
        pendingAutoPlay: false,
        shuffleHistory: [],
      });
      schedulePlaybackStateSave(get);
      return;
    }

    set((state) => ({
      queue: [currentSong],
      currentIndex: 0,
      shuffleHistory: [],
      playbackError: currentSong.missing ? missingFileMessage : state.playbackError,
    }));
    schedulePlaybackStateSave(get);
  },
  selectQueueIndex: (index) => {
    const song = get().queue[index];

    if (!song) {
      return;
    }

    if (!isPlayable(song)) {
      logger.info('Queue selection ignored because song is not playable', {
        songId: song.id,
        title: song.title,
        missing: song.missing,
      });
      set({ playbackError: missingFileMessage });
      return;
    }

    set((state) =>
      applyCurrentSongPatch(state, {
        currentIndex: index,
        currentTime: 0,
        seekTo: 0,
        seekNonce: state.seekNonce + 1,
        duration: song.duration,
        isPlaying: !song.missing,
        pendingAutoPlay: !song.missing,
        playbackError: song.missing ? missingFileMessage : null,
        shuffleHistory: [],
      }),
    );
    schedulePlaybackStateSave(get);
  },
  setPlaybackMode: (mode) => {
    set({ playbackMode: mode, shuffleHistory: mode === 'shuffle' ? get().shuffleHistory : [] });
    schedulePlaybackStateSave(get);
  },
  togglePlaybackMode: () => {
    const currentMode = get().playbackMode;
    const nextMode = playbackModes[(playbackModes.indexOf(currentMode) + 1) % playbackModes.length];
    get().setPlaybackMode(nextMode);
  },
  setRestorePlaybackQueue: (enabled) => {
    set({ restorePlaybackQueue: enabled });
    savePlaybackPreferences({
      restoreQueue: enabled,
      restoreProgress: get().restorePlaybackProgress,
    });
  },
  setRestorePlaybackProgress: (enabled) => {
    set({ restorePlaybackProgress: enabled });
    savePlaybackPreferences({
      restoreQueue: get().restorePlaybackQueue,
      restoreProgress: enabled,
    });
  },
  restorePlaybackState: async () => {
    let playbackState: PlaybackStateRecord | null = null;

    try {
      if (isTauri()) {
        const record = await invoke<PlaybackStateRecord | null>('load_playback_state');
        playbackState = normalizePlaybackState(record);
      } else {
        playbackState = loadPlaybackStateFromLocalStorage();
      }
    } catch (error) {
      logger.error('Failed to restore playback state', error);
    }

    if (!playbackState) {
      set({ playbackStateLoaded: true });
      return;
    }

    set((state) => {
      const songsById = new Map(state.songs.map((song) => [song.id, song]));
      const queue = state.restorePlaybackQueue
        ? playbackState.queueIds
            .map((songId) => songsById.get(songId))
            .filter((song): song is Song => Boolean(song))
        : [];
      const fallbackQueue = queue.length > 0 ? queue : state.queue;
      const currentIndexFromId = playbackState.currentSongId
        ? fallbackQueue.findIndex((song) => song.id === playbackState.currentSongId)
        : -1;
      const currentIndex = state.restorePlaybackQueue && currentIndexFromId >= 0 ? currentIndexFromId : 0;
      const currentSong = fallbackQueue[currentIndex];
      const currentTime =
        state.restorePlaybackProgress && currentSong
          ? clamp(playbackState.currentTime, 0, currentSong.duration || playbackState.currentTime)
          : 0;

      return {
        queue: fallbackQueue,
        currentIndex,
        currentTime,
        seekTo: currentTime,
        seekNonce: state.seekNonce + 1,
        duration: currentSong?.duration ?? 0,
        volume: playbackState.volume,
        muted: playbackState.muted,
        playbackMode: playbackState.playbackMode,
        shuffleHistory: [],
        isPlaying: false,
        pendingAutoPlay: false,
        playbackError: currentSong?.missing ? missingFileMessage : null,
        playbackStateLoaded: true,
      };
    });
  },
  savePlaybackState: async () => {
    const state = get();

    if (!state.playbackStateLoaded) {
      return;
    }

    const playbackState = playbackStateFromState(state);

    if (!isTauri()) {
      savePlaybackStateToLocalStorage(playbackState);
      return;
    }

    try {
      await invoke('save_playback_state', { state: playbackState });
    } catch (error) {
      logger.error('Failed to save playback state', error);
    }
  },
  setLibraryView: (view) =>
    set({
      libraryView: view,
      selectedAlbum: null,
      selectedArtist: null,
    }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSortBy: (sortBy) =>
    set((state) => {
      if (state.sortBy === sortBy) {
        return {
          sortDirection: state.sortDirection === 'asc' ? 'desc' : 'asc',
        };
      }

      return {
        sortBy,
        sortDirection: sortBy === 'addedAt' || sortBy === 'lastPlayedAt' || sortBy === 'playCount' ? 'desc' : 'asc',
      };
    }),
  setSortDirection: (sortDirection) => set({ sortDirection }),
  selectAlbum: (album) =>
    set({
      libraryView: 'albums',
      selectedAlbum: album,
      selectedArtist: null,
    }),
  selectArtist: (artist) =>
    set({
      libraryView: 'artists',
      selectedArtist: artist,
      selectedAlbum: null,
    }),
}));

let autoLoadedLyricsSongId: string | null = null;

usePlayerStore.subscribe((state) => {
  const songId = state.currentSong()?.id ?? null;

  if (songId === autoLoadedLyricsSongId) {
    return;
  }

  autoLoadedLyricsSongId = songId;
  void state.loadLyricsForSong(songId);
});
