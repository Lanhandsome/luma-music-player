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
    <section className="surface-card p-4">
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
            className="btn-primary h-10 px-4 text-sm"
            disabled={isScanning}
            onClick={() => void scanLibraryFolder()}
            type="button"
          >
            <FolderCog size={16} />
            <span>Choose Folder</span>
          </button>

          <button
            className="btn-secondary h-10 px-4 text-sm"
            disabled={isScanning || !defaultMusicFolder}
            onClick={() => void rescanLibrary()}
            type="button"
          >
            <RefreshCw size={16} />
            <span>Rescan</span>
          </button>

          <button
            className="btn-danger h-10 px-4 text-sm"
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
