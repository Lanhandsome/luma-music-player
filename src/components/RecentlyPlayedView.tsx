import type { Song } from '../types/music';
import { SongsView } from './SongsView';

type RecentlyPlayedViewProps = {
  songs: Song[];
  hasHistory: boolean;
};

export function RecentlyPlayedView({ songs, hasHistory }: RecentlyPlayedViewProps) {
  return (
    <SongsView
      emptyDescription={
        hasHistory
          ? 'Try a different search term or clear the current search.'
          : 'Songs appear here after playback starts successfully.'
      }
      emptyTitle={hasHistory ? 'No matching recent plays' : 'No playback history yet'}
      songs={songs}
    />
  );
}
