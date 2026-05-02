import { Search } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';

export function SearchInput() {
  const searchQuery = usePlayerStore((state) => state.searchQuery);
  const setSearchQuery = usePlayerStore((state) => state.setSearchQuery);

  return (
    <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 shadow-sm sm:w-72 sm:flex-none">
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
