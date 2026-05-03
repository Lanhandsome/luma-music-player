import type { Song } from '../types/music';

type LyricsPanelProps = {
  song: Song;
};

const lyricsSourceLabel: Record<NonNullable<Song['lyricsSource']>, string> = {
  none: 'No source',
  embedded: 'Embedded',
  manual: 'Manual',
};

export function LyricsPanel({ song }: LyricsPanelProps) {
  const lyricsText = song.lyricsText?.trim();
  const lyricsSource = song.lyricsSource ?? (lyricsText ? 'manual' : 'none');

  return (
    <section
      aria-label="Lyrics"
      className="flex min-h-[340px] flex-col rounded-[28px] border border-white/10 bg-white/[0.08] p-5 shadow-2xl backdrop-blur-2xl sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/45">Lyrics</p>
          <h3 className="mt-1 text-2xl font-semibold tracking-tight text-white">Lyrics</h3>
        </div>
        <span className="rounded-full border border-white/12 px-3 py-1 text-xs font-semibold text-white/60">
          {lyricsSourceLabel[lyricsSource]}
        </span>
      </div>

      {lyricsText ? (
        <div className="min-h-0 flex-1 overflow-y-auto pr-2 text-lg font-medium leading-8 text-white/86 scrollbar-soft whitespace-pre-wrap">
          {lyricsText}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-[22px] border border-dashed border-white/14 bg-zinc-950/30 px-6 py-12 text-center">
          <p className="text-lg font-semibold text-white">No lyrics available</p>
          <p className="mt-2 max-w-sm text-sm leading-6 text-white/55">
            Add synced lyrics support in a future version
          </p>
        </div>
      )}
    </section>
  );
}
