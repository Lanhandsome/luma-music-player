import { ListRestart, Repeat, Repeat1, Shuffle } from 'lucide-react';
import clsx from 'clsx';
import type { PlaybackMode } from '../store/playerStore';
import { usePlayerStore } from '../store/playerStore';

const modeMeta: Record<PlaybackMode, { label: string; icon: typeof Repeat }> = {
  sequence: { label: 'Sequence', icon: ListRestart },
  repeat_all: { label: 'Repeat list', icon: Repeat },
  repeat_one: { label: 'Repeat one', icon: Repeat1 },
  shuffle: { label: 'Shuffle', icon: Shuffle },
};

export function PlaybackModeButton() {
  const playbackMode = usePlayerStore((state) => state.playbackMode);
  const togglePlaybackMode = usePlayerStore((state) => state.togglePlaybackMode);
  const { label, icon: Icon } = modeMeta[playbackMode];
  const active = playbackMode !== 'sequence';

  return (
    <button
      aria-label={`Playback mode: ${label}`}
      className={clsx(
        'hidden h-10 min-w-10 items-center justify-center gap-1 rounded-full px-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f04f5f]/25 sm:flex',
        active
          ? 'bg-[#f04f5f]/12 text-[#d63d4d] ring-1 ring-[#f04f5f]/15'
          : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950',
      )}
      onClick={togglePlaybackMode}
      title={label}
      type="button"
    >
      <Icon size={17} />
      <span className="hidden xl:inline">{label}</span>
    </button>
  );
}
