import { FolderSearch, Loader2 } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';

export function ScanMusicFolderButton() {
  const scanLibraryFolder = usePlayerStore((state) => state.scanLibraryFolder);
  const isScanning = usePlayerStore((state) => state.isScanning);

  return (
    <button
      className="btn-secondary h-11 px-4 text-sm"
      disabled={isScanning}
      onClick={() => void scanLibraryFolder()}
      type="button"
    >
      {isScanning ? <Loader2 className="animate-spin" size={17} /> : <FolderSearch size={17} />}
      <span>{isScanning ? 'Scanning' : 'Scan Folder'}</span>
    </button>
  );
}
