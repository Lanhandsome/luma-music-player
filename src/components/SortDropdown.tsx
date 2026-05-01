import { ArrowDown, ArrowUp } from 'lucide-react';
import type { LibrarySortBy } from '../store/playerStore';
import { usePlayerStore } from '../store/playerStore';

const sortOptions: Array<{ value: LibrarySortBy; label: string }> = [
  { value: 'addedAt', label: '添加时间' },
  { value: 'title', label: '歌名' },
  { value: 'artist', label: '歌手' },
  { value: 'album', label: '专辑' },
  { value: 'duration', label: '时长' },
  { value: 'playCount', label: '播放次数' },
  { value: 'lastPlayedAt', label: '最近播放' },
];

export function SortDropdown() {
  const sortBy = usePlayerStore((state) => state.sortBy);
  const sortDirection = usePlayerStore((state) => state.sortDirection);
  const setSortBy = usePlayerStore((state) => state.setSortBy);
  const setSortDirection = usePlayerStore((state) => state.setSortDirection);
  const DirectionIcon = sortDirection === 'asc' ? ArrowUp : ArrowDown;

  return (
    <div className="flex items-center gap-2">
      <select
        aria-label="排序字段"
        className="h-10 rounded-full border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-700 outline-none transition hover:border-zinc-300"
        onChange={(event) => setSortBy(event.target.value as LibrarySortBy)}
        value={sortBy}
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <button
        aria-label={sortDirection === 'asc' ? '切换为降序' : '切换为升序'}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition hover:text-zinc-950"
        onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
        type="button"
        title={sortDirection === 'asc' ? '升序' : '降序'}
      >
        <DirectionIcon size={16} />
      </button>
    </div>
  );
}
