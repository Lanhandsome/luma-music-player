import { Mic2 } from 'lucide-react';
import type { ArtistGroup } from '../utils/libraryGrouping';
import { formatDuration } from '../utils/time';
import { ArtistDetailView } from './ArtistDetailView';
import { EmptyState } from './EmptyState';
import { usePlayerStore } from '../store/playerStore';

type ArtistsViewProps = {
  artists: ArtistGroup[];
};

export function ArtistsView({ artists }: ArtistsViewProps) {
  const selectedArtist = usePlayerStore((state) => state.selectedArtist);
  const selectArtist = usePlayerStore((state) => state.selectArtist);

  if (selectedArtist) {
    const artist = artists.find((item) => item.artist === selectedArtist);

    if (!artist) {
      return (
        <EmptyState
          action={
            <button
              className="rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
              onClick={() => selectArtist(null)}
              type="button"
            >
              Back to Artists
            </button>
          }
          description="This artist has no songs under the current search."
          title="Artist not in results"
        />
      );
    }

    return <ArtistDetailView artist={artist} onBack={() => selectArtist(null)} />;
  }

  if (artists.length === 0) {
    return <EmptyState title="No matching artists" description="Try another song, artist, album, or format keyword." />;
  }

  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {artists.map((artist) => (
        <button
          className="flex min-w-0 items-center gap-4 rounded-2xl bg-zinc-50 p-4 text-left ring-1 ring-zinc-200/80 transition hover:bg-white hover:shadow-sm"
          key={artist.artist}
          onClick={() => selectArtist(artist.artist)}
          type="button"
        >
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-zinc-950 text-white">
            <Mic2 size={22} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-zinc-950">{artist.artist}</span>
            <span className="mt-1 block text-xs text-zinc-500">
              {artist.songCount} songs - {artist.albumCount} albums
            </span>
            <span className="mt-1 block text-xs text-zinc-400">{formatDuration(artist.totalDuration)}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
