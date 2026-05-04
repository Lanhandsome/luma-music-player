import { memo, useCallback, useMemo } from 'react';
import { Heart, ListPlus, Pause, Play, StepForward, Trash2 } from 'lucide-react';
import { isTauri } from '@tauri-apps/api/core';
import clsx from 'clsx';
import type { Song } from '../types/music';
import { formatDuration } from '../utils/time';
import { EmptyState } from './EmptyState';
import { usePlayerStore } from '../store/playerStore';
import { AddToPlaylistMenu } from './AddToPlaylistMenu';
import { useVirtualList } from '../hooks/useVirtualList';

type SongsViewProps = {
  songs: Song[];
  emptyTitle?: string;
  emptyDescription?: string;
  showAddToPlaylist?: boolean;
  fallbackToLibraryOnQueueEnd?: boolean;
  onRemoveFromPlaylist?: (songId: string) => void;
};

type SongRowProps = {
  song: Song;
  index: number;
  active: boolean;
  isPlaying: boolean;
  showAddToPlaylist: boolean;
  onPlay: (songId: string) => void;
  onPlayNext: (songId: string) => void;
  onAddToQueue: (songId: string) => void;
  onToggleLiked: (songId: string) => void;
  onRemoveFromLibrary: (song: Song) => void;
  onRemoveFromPlaylist?: (songId: string) => void;
};

const SONG_ROW_HEIGHT = 64;
const VIRTUALIZE_SONG_THRESHOLD = 180;

function SongStatusBadge({ song, active }: { song: Song; active: boolean }) {
  if (song.missing) {
    return (
      <span
        className={clsx(
          'hidden shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline-flex',
          active ? 'bg-white/12 text-white/75' : 'bg-[#f04f5f]/10 text-[#b42334]',
        )}
      >
        Missing
      </span>
    );
  }

  return (
    <span
      className={clsx(
        'hidden shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline-flex',
        active
          ? 'bg-white/12 text-white/75'
          : song.source === 'local'
            ? 'bg-[#2f8f6f]/10 text-[#2f8f6f]'
            : 'bg-zinc-200 text-zinc-500',
      )}
    >
      {song.source === 'local' ? 'Local' : 'Demo'}
    </span>
  );
}

const SongRow = memo(function SongRow({
  song,
  index,
  active,
  isPlaying,
  showAddToPlaylist,
  onPlay,
  onPlayNext,
  onAddToQueue,
  onToggleLiked,
  onRemoveFromLibrary,
  onRemoveFromPlaylist,
}: SongRowProps) {
  const RowPlayIcon = active && isPlaying ? Pause : Play;

  return (
    <div
      className={clsx(
        'grid grid-cols-[auto_1fr_auto_auto_auto] items-center gap-2 rounded-2xl px-2 py-2 ring-1 transition md:grid-cols-[32px_44px_minmax(0,1.35fr)_minmax(0,0.85fr)_58px_64px_36px_36px_36px_36px_36px]',
        active ? 'bg-zinc-950 text-white shadow-sm ring-zinc-900' : 'text-zinc-700 ring-transparent hover:bg-zinc-100/80',
        song.missing && !active ? 'bg-[#f04f5f]/[0.03] opacity-75' : '',
      )}
    >
      <span className={clsx('hidden text-xs md:block', active ? 'text-white/45' : 'text-zinc-400')}>
        {String(index + 1).padStart(2, '0')}
      </span>

      <button
        aria-label={`${active && isPlaying ? 'Pause' : 'Play'} ${song.title}`}
        className={clsx(
          'flex h-10 w-10 items-center justify-center rounded-full transition',
          active ? 'bg-white text-zinc-950 shadow-sm' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200',
        )}
        onClick={() => onPlay(song.id)}
        type="button"
      >
        <RowPlayIcon size={16} fill="currentColor" />
      </button>

      <div className="flex min-w-0 items-center gap-3">
        <img
          alt={`${song.album} cover`}
          className={clsx(
            'h-11 w-11 shrink-0 rounded-xl object-cover shadow-sm ring-1',
            active ? 'ring-white/20' : 'ring-zinc-200/80',
            song.missing ? 'grayscale' : '',
          )}
          src={song.coverUrl}
        />
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-2">
            <p className="truncate text-sm font-semibold">{song.title}</p>
            <SongStatusBadge active={active} song={song} />
          </div>
          <p className={clsx('truncate text-xs', active ? 'text-white/62' : 'text-zinc-500')}>
            {song.missing ? 'File missing or permission expired. Rescan the library or remove this record.' : song.artist}
          </p>
        </div>
      </div>

      <p className={clsx('hidden truncate text-sm md:block', active ? 'text-white/70' : 'text-zinc-500')}>
        {song.album}
      </p>

      <p
        className={clsx(
          'hidden text-right text-xs font-semibold uppercase md:block',
          active ? 'text-white/55' : 'text-zinc-400',
        )}
      >
        {song.extension || '-'}
      </p>

      <p className={clsx('hidden text-right text-sm md:block', active ? 'text-white/70' : 'text-zinc-400')}>
        {formatDuration(song.duration)}
      </p>

      <button
        aria-label={`${song.liked ? 'Unlike' : 'Like'} ${song.title}`}
        className={clsx(
          'flex h-9 w-9 items-center justify-center rounded-full transition',
          active
            ? song.liked
              ? 'text-[#ff7a8a] hover:bg-white/10'
              : 'text-white/72 hover:bg-white/10 hover:text-white'
            : song.liked
              ? 'text-[#f04f5f] hover:bg-[#f04f5f]/10'
              : 'text-zinc-400 hover:bg-zinc-200 hover:text-zinc-950',
        )}
        onClick={() => onToggleLiked(song.id)}
        title={song.liked ? 'Unlike' : 'Like'}
        type="button"
      >
        <Heart size={16} fill={song.liked ? 'currentColor' : 'none'} />
      </button>

      <button
        aria-label={`Play ${song.title} next`}
        className={clsx(
          'hidden h-9 w-9 items-center justify-center rounded-full transition sm:flex',
          active
            ? 'text-white/72 hover:bg-white/10 hover:text-white'
            : 'text-zinc-400 hover:bg-zinc-200 hover:text-zinc-950',
        )}
        onClick={() => onPlayNext(song.id)}
        title="Play Next"
        type="button"
      >
        <StepForward size={16} />
      </button>

      {showAddToPlaylist ? (
        <AddToPlaylistMenu
          active={active}
          disabledReason={
            isTauri() && song.source !== 'local'
              ? 'Demo songs cannot be added to desktop playlists. Add local library songs instead.'
              : undefined
          }
          songId={song.id}
          songTitle={song.title}
        />
      ) : (
        <span className="hidden h-9 w-9 sm:block" />
      )}

      <button
        aria-label={`Add ${song.title} to queue`}
        className={clsx(
          'flex h-9 w-9 items-center justify-center rounded-full transition',
          active
            ? 'text-white/72 hover:bg-white/10 hover:text-white'
            : 'text-zinc-400 hover:bg-zinc-200 hover:text-zinc-950',
        )}
        onClick={() => onAddToQueue(song.id)}
        title="Add to Queue"
        type="button"
      >
        <ListPlus size={16} />
      </button>

      {onRemoveFromPlaylist ? (
        <button
          aria-label={`Remove ${song.title} from playlist`}
          className={clsx(
            'hidden h-9 w-9 items-center justify-center rounded-full transition md:flex',
            active
              ? 'text-white/72 hover:bg-white/10 hover:text-white'
              : 'text-zinc-400 hover:bg-zinc-200 hover:text-zinc-950',
          )}
          onClick={() => onRemoveFromPlaylist(song.id)}
          title="Remove from Playlist"
          type="button"
        >
          <Trash2 size={16} />
        </button>
      ) : song.source === 'local' ? (
        <button
          aria-label={`Remove ${song.title} from library`}
          className={clsx(
            'hidden h-9 w-9 items-center justify-center rounded-full transition md:flex',
            active
              ? 'text-white/72 hover:bg-white/10 hover:text-white'
              : 'text-zinc-400 hover:bg-zinc-200 hover:text-zinc-950',
          )}
          onClick={() => onRemoveFromLibrary(song)}
          title="Remove from library"
          type="button"
        >
          <Trash2 size={16} />
        </button>
      ) : (
        <span className="hidden h-9 w-9 md:block" />
      )}
    </div>
  );
});

export function SongsView({
  songs,
  emptyTitle = 'No matching songs',
  emptyDescription = 'Try a different search term or clear the current search.',
  showAddToPlaylist = true,
  fallbackToLibraryOnQueueEnd = true,
  onRemoveFromPlaylist,
}: SongsViewProps) {
  const currentSong = usePlayerStore((state) => state.currentSong());
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const playSong = usePlayerStore((state) => state.playSong);
  const addToQueue = usePlayerStore((state) => state.addToQueue);
  const playNext = usePlayerStore((state) => state.playNext);
  const toggleSongLiked = usePlayerStore((state) => state.toggleSongLiked);
  const removeSongFromLibrary = usePlayerStore((state) => state.removeSongFromLibrary);
  const shouldVirtualize = songs.length > VIRTUALIZE_SONG_THRESHOLD;
  const virtualList = useVirtualList({
    itemCount: songs.length,
    itemHeight: SONG_ROW_HEIGHT,
    overscan: 8,
    enabled: shouldVirtualize,
  });
  const visibleSongs = useMemo(
    () => (shouldVirtualize ? songs.slice(virtualList.startIndex, virtualList.endIndex) : songs),
    [shouldVirtualize, songs, virtualList.endIndex, virtualList.startIndex],
  );

  const confirmRemoveFromLibrary = useCallback((song: Song) => {
    const confirmed = window.confirm(
      `Remove "${song.title}" from the library? This removes the app record only and will not delete the real music file.`,
    );

    if (confirmed) {
      void removeSongFromLibrary(song.id);
    }
  }, [removeSongFromLibrary]);
  const handleToggleLiked = useCallback((songId: string) => {
    void toggleSongLiked(songId);
  }, [toggleSongLiked]);
  const handlePlaySong = useCallback(
    (songId: string) => playSong(songId, songs, fallbackToLibraryOnQueueEnd),
    [fallbackToLibraryOnQueueEnd, playSong, songs],
  );

  if (songs.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  const rows = visibleSongs.map((song, visibleIndex) => {
    const index = shouldVirtualize ? virtualList.startIndex + visibleIndex : visibleIndex;

    return (
      <SongRow
        active={currentSong?.id === song.id}
        index={index}
        isPlaying={isPlaying}
        key={song.id}
        onAddToQueue={addToQueue}
        onPlay={handlePlaySong}
        onPlayNext={playNext}
        onRemoveFromLibrary={confirmRemoveFromLibrary}
        onRemoveFromPlaylist={onRemoveFromPlaylist}
        onToggleLiked={handleToggleLiked}
        showAddToPlaylist={showAddToPlaylist}
        song={song}
      />
    );
  });

  if (!shouldVirtualize) {
    return <div className="space-y-1">{rows}</div>;
  }

  return (
    <div
      className="max-h-[min(70vh,760px)] overflow-y-auto pr-1 scrollbar-soft"
      onScroll={virtualList.onScroll}
      ref={virtualList.containerRef}
    >
      <div className="relative" style={{ height: virtualList.totalHeight }}>
        <div className="absolute inset-x-0 top-0 space-y-1" style={{ transform: `translateY(${virtualList.offsetY}px)` }}>
          {rows}
        </div>
      </div>
    </div>
  );
}
