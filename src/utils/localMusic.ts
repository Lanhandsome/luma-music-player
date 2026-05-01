import { convertFileSrc, invoke, isTauri } from '@tauri-apps/api/core';
import type { Song } from '../types/music';
import { logger } from './logger';

export const SUPPORTED_AUDIO_EXTENSIONS = ['mp3', 'flac', 'wav', 'm4a', 'aac', 'ogg'];

export const LOCAL_MUSIC_ACCENT = '#2f8f6f';
export const LOCAL_MUSIC_COVER = '/covers/local-import.svg';
const UNKNOWN_ARTIST = 'Unknown Artist';
const UNKNOWN_ALBUM = 'Unknown Album';

type AudioMetadata = {
  title?: string | null;
  artist?: string | null;
  album?: string | null;
  duration?: number | null;
  coverDataUrl?: string | null;
  extension: string;
  fileSize: number;
  parseError?: string | null;
};

export async function createImportedSongs(filePaths: string[]): Promise<Song[]> {
  const addedAt = new Date().toISOString();
  const validPaths = filterSupportedAudioPaths(filePaths);

  return Promise.all(
    validPaths.map(async (filePath) => {
      const audioUrl = getLocalAudioUrl(filePath);
      const fallbackTitle = getTitleFromPath(filePath);
      const fallbackExtension = getExtensionFromPath(filePath);
      const metadata = await parseMetadata(filePath);
      const fallbackDuration = metadata?.duration ? 0 : await readAudioDuration(audioUrl);
      const metadataError = metadata?.parseError ?? undefined;

      if (metadataError) {
        logger.warn('Audio metadata parser returned fallback metadata', {
          filePath,
          metadataError,
        });
      }

      return {
        id: `local-${hashString(filePath)}`,
        title: metadata?.title?.trim() || fallbackTitle,
        artist: metadata?.artist?.trim() || UNKNOWN_ARTIST,
        album: metadata?.album?.trim() || UNKNOWN_ALBUM,
        coverUrl: metadata?.coverDataUrl || LOCAL_MUSIC_COVER,
        duration: metadata?.duration ?? fallbackDuration,
        audioUrl,
        accent: LOCAL_MUSIC_ACCENT,
        source: 'local',
        addedAt,
        extension: metadata?.extension || fallbackExtension,
        fileSize: metadata?.fileSize ?? 0,
        liked: false,
        playCount: 0,
        lastPlayedAt: null,
        missing: false,
        filePath,
        metadataError,
      };
    }),
  );
}

export function filterSupportedAudioPaths(filePaths: string[]): string[] {
  return filePaths.filter(isSupportedAudioPath);
}

function getLocalAudioUrl(filePath: string): string {
  if (isTauri()) {
    return convertFileSrc(filePath);
  }

  return filePath;
}

async function parseMetadata(filePath: string): Promise<AudioMetadata | null> {
  if (!isTauri()) {
    return null;
  }

  try {
    return await invoke<AudioMetadata>('parse_audio_metadata', { filePath });
  } catch (error) {
    logger.error('Audio metadata parser command failed', { filePath, error });
    return {
      extension: getExtensionFromPath(filePath),
      fileSize: 0,
      parseError: error instanceof Error ? error.message : String(error),
    };
  }
}

function isSupportedAudioPath(filePath: string): boolean {
  const extension = getExtensionFromPath(filePath);
  return Boolean(extension && SUPPORTED_AUDIO_EXTENSIONS.includes(extension));
}

function getExtensionFromPath(filePath: string): string {
  return filePath.split('.').pop()?.toLowerCase() ?? '';
}

function getTitleFromPath(filePath: string): string {
  const fileName = filePath.split(/[\\/]/).pop() ?? filePath;
  const title = fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  return title || 'Untitled Track';
}

function readAudioDuration(audioUrl: string): Promise<number> {
  return new Promise((resolve) => {
    if (typeof Audio === 'undefined') {
      resolve(0);
      return;
    }

    const audio = new Audio();
    let settled = false;

    const finish = (duration: number) => {
      if (settled) {
        return;
      }

      settled = true;
      window.clearTimeout(timeout);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('error', handleError);
      audio.removeAttribute('src');
      audio.load();
      resolve(Number.isFinite(duration) && duration > 0 ? duration : 0);
    };

    const handleLoadedMetadata = () => finish(audio.duration);
    const handleError = () => finish(0);
    const timeout = window.setTimeout(() => finish(0), 3500);

    audio.preload = 'metadata';
    audio.addEventListener('loadedmetadata', handleLoadedMetadata, { once: true });
    audio.addEventListener('error', handleError, { once: true });
    audio.src = audioUrl;
  });
}

function hashString(value: string): string {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }

  return Math.abs(hash).toString(36);
}
