import { FolderSearch, Loader2 } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';

export function ScanMusicFolderButton() {
  const scanLibraryFolder = usePlayerStore((state) => state.scanLibraryFolder);
  const isScanning = usePlayerStore((state) => state.isScanning);

  return (
    <button
      className="inline-flex h-11 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-700 shadow-sm transition hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-70"
      disabled={isScanning}
      onClick={() => void scanLibraryFolder()}
      type="button"
    >
      {isScanning ? <Loader2 className="animate-spin" size={17} /> : <FolderSearch size={17} />}
      <span>{isScanning ? 'Scanning' : 'Scan Folder'}</span>
    </button>
  );
}
