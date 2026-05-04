import { useEffect, useMemo, useRef } from 'react';
import { isTauri } from '@tauri-apps/api/core';
import { FileMusic, Trash2, Upload } from 'lucide-react';
import clsx from 'clsx';
import type { Song, SongLyricsSource } from '../types/music';
import { usePlayerStore } from '../store/playerStore';
import { parseLrc } from '../utils/lrc';
import { formatDuration } from '../utils/time';

type LyricsPanelProps = {
  song?: Song;
};

const lyricsSourceLabel: Record<SongLyricsSource, string> = {
  manual_lrc: 'Manual .lrc',
  demo_local: 'Browser localStorage',
};

function fileNameFromPath(filePath: string | null) {
  if (!filePath) {
    return null;
  }

  return filePath.split(/[\\/]/).pop() || filePath;
}

export function LyricsPanel({ song }: LyricsPanelProps) {
  const currentTime = usePlayerStore((state) => state.currentTime);
  const currentLyrics = usePlayerStore((state) => state.currentLyrics);
  const lyricsLoading = usePlayerStore((state) => state.lyricsLoading);
  const lyricsError = usePlayerStore((state) => state.lyricsError);
  const importLyricsForCurrentSong = usePlayerStore((state) => state.importLyricsForCurrentSong);
  const clearLyricsForCurrentSong = usePlayerStore((state) => state.clearLyricsForCurrentSong);
  const activeLineRef = useRef<HTMLDivElement | null>(null);
  const lyrics = currentLyrics?.songId === song?.id ? currentLyrics : null;
  const isDesktopDemoSong = Boolean(song && isTauri() && song.source !== 'local');
  const canUseLyrics = Boolean(song) && !isDesktopDemoSong;
  const sourceLabel = lyrics ? lyricsSourceLabel[lyrics.source] : isDesktopDemoSong ? 'Desktop demo' : 'No source';
  const sourceFileName = fileNameFromPath(lyrics?.filePath ?? null);
  const timedLines = lyrics?.lines ?? [];
  const plainLyricsText = useMemo(() => {
    if (!lyrics) {
      return '';
    }

    return parseLrc(lyrics.rawText).plainText || lyrics.rawText.trim();
  }, [lyrics]);
  const activeLineIndex = useMemo(() => {
    if (timedLines.length === 0) {
      return -1;
    }

    let activeIndex = -1;
    for (let index = 0; index < timedLines.length; index += 1) {
      if (timedLines[index].time <= currentTime + 0.05) {
        activeIndex = index;
      } else {
        break;
      }
    }

    return activeIndex;
  }, [currentTime, timedLines]);

  useEffect(() => {
    if (activeLineIndex < 0) {
      return;
    }

    activeLineRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [activeLineIndex, lyrics?.songId]);

  return (
    <section
      aria-label="Lyrics"
      className="flex min-h-[340px] flex-col rounded-[28px] border border-white/10 bg-white/[0.08] p-5 shadow-2xl backdrop-blur-2xl sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/45">Lyrics</p>
          <h3 className="mt-1 text-2xl font-semibold tracking-tight text-white">Lyrics</h3>
          <p className="mt-2 flex min-w-0 items-center gap-2 text-xs font-medium text-white/50">
            <FileMusic size={14} />
            <span className="truncate">Lyrics source: {sourceLabel}</span>
          </p>
          {sourceFileName ? <p className="mt-1 truncate text-xs text-white/38">{sourceFileName}</p> : null}
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <button
            className="inline-flex h-9 items-center gap-2 rounded-full bg-white/10 px-3 text-xs font-semibold text-white/72 ring-1 ring-white/10 transition hover:bg-white/16 hover:text-white disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
            disabled={!canUseLyrics || lyricsLoading}
            onClick={() => void importLyricsForCurrentSong()}
            title={isDesktopDemoSong ? 'Demo song lyrics are not persisted in desktop mode' : 'Import .lrc lyrics'}
            type="button"
          >
            <Upload size={15} />
            Import .lrc lyrics
          </button>
          <button
            className="inline-flex h-9 items-center gap-2 rounded-full bg-white/10 px-3 text-xs font-semibold text-white/66 ring-1 ring-white/10 transition hover:bg-white/16 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
            disabled={!canUseLyrics || !lyrics || lyricsLoading}
            onClick={() => void clearLyricsForCurrentSong()}
            title="Clear lyrics"
            type="button"
          >
            <Trash2 size={15} />
            Clear lyrics
          </button>
        </div>
      </div>

      {lyricsError ? (
        <div className="mb-4 rounded-2xl border border-[#f04f5f]/30 bg-[#f04f5f]/10 px-4 py-3 text-sm font-medium text-[#ffb1ba]">
          {lyricsError}
        </div>
      ) : null}

      {!song ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-[22px] border border-dashed border-white/14 bg-zinc-950/30 px-6 py-12 text-center">
          <FileMusic className="mb-4 text-white/38" size={28} />
          <p className="text-lg font-semibold text-white">No song selected</p>
          <p className="mt-2 max-w-sm text-sm leading-6 text-white/55">
            Choose a song before importing synced lyrics.
          </p>
        </div>
      ) : lyricsLoading ? (
        <div className="flex flex-1 items-center justify-center rounded-[22px] border border-dashed border-white/14 bg-zinc-950/30 px-6 py-12 text-center text-sm font-semibold text-white/58">
          Loading lyrics...
        </div>
      ) : timedLines.length > 0 ? (
        <div className="min-h-0 flex-1 overflow-y-auto pr-2 scrollbar-soft">
          <div className="flex flex-col gap-1 py-8">
            {timedLines.map((line, index) => {
              const active = index === activeLineIndex;

              return (
                <div
                  key={`${line.time}-${index}`}
                  ref={(node) => {
                    if (active) {
                      activeLineRef.current = node;
                    }
                  }}
                  className={clsx(
                    'rounded-2xl border px-4 py-2 text-lg transition duration-200',
                    active
                      ? 'border-white/14 bg-white/12 font-semibold text-white shadow-sm'
                      : 'border-transparent font-medium text-white/40',
                  )}
                  aria-current={active ? 'true' : undefined}
                >
                  <span className="mr-3 text-xs font-semibold text-white/30">{formatDuration(line.time)}</span>
                  {line.text}
                </div>
              );
            })}
          </div>
        </div>
      ) : lyrics ? (
        <div className="min-h-0 flex-1 overflow-y-auto pr-2 scrollbar-soft">
          <p className="mb-4 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm font-semibold text-white/66">
            No timed lyrics found
          </p>
          {plainLyricsText ? (
            <div className="whitespace-pre-wrap text-lg font-medium leading-8 text-white/78">{plainLyricsText}</div>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-[22px] border border-dashed border-white/14 bg-zinc-950/30 px-6 py-12 text-center">
          <FileMusic className="mb-4 text-white/38" size={28} />
          <p className="text-lg font-semibold text-white">No lyrics available</p>
          <p className="mt-2 max-w-sm text-sm leading-6 text-white/55">
            Import an .lrc file to sync lyrics with this track
          </p>
        </div>
      )}
    </section>
  );
}
