import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Music2, Play, Plus, Trash2 } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { PlaylistDetailView } from './PlaylistDetailView';
import { usePlayerStore } from '../store/playerStore';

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
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    void loadPlaylists();
  }, [loadPlaylists]);

  const filteredPlaylists = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase();

    if (!normalizedQuery) {
      return playlists;
    }

    return playlists.filter((playlist) =>
      `${playlist.name} ${playlist.description}`.toLocaleLowerCase().includes(normalizedQuery),
    );
  }, [playlists, searchQuery]);

  if (selectedPlaylistId) {
    return <PlaylistDetailView />;
  }

  const submitPlaylist = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const playlist = await createPlaylist(name, description);

    if (playlist) {
      setName('');
      setDescription('');
    }
  };

  const confirmDeletePlaylist = (playlistId: string, playlistName: string) => {
    const confirmed = window.confirm(
      `Delete "${playlistName}"? This removes the playlist only. It will not delete songs or real music files from disk.`,
    );

    if (confirmed) {
      void deletePlaylist(playlistId);
    }
  };

  return (
    <div className="space-y-4">
      <form className="grid gap-3 rounded-2xl bg-zinc-50 p-3 ring-1 ring-zinc-200/80 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_auto]" onSubmit={submitPlaylist}>
        <input
          className="h-10 rounded-full border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-900 outline-none transition focus:border-zinc-400"
          onChange={(event) => setName(event.target.value)}
          placeholder="New playlist"
          value={name}
        />
        <input
          className="h-10 rounded-full border border-zinc-200 bg-white px-4 text-sm text-zinc-700 outline-none transition focus:border-zinc-400"
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Description"
          value={description}
        />
        <button
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45"
          disabled={!name.trim()}
          type="submit"
        >
          <Plus size={16} />
          Create
        </button>
      </form>

      {playlistError ? (
        <div className="rounded-2xl border border-[#f04f5f]/25 bg-[#f04f5f]/8 px-4 py-3 text-sm text-[#b42334]">
          {playlistError}
        </div>
      ) : null}

      {filteredPlaylists.length === 0 ? (
        <EmptyState
          description={playlists.length === 0 ? 'Create a playlist, then add songs from the song row menu.' : 'No playlist matches the current search.'}
          title={playlists.length === 0 ? 'No playlists yet' : 'No matching playlists'}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filteredPlaylists.map((playlist) => (
            <div
              className="min-w-0 rounded-2xl bg-zinc-50 p-3 ring-1 ring-zinc-200/80 transition hover:bg-white hover:shadow-sm"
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
                    className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-45"
                    disabled={playlist.songCount === 0}
                    onClick={() => void playPlaylist(playlist.id)}
                    title="Play"
                    type="button"
                  >
                    <Play size={16} fill="currentColor" />
                  </button>
                  <button
                    className="rounded-full bg-zinc-950 px-3 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
                    onClick={() => void selectPlaylist(playlist.id)}
                    type="button"
                  >
                    Open
                  </button>
                  <button
                    className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-400 transition hover:bg-[#f04f5f]/10 hover:text-[#b42334]"
                    onClick={() => confirmDeletePlaylist(playlist.id, playlist.name)}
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
