import type { Song } from '../types/music';
import { SongsView } from './SongsView';

type LikedSongsViewProps = {
  songs: Song[];
  hasLikedSongs: boolean;
};

export function LikedSongsView({ songs, hasLikedSongs }: LikedSongsViewProps) {
  return (
    <SongsView
      emptyDescription={
        hasLikedSongs
          ? 'Try a different search term or clear the current search.'
          : 'Click the heart button on a song row, then liked songs will appear here.'
      }
      emptyTitle={hasLikedSongs ? 'No matching liked songs' : 'No liked songs yet'}
      songs={songs}
    />
  );
}
