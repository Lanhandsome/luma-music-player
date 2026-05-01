import type { Song } from '../types/music';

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

function latestDate(left: string, right: string): string {
  return Date.parse(left) >= Date.parse(right) ? left : right;
}

function primaryArtist(songs: Song[]): string {
  const counts = songs.reduce<Record<string, number>>((collection, song) => {
    collection[song.artist] = (collection[song.artist] ?? 0) + 1;
    return collection;
  }, {});

  return (
    Object.entries(counts).sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))[0]?.[0] ??
    'Unknown Artist'
  );
}

export function groupAlbums(songs: Song[]): AlbumGroup[] {
  const groups = songs.reduce<Record<string, AlbumGroup>>((collection, song) => {
    const key = song.album || 'Unknown Album';

    if (!collection[key]) {
      collection[key] = {
        album: key,
        artist: song.artist || 'Unknown Artist',
        coverUrl: song.coverUrl,
        accent: song.accent,
        songs: [],
        songCount: 0,
        totalDuration: 0,
        addedAt: song.addedAt,
      };
    }

    const group = collection[key];
    group.songs.push(song);
    group.songCount += 1;
    group.totalDuration += song.duration;
    group.addedAt = latestDate(group.addedAt, song.addedAt);

    if (!group.coverUrl && song.coverUrl) {
      group.coverUrl = song.coverUrl;
    }

    return collection;
  }, {});

  return Object.values(groups)
    .map((group) => ({
      ...group,
      artist: primaryArtist(group.songs),
    }))
    .sort((left, right) => left.album.localeCompare(right.album, undefined, { sensitivity: 'base', numeric: true }));
}

export function groupArtists(songs: Song[]): ArtistGroup[] {
  const groups = songs.reduce<Record<string, Song[]>>((collection, song) => {
    const key = song.artist || 'Unknown Artist';
    collection[key] = collection[key] ? [...collection[key], song] : [song];
    return collection;
  }, {});

  return Object.entries(groups)
    .map(([artist, artistSongs]) => {
      const albums = groupAlbums(artistSongs);
      const firstSong = artistSongs[0];

      return {
        artist,
        coverUrl: firstSong?.coverUrl ?? '',
        accent: firstSong?.accent ?? '#f04f5f',
        songs: artistSongs,
        albums,
        songCount: artistSongs.length,
        albumCount: albums.length,
        totalDuration: artistSongs.reduce((total, song) => total + song.duration, 0),
      };
    })
    .sort((left, right) => left.artist.localeCompare(right.artist, undefined, { sensitivity: 'base', numeric: true }));
}
