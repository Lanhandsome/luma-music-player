import { ChevronLeft, Disc3 } from 'lucide-react';
import type { ArtistGroup } from '../utils/libraryGrouping';
import { formatDuration } from '../utils/time';
import { usePlayerStore } from '../store/playerStore';
import { SongsView } from './SongsView';

type ArtistDetailViewProps = {
  artist: ArtistGroup;
  onBack: () => void;
};

export function ArtistDetailView({ artist, onBack }: ArtistDetailViewProps) {
  const selectAlbum = usePlayerStore((state) => state.selectAlbum);

  return (
    <div className="space-y-5">
      <button
        className="btn-secondary h-9 px-3 text-sm"
        onClick={onBack}
        type="button"
      >
        <ChevronLeft size={16} />
        Artists
      </button>

      <div>
        <p className="text-sm font-semibold text-zinc-400">Artist</p>
        <h3 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-950">{artist.artist}</h3>
        <p className="mt-2 text-sm text-zinc-500">
          {artist.songCount} songs - {artist.albumCount} albums - {formatDuration(artist.totalDuration)}
        </p>
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-500">
          <Disc3 size={16} />
          Albums
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {artist.albums.map((album) => (
            <button
              className="interactive-card min-w-0 p-3 text-left"
              key={album.album}
              onClick={() => selectAlbum(album.album)}
              type="button"
            >
              <img alt={`${album.album} cover`} className="aspect-square w-full rounded-xl object-cover" src={album.coverUrl} />
              <p className="mt-2 truncate text-sm font-semibold text-zinc-900">{album.album}</p>
              <p className="mt-1 text-xs text-zinc-400">{album.songCount} songs</p>
            </button>
          ))}
        </div>
      </div>

      <SongsView fallbackToLibraryOnQueueEnd={false} songs={artist.songs} />
    </div>
  );
}
