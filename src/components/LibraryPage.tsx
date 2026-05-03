import { useMemo } from 'react';
import { AlbumsView } from './AlbumsView';
import { ArtistsView } from './ArtistsView';
import { EmptyState } from './EmptyState';
import { LikedSongsView } from './LikedSongsView';
import { PlaylistsView } from './PlaylistsView';
import { RecentlyPlayedView } from './RecentlyPlayedView';
import { SongsView } from './SongsView';
import { SortDropdown } from './SortDropdown';
import { ViewTabs } from './ViewTabs';
import { usePlayerStore } from '../store/playerStore';
import { filterSongs } from '../utils/libraryFilters';
import { groupAlbums, groupArtists } from '../utils/libraryGrouping';
import { sortSongs } from '../utils/librarySorting';

function summarizeLibrary(songs: ReturnType<typeof filterSongs>) {
  const albums = new Set<string>();
  const artists = new Set<string>();

  for (const song of songs) {
    albums.add(song.album || 'Unknown Album');
    artists.add(song.artist || 'Unknown Artist');
  }

  return {
    albumCount: albums.size,
    artistCount: artists.size,
  };
}

export function LibraryPage() {
  const songs = usePlayerStore((state) => state.songs);
  const importedSongs = usePlayerStore((state) => state.importedSongs);
  const playlists = usePlayerStore((state) => state.playlists);
  const libraryLoaded = usePlayerStore((state) => state.libraryLoaded);
  const libraryError = usePlayerStore((state) => state.libraryError);
  const libraryView = usePlayerStore((state) => state.libraryView);
  const searchQuery = usePlayerStore((state) => state.searchQuery);
  const sortBy = usePlayerStore((state) => state.sortBy);
  const sortDirection = usePlayerStore((state) => state.sortDirection);

  const needsMainSongResults = libraryView !== 'playlists';
  const needsSortedSongResults = libraryView === 'songs' || libraryView === 'albums' || libraryView === 'artists';
  const filteredSongs = useMemo(
    () => (needsMainSongResults ? filterSongs(songs, searchQuery) : songs),
    [needsMainSongResults, songs, searchQuery],
  );
  const sortedSongs = useMemo(
    () => (needsSortedSongResults ? sortSongs(filteredSongs, sortBy, sortDirection) : filteredSongs),
    [filteredSongs, needsSortedSongResults, sortBy, sortDirection],
  );
  const summary = useMemo(
    () => (libraryView === 'playlists' ? { albumCount: 0, artistCount: 0 } : summarizeLibrary(filteredSongs)),
    [filteredSongs, libraryView],
  );
  const likedSongs = useMemo(() => (libraryView === 'liked' ? songs.filter((song) => song.liked) : []), [libraryView, songs]);
  const filteredLikedSongs = useMemo(() => filterSongs(likedSongs, searchQuery), [likedSongs, searchQuery]);
  const sortedLikedSongs = useMemo(
    () => sortSongs(filteredLikedSongs, sortBy, sortDirection),
    [filteredLikedSongs, sortBy, sortDirection],
  );
  const playedSongs = useMemo(
    () => (libraryView === 'recent' ? songs.filter((song) => song.lastPlayedAt) : []),
    [libraryView, songs],
  );
  const filteredPlayedSongs = useMemo(() => filterSongs(playedSongs, searchQuery), [playedSongs, searchQuery]);
  const recentSongs = useMemo(() => sortSongs(filteredPlayedSongs, 'lastPlayedAt', 'desc'), [filteredPlayedSongs]);
  const albums = useMemo(() => (libraryView === 'albums' ? groupAlbums(sortedSongs) : []), [libraryView, sortedSongs]);
  const artists = useMemo(() => (libraryView === 'artists' ? groupArtists(sortedSongs) : []), [libraryView, sortedSongs]);
  const activeSongCount =
    libraryView === 'liked'
      ? sortedLikedSongs.length
      : libraryView === 'recent'
        ? recentSongs.length
        : libraryView === 'playlists'
          ? playlists.length
          : sortedSongs.length;
  const librarySummary =
    libraryView === 'playlists'
      ? `${playlists.length} playlists - ${songs.length} songs`
      : `${activeSongCount} songs - ${summary.albumCount} albums - ${summary.artistCount} artists`;

  return (
    <section className="rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-zinc-200/80">
      <div className="mb-4 flex flex-col gap-4 px-1 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-zinc-400">Library</p>
          <h3 className="text-xl font-semibold text-zinc-950">Music Library</h3>
          <p className="mt-1 text-sm text-zinc-500">
            {librarySummary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ViewTabs />
          {libraryView === 'songs' || libraryView === 'liked' ? <SortDropdown /> : null}
        </div>
      </div>

      {!libraryLoaded ? (
        <div className="mb-4 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-500">
          Loading local music library...
        </div>
      ) : null}

      {libraryError ? (
        <div className="mb-4 rounded-2xl border border-[#f04f5f]/25 bg-[#f04f5f]/8 px-4 py-3 text-sm text-[#b42334]">
          Local music library failed to load: {libraryError}
        </div>
      ) : null}

      {libraryLoaded && importedSongs.length === 0 && !searchQuery ? (
        <div className="mb-4 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-4">
          <p className="text-sm font-semibold text-zinc-800">No local songs yet</p>
          <p className="mt-1 text-sm text-zinc-500">
            Import audio files or scan a music folder to build your desktop library. Web/Demo mode keeps demo songs available.
          </p>
        </div>
      ) : null}

      {libraryView === 'playlists' ? (
        <PlaylistsView />
      ) : songs.length === 0 ? (
        <EmptyState title="No songs yet" description="Import local audio files or scan a music folder, then songs will appear here." />
      ) : libraryView === 'albums' ? (
        <AlbumsView albums={albums} />
      ) : libraryView === 'artists' ? (
        <ArtistsView artists={artists} />
      ) : libraryView === 'liked' ? (
        <LikedSongsView hasLikedSongs={likedSongs.length > 0} songs={sortedLikedSongs} />
      ) : libraryView === 'recent' ? (
        <RecentlyPlayedView hasHistory={playedSongs.length > 0} songs={recentSongs} />
      ) : (
        <SongsView songs={sortedSongs} />
      )}
    </section>
  );
}
