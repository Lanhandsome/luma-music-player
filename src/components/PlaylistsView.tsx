import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Music2, Play, Plus, Trash2 } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { PlaylistDetailView } from './PlaylistDetailView';
import { usePlayerStore } from '../store/playerStore';

type PlaylistNotice = {
  type: 'success' | 'error';
  message: string;
};

export function PlaylistsView() {
  const playlists = usePlayerStore((state) => state.playlists);
  const selectedPlaylistId = usePlayerStore((state) => state.selectedPlaylistId);
  const playlistError = usePlayerStore((state) => state.playlistError);
  const searchQuery = usePlayerStore((state) => state.searchQuery);
  const loadPlaylists = usePlayerStore((state) => state.loadPlaylists);
  const createPlaylist = usePlayerStore((state) => state.createPlaylist);
  const deletePlaylist = usePlayerStore((state) => state.deletePlaylist);
  const selectPlaylist = usePlayerStore((state) => state.selectPlaylist);
  const playPlaylist = usePlayerStore((state) => state.playPlaylist);
  const clearPlaylistError = usePlayerStore((state) => state.clearPlaylistError);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [deletingPlaylistId, setDeletingPlaylistId] = useState<string | null>(null);
  const [notice, setNotice] = useState<PlaylistNotice | null>(null);

  useEffect(() => {
    void loadPlaylists();
  }, [loadPlaylists]);

  useEffect(() => {
    if (playlistError) {
      setNotice({ type: 'error', message: playlistError });
    }
  }, [playlistError]);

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

  const filteredPlaylists = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase();

    if (!normalizedQuery) {
      return playlists;
    }

    return playlists.filter((playlist) =>
      `${playlist.name} ${playlist.description}`.toLocaleLowerCase().includes(normalizedQuery),
    );
  }, [playlists, searchQuery]);

  const noticeNode = notice ? (
    <div className={notice.type === 'error' ? 'notice-error px-4 py-3 text-sm' : 'notice-success px-4 py-3 text-sm'}>
      {notice.message}
    </div>
  ) : null;

  if (selectedPlaylistId) {
    return (
      <div className="space-y-4">
        {noticeNode}
        <PlaylistDetailView onNotice={setNotice} />
      </div>
    );
  }

  const submitPlaylist = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearPlaylistError();
    setCreating(true);

    try {
      const playlist = await createPlaylist(name, description);

      if (playlist) {
        setName('');
        setDescription('');
        setNotice({ type: 'success', message: 'Playlist created' });
      }
    } finally {
      setCreating(false);
    }
  };

  const confirmDeletePlaylist = async (playlistId: string, playlistName: string) => {
    const confirmed = window.confirm(
      `Delete "${playlistName}"? This removes the playlist only. It will not delete songs or real music files from disk.`,
    );

    if (confirmed) {
      clearPlaylistError();
      setDeletingPlaylistId(playlistId);
      const deleted = await deletePlaylist(playlistId);
      setDeletingPlaylistId(null);

      if (deleted) {
        setNotice({ type: 'success', message: 'Playlist deleted' });
      } else if (!usePlayerStore.getState().playlistError) {
        setNotice({ type: 'error', message: 'Playlist was not deleted' });
      }
    }
  };

  return (
    <div className="space-y-4">
      <form className="grid gap-3 rounded-2xl border border-zinc-200/70 bg-zinc-50/80 p-3 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_auto]" onSubmit={submitPlaylist}>
        <label className="space-y-1">
          <span className="px-1 text-xs font-semibold text-zinc-500">Playlist name</span>
          <input
            className="field-pill h-10 w-full px-4 text-sm font-semibold text-zinc-900 outline-none"
            onChange={(event) => setName(event.target.value)}
            placeholder="New playlist"
            value={name}
          />
        </label>
        <label className="space-y-1">
          <span className="px-1 text-xs font-semibold text-zinc-500">Description</span>
          <input
            className="field-pill h-10 w-full px-4 text-sm text-zinc-700 outline-none"
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Optional"
            value={description}
          />
        </label>
        <button
          className="btn-primary h-10 px-4 text-sm md:self-end"
          disabled={!name.trim() || creating}
          type="submit"
        >
          <Plus size={16} />
          {creating ? 'Creating...' : 'Create'}
        </button>
      </form>

      {noticeNode}

      {filteredPlaylists.length === 0 ? (
        <EmptyState
          description={playlists.length === 0 ? 'Create a playlist, then add songs from Songs, Albums, or Artists.' : 'No playlist matches the current search.'}
          title={playlists.length === 0 ? 'No playlists yet' : 'No matching playlists'}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredPlaylists.map((playlist) => (
            <div
              className="interactive-card min-w-0 p-3"
              key={playlist.id}
            >
              <div className="flex gap-3">
                <img
                  alt={`${playlist.name} cover`}
                  className="h-16 w-16 shrink-0 rounded-xl object-cover"
                  src={playlist.coverUrl}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase text-zinc-400">
                    <Music2 size={14} />
                    Playlist
                  </div>
                  <h4 className="mt-1 truncate text-sm font-semibold text-zinc-950">{playlist.name}</h4>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-500">
                    {playlist.description || `${playlist.songCount} songs`}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-400">{playlist.songCount} songs</span>
                <div className="flex items-center gap-1">
                  <button
                    className="btn-ghost h-9 w-9 px-0 text-zinc-500"
                    disabled={playlist.songCount === 0}
                    onClick={() => void playPlaylist(playlist.id)}
                    title="Play"
                    type="button"
                  >
                    <Play size={16} fill="currentColor" />
                  </button>
                  <button
                    className="btn-primary px-3 py-2 text-xs"
                    onClick={() => void selectPlaylist(playlist.id)}
                    type="button"
                  >
                    Open
                  </button>
                  <button
                    className="btn-danger h-9 w-9 border-0 bg-transparent px-0 text-zinc-400 shadow-none"
                    disabled={deletingPlaylistId === playlist.id}
                    onClick={() => void confirmDeletePlaylist(playlist.id, playlist.name)}
                    title="Delete"
                    type="button"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
