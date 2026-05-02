import { Bell, Settings2 } from 'lucide-react';
import { ImportMusicButton } from './ImportMusicButton';
import { ScanMusicFolderButton } from './ScanMusicFolderButton';
import { SearchInput } from './SearchInput';
import { usePlayerStore } from '../store/playerStore';

export function Header() {
  const setLibraryView = usePlayerStore((state) => state.setLibraryView);

  return (
    <header className="flex flex-col gap-4 pt-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#f04f5f]">Today</p>
        <h2 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">Discover Music</h2>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput />
        <ImportMusicButton />
        <ScanMusicFolderButton />

        <button
          aria-label="Notifications"
          className="hidden h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 shadow-sm transition hover:text-zinc-950 sm:flex"
          type="button"
        >
          <Bell size={18} />
        </button>
        <button
          aria-label="Settings"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 shadow-sm transition hover:text-zinc-950"
          onClick={() => setLibraryView('settings')}
          title="Settings"
          type="button"
        >
          <Settings2 size={18} />
        </button>
      </div>
    </header>
  );
}
