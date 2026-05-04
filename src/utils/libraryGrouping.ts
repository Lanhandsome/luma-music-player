import type { Song } from '../types/music';

const textCollator = new Intl.Collator(undefined, {
  sensitivity: 'base',
  numeric: true,
});

export type AlbumGroup = {
  album: string;
  artist: string;
  coverUrl: string;
  accent: string;
  songs: Song[];
  songCount: number;
  totalDuration: number;
  addedAt: string;
};

export type ArtistGroup = {
  artist: string;
  coverUrl: string;
  accent: string;
  songs: Song[];
  albums: AlbumGroup[];
  songCount: number;
  albumCount: number;
  totalDuration: number;
};

type AlbumGroupDraft = AlbumGroup & {
  addedAtMs: number;
  artistCounts: Map<string, number>;
};

type ArtistGroupDraft = Omit<ArtistGroup, 'albums' | 'albumCount'>;

function timestamp(value: string): number {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function primaryArtist(counts: Map<string, number>): string {
  let selectedArtist = 'Unknown Artist';
  let selectedCount = -1;

  for (const [artist, count] of counts) {
    if (count > selectedCount || (count === selectedCount && textCollator.compare(artist, selectedArtist) < 0)) {
      selectedArtist = artist;
      selectedCount = count;
    }
  }

  return selectedArtist;
}

export function groupAlbums(songs: Song[]): AlbumGroup[] {
  const groups = new Map<string, AlbumGroupDraft>();

  for (const song of songs) {
    const key = song.album || 'Unknown Album';
    const artist = song.artist || 'Unknown Artist';
    const songAddedAtMs = timestamp(song.addedAt);
    let group = groups.get(key);

    if (!group) {
      group = {
        album: key,
        artist,
        coverUrl: song.coverUrl,
        accent: song.accent,
        songs: [],
        songCount: 0,
        totalDuration: 0,
        addedAt: song.addedAt,
        addedAtMs: songAddedAtMs,
        artistCounts: new Map(),
      };
      groups.set(key, group);
    }

    group.songs.push(song);
    group.songCount += 1;
    group.totalDuration += song.duration;
    group.artistCounts.set(artist, (group.artistCounts.get(artist) ?? 0) + 1);

    if (songAddedAtMs > group.addedAtMs) {
      group.addedAt = song.addedAt;
      group.addedAtMs = songAddedAtMs;
    }

    if (!group.coverUrl && song.coverUrl) {
      group.coverUrl = song.coverUrl;
    }
  }

  return Array.from(groups.values())
    .map((group) => ({
      album: group.album,
      artist: primaryArtist(group.artistCounts),
      coverUrl: group.coverUrl,
      accent: group.accent,
      songs: group.songs,
      songCount: group.songCount,
      totalDuration: group.totalDuration,
      addedAt: group.addedAt,
    }))
    .sort((left, right) => textCollator.compare(left.album, right.album));
}

export function groupArtists(songs: Song[]): ArtistGroup[] {
  const groups = new Map<string, ArtistGroupDraft>();

  for (const song of songs) {
    const key = song.artist || 'Unknown Artist';
    let group = groups.get(key);

    if (!group) {
      group = {
        artist: key,
        coverUrl: song.coverUrl,
        accent: song.accent,
        songs: [],
        songCount: 0,
        totalDuration: 0,
      };
      groups.set(key, group);
    }

    group.songs.push(song);
    group.songCount += 1;
    group.totalDuration += song.duration;

    if (!group.coverUrl && song.coverUrl) {
      group.coverUrl = song.coverUrl;
    }
  }

  return Array.from(groups.values())
    .map((group) => {
      const albums = groupAlbums(group.songs);
      return {
        ...group,
        albums,
        albumCount: albums.length,
      };
    })
    .sort((left, right) => textCollator.compare(left.artist, right.artist));
}
