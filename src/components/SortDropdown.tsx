import { ArrowDown, ArrowUp } from 'lucide-react';
import type { LibrarySortBy } from '../store/playerStore';
import { usePlayerStore } from '../store/playerStore';

const sortOptions: Array<{ value: LibrarySortBy; label: string }> = [
  { value: 'addedAt', label: 'Date Added' },
  { value: 'title', label: 'Title' },
  { value: 'artist', label: 'Artist' },
  { value: 'album', label: 'Album' },
  { value: 'duration', label: 'Duration' },
  { value: 'playCount', label: 'Play Count' },
  { value: 'lastPlayedAt', label: 'Recently Played' },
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
        aria-label="Sort by"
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
        aria-label={sortDirection === 'asc' ? 'Switch to descending order' : 'Switch to ascending order'}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition hover:text-zinc-950"
        onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
        type="button"
        title={sortDirection === 'asc' ? 'Ascending' : 'Descending'}
      >
        <DirectionIcon size={16} />
      </button>
    </div>
  );
}
