import { Search } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';

export function SearchInput() {
  const searchQuery = usePlayerStore((state) => state.searchQuery);
  const setSearchQuery = usePlayerStore((state) => state.setSearchQuery);

  return (
    <label className="field-pill flex h-11 min-w-0 flex-1 items-center gap-2 px-4 sm:w-72 sm:flex-none">
      <Search size={17} className="shrink-0 text-zinc-400" />
      <input
        aria-label="Search music library"
        className="min-w-0 flex-1 bg-transparent text-sm text-zinc-700 outline-none placeholder:text-zinc-400"
        onChange={(event) => setSearchQuery(event.target.value)}
        placeholder="Search songs, artists, albums, formats"
        type="search"
        value={searchQuery}
      />
    </label>
  );
}
