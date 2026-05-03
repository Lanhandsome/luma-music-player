export type Song = {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  duration: number;
  audioUrl: string;
  accent: string;
  source: 'mock' | 'local';
  addedAt: string;
  extension: string;
  fileSize: number;
  liked: boolean;
  playCount: number;
  lastPlayedAt: string | null;
  missing: boolean;
  filePath?: string;
  metadataError?: string;
  lyricsText?: string;
  lyricsSource?: 'none' | 'embedded' | 'manual';
};

export type AlbumSummary = {
  album: string;
  artist: string;
  coverUrl: string;
  songs: Song[];
  accent: string;
};
