import { useEffect } from 'react';
import { Heart, Pause, Play, X } from 'lucide-react';
import clsx from 'clsx';
import { LyricsPanel } from './LyricsPanel';
import { NowPlayingControls } from './NowPlayingControls';
import { usePlayerStore } from '../store/playerStore';

type NowPlayingOverlayProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function NowPlayingOverlay({ isOpen, onClose }: NowPlayingOverlayProps) {
  const currentSong = usePlayerStore((state) => state.currentSong());
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const playbackError = usePlayerStore((state) => state.playbackError);
  const togglePlay = usePlayerStore((state) => state.togglePlay);
  const toggleSongLiked = usePlayerStore((state) => state.toggleSongLiked);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const PlayIcon = isPlaying ? Pause : Play;

  return (
    <div
      aria-label="Now Playing"
      aria-modal="true"
      className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950 text-white"
      role="dialog"
    >
      {currentSong ? (
        <img
          alt=""
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 h-full w-full scale-110 object-cover opacity-25 blur-3xl"
          src={currentSong.coverUrl}
        />
      ) : null}
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(135deg,rgba(9,9,11,0.97)_0%,rgba(24,24,27,0.9)_48%,rgba(9,9,11,0.98)_100%)]" />

      <div className="relative flex min-h-full flex-col gap-5 px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#ff8b99]">Now Playing</p>
          </div>
          <button
            aria-label="Close Now Playing"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white/72 ring-1 ring-white/10 transition hover:bg-white/16 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35"
            onClick={onClose}
            title="Close"
            type="button"
          >
            <X size={20} />
          </button>
        </div>

        {currentSong ? (
          <>
            <div className="grid flex-1 gap-6 lg:grid-cols-[minmax(240px,0.85fr)_minmax(300px,0.95fr)_minmax(320px,0.9fr)] lg:items-center">
              <div className="flex justify-center lg:justify-start">
                <img
                  alt={`${currentSong.album} cover`}
                  className={clsx(
                    'aspect-square w-full max-w-[460px] rounded-[32px] object-cover shadow-2xl ring-1 ring-white/14',
                    currentSong.missing ? 'grayscale' : '',
                  )}
                  src={currentSong.coverUrl}
                />
              </div>

              <section className="min-w-0">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/45">
                  {currentSong.source === 'local' ? 'Local Library' : 'Demo Library'}
                </p>
                <h2 className="mt-4 break-words text-4xl font-semibold tracking-tight text-white sm:text-5xl xl:text-6xl">
                  {currentSong.title}
                </h2>
                <p className="mt-5 truncate text-xl font-medium text-white/72">{currentSong.artist}</p>
                <p className="mt-2 truncate text-base text-white/50">{currentSong.album}</p>

                {playbackError ? (
                  <p className="mt-5 rounded-2xl border border-[#f04f5f]/30 bg-[#f04f5f]/10 px-4 py-3 text-sm font-medium text-[#ffb1ba]">
                    {playbackError}
                  </p>
                ) : currentSong.missing ? (
                  <p className="mt-5 rounded-2xl border border-[#f04f5f]/30 bg-[#f04f5f]/10 px-4 py-3 text-sm font-medium text-[#ffb1ba]">
                    File missing or permission expired. Rescan the library or remove this record.
                  </p>
                ) : null}

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-zinc-950 shadow-2xl transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35"
                    onClick={togglePlay}
                    title={isPlaying ? 'Pause' : 'Play'}
                    type="button"
                  >
                    <PlayIcon size={18} fill="currentColor" />
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button
                    aria-label={currentSong.liked ? `Unlike ${currentSong.title}` : `Like ${currentSong.title}`}
                    className={clsx(
                      'inline-flex h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold ring-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30',
                      currentSong.liked
                        ? 'bg-[#f04f5f]/16 text-[#ff8b99] ring-[#f04f5f]/15 hover:bg-[#f04f5f]/22'
                        : 'bg-white/10 text-white/72 ring-white/10 hover:bg-white/16 hover:text-white',
                    )}
                    onClick={() => void toggleSongLiked(currentSong.id)}
                    title={currentSong.liked ? 'Unlike' : 'Like'}
                    type="button"
                  >
                    <Heart size={18} fill={currentSong.liked ? 'currentColor' : 'none'} />
                    {currentSong.liked ? 'Liked' : 'Like'}
                  </button>
                </div>
              </section>

              <LyricsPanel song={currentSong} />
            </div>

            <NowPlayingControls />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <div className="max-w-md rounded-[28px] border border-white/10 bg-white/[0.08] p-8 text-center shadow-2xl backdrop-blur-2xl">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-white/60">
                <Play size={24} fill="currentColor" />
              </div>
              <h2 className="mt-5 text-2xl font-semibold text-white">No song selected</h2>
              <p className="mt-2 text-sm leading-6 text-white/55">
                Choose a song from the library before opening Now Playing.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
