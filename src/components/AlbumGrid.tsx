import { Play } from 'lucide-react';
import { albums } from '../data/mockSongs';
import { usePlayerStore } from '../store/playerStore';

export function AlbumGrid() {
  const playAlbum = usePlayerStore((state) => state.playAlbum);

  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="text-sm font-semibold text-zinc-400">Albums</p>
          <h3 className="text-xl font-semibold text-zinc-950">Recommended Albums</h3>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {albums.map((album) => (
          <button
            key={album.album}
            className="group min-w-0 rounded-2xl bg-white p-3 text-left shadow-sm ring-1 ring-zinc-200/80 transition hover:-translate-y-0.5 hover:shadow-soft"
            onClick={() => playAlbum(album.album)}
            type="button"
          >
            <div className="relative overflow-hidden rounded-[18px]">
              <img
                alt={`${album.album} cover`}
                className="aspect-square w-full object-cover transition duration-300 group-hover:scale-105"
                src={album.coverUrl}
              />
              <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-zinc-950 opacity-0 shadow-lg transition group-hover:opacity-100">
                <Play size={17} fill="currentColor" />
              </span>
            </div>
            <h4 className="mt-3 truncate text-sm font-semibold text-zinc-950">{album.album}</h4>
            <p className="mt-1 truncate text-xs text-zinc-500">{album.artist}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
