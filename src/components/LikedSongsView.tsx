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
          ? '换一个关键词或清空搜索后再试。'
          : '点击歌曲行里的爱心后，喜欢的歌曲会集中显示在这里。'
      }
      emptyTitle={hasLikedSongs ? '没有匹配的喜欢歌曲' : '还没有喜欢的歌曲'}
      songs={songs}
    />
  );
}
