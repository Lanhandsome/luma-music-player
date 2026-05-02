import { FolderCog, RefreshCw, XCircle } from 'lucide-react';
import { isTauri } from '@tauri-apps/api/core';
import { usePlayerStore } from '../store/playerStore';

export function LibrarySettings() {
  const defaultMusicFolder = usePlayerStore((state) => state.defaultMusicFolder);
  const scanLibraryFolder = usePlayerStore((state) => state.scanLibraryFolder);
  const rescanLibrary = usePlayerStore((state) => state.rescanLibrary);
  const clearDefaultMusicFolder = usePlayerStore((state) => state.clearDefaultMusicFolder);
  const isScanning = usePlayerStore((state) => state.isScanning);

  return (
    <section className="rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-zinc-200/80">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-zinc-400">Library</p>
          <h3 className="text-xl font-semibold text-zinc-950">Music Folder</h3>
          <p className="mt-1 truncate text-sm text-zinc-500">
            {defaultMusicFolder
                ? defaultMusicFolder
                : isTauri()
                ? 'No default music folder selected.'
                : 'Folder scanning is only available in the desktop app.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={isScanning}
            onClick={() => void scanLibraryFolder()}
            type="button"
          >
            <FolderCog size={16} />
            <span>Choose Folder</span>
          </button>

          <button
            className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isScanning || !defaultMusicFolder}
            onClick={() => void rescanLibrary()}
            type="button"
          >
            <RefreshCw size={16} />
            <span>Rescan</span>
          </button>

          <button
            className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-500 transition hover:text-[#b42334] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isScanning || !defaultMusicFolder}
            onClick={() => void clearDefaultMusicFolder()}
            type="button"
          >
            <XCircle size={16} />
            <span>Clear Default</span>
          </button>
        </div>
      </div>
    </section>
  );
}
