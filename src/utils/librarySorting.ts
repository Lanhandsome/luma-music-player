import type { LibrarySortBy, SortDirection } from '../store/playerStore';
import type { Song } from '../types/music';

const textCollator = new Intl.Collator(undefined, {
  sensitivity: 'base',
  numeric: true,
});

function parseDate(value: string | null | undefined): number {
  if (!value) {
    return 0;
  }

  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function compareText(left: string, right: string): number {
  return textCollator.compare(left, right);
}

function fieldSortKey(song: Song, sortBy: LibrarySortBy): string | number {
  switch (sortBy) {
    case 'title':
      return song.title;
    case 'artist':
      return song.artist;
    case 'album':
      return song.album;
    case 'duration':
      return song.duration;
    case 'playCount':
      return song.playCount;
    case 'lastPlayedAt':
      return parseDate(song.lastPlayedAt);
    case 'addedAt':
    default:
      return parseDate(song.addedAt);
  }
}

export function sortSongs(songs: Song[], sortBy: LibrarySortBy, direction: SortDirection): Song[] {
  const multiplier = direction === 'asc' ? 1 : -1;

  return songs
    .map((song, index) => ({
      index,
      song,
      sortKey: fieldSortKey(song, sortBy),
      titleKey: song.title,
    }))
    .sort((left, right) => {
      if (left.song.missing !== right.song.missing) {
        return left.song.missing ? 1 : -1;
      }

      const keyComparison =
        typeof left.sortKey === 'number' && typeof right.sortKey === 'number'
          ? left.sortKey - right.sortKey
          : compareText(String(left.sortKey), String(right.sortKey));
      const comparison = keyComparison || compareText(left.titleKey, right.titleKey);

      return comparison * multiplier || left.index - right.index;
    })
    .map((entry) => entry.song);
}
