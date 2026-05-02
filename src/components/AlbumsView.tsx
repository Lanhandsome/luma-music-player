import type { AlbumGroup } from '../utils/libraryGrouping';
import { formatDuration } from '../utils/time';
import { EmptyState } from './EmptyState';
import { AlbumDetailView } from './AlbumDetailView';
import { usePlayerStore } from '../store/playerStore';

type AlbumsViewProps = {
  albums: AlbumGroup[];
};

export function AlbumsView({ albums }: AlbumsViewProps) {
  const selectedAlbum = usePlayerStore((state) => state.selectedAlbum);
  const selectAlbum = usePlayerStore((state) => state.selectAlbum);

  if (selectedAlbum) {
    const album = albums.find((item) => item.album === selectedAlbum);

    if (!album) {
      return (
        <EmptyState
          action={
            <button
              className="rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
              onClick={() => selectAlbum(null)}
              type="button"
            >
              Back to Albums
            </button>
          }
          description="This album has no songs under the current search."
          title="Album not in results"
        />
      );
    }

    return <AlbumDetailView album={album} onBack={() => selectAlbum(null)} />;
  }

  if (albums.length === 0) {
    return <EmptyState title="No matching albums" description="Try another song, artist, album, or format keyword." />;
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
      {albums.map((album) => (
        <button
          className="group min-w-0 rounded-2xl bg-zinc-50 p-3 text-left ring-1 ring-zinc-200/80 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-soft"
          key={album.album}
          onClick={() => selectAlbum(album.album)}
          type="button"
        >
          <div className="relative overflow-hidden rounded-[18px]">
            <img
              alt={`${album.album} cover`}
              className="aspect-square w-full object-cover transition duration-300 group-hover:scale-105"
              src={album.coverUrl}
            />
          </div>
          <h4 className="mt-3 truncate text-sm font-semibold text-zinc-950">{album.album}</h4>
          <p className="mt-1 truncate text-xs text-zinc-500">{album.artist}</p>
          <p className="mt-2 text-xs text-zinc-400">
            {album.songCount} songs - {formatDuration(album.totalDuration)}
          </p>
        </button>
      ))}
    </div>
  );
}
