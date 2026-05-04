import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { isTauri } from '@tauri-apps/api/core';
import { FileMusic, LocateFixed, Trash2, Upload } from 'lucide-react';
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

function clampScrollTop(value: number, max: number) {
  return Math.min(Math.max(value, 0), max);
}

export function LyricsPanel({ song }: LyricsPanelProps) {
  const currentTime = usePlayerStore((state) => state.currentTime);
  const currentLyrics = usePlayerStore((state) => state.currentLyrics);
  const lyricsLoading = usePlayerStore((state) => state.lyricsLoading);
  const lyricsError = usePlayerStore((state) => state.lyricsError);
  const importLyricsForCurrentSong = usePlayerStore((state) => state.importLyricsForCurrentSong);
  const clearLyricsForCurrentSong = usePlayerStore((state) => state.clearLyricsForCurrentSong);
  const lyricsContainerRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeLineIndexRef = useRef(-1);
  const isAutoScrollingRef = useRef(false);
  const isUserScrollingRef = useRef(false);
  const userScrollTimeoutRef = useRef<number | null>(null);
  const autoScrollReleaseTimeoutRef = useRef<number | null>(null);
  const lastAutoScrolledKeyRef = useRef<string | null>(null);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const [showBackToCurrent, setShowBackToCurrent] = useState(false);
  const lyrics = currentLyrics?.songId === song?.id ? currentLyrics : null;
  const isDesktopDemoSong = Boolean(song && isTauri() && song.source !== 'local');
  const canUseLyrics = Boolean(song) && !isDesktopDemoSong;
  const sourceLabel = lyrics ? lyricsSourceLabel[lyrics.source] : isDesktopDemoSong ? 'Desktop demo' : 'No source';
  const sourceFileName = fileNameFromPath(lyrics?.filePath ?? null);
  const timedLines = lyrics?.lines ?? [];
  const lyricsKey = lyrics ? `${lyrics.songId}:${lyrics.updatedAt}:${timedLines.length}` : song?.id ?? 'none';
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
    activeLineIndexRef.current = activeLineIndex;
  }, [activeLineIndex]);

  const isActiveLineNearCenter = useCallback(() => {
    const activeIndex = activeLineIndexRef.current;
    const container = lyricsContainerRef.current;
    const line = activeIndex >= 0 ? lineRefs.current[activeIndex] : null;

    if (!container || !line) {
      return false;
    }

    const containerRect = container.getBoundingClientRect();
    const lineRect = line.getBoundingClientRect();
    const containerCenter = containerRect.top + containerRect.height / 2;
    const lineCenter = lineRect.top + lineRect.height / 2;
    const tolerance = Math.min(88, Math.max(42, container.clientHeight * 0.16));

    return Math.abs(lineCenter - containerCenter) <= tolerance;
  }, []);

  const centerActiveLine = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const activeIndex = activeLineIndexRef.current;
    const container = lyricsContainerRef.current;
    const line = activeIndex >= 0 ? lineRefs.current[activeIndex] : null;

    if (!container || !line) {
      return false;
    }

    const maxScrollTop = Math.max(0, container.scrollHeight - container.clientHeight);
    const targetTop = clampScrollTop(
      line.offsetTop - container.clientHeight / 2 + line.clientHeight / 2,
      maxScrollTop,
    );

    if (autoScrollReleaseTimeoutRef.current !== null) {
      window.clearTimeout(autoScrollReleaseTimeoutRef.current);
    }

    isAutoScrollingRef.current = true;
    container.scrollTo({ top: targetTop, behavior });
    autoScrollReleaseTimeoutRef.current = window.setTimeout(
      () => {
        isAutoScrollingRef.current = false;
        autoScrollReleaseTimeoutRef.current = null;
      },
      behavior === 'smooth' ? 700 : 80,
    );

    return true;
  }, []);

  const resumeAutoFollow = useCallback(() => {
    if (userScrollTimeoutRef.current !== null) {
      window.clearTimeout(userScrollTimeoutRef.current);
      userScrollTimeoutRef.current = null;
    }

    isUserScrollingRef.current = false;
    setIsUserScrolling(false);
    setShowBackToCurrent(false);
    lastAutoScrolledKeyRef.current = null;
    centerActiveLine('smooth');
  }, [centerActiveLine]);

  const suspendAutoFollow = useCallback(() => {
    if (activeLineIndexRef.current < 0) {
      return;
    }

    if (autoScrollReleaseTimeoutRef.current !== null) {
      window.clearTimeout(autoScrollReleaseTimeoutRef.current);
      autoScrollReleaseTimeoutRef.current = null;
    }

    isAutoScrollingRef.current = false;
    isUserScrollingRef.current = true;
    setIsUserScrolling(true);
    setShowBackToCurrent(!isActiveLineNearCenter());

    if (userScrollTimeoutRef.current !== null) {
      window.clearTimeout(userScrollTimeoutRef.current);
    }

    userScrollTimeoutRef.current = window.setTimeout(() => {
      isUserScrollingRef.current = false;
      setIsUserScrolling(false);
      setShowBackToCurrent(false);
      lastAutoScrolledKeyRef.current = null;
      centerActiveLine('smooth');
    }, 5000);
  }, [centerActiveLine, isActiveLineNearCenter]);

  const handleLyricsScroll = useCallback(() => {
    if (isAutoScrollingRef.current) {
      return;
    }

    suspendAutoFollow();
  }, [suspendAutoFollow]);

  useEffect(() => {
    const container = lyricsContainerRef.current;
    lastAutoScrolledKeyRef.current = null;
    isUserScrollingRef.current = false;
    setIsUserScrolling(false);
    setShowBackToCurrent(false);

    if (userScrollTimeoutRef.current !== null) {
      window.clearTimeout(userScrollTimeoutRef.current);
      userScrollTimeoutRef.current = null;
    }

    if (!container) {
      return;
    }

    if (autoScrollReleaseTimeoutRef.current !== null) {
      window.clearTimeout(autoScrollReleaseTimeoutRef.current);
      autoScrollReleaseTimeoutRef.current = null;
    }

    isAutoScrollingRef.current = true;
    container.scrollTo({ top: 0, behavior: 'auto' });
    autoScrollReleaseTimeoutRef.current = window.setTimeout(() => {
      isAutoScrollingRef.current = false;
      autoScrollReleaseTimeoutRef.current = null;
    }, 80);
  }, [lyricsKey]);

  useEffect(() => {
    if (activeLineIndex < 0 || timedLines.length === 0) {
      return;
    }

    if (isUserScrollingRef.current) {
      setShowBackToCurrent(!isActiveLineNearCenter());
      return;
    }

    const autoScrollKey = `${lyricsKey}:${activeLineIndex}`;
    if (lastAutoScrolledKeyRef.current === autoScrollKey) {
      return;
    }

    lastAutoScrolledKeyRef.current = autoScrollKey;
    setShowBackToCurrent(false);
    centerActiveLine('smooth');
  }, [activeLineIndex, centerActiveLine, isActiveLineNearCenter, lyricsKey, timedLines.length]);

  useEffect(() => {
    return () => {
      if (userScrollTimeoutRef.current !== null) {
        window.clearTimeout(userScrollTimeoutRef.current);
      }

      if (autoScrollReleaseTimeoutRef.current !== null) {
        window.clearTimeout(autoScrollReleaseTimeoutRef.current);
      }
    };
  }, []);

  return (
    <section
      aria-label="Lyrics"
      className="flex h-[min(64vh,620px)] min-h-[360px] flex-col rounded-[28px] border border-white/10 bg-white/[0.08] p-5 shadow-2xl backdrop-blur-2xl sm:p-6"
      data-follow-paused={isUserScrolling ? 'true' : undefined}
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
        <div className="mb-4 rounded-2xl border border-accent bg-accent-soft px-4 py-3 text-sm font-medium text-accent">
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
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-[22px]">
          <div
            ref={lyricsContainerRef}
            className="lyrics-scroll-mask h-full overflow-y-auto pr-2 scrollbar-soft"
            onPointerDown={suspendAutoFollow}
            onScroll={handleLyricsScroll}
            onTouchStart={suspendAutoFollow}
            onWheel={suspendAutoFollow}
          >
            <div className="flex flex-col gap-2 py-8">
              {timedLines.map((line, index) => {
                const active = index === activeLineIndex;
                const distance = activeLineIndex >= 0 ? Math.abs(index - activeLineIndex) : 3;

                return (
                  <div
                    key={`${line.time}-${index}`}
                    ref={(node) => {
                      lineRefs.current[index] = node;
                    }}
                    className={clsx(
                      'lyric-line border py-2.5 pl-6 pr-4 text-lg leading-8',
                      active
                        ? 'lyric-line-active text-xl font-semibold'
                        : [
                            'border-transparent font-medium',
                            distance === 1
                              ? 'text-white/58'
                              : distance === 2
                                ? 'text-white/43'
                                : 'text-white/30',
                          ],
                    )}
                    aria-current={active ? 'true' : undefined}
                  >
                    <span
                      className={clsx(
                        'mr-3 text-xs font-semibold transition',
                        active ? 'text-accent' : 'text-white/28',
                      )}
                    >
                      {formatDuration(line.time)}
                    </span>
                    {line.text}
                  </div>
                );
              })}
            </div>
          </div>

          {showBackToCurrent ? (
            <button
              className="absolute bottom-3 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white shadow-2xl ring-1 ring-white/16 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35"
              onClick={resumeAutoFollow}
              type="button"
            >
              <LocateFixed size={14} />
              Back to current line
            </button>
          ) : null}
        </div>
      ) : lyrics ? (
        <div className="lyrics-scroll-mask min-h-0 flex-1 overflow-y-auto pr-2 scrollbar-soft">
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
