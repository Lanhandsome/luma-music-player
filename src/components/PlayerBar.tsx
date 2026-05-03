import { Pause, Play, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from 'lucide-react';
import { PlaybackModeButton } from './PlaybackModeButton';
import { usePlayerStore } from '../store/playerStore';
import { formatDuration } from '../utils/time';

type PlayerBarProps = {
  onOpenNowPlaying?: () => void;
};

export function PlayerBar({ onOpenNowPlaying }: PlayerBarProps) {
  const currentSong = usePlayerStore((state) => state.currentSong());
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const currentTime = usePlayerStore((state) => state.currentTime);
  const duration = usePlayerStore((state) => state.duration);
  const volume = usePlayerStore((state) => state.volume);
  const muted = usePlayerStore((state) => state.muted);
  const playbackError = usePlayerStore((state) => state.playbackError);
  const togglePlay = usePlayerStore((state) => state.togglePlay);
  const playNext = usePlayerStore((state) => state.playNext);
  const playPrevious = usePlayerStore((state) => state.playPrevious);
  const seek = usePlayerStore((state) => state.seek);
  const setVolume = usePlayerStore((state) => state.setVolume);
  const toggleMute = usePlayerStore((state) => state.toggleMute);

  if (!currentSong) {
    return (
      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200/80 bg-white/92 px-3 py-3 shadow-player backdrop-blur-xl sm:px-6">
        <div className="mx-auto grid max-w-[1500px] items-center gap-4 lg:grid-cols-[minmax(220px,1fr)_minmax(320px,1.4fr)_minmax(220px,1fr)]">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 shadow-sm">
              <Play size={18} fill="currentColor" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-zinc-950">No song selected</p>
              <p className="truncate text-xs text-zinc-500">Import or scan music, then choose a song to play.</p>
            </div>
          </div>

          <div className="min-w-0">
            <div className="mb-2 flex items-center justify-center gap-3">
              <PlaybackModeButton />
              <button
                aria-label="Previous song"
                className="flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-full text-zinc-300"
                disabled
                type="button"
              >
                <SkipBack size={19} fill="currentColor" />
              </button>
              <button
                aria-label="Play"
                className="flex h-12 w-12 cursor-not-allowed items-center justify-center rounded-full bg-zinc-200 text-white"
                disabled
                type="button"
              >
                <Play size={20} fill="currentColor" />
              </button>
              <button
                aria-label="Next song"
                className="flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-full text-zinc-300"
                disabled
                type="button"
              >
                <SkipForward size={19} fill="currentColor" />
              </button>
            </div>

            <div className="grid grid-cols-[42px_1fr_42px] items-center gap-2 text-xs font-medium text-zinc-400">
              <span>0:00</span>
              <input
                aria-label="Playback progress"
                className="h-1.5 w-full cursor-not-allowed accent-[#f04f5f]"
                disabled
                max={0}
                min={0}
                type="range"
                value={0}
              />
              <span className="text-right">0:00</span>
            </div>
          </div>

          <div className="hidden items-center justify-end gap-3 lg:flex">
            <button
              aria-label="Mute"
              className="flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-full text-zinc-300"
              disabled
              type="button"
            >
              <VolumeX size={18} />
            </button>
            <input
              aria-label="Volume"
              className="h-1.5 w-32 cursor-not-allowed accent-[#f04f5f]"
              disabled
              max={1}
              min={0}
              type="range"
              value={0}
            />
          </div>
        </div>
      </footer>
    );
  }

  const PlayIcon = isPlaying ? Pause : Play;
  const VolumeIcon = muted ? VolumeX : volume > 0.5 ? Volume2 : Volume1;
  const progressValue = duration > 0 ? Math.min(currentTime, duration) : 0;

  return (
    <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200/80 bg-white/92 px-3 py-3 shadow-player backdrop-blur-xl sm:px-6">
      <div className="mx-auto grid max-w-[1500px] items-center gap-4 lg:grid-cols-[minmax(220px,1fr)_minmax(320px,1.4fr)_minmax(220px,1fr)]">
        <button
          aria-label={`Open Now Playing for ${currentSong.title}`}
          className="flex min-w-0 items-center gap-3 rounded-2xl p-1 text-left transition hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#f04f5f]/40"
          onClick={onOpenNowPlaying}
          title="Open Now Playing"
          type="button"
        >
          <img
            alt={`${currentSong.album} cover`}
            className="h-14 w-14 shrink-0 rounded-2xl object-cover shadow-sm"
            src={currentSong.coverUrl}
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-zinc-950">{currentSong.title}</p>
            <p className="truncate text-xs text-zinc-500">
              {playbackError ? <span className="text-[#f04f5f]">{playbackError}</span> : currentSong.artist}
            </p>
          </div>
        </button>

        <div className="min-w-0">
          <div className="mb-2 flex items-center justify-center gap-3">
            <PlaybackModeButton />
            <button
              aria-label="Previous song"
              className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
              onClick={playPrevious}
              type="button"
            >
              <SkipBack size={19} fill="currentColor" />
            </button>
            <button
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-950 text-white shadow-soft transition hover:bg-zinc-800"
              onClick={togglePlay}
              type="button"
            >
              <PlayIcon size={20} fill="currentColor" />
            </button>
            <button
              aria-label="Next song"
              className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
              onClick={() => playNext()}
              type="button"
            >
              <SkipForward size={19} fill="currentColor" />
            </button>
          </div>

          <div className="grid grid-cols-[42px_1fr_42px] items-center gap-2 text-xs font-medium text-zinc-400">
            <span>{formatDuration(progressValue)}</span>
            <input
              aria-label="Playback progress"
              className="h-1.5 w-full cursor-pointer accent-[#f04f5f]"
              max={duration || 0}
              min={0}
              onChange={(event) => seek(Number(event.target.value))}
              step={1}
              type="range"
              value={progressValue}
            />
            <span className="text-right">{formatDuration(duration)}</span>
          </div>
        </div>

        <div className="hidden items-center justify-end gap-3 lg:flex">
          <button
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950"
            onClick={toggleMute}
            type="button"
          >
            <VolumeIcon size={18} />
          </button>
          <input
            aria-label="Volume"
            className="h-1.5 w-32 cursor-pointer accent-[#f04f5f]"
            max={1}
            min={0}
            onChange={(event) => setVolume(Number(event.target.value))}
            step={0.01}
            type="range"
            value={muted ? 0 : volume}
          />
        </div>
      </div>
    </footer>
  );
}
