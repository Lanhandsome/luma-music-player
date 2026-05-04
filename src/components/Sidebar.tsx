import { Album, Heart, Home, Library, ListMusic, Search, Settings2 } from 'lucide-react';
import clsx from 'clsx';
import { usePlayerStore, type LibraryView } from '../store/playerStore';

const navItems: Array<{ label: string; icon: typeof Home; view: LibraryView }> = [
  { label: 'Home', icon: Home, view: 'songs' },
  { label: 'Search', icon: Search, view: 'songs' },
  { label: 'Library', icon: Library, view: 'songs' },
  { label: 'Albums', icon: Album, view: 'albums' },
  { label: 'Playlists', icon: ListMusic, view: 'playlists' },
  { label: 'Liked', icon: Heart, view: 'liked' },
  { label: 'Settings', icon: Settings2, view: 'settings' },
];

export function Sidebar() {
  const libraryView = usePlayerStore((state) => state.libraryView);
  const setLibraryView = usePlayerStore((state) => state.setLibraryView);

  return (
    <aside className="hidden h-full w-64 shrink-0 border-r border-zinc-200/80 bg-white/80 px-4 py-6 backdrop-blur-xl lg:block">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-accent text-[var(--accent-contrast)] shadow-soft">
          <ListMusic size={22} strokeWidth={2.4} />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-400">Luma</p>
          <h1 className="text-lg font-semibold text-zinc-950">Music Player</h1>
        </div>
      </div>

      <nav className="space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = libraryView === item.view && (item.view !== 'songs' || item.label === 'Home');

          return (
            <button
              aria-current={active ? 'page' : undefined}
              key={item.label}
              className={clsx(
                'flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition ring-accent focus-visible:outline-none focus-visible:ring-2',
                active
                  ? 'bg-accent text-[var(--accent-contrast)] shadow-soft ring-1'
                  : 'text-zinc-500 hover:bg-zinc-100/80 hover:text-zinc-950',
              )}
              onClick={() => setLibraryView(item.view)}
              type="button"
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-8 rounded-2xl border border-zinc-200/80 bg-zinc-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">MVP</p>
        <p className="mt-2 text-sm leading-6 text-zinc-600">
          Desktop library and Web/Demo fallback share one player surface.
        </p>
      </div>
    </aside>
  );
}
