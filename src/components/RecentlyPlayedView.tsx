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
          ? '换一个关键词或清空搜索后再试。'
          : '成功播放过的歌曲会按最近播放时间显示在这里。'
      }
      emptyTitle={hasHistory ? '没有匹配的最近播放' : '还没有播放历史'}
      songs={songs}
    />
  );
}
