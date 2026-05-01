import { ListRestart, Repeat, Repeat1, Shuffle } from 'lucide-react';
import clsx from 'clsx';
import type { PlaybackMode } from '../store/playerStore';
import { usePlayerStore } from '../store/playerStore';

const modeMeta: Record<PlaybackMode, { label: string; icon: typeof Repeat }> = {
  sequence: { label: '顺序播放', icon: ListRestart },
  repeat_all: { label: '列表循环', icon: Repeat },
  repeat_one: { label: '单曲循环', icon: Repeat1 },
  shuffle: { label: '随机播放', icon: Shuffle },
};

export function PlaybackModeButton() {
  const playbackMode = usePlayerStore((state) => state.playbackMode);
  const togglePlaybackMode = usePlayerStore((state) => state.togglePlaybackMode);
  const { label, icon: Icon } = modeMeta[playbackMode];
  const active = playbackMode !== 'sequence';

  return (
    <button
      aria-label={`播放模式：${label}`}
      className={clsx(
        'hidden h-10 min-w-10 items-center justify-center gap-1 rounded-full px-2 text-xs font-semibold transition sm:flex',
        active ? 'bg-[#f04f5f]/10 text-[#f04f5f]' : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950',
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
