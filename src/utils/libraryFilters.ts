import type { Song } from '../types/music';

const searchableFields: Array<keyof Pick<Song, 'title' | 'artist' | 'album' | 'extension'>> = [
  'title',
  'artist',
  'album',
  'extension',
];

export function filterSongs(songs: Song[], query: string): Song[] {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return songs;
  }

  return songs.filter((song) =>
    searchableFields.some((field) => song[field].toLowerCase().includes(normalizedQuery)),
  );
}
