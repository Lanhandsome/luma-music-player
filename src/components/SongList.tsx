import { ListPlus, Pause, Play, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import { usePlayerStore } from '../store/playerStore';
import { formatDuration } from '../utils/time';

export function SongList() {
  const songs = usePlayerStore((state) => state.songs);
  const importedSongs = usePlayerStore((state) => state.importedSongs);
  const libraryLoaded = usePlayerStore((state) => state.libraryLoaded);
  const libraryError = usePlayerStore((state) => state.libraryError);
  const currentSong = usePlayerStore((state) => state.currentSong());
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const playSong = usePlayerStore((state) => state.playSong);
  const addToQueue = usePlayerStore((state) => state.addToQueue);
  const removeSongFromLibrary = usePlayerStore((state) => state.removeSongFromLibrary);

  return (
    <section className="rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-zinc-200/80">
      <div className="mb-4 flex items-end justify-between px-1">
        <div>
          <p className="text-sm font-semibold text-zinc-400">Songs</p>
          <h3 className="text-xl font-semibold text-zinc-950">Songs</h3>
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

      {libraryLoaded && importedSongs.length === 0 ? (
        <div className="mb-4 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-4">
          <p className="text-sm font-semibold text-zinc-800">No local songs yet</p>
          <p className="mt-1 text-sm text-zinc-500">Use Import Music or Scan Folder to add local songs. Web mode keeps demo songs available.</p>
        </div>
      ) : null}

      <div className="space-y-1">
        {songs.map((song, index) => {
          const active = currentSong?.id === song.id;
          const RowPlayIcon = active && isPlaying ? Pause : Play;
          const missing = song.missing;

          return (
            <div
              key={song.id}
              className={clsx(
                'grid grid-cols-[auto_1fr_auto_auto] items-center gap-3 rounded-2xl px-2 py-2 transition md:grid-cols-[44px_minmax(0,1.5fr)_minmax(0,1fr)_72px_44px_44px]',
                active ? 'bg-zinc-950 text-white' : 'text-zinc-700 hover:bg-zinc-100',
                missing && !active ? 'opacity-70' : '',
              )}
            >
              <button
                aria-label={`${active && isPlaying ? 'Pause' : 'Play'} ${song.title}`}
                className={clsx(
                  'flex h-10 w-10 items-center justify-center rounded-full transition',
                  active ? 'bg-white text-zinc-950' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200',
                )}
                onClick={() => playSong(song.id, songs)}
                type="button"
              >
                <RowPlayIcon size={16} fill="currentColor" />
              </button>

              <div className="flex min-w-0 items-center gap-3">
                <img
                  alt={`${song.album} cover`}
                  className={clsx('h-11 w-11 shrink-0 rounded-xl object-cover', missing ? 'grayscale' : '')}
                  src={song.coverUrl}
                />
                <div className="min-w-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="truncate text-sm font-semibold">{song.title}</p>
                    {missing ? (
                      <span
                        className={clsx(
                          'hidden shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline-flex',
                          active ? 'bg-white/12 text-white/76' : 'bg-[#f04f5f]/10 text-[#b42334]',
                        )}
                      >
                        Missing
                      </span>
                    ) : null}
                    <span
                      className={clsx(
                        'hidden shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline-flex',
                        active
                          ? 'bg-white/12 text-white/76'
                          : song.source === 'local'
                            ? 'bg-[#2f8f6f]/10 text-[#2f8f6f]'
                            : 'bg-zinc-200 text-zinc-500',
                      )}
                    >
                      {song.source === 'local' ? 'Local' : 'Demo'}
                    </span>
                  </div>
                  <p className={clsx('truncate text-xs', active ? 'text-white/62' : 'text-zinc-500')}>
                    {missing ? 'File missing or permission expired' : song.artist}
                  </p>
                </div>
              </div>

              <p className={clsx('hidden truncate text-sm md:block', active ? 'text-white/70' : 'text-zinc-500')}>
                {song.album}
              </p>

              <p className={clsx('hidden text-right text-sm md:block', active ? 'text-white/70' : 'text-zinc-400')}>
                {formatDuration(song.duration)}
              </p>

              <button
                aria-label={`Add ${song.title} to queue`}
                className={clsx(
                  'flex h-10 w-10 items-center justify-center rounded-full transition',
                  active
                    ? 'text-white/72 hover:bg-white/10 hover:text-white'
                    : 'text-zinc-400 hover:bg-zinc-200 hover:text-zinc-950',
                )}
                onClick={() => addToQueue(song.id)}
                type="button"
              >
                <ListPlus size={17} />
              </button>

              {song.source === 'local' ? (
                <button
                  aria-label={`Remove ${song.title} from library`}
                  className={clsx(
                    'flex h-10 w-10 items-center justify-center rounded-full transition',
                    active
                      ? 'text-white/72 hover:bg-white/10 hover:text-white'
                      : 'text-zinc-400 hover:bg-zinc-200 hover:text-zinc-950',
                  )}
                  onClick={() => void removeSongFromLibrary(song.id)}
                  type="button"
                >
                  <Trash2 size={16} />
                </button>
              ) : (
                <span className="hidden h-10 w-10 md:block" />
              )}

              <span className="hidden text-xs text-zinc-400 md:order-first md:block">
                {String(index + 1).padStart(2, '0')}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
