import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Eraser, Play, Save, Trash2 } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { SongsView } from './SongsView';
import { usePlayerStore } from '../store/playerStore';
import { formatDuration } from '../utils/time';

export function PlaylistDetailView() {
  const playlists = usePlayerStore((state) => state.playlists);
  const selectedPlaylistId = usePlayerStore((state) => state.selectedPlaylistId);
  const songs = usePlayerStore((state) => state.selectedPlaylistSongs);
  const selectPlaylist = usePlayerStore((state) => state.selectPlaylist);
  const updatePlaylist = usePlayerStore((state) => state.updatePlaylist);
  const deletePlaylist = usePlayerStore((state) => state.deletePlaylist);
  const removeSongFromPlaylist = usePlayerStore((state) => state.removeSongFromPlaylist);
  const clearPlaylist = usePlayerStore((state) => state.clearPlaylist);
  const playPlaylist = usePlayerStore((state) => state.playPlaylist);

  const playlist = playlists.find((item) => item.id === selectedPlaylistId) ?? null;
  const [name, setName] = useState(playlist?.name ?? '');
  const [description, setDescription] = useState(playlist?.description ?? '');

  useEffect(() => {
    setName(playlist?.name ?? '');
    setDescription(playlist?.description ?? '');
  }, [playlist?.id, playlist?.name, playlist?.description]);

  const totalDuration = useMemo(() => songs.reduce((total, song) => total + song.duration, 0), [songs]);

  if (!selectedPlaylistId || !playlist) {
    return (
      <EmptyState
        action={
          <button
            className="btn-primary px-4 py-2 text-sm"
            onClick={() => void selectPlaylist(null)}
            type="button"
          >
            Back to Playlists
          </button>
        }
        description="Select a playlist to view its songs."
        title="Playlist not selected"
      />
    );
  }

  const saveDetails = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void updatePlaylist(playlist.id, { name, description });
  };

  const deleteCurrentPlaylist = async () => {
    const confirmed = window.confirm(
      `Delete "${playlist.name}"? This removes the playlist only. It will not delete songs or real music files from disk.`,
    );

    if (confirmed) {
      await deletePlaylist(playlist.id);
    }
  };

  const clearCurrentPlaylist = async () => {
    const confirmed = window.confirm(
      `Clear all songs from "${playlist.name}"? This keeps the playlist and does not delete music files.`,
    );

    if (confirmed) {
      await clearPlaylist(playlist.id);
    }
  };

  return (
    <div className="space-y-5">
      <button
        className="btn-secondary h-9 px-3 text-sm"
        onClick={() => void selectPlaylist(null)}
        type="button"
      >
        <ChevronLeft size={16} />
        Playlists
      </button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <img
          alt={`${playlist.name} cover`}
          className="h-36 w-36 rounded-[22px] object-cover shadow-sm ring-1 ring-zinc-200/80"
          src={playlist.coverUrl}
        />

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-zinc-400">Playlist</p>
          <h3 className="mt-1 truncate text-3xl font-semibold tracking-tight text-zinc-950">{playlist.name}</h3>
          {playlist.description ? <p className="mt-2 text-sm text-zinc-500">{playlist.description}</p> : null}
          <p className="mt-1 text-sm text-zinc-400">
            {songs.length} songs - {formatDuration(totalDuration)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            className="btn-primary h-11 px-4 text-sm"
            disabled={songs.length === 0}
            onClick={() => void playPlaylist(playlist.id)}
            type="button"
          >
            <Play size={16} fill="currentColor" />
            Play
          </button>
          <button
            className="btn-secondary h-11 px-4 text-sm"
            disabled={songs.length === 0}
            onClick={() => void clearCurrentPlaylist()}
            type="button"
          >
            <Eraser size={16} />
            Clear
          </button>
          <button
            className="btn-danger h-11 px-4 text-sm"
            onClick={() => void deleteCurrentPlaylist()}
            type="button"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>

      <form className="grid gap-3 rounded-2xl border border-zinc-200/70 bg-zinc-50/80 p-3 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_auto]" onSubmit={saveDetails}>
        <input
          className="field-pill h-10 px-4 text-sm font-semibold text-zinc-900 outline-none"
          onChange={(event) => setName(event.target.value)}
          placeholder="Playlist name"
          value={name}
        />
        <input
          className="field-pill h-10 px-4 text-sm text-zinc-700 outline-none"
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Description"
          value={description}
        />
        <button
          className="btn-primary h-10 px-4 text-sm"
          disabled={!name.trim()}
          type="submit"
        >
          <Save size={16} />
          Save
        </button>
      </form>

      <SongsView
        emptyDescription="Add songs from the Songs tab using the playlist button."
        emptyTitle="No songs in this playlist"
        fallbackToLibraryOnQueueEnd={false}
        onRemoveFromPlaylist={(songId) => void removeSongFromPlaylist(playlist.id, songId)}
        showAddToPlaylist={false}
        songs={songs}
      />
    </div>
  );
}
