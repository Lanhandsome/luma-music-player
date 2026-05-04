import { Heart, ListRestart, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import clsx from 'clsx';
import type { PlaybackMode } from '../store/playerStore';
import { usePlayerStore } from '../store/playerStore';
import { formatDuration } from '../utils/time';

const modeMeta: Record<PlaybackMode, { label: string; icon: LucideIcon }> = {
  sequence: { label: 'Sequence', icon: ListRestart },
  repeat_all: { label: 'Repeat list', icon: Repeat },
  repeat_one: { label: 'Repeat one', icon: Repeat1 },
  shuffle: { label: 'Shuffle', icon: Shuffle },
};

export function NowPlayingControls() {
  const currentSong = usePlayerStore((state) => state.currentSong());
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const currentTime = usePlayerStore((state) => state.currentTime);
  const duration = usePlayerStore((state) => state.duration);
  const volume = usePlayerStore((state) => state.volume);
  const muted = usePlayerStore((state) => state.muted);
  const playbackMode = usePlayerStore((state) => state.playbackMode);
  const togglePlaybackMode = usePlayerStore((state) => state.togglePlaybackMode);
  const togglePlay = usePlayerStore((state) => state.togglePlay);
  const playNext = usePlayerStore((state) => state.playNext);
  const playPrevious = usePlayerStore((state) => state.playPrevious);
  const seek = usePlayerStore((state) => state.seek);
  const setVolume = usePlayerStore((state) => state.setVolume);
  const toggleMute = usePlayerStore((state) => state.toggleMute);
  const toggleSongLiked = usePlayerStore((state) => state.toggleSongLiked);

  if (!currentSong) {
    return null;
  }

  const PlayIcon = isPlaying ? Pause : Play;
  const VolumeIcon = muted ? VolumeX : volume > 0.5 ? Volume2 : Volume1;
  const progressValue = duration > 0 ? Math.min(currentTime, duration) : 0;
  const { label: playbackModeLabel, icon: PlaybackModeIcon } = modeMeta[playbackMode];

  return (
    <section
      aria-label="Now Playing controls"
      className="rounded-[28px] border border-white/10 bg-white/[0.08] px-4 py-4 shadow-2xl backdrop-blur-2xl sm:px-6"
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(160px,0.8fr)_minmax(420px,1.4fr)_minmax(180px,0.8fr)] lg:items-center">
        <div className="flex items-center gap-3">
          <button
            aria-label={`Playback mode: ${playbackModeLabel}`}
            className={clsx(
              'inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30',
              playbackMode === 'sequence'
                ? 'bg-white/10 text-white/68 ring-white/10 hover:bg-white/14 hover:text-white'
                : 'bg-[#f04f5f]/16 text-[#ff8b99] ring-[#f04f5f]/15 hover:bg-[#f04f5f]/22',
            )}
            onClick={togglePlaybackMode}
            title={playbackModeLabel}
            type="button"
          >
            <PlaybackModeIcon size={18} />
            <span className="hidden sm:inline">{playbackModeLabel}</span>
          </button>

          <button
            aria-label={currentSong.liked ? `Unlike ${currentSong.title}` : `Like ${currentSong.title}`}
            className={clsx(
              'inline-flex h-11 w-11 items-center justify-center rounded-full ring-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30',
              currentSong.liked
                ? 'bg-[#f04f5f]/16 text-[#ff8b99] ring-[#f04f5f]/15 hover:bg-[#f04f5f]/22'
                : 'bg-white/10 text-white/68 ring-white/10 hover:bg-white/14 hover:text-white',
            )}
            onClick={() => void toggleSongLiked(currentSong.id)}
            title={currentSong.liked ? 'Unlike' : 'Like'}
            type="button"
          >
            <Heart size={18} fill={currentSong.liked ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-center gap-4">
            <button
              aria-label="Previous song"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white/78 ring-1 ring-white/10 transition hover:bg-white/16 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              onClick={playPrevious}
              title="Previous song"
              type="button"
            >
              <SkipBack size={22} fill="currentColor" />
            </button>
            <button
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-zinc-950 shadow-2xl transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35"
              onClick={togglePlay}
              title={isPlaying ? 'Pause' : 'Play'}
              type="button"
            >
              <PlayIcon size={26} fill="currentColor" />
            </button>
            <button
              aria-label="Next song"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white/78 ring-1 ring-white/10 transition hover:bg-white/16 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              onClick={() => playNext()}
              title="Next song"
              type="button"
            >
              <SkipForward size={22} fill="currentColor" />
            </button>
          </div>

          <div className="grid grid-cols-[44px_1fr_44px] items-center gap-3 text-xs font-semibold text-white/55">
            <span>{formatDuration(progressValue)}</span>
            <input
              aria-label="Now Playing progress"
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

        <div className="flex items-center justify-start gap-3 lg:justify-end">
          <button
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white/68 ring-1 ring-white/10 transition hover:bg-white/14 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
            onClick={toggleMute}
            title={muted ? 'Unmute' : 'Mute'}
            type="button"
          >
            <VolumeIcon size={19} />
          </button>
          <input
            aria-label="Now Playing volume"
            className="h-1.5 w-36 cursor-pointer accent-[#f04f5f]"
            max={1}
            min={0}
            onChange={(event) => setVolume(Number(event.target.value))}
            step={0.01}
            type="range"
            value={muted ? 0 : volume}
          />
        </div>
      </div>
    </section>
  );
}
