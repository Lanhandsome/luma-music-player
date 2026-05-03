import { useCallback, useEffect, useMemo, useRef } from 'react';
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
  const setPendingAutoPlay = usePlayerStore((state) => state.setPendingAutoPlay);
  const playNext = usePlayerStore((state) => state.playNext);
  const updateSongDuration = usePlayerStore((state) => state.updateSongDuration);
  const setPlaybackError = usePlayerStore((state) => state.setPlaybackError);
  const recordSongPlayed = usePlayerStore((state) => state.recordSongPlayed);
  const currentSongId = currentSong?.id;
  const currentSongDuration = currentSong?.duration ?? 0;
  const currentSongAudioUrl = currentSong && !currentSong.missing ? getPlayableAudioUrl(currentSong) : undefined;
  const playAttemptIdRef = useRef(0);
  const sourceLoadIdRef = useRef(0);

  if (!audioRef.current) {
    audioRef.current = new Audio();
    audioRef.current.preload = 'metadata';
  }

  const audio = audioRef.current;

  const recordPlaybackSuccess = useCallback((song: Song | undefined) => {
    if (!song || song.missing || recordedPlaybackSongIdRef.current === song.id) {
      return;
    }

    recordedPlaybackSongIdRef.current = song.id;
    void recordSongPlayed(song.id);
  }, [recordSongPlayed]);

  const playAudio = useCallback(
    (logMessage: string, userMessage: string) => {
      const playAttemptId = ++playAttemptIdRef.current;

      return audio
        .play()
        .then(() => {
          if (playAttemptId !== playAttemptIdRef.current) {
            return;
          }

          setPendingAutoPlay(false);
          setIsPlaying(true);
          setPlaybackError(null);
          recordPlaybackSuccess(currentSongRef.current);
        })
        .catch((error) => {
          if (playAttemptId !== playAttemptIdRef.current) {
            return;
          }

          logger.error(logMessage, error);
          setPendingAutoPlay(false);
          setIsPlaying(false);
          setPlaybackError(userMessage);
        });
    },
    [audio, recordPlaybackSuccess, setIsPlaying, setPendingAutoPlay, setPlaybackError],
  );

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
        void playAudio(
          'Audio play rejected while repeating current song',
          'Playback failed. Confirm the file is available, then try again.',
        );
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
      setPendingAutoPlay(false);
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
  }, [audio, playAudio, playNext, setCurrentTime, setDuration, setIsPlaying, setPendingAutoPlay, setPlaybackError, updateSongDuration]);

  useEffect(() => {
    const sourceLoadId = ++sourceLoadIdRef.current;
    playAttemptIdRef.current += 1;

    if (!currentSongAudioUrl) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      setCurrentTime(0);
      setDuration(currentSongDuration);
      setPendingAutoPlay(false);
      return;
    }

    const restoredTime = Math.max(0, usePlayerStore.getState().currentTime);
    const boundedTime = currentSongDuration > 0 ? Math.min(restoredTime, currentSongDuration) : restoredTime;
    const requestedAutoPlay = usePlayerStore.getState().isPlaying || usePlayerStore.getState().pendingAutoPlay;
    let readyHandled = false;

    audio.pause();
    audio.src = currentSongAudioUrl;
    audio.load();
    if (boundedTime === 0) {
      audio.currentTime = 0;
    }
    setCurrentTime(boundedTime);
    setDuration(currentSongDuration);
    setPlaybackError(null);
    logger.info('Audio source loaded', { audioUrl: currentSongAudioUrl });

    const cleanupReadyListeners = () => {
      audio.removeEventListener('loadedmetadata', handleReady);
      audio.removeEventListener('canplay', handleReady);
    };

    const handleReady = () => {
      if (readyHandled || sourceLoadId !== sourceLoadIdRef.current) {
        return;
      }

      readyHandled = true;
      cleanupReadyListeners();

      if (boundedTime > 0) {
        try {
          const mediaDuration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : currentSongDuration;
          audio.currentTime = mediaDuration > 0 ? Math.min(boundedTime, mediaDuration) : boundedTime;
        } catch (error) {
          logger.warn('Unable to restore audio position after source change', error);
        }
      }

      const latestState = usePlayerStore.getState();
      if (!requestedAutoPlay || (!latestState.isPlaying && !latestState.pendingAutoPlay)) {
        setPendingAutoPlay(false);
        return;
      }

      void playAudio(
        'Audio play rejected after source change',
        'Playback was blocked by the system or browser. Click Play again.',
      );
    };

    audio.addEventListener('loadedmetadata', handleReady);
    audio.addEventListener('canplay', handleReady);

    if (audio.readyState >= HTMLMediaElement.HAVE_METADATA) {
      handleReady();
    }

    return cleanupReadyListeners;
  }, [audio, currentSongAudioUrl, currentSongDuration, playAudio, setCurrentTime, setDuration, setPendingAutoPlay, setPlaybackError]);

  useEffect(() => {
    if (isPlaying) {
      const state = usePlayerStore.getState();

      if (!currentSongAudioUrl || state.pendingAutoPlay) {
        return;
      }

      void playAudio('Audio play rejected', 'Playback failed. Confirm the file is available, then try again.');
    } else {
      playAttemptIdRef.current += 1;
      audio.pause();
      setPendingAutoPlay(false);
    }
  }, [audio, currentSongAudioUrl, isPlaying, playAudio, setPendingAutoPlay]);

  useEffect(() => {
    audio.volume = muted ? 0 : volume;
  }, [audio, muted, volume]);

  useEffect(() => {
    if (!audio.src) {
      return;
    }

    try {
      audio.currentTime = seekTo;
    } catch (error) {
      logger.warn('Unable to seek current audio element', error);
    }
  }, [audio, seekNonce, seekTo]);

  return useMemo(() => ({ audio }), [audio]);
}
