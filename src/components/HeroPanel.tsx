import { Pause, Play } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';

export function HeroPanel() {
  const currentSong = usePlayerStore((state) => state.currentSong());
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const togglePlay = usePlayerStore((state) => state.togglePlay);

  if (!currentSong) {
    return null;
  }

  const PlayIcon = isPlaying ? Pause : Play;

  return (
    <section className="relative overflow-hidden rounded-[28px] bg-zinc-950 p-5 text-white shadow-soft ring-1 ring-zinc-900 sm:p-6">
      <div
        className="absolute inset-0 opacity-80"
        style={{
          background: `radial-gradient(circle at 20% 20%, ${currentSong.accent} 0, transparent 34%), linear-gradient(135deg, #18181b 0%, #303033 52%, #0f0f10 100%)`,
        }}
      />
      <div className="relative grid gap-6 md:grid-cols-[1fr_220px] md:items-end">
        <div className="max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/64">Now Playing</p>
          <h3 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">{currentSong.title}</h3>
          <p className="mt-3 text-base text-white/72">{currentSong.artist}</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35"
              onClick={togglePlay}
              type="button"
            >
              <PlayIcon size={18} fill="currentColor" />
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <span className="rounded-full border border-white/18 px-4 py-3 text-sm text-white/76">
              {currentSong.album}
            </span>
          </div>
        </div>

        <img
          alt={`${currentSong.album} cover`}
          className="aspect-square w-full max-w-[220px] justify-self-center rounded-[24px] object-cover shadow-2xl md:justify-self-end"
          src={currentSong.coverUrl}
        />
      </div>
    </section>
  );
}
