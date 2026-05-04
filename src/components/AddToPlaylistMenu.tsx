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
  const [notice, setNotice] = useState('');
  const disabled = playlists.length === 0 || Boolean(disabledReason);

  const addToPlaylist = (playlistId: string) => {
    const playlist = playlists.find((item) => item.id === playlistId);
    void addSongToPlaylist(playlistId, songId);
    setNotice(playlist ? `Added to ${playlist.name}. Duplicates are skipped.` : 'Added to playlist.');
    setOpen(false);
  };

  useEffect(() => {
    if (!notice) {
      return;
    }

    const timeout = window.setTimeout(() => setNotice(''), 2800);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const handleClick = () => {
    if (disabled) {
      return;
    }

    if (playlists.length === 1) {
      addToPlaylist(playlists[0].id);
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
        title={disabledReason ?? (playlists.length === 0 ? 'Create a playlist first' : 'Add to Playlist')}
        type="button"
      >
        {open ? <ChevronDown size={16} /> : <FolderPlus size={16} />}
      </button>

      {open ? (
        <div className="absolute right-0 top-10 z-30 max-h-64 w-56 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-1 text-zinc-800 shadow-soft">
          {playlists.map((playlist) => (
            <button
              className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-zinc-100"
              key={playlist.id}
              onClick={() => addToPlaylist(playlist.id)}
              type="button"
            >
              <span className="min-w-0 flex-1 truncate font-semibold">{playlist.name}</span>
              <span className="shrink-0 text-xs text-zinc-400">{playlist.songCount}</span>
            </button>
          ))}
        </div>
      ) : null}

      {notice ? (
        <div className="absolute right-0 top-10 z-30 w-64 rounded-2xl border border-zinc-200 bg-white p-3 text-xs leading-5 text-zinc-600 shadow-lg">
          {notice}
        </div>
      ) : null}
    </div>
  );
}
