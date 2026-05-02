import { useEffect, useMemo, useRef } from 'react';
import type { Song } from '../types/music';
import { usePlayerStore } from '../store/playerStore';
import { getPlayableAudioUrl } from '../utils/audioSource';
import { logger } from '../utils/logger';

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentSongRef = useRef(usePlayerStore.getState().currentSong());
  const recordedPlaybackSongIdRef = useRef<string | null>(null);
  const currentSong = usePlayerStore((state) => state.currentSong());
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const volume = usePlayerStore((state) => state.volume);
  const muted = usePlayerStore((state) => state.muted);
  const seekTo = usePlayerStore((state) => state.seekTo);
  const seekNonce = usePlayerStore((state) => state.seekNonce);
  const setCurrentTime = usePlayerStore((state) => state.setCurrentTime);
  const setDuration = usePlayerStore((state) => state.setDuration);
  const setIsPlaying = usePlayerStore((state) => state.setIsPlaying);
  const playNext = usePlayerStore((state) => state.playNext);
  const updateSongDuration = usePlayerStore((state) => state.updateSongDuration);
  const setPlaybackError = usePlayerStore((state) => state.setPlaybackError);
  const recordSongPlayed = usePlayerStore((state) => state.recordSongPlayed);
  const currentSongId = currentSong?.id;
  const currentSongDuration = currentSong?.duration ?? 0;
  const currentSongAudioUrl = currentSong && !currentSong.missing ? getPlayableAudioUrl(currentSong) : undefined;

  if (!audioRef.current) {
    audioRef.current = new Audio();
    audioRef.current.preload = 'metadata';
  }

  const audio = audioRef.current;

  const recordPlaybackSuccess = (song: Song | undefined) => {
    if (!song || song.missing || recordedPlaybackSongIdRef.current === song.id) {
      return;
    }

    recordedPlaybackSongIdRef.current = song.id;
    void recordSongPlayed(song.id);
  };

  useEffect(() => {
    currentSongRef.current = currentSong;
  }, [currentSong]);

  useEffect(() => {
    recordedPlaybackSongIdRef.current = null;
  }, [currentSongId]);

  useEffect(() => {
    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
      setPlaybackError(null);

      const song = currentSongRef.current;
      if (song?.source === 'local') {
        updateSongDuration(song.id, audio.duration);
      }
    };
    const handleEnded = () => {
      const state = usePlayerStore.getState();

      if (state.playbackMode === 'repeat_one') {
        audio.currentTime = 0;
        state.setCurrentTime(0);
        void audio.play().catch((error) => {
          logger.error('Audio play rejected while repeating current song', error);
          setIsPlaying(false);
          setPlaybackError('Playback failed. Confirm the file is available, then try again.');
        });
        return;
      }

      playNext();
    };
    const handleError = () => {
      const song = currentSongRef.current;
      const message = song
        ? `Unable to play "${song.title}". Confirm the file exists, permission is still valid, and the format is supported.`
        : 'Unable to play the current audio.';

      logger.error('Audio element failed to load or play source', {
        title: song?.title,
        source: song?.source,
        filePath: song?.filePath,
        mediaErrorCode: audio.error?.code,
        mediaErrorMessage: audio.error?.message,
      });
      setIsPlaying(false);
      setPlaybackError(message);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [audio, playNext, setCurrentTime, setDuration, setIsPlaying, setPlaybackError, updateSongDuration]);

  useEffect(() => {
    if (!currentSongAudioUrl) {
      return;
    }

    const restoredTime = Math.max(0, usePlayerStore.getState().currentTime);
    const boundedTime = currentSongDuration > 0 ? Math.min(restoredTime, currentSongDuration) : restoredTime;

    audio.src = currentSongAudioUrl;
    audio.currentTime = boundedTime;
    audio.load();
    setCurrentTime(boundedTime);
    setDuration(currentSongDuration);
    setPlaybackError(null);
    logger.info('Audio source loaded', { audioUrl: currentSongAudioUrl });

    if (usePlayerStore.getState().isPlaying) {
      void audio
        .play()
        .then(() => recordPlaybackSuccess(currentSongRef.current))
        .catch((error) => {
          logger.error('Audio play rejected after source change', error);
          setIsPlaying(false);
          setPlaybackError('Playback was blocked by the system or browser. Click Play again.');
        });
    }
  }, [audio, currentSongAudioUrl, currentSongDuration, setCurrentTime, setDuration, setIsPlaying, setPlaybackError]);

  useEffect(() => {
    if (!currentSongId) {
      return;
    }

    if (isPlaying) {
      void audio
        .play()
        .then(() => recordPlaybackSuccess(currentSongRef.current))
        .catch((error) => {
          logger.error('Audio play rejected', error);
          setIsPlaying(false);
          setPlaybackError('Playback failed. Confirm the file is available, then try again.');
        });
    } else {
      audio.pause();
    }
  }, [audio, currentSongId, isPlaying, setIsPlaying, setPlaybackError]);

  useEffect(() => {
    audio.volume = muted ? 0 : volume;
  }, [audio, muted, volume]);

  useEffect(() => {
    audio.currentTime = seekTo;
  }, [audio, seekNonce, seekTo]);

  return useMemo(() => ({ audio }), [audio]);
}
