import { ChevronLeft, Play } from 'lucide-react';
import type { AlbumGroup } from '../utils/libraryGrouping';
import { formatDuration } from '../utils/time';
import { usePlayerStore } from '../store/playerStore';
import { SongsView } from './SongsView';

type AlbumDetailViewProps = {
  album: AlbumGroup;
  onBack: () => void;
};

export function AlbumDetailView({ album, onBack }: AlbumDetailViewProps) {
  const playAlbum = usePlayerStore((state) => state.playAlbum);

  return (
    <div className="space-y-5">
      <button
        className="btn-secondary h-9 px-3 text-sm"
        onClick={onBack}
        type="button"
      >
        <ChevronLeft size={16} />
        Albums
      </button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <img
          alt={`${album.album} cover`}
          className="h-36 w-36 rounded-[22px] object-cover shadow-sm ring-1 ring-zinc-200/80"
          src={album.coverUrl}
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-zinc-400">Album</p>
          <h3 className="mt-1 truncate text-3xl font-semibold tracking-tight text-zinc-950">{album.album}</h3>
          <p className="mt-2 truncate text-sm text-zinc-500">{album.artist}</p>
          <p className="mt-1 text-sm text-zinc-400">
            {album.songCount} songs - {formatDuration(album.totalDuration)}
          </p>
        </div>
        <button
          className="btn-primary h-11 px-4 text-sm"
          onClick={() => playAlbum(album.album)}
          type="button"
        >
          <Play size={16} fill="currentColor" />
          Play Album
        </button>
      </div>

      <SongsView fallbackToLibraryOnQueueEnd={false} songs={album.songs} />
    </div>
  );
}
