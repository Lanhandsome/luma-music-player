import { memo, useMemo } from 'react';
import { Trash2, X } from 'lucide-react';
import clsx from 'clsx';
import { EmptyState } from './EmptyState';
import { usePlayerStore } from '../store/playerStore';
import { formatDuration } from '../utils/time';
import type { Song } from '../types/music';
import { useVirtualList } from '../hooks/useVirtualList';

const QUEUE_ROW_HEIGHT = 68;
const VIRTUALIZE_QUEUE_THRESHOLD = 120;

type QueueRowProps = {
  song: Song;
  index: number;
  active: boolean;
  onSelect: (index: number) => void;
  onRemove: (index: number) => void;
};

const QueueRow = memo(function QueueRow({ song, index, active, onSelect, onRemove }: QueueRowProps) {
  return (
    <div
      className={clsx(
        'group grid grid-cols-[44px_1fr_auto] items-center gap-3 rounded-2xl p-2 transition',
        active ? 'bg-zinc-950 text-white shadow-sm ring-1 ring-zinc-900' : 'ring-1 ring-transparent hover:bg-zinc-100/80',
        song.missing && !active ? 'bg-[#f04f5f]/[0.03] opacity-75' : '',
      )}
    >
      <button className="contents" onClick={() => onSelect(index)} type="button">
        <img
          alt={`${song.album} cover`}
          className={clsx('h-11 w-11 rounded-xl object-cover shadow-sm ring-1', active ? 'ring-white/20' : 'ring-zinc-200/80', song.missing ? 'grayscale' : '')}
          src={song.coverUrl}
        />
        <span className="min-w-0 text-left">
          <span className="flex min-w-0 items-center gap-2">
            <span className="block truncate text-sm font-semibold">{song.title}</span>
            {song.missing ? (
              <span
                className={clsx(
                  'shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold',
                  active ? 'bg-white/12 text-white/75' : 'bg-[#f04f5f]/10 text-[#b42334]',
                )}
              >
                Missing
              </span>
            ) : null}
          </span>
          <span className={clsx('block truncate text-xs', active ? 'text-white/62' : 'text-zinc-500')}>
            {formatDuration(song.duration)}
          </span>
        </span>
      </button>

      <button
        aria-label={`Remove ${song.title} from queue`}
        className={clsx(
          'flex h-8 w-8 items-center justify-center rounded-full opacity-0 transition group-hover:opacity-100',
          active
            ? 'text-white/62 hover:bg-white/10 hover:text-white'
            : 'text-zinc-400 hover:bg-zinc-200 hover:text-zinc-950',
        )}
        onClick={() => onRemove(index)}
        type="button"
      >
        <X size={15} />
      </button>
    </div>
  );
});

export function QueuePanel() {
  const queue = usePlayerStore((state) => state.queue);
  const currentIndex = usePlayerStore((state) => state.currentIndex);
  const currentSong = usePlayerStore((state) => state.currentSong());
  const selectQueueIndex = usePlayerStore((state) => state.selectQueueIndex);
  const removeFromQueue = usePlayerStore((state) => state.removeFromQueue);
  const clearQueue = usePlayerStore((state) => state.clearQueue);
  const shouldVirtualize = queue.length > VIRTUALIZE_QUEUE_THRESHOLD;
  const virtualList = useVirtualList({
    itemCount: queue.length,
    itemHeight: QUEUE_ROW_HEIGHT,
    overscan: 6,
    enabled: shouldVirtualize,
  });
  const visibleQueue = useMemo(
    () => (shouldVirtualize ? queue.slice(virtualList.startIndex, virtualList.endIndex) : queue),
    [queue, shouldVirtualize, virtualList.endIndex, virtualList.startIndex],
  );

  if (!currentSong) {
    return (
      <aside className="hidden h-full w-80 shrink-0 border-l border-zinc-200/80 bg-white/76 px-4 py-6 backdrop-blur-xl xl:block">
        <div className="mb-6">
          <p className="text-sm font-semibold text-zinc-400">Current</p>
          <h3 className="text-xl font-semibold text-zinc-950">Queue</h3>
        </div>
        <EmptyState
          description="Import songs, scan a folder, or add songs from the library to build a queue."
          title="Queue is empty"
        />
      </aside>
    );
  }

  return (
    <aside className="hidden h-full w-80 shrink-0 flex-col border-l border-zinc-200/80 bg-white/80 px-4 py-6 backdrop-blur-xl xl:flex">
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-zinc-400">Current</p>
          <h3 className="text-xl font-semibold text-zinc-950">Queue</h3>
        </div>
        <button
          aria-label="Clear queue"
          className="btn-ghost h-9 w-9 px-0 text-zinc-400"
          onClick={clearQueue}
          title="Clear queue"
          type="button"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="rounded-[24px] bg-zinc-950 p-4 text-white shadow-soft ring-1 ring-zinc-900">
        <img
          alt={`${currentSong.album} cover`}
          className={clsx('aspect-square w-full rounded-[20px] object-cover', currentSong.missing ? 'grayscale' : '')}
          src={currentSong.coverUrl}
        />
        <h4 className="mt-4 truncate text-lg font-semibold">{currentSong.title}</h4>
        <p className="mt-1 truncate text-sm text-white/62">
          {currentSong.missing ? 'File missing or permission expired' : currentSong.artist}
        </p>
      </div>

      <div
        className="mt-6 min-h-0 flex-1 overflow-y-auto pr-1 scrollbar-soft"
        onScroll={virtualList.onScroll}
        ref={virtualList.containerRef}
      >
        {shouldVirtualize ? (
          <div className="relative" style={{ height: virtualList.totalHeight }}>
            <div
              className="absolute inset-x-0 top-0 space-y-2"
              style={{ transform: `translateY(${virtualList.offsetY}px)` }}
            >
              {visibleQueue.map((song, visibleIndex) => {
                const index = virtualList.startIndex + visibleIndex;

                return (
                  <QueueRow
                    active={index === currentIndex}
                    index={index}
                    key={`${song.id}-${index}`}
                    onRemove={removeFromQueue}
                    onSelect={selectQueueIndex}
                    song={song}
                  />
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {visibleQueue.map((song, index) => (
              <QueueRow
                active={index === currentIndex}
                index={index}
                key={`${song.id}-${index}`}
                onRemove={removeFromQueue}
                onSelect={selectQueueIndex}
                song={song}
              />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
