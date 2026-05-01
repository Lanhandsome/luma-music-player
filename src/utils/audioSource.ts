import { convertFileSrc, isTauri } from '@tauri-apps/api/core';
import type { Song } from '../types/music';

export function getPlayableAudioUrl(song: Song): string {
  if (song.source === 'local' && song.filePath && isTauri()) {
    return convertFileSrc(song.filePath);
  }

  return song.audioUrl;
}
