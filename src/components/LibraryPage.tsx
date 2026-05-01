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

  const filteredSongs = useMemo(() => filterSongs(songs, searchQuery), [songs, searchQuery]);
  const sortedSongs = useMemo(() => sortSongs(filteredSongs, sortBy, sortDirection), [filteredSongs, sortBy, sortDirection]);
  const likedSongs = useMemo(() => songs.filter((song) => song.liked), [songs]);
  const filteredLikedSongs = useMemo(() => filterSongs(likedSongs, searchQuery), [likedSongs, searchQuery]);
  const sortedLikedSongs = useMemo(
    () => sortSongs(filteredLikedSongs, sortBy, sortDirection),
    [filteredLikedSongs, sortBy, sortDirection],
  );
  const playedSongs = useMemo(() => songs.filter((song) => song.lastPlayedAt), [songs]);
  const filteredPlayedSongs = useMemo(() => filterSongs(playedSongs, searchQuery), [playedSongs, searchQuery]);
  const recentSongs = useMemo(() => sortSongs(filteredPlayedSongs, 'lastPlayedAt', 'desc'), [filteredPlayedSongs]);
  const albums = useMemo(() => groupAlbums(sortedSongs), [sortedSongs]);
  const artists = useMemo(() => groupArtists(sortedSongs), [sortedSongs]);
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
      ? `${playlists.length} playlists · ${songs.length} songs`
      : `${activeSongCount} songs · ${albums.length} albums · ${artists.length} artists`;

  return (
    <section className="rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-zinc-200/80">
      <div className="mb-4 flex flex-col gap-4 px-1 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold text-zinc-400">Library</p>
          <h3 className="text-xl font-semibold text-zinc-950">音乐库</h3>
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
          正在加载本地音乐库...
        </div>
      ) : null}

      {libraryError ? (
        <div className="mb-4 rounded-2xl border border-[#f04f5f]/25 bg-[#f04f5f]/8 px-4 py-3 text-sm text-[#b42334]">
          本地音乐库加载失败：{libraryError}
        </div>
      ) : null}

      {libraryLoaded && importedSongs.length === 0 && !searchQuery ? (
        <div className="mb-4 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-4">
          <p className="text-sm font-semibold text-zinc-800">本地音乐库为空</p>
          <p className="mt-1 text-sm text-zinc-500">
            可以从右上角导入音乐，或扫描一个音乐文件夹；Web 模式会继续显示 Demo 歌曲。
          </p>
        </div>
      ) : null}

      {libraryView === 'playlists' ? (
        <PlaylistsView />
      ) : songs.length === 0 ? (
        <EmptyState title="音乐库为空" description="导入本地音乐或扫描音乐文件夹后，歌曲会显示在这里。" />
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
