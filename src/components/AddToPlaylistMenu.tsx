import { useEffect, useState } from 'react';
import { ChevronDown, FolderPlus } from 'lucide-react';
import clsx from 'clsx';
import { usePlayerStore } from '../store/playerStore';

type AddToPlaylistMenuProps = {
  songId: string;
  songTitle: string;
  active: boolean;
  disabledReason?: string;
};

export function AddToPlaylistMenu({ songId, songTitle, active, disabledReason }: AddToPlaylistMenuProps) {
  const [open, setOpen] = useState(false);
  const playlists = usePlayerStore((state) => state.playlists);
  const addSongToPlaylist = usePlayerStore((state) => state.addSongToPlaylist);
  const clearPlaylistError = usePlayerStore((state) => state.clearPlaylistError);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [pendingPlaylistId, setPendingPlaylistId] = useState<string | null>(null);
  const disabled = playlists.length === 0 || Boolean(pendingPlaylistId);

  const addToPlaylist = async (playlistId: string) => {
    const playlist = playlists.find((item) => item.id === playlistId);
    setOpen(false);

    if (disabledReason) {
      setNotice({ type: 'error', message: disabledReason });
      return;
    }

    setPendingPlaylistId(playlistId);
    setNotice(null);

    try {
      const result = await addSongToPlaylist(playlistId, songId);
      const playlistName = result.playlist?.name ?? playlist?.name ?? 'playlist';

      if (result.ok) {
        setNotice({
          type: 'success',
          message:
            result.status === 'already_exists'
              ? `Already in playlist: ${playlistName}.`
              : `Added to ${playlistName}.`,
        });
      } else {
        setNotice({ type: 'error', message: result.message });
      }
    } finally {
      setPendingPlaylistId(null);
    }
  };

  useEffect(() => {
    if (!notice) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setNotice(null);
      clearPlaylistError();
    }, 4000);
    return () => window.clearTimeout(timeout);
  }, [clearPlaylistError, notice]);

  const handleClick = () => {
    if (disabledReason) {
      setNotice({ type: 'error', message: disabledReason });
      setOpen(false);
      return;
    }

    if (disabled) {
      return;
    }

    if (playlists.length === 1) {
      void addToPlaylist(playlists[0].id);
      return;
    }

    setOpen((value) => !value);
  };

  return (
    <div className="relative hidden sm:block">
      <button
        aria-label={`Add ${songTitle} to playlist`}
        className={clsx(
          'flex h-9 w-9 items-center justify-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f04f5f]/25',
          active
            ? 'text-white/72 hover:bg-white/10 hover:text-white'
            : 'text-zinc-400 hover:bg-zinc-200 hover:text-zinc-950',
        )}
        disabled={disabled}
        onClick={handleClick}
        title={disabledReason ?? (pendingPlaylistId ? 'Adding to playlist' : playlists.length === 0 ? 'Create a playlist first' : 'Add to Playlist')}
        type="button"
      >
        {open ? <ChevronDown size={16} /> : <FolderPlus size={16} />}
      </button>

      {open ? (
        <div className="absolute right-0 top-10 z-30 max-h-64 w-56 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-1 text-zinc-800 shadow-soft">
          {playlists.map((playlist) => (
            <button
              className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-zinc-100"
              disabled={Boolean(pendingPlaylistId)}
              key={playlist.id}
              onClick={() => void addToPlaylist(playlist.id)}
              type="button"
            >
              <span className="min-w-0 flex-1 truncate font-semibold">{playlist.name}</span>
              <span className="shrink-0 text-xs text-zinc-400">{playlist.songCount}</span>
            </button>
          ))}
        </div>
      ) : null}

      {notice ? (
        <div
          className={clsx(
            'absolute right-0 top-10 z-30 w-64 rounded-2xl border bg-white p-3 text-xs leading-5 shadow-lg',
            notice.type === 'error'
              ? 'border-[#f04f5f]/25 text-[#b42334]'
              : 'border-[#2f8f6f]/20 text-[#226c54]',
          )}
        >
          {notice.message}
        </div>
      ) : null}
    </div>
  );
}
