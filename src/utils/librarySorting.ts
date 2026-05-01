import type { LibrarySortBy, SortDirection } from '../store/playerStore';
import type { Song } from '../types/music';

function parseDate(value: string | null | undefined): number {
  if (!value) {
    return 0;
  }

  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function compareText(left: string, right: string): number {
  return left.localeCompare(right, undefined, {
    sensitivity: 'base',
    numeric: true,
  });
}

function compareByField(left: Song, right: Song, sortBy: LibrarySortBy): number {
  switch (sortBy) {
    case 'title':
      return compareText(left.title, right.title);
    case 'artist':
      return compareText(left.artist, right.artist) || compareText(left.title, right.title);
    case 'album':
      return compareText(left.album, right.album) || compareText(left.title, right.title);
    case 'duration':
      return left.duration - right.duration || compareText(left.title, right.title);
    case 'playCount':
      return left.playCount - right.playCount || compareText(left.title, right.title);
    case 'lastPlayedAt':
      return parseDate(left.lastPlayedAt) - parseDate(right.lastPlayedAt) || compareText(left.title, right.title);
    case 'addedAt':
    default:
      return parseDate(left.addedAt) - parseDate(right.addedAt) || compareText(left.title, right.title);
  }
}

export function sortSongs(songs: Song[], sortBy: LibrarySortBy, direction: SortDirection): Song[] {
  const multiplier = direction === 'asc' ? 1 : -1;

  return [...songs].sort((left, right) => {
    if (left.missing !== right.missing) {
      return left.missing ? 1 : -1;
    }

    return compareByField(left, right, sortBy) * multiplier;
  });
}
