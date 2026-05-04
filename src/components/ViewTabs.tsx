import { Clock3, Disc3, Folder, Heart, ListMusic, Mic2 } from 'lucide-react';
import clsx from 'clsx';
import type { LibraryView } from '../store/playerStore';
import { usePlayerStore } from '../store/playerStore';

const tabs: Array<{ value: LibraryView; label: string; icon: typeof ListMusic }> = [
  { value: 'songs', label: 'Songs', icon: ListMusic },
  { value: 'albums', label: 'Albums', icon: Disc3 },
  { value: 'artists', label: 'Artists', icon: Mic2 },
  { value: 'liked', label: 'Liked Songs', icon: Heart },
  { value: 'recent', label: 'Recently Played', icon: Clock3 },
  { value: 'playlists', label: 'Playlists', icon: Folder },
];

export function ViewTabs() {
  const libraryView = usePlayerStore((state) => state.libraryView);
  const setLibraryView = usePlayerStore((state) => state.setLibraryView);

  return (
    <div className="flex max-w-full overflow-x-auto rounded-full bg-zinc-100/90 p-1 ring-1 ring-zinc-200/70">
      {tabs.map((tab) => {
        const active = libraryView === tab.value;
        const Icon = tab.icon;

        return (
          <button
            className={clsx(
              'flex h-9 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-semibold transition ring-accent focus-visible:outline-none focus-visible:ring-2',
              active
                ? 'bg-accent text-[var(--accent-contrast)] shadow-sm'
                : 'text-zinc-500 hover:bg-white/50 hover:text-zinc-950',
            )}
            key={tab.value}
            onClick={() => setLibraryView(tab.value)}
            type="button"
          >
            <Icon size={15} />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
