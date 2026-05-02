import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { isTauri } from '@tauri-apps/api/core';
import {
  AlertTriangle,
  Check,
  Clipboard,
  Database,
  FolderCog,
  Info,
  Loader2,
  Monitor,
  Music2,
  Palette,
  PlayCircle,
  RefreshCw,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import clsx from 'clsx';
import { usePlayerStore, type PlaybackMode } from '../store/playerStore';
import { formatDuration } from '../utils/time';

type SectionProps = {
  title: string;
  eyebrow: string;
  icon: typeof Music2;
  children: ReactNode;
};

const playbackLabels: Record<PlaybackMode, string> = {
  sequence: 'Sequence',
  repeat_all: 'Repeat list',
  repeat_one: 'Repeat one',
  shuffle: 'Shuffle',
};

function Section({ title, eyebrow, icon: Icon, children }: SectionProps) {
  return (
    <section className="rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-zinc-200/80">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-700">
          <Icon size={18} />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">{eyebrow}</p>
          <h3 className="text-lg font-semibold text-zinc-950">{title}</h3>
        </div>
      </div>
      {children}
    </section>
  );
}

function SettingRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-zinc-100 py-3 first:border-t-0 sm:grid-cols-[180px_1fr] sm:gap-4">
      <span className="text-sm font-semibold text-zinc-500">{label}</span>
      <span className="min-w-0 break-words text-sm text-zinc-800">{value}</span>
    </div>
  );
}

export function SettingsPage() {
  const desktop = isTauri();
  const songs = usePlayerStore((state) => state.songs);
  const queue = usePlayerStore((state) => state.queue);
  const volume = usePlayerStore((state) => state.volume);
  const muted = usePlayerStore((state) => state.muted);
  const playbackMode = usePlayerStore((state) => state.playbackMode);
  const restorePlaybackQueue = usePlayerStore((state) => state.restorePlaybackQueue);
  const restorePlaybackProgress = usePlayerStore((state) => state.restorePlaybackProgress);
  const defaultMusicFolder = usePlayerStore((state) => state.defaultMusicFolder);
  const libraryStats = usePlayerStore((state) => state.libraryStats);
  const appDataInfo = usePlayerStore((state) => state.appDataInfo);
  const desktopSettings = usePlayerStore((state) => state.desktopSettings);
  const settingsError = usePlayerStore((state) => state.settingsError);
  const isScanning = usePlayerStore((state) => state.isScanning);
  const loadLibrary = usePlayerStore((state) => state.loadLibrary);
  const loadLibrarySettings = usePlayerStore((state) => state.loadLibrarySettings);
  const scanLibraryFolder = usePlayerStore((state) => state.scanLibraryFolder);
  const rescanLibrary = usePlayerStore((state) => state.rescanLibrary);
  const clearDefaultMusicFolder = usePlayerStore((state) => state.clearDefaultMusicFolder);
  const loadLibraryStats = usePlayerStore((state) => state.loadLibraryStats);
  const loadAppDataInfo = usePlayerStore((state) => state.loadAppDataInfo);
  const loadDesktopSettings = usePlayerStore((state) => state.loadDesktopSettings);
  const updateDesktopSettings = usePlayerStore((state) => state.updateDesktopSettings);
  const clearQueue = usePlayerStore((state) => state.clearQueue);
  const setVolume = usePlayerStore((state) => state.setVolume);
  const setPlaybackMode = usePlayerStore((state) => state.setPlaybackMode);
  const setRestorePlaybackQueue = usePlayerStore((state) => state.setRestorePlaybackQueue);
  const setRestorePlaybackProgress = usePlayerStore((state) => state.setRestorePlaybackProgress);
  const clearRecentlyPlayed = usePlayerStore((state) => state.clearRecentlyPlayed);
  const exportLibraryJson = usePlayerStore((state) => state.exportLibraryJson);
  const resetLibrary = usePlayerStore((state) => state.resetLibrary);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportPreview, setExportPreview] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    void loadLibrarySettings();
    void loadLibraryStats();
    void loadAppDataInfo();
    void loadDesktopSettings();
  }, [loadAppDataInfo, loadDesktopSettings, loadLibrarySettings, loadLibraryStats]);

  const stats = useMemo(
    () =>
      libraryStats ?? {
        localSongCount: songs.filter((song) => song.source === 'local').length,
        demoSongCount: songs.filter((song) => song.source === 'mock').length,
        missingSongCount: songs.filter((song) => song.missing).length,
        playlistCount: 0,
        totalDuration: songs.reduce((total, song) => total + song.duration, 0),
      },
    [libraryStats, songs],
  );

  const refreshMissing = async () => {
    await loadLibrary();
    await loadLibraryStats();
    setStatusMessage('Missing file check completed.');
  };

  const copyExport = async () => {
    setIsExporting(true);
    setStatusMessage('');
    try {
      const json = await exportLibraryJson();
      setExportPreview(json);
      await navigator.clipboard?.writeText(json);
      setStatusMessage('Library JSON copied to clipboard.');
    } catch {
      setStatusMessage('Library JSON is shown below. Clipboard permission was not available.');
    } finally {
      setIsExporting(false);
    }
  };

  const confirmReset = async () => {
    await resetLibrary();
    setConfirmingReset(false);
    setExportPreview('');
    setStatusMessage('Local library data was reset. Music files on disk were not deleted.');
  };

  return (
    <div className="space-y-5 pb-4">
      <div className="rounded-[24px] bg-zinc-950 p-5 text-white shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#ff8a98]">Settings</p>
        <h2 className="mt-1 text-3xl font-semibold tracking-tight">Player settings</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/62">
          Library, playback, desktop data, and local reset controls in one place.
        </p>
      </div>

      {settingsError ? (
        <div className="flex items-start gap-3 rounded-2xl border border-[#f04f5f]/25 bg-[#f04f5f]/8 px-4 py-3 text-sm text-[#b42334]">
          <AlertTriangle className="mt-0.5 shrink-0" size={17} />
          <span>{settingsError}</span>
        </div>
      ) : null}

      {statusMessage ? (
        <div className="flex items-start gap-3 rounded-2xl border border-[#2f8f6f]/20 bg-[#2f8f6f]/8 px-4 py-3 text-sm text-[#226c54]">
          <Check className="mt-0.5 shrink-0" size={17} />
          <span>{statusMessage}</span>
        </div>
      ) : null}

      <Section eyebrow="Library" icon={FolderCog} title="Music library">
        <div className="space-y-4">
          <SettingRow
            label="Default folder"
            value={
              defaultMusicFolder ??
              (desktop ? 'No default music folder selected.' : 'Folder scanning is only available in desktop mode.')
            }
          />
          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isScanning || !desktop}
              onClick={() => void scanLibraryFolder()}
              type="button"
            >
              <FolderCog size={16} />
              Choose folder
            </button>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isScanning || !desktop || !defaultMusicFolder}
              onClick={() => void rescanLibrary()}
              type="button"
            >
              {isScanning ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
              Rescan
            </button>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-500 transition hover:text-[#b42334] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isScanning || !desktop || !defaultMusicFolder}
              onClick={() => void clearDefaultMusicFolder()}
              type="button"
            >
              <XCircle size={16} />
              Clear default
            </button>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!desktop}
              onClick={() => void refreshMissing()}
              type="button"
            >
              <RefreshCw size={16} />
              Recheck missing files
            </button>
          </div>

          {!desktop ? (
            <p className="rounded-2xl bg-zinc-50 px-4 py-3 text-sm text-zinc-500">
              Web/Demo mode uses mock songs and localStorage. Native folder scanning and SQLite are not called.
            </p>
          ) : null}

          <div className="grid gap-3 md:grid-cols-3">
            <SettingRow label="Local songs" value={stats.localSongCount} />
            <SettingRow label="Demo songs" value={stats.demoSongCount} />
            <SettingRow label="Missing songs" value={stats.missingSongCount} />
            <SettingRow label="Playlists" value={stats.playlistCount} />
            <SettingRow label="Total duration" value={formatDuration(stats.totalDuration)} />
          </div>
        </div>
      </Section>

      <Section eyebrow="Playback" icon={PlayCircle} title="Playback behavior">
        <div className="space-y-4">
          <SettingRow
            label="Default volume"
            value={
              <div className="flex max-w-sm items-center gap-3">
                <input
                  aria-label="Default volume"
                  className="h-1.5 flex-1 cursor-pointer accent-[#f04f5f]"
                  max={1}
                  min={0}
                  onChange={(event) => setVolume(Number(event.target.value))}
                  step={0.01}
                  type="range"
                  value={muted ? 0 : volume}
                />
                <span className="w-12 text-right font-semibold">{Math.round((muted ? 0 : volume) * 100)}%</span>
              </div>
            }
          />
          <SettingRow
            label="Playback mode"
            value={
              <div className="flex flex-wrap gap-2">
                {(Object.keys(playbackLabels) as PlaybackMode[]).map((mode) => (
                  <button
                    className={clsx(
                      'h-9 rounded-full px-3 text-sm font-semibold transition',
                      playbackMode === mode
                        ? 'bg-zinc-950 text-white'
                        : 'border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-950',
                    )}
                    key={mode}
                    onClick={() => setPlaybackMode(mode)}
                    type="button"
                  >
                    {playbackLabels[mode]}
                  </button>
                ))}
              </div>
            }
          />
          <label className="flex items-center justify-between gap-4 border-t border-zinc-100 py-3 text-sm">
            <span>
              <span className="block font-semibold text-zinc-800">Restore last queue</span>
              <span className="text-zinc-500">Load the last queue when the app starts.</span>
            </span>
            <input
              checked={restorePlaybackQueue}
              className="h-5 w-5 accent-[#f04f5f]"
              onChange={(event) => setRestorePlaybackQueue(event.target.checked)}
              type="checkbox"
            />
          </label>
          <label className="flex items-center justify-between gap-4 border-t border-zinc-100 py-3 text-sm">
            <span>
              <span className="block font-semibold text-zinc-800">Restore playback progress</span>
              <span className="text-zinc-500">Resume the saved position after startup.</span>
            </span>
            <input
              checked={restorePlaybackProgress}
              className="h-5 w-5 accent-[#f04f5f]"
              onChange={(event) => setRestorePlaybackProgress(event.target.checked)}
              type="checkbox"
            />
          </label>
          <div className="flex flex-wrap gap-2 border-t border-zinc-100 pt-3">
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:text-zinc-950"
              onClick={clearQueue}
              type="button"
            >
              <Trash2 size={16} />
              Clear queue ({queue.length})
            </button>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:text-zinc-950"
              onClick={() => void clearRecentlyPlayed()}
              type="button"
            >
              <RotateCcw size={16} />
              Clear recent plays
            </button>
          </div>
        </div>
      </Section>

      <Section eyebrow="Appearance" icon={Palette} title="Theme and accent">
        <div className="space-y-4">
          <SettingRow
            label="Theme"
            value={
              <div className="flex flex-wrap gap-2">
                <button className="h-9 rounded-full bg-zinc-950 px-3 text-sm font-semibold text-white" type="button">
                  Dark
                </button>
                <button
                  className="h-9 cursor-not-allowed rounded-full border border-zinc-200 bg-zinc-50 px-3 text-sm font-semibold text-zinc-400"
                  disabled
                  type="button"
                >
                  Light - coming soon
                </button>
                <button
                  className="h-9 cursor-not-allowed rounded-full border border-zinc-200 bg-zinc-50 px-3 text-sm font-semibold text-zinc-400"
                  disabled
                  type="button"
                >
                  System - coming soon
                </button>
              </div>
            }
          />
          <SettingRow
            label="Accent"
            value={
              <div className="flex items-center gap-3">
                <span className="h-7 w-7 rounded-full bg-[#f04f5f] ring-4 ring-[#f04f5f]/15" />
                <span className="text-zinc-500">Default red/pink accent. More accent controls are planned.</span>
              </div>
            }
          />
        </div>
      </Section>

      <Section eyebrow="Desktop" icon={Monitor} title="Desktop environment">
        <SettingRow label="Tauri desktop" value={desktop ? 'Yes' : 'No, currently running Web/Demo mode.'} />
        <SettingRow label="Database path" value={appDataInfo?.databasePath ?? 'Not loaded'} />
        <SettingRow label="App data directory" value={appDataInfo?.appDataDir ?? 'Not loaded'} />
        <SettingRow
          label="Mode limits"
          value={
            desktop
              ? 'Desktop mode can scan folders, use SQLite, and persist imported local songs.'
              : 'Web/Demo mode uses mock songs and localStorage only.'
          }
        />
        <div className="mt-3 space-y-1 border-t border-zinc-100 pt-3">
          <label className="flex items-center justify-between gap-4 py-3 text-sm">
            <span>
              <span className="block font-semibold text-zinc-800">Close window to tray</span>
              <span className="text-zinc-500">
                {desktop ? 'Closing the main window keeps the app in the system tray.' : 'Desktop only.'}
              </span>
            </span>
            <input
              checked={desktopSettings.closeToTray}
              className="h-5 w-5 accent-[#f04f5f]"
              disabled={!desktop || !desktopSettings.showTrayIcon}
              onChange={(event) => void updateDesktopSettings({ closeToTray: event.target.checked })}
              type="checkbox"
            />
          </label>
          <label className="flex items-center justify-between gap-4 border-t border-zinc-100 py-3 text-sm">
            <span>
              <span className="block font-semibold text-zinc-800">Show system tray icon</span>
              <span className="text-zinc-500">
                {desktop ? 'Enable the Windows tray icon and tray menu controls.' : 'Desktop only.'}
              </span>
            </span>
            <input
              checked={desktopSettings.showTrayIcon}
              className="h-5 w-5 accent-[#f04f5f]"
              disabled={!desktop}
              onChange={(event) => void updateDesktopSettings({ showTrayIcon: event.target.checked })}
              type="checkbox"
            />
          </label>
          <label className="flex items-center justify-between gap-4 border-t border-zinc-100 py-3 text-sm">
            <span>
              <span className="block font-semibold text-zinc-800">Remember window size and position</span>
              <span className="text-zinc-500">
                {desktop ? 'Restore window bounds and maximized state on next startup.' : 'Desktop only.'}
              </span>
            </span>
            <input
              checked={desktopSettings.rememberWindowState}
              className="h-5 w-5 accent-[#f04f5f]"
              disabled={!desktop}
              onChange={(event) => void updateDesktopSettings({ rememberWindowState: event.target.checked })}
              type="checkbox"
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 border-t border-zinc-100 pt-3">
          <button
            className="inline-flex h-10 cursor-not-allowed items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 text-sm font-semibold text-zinc-400"
            disabled
            type="button"
          >
            <Monitor size={16} />
            Start at login - coming soon
          </button>
        </div>
      </Section>

      <Section eyebrow="Data" icon={Database} title="Export and reset">
        <div className="space-y-4">
          <p className="text-sm leading-6 text-zinc-500">
            Export includes songs, playlists, playlist song links, and settings. Reset clears local library records and
            playback state only; it does not delete real music files from disk.
          </p>
          {confirmingReset ? (
            <div className="rounded-2xl border border-[#f04f5f]/25 bg-[#f04f5f]/8 px-4 py-3 text-sm leading-6 text-[#b42334]">
              Confirming reset will clear SQLite library records, playlists, playlist songs, recent plays, and playback
              state. It will not delete real music files from your disk.
            </div>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isExporting}
              onClick={() => void copyExport()}
              type="button"
            >
              {isExporting ? <Loader2 className="animate-spin" size={16} /> : <Clipboard size={16} />}
              Export library JSON
            </button>
            {!confirmingReset ? (
              <button
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#f04f5f]/30 bg-white px-4 text-sm font-semibold text-[#b42334] transition hover:bg-[#f04f5f]/8"
                onClick={() => setConfirmingReset(true)}
                type="button"
              >
                <Trash2 size={16} />
                Reset local library
              </button>
            ) : (
              <button
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#b42334] px-4 text-sm font-semibold text-white transition hover:bg-[#971c2b]"
                onClick={() => void confirmReset()}
                type="button"
              >
                <AlertTriangle size={16} />
                Confirm reset
              </button>
            )}
            {confirmingReset ? (
              <button
                className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 text-sm font-semibold text-zinc-600 transition hover:text-zinc-950"
                onClick={() => setConfirmingReset(false)}
                type="button"
              >
                Cancel
              </button>
            ) : null}
          </div>
          {exportPreview ? (
            <textarea
              className="h-44 w-full rounded-2xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-xs text-zinc-700 outline-none"
              readOnly
              value={exportPreview}
            />
          ) : null}
        </div>
      </Section>

      <Section eyebrow="About" icon={Info} title="About Luma">
        <SettingRow label="Version" value="0.1.0" />
        <SettingRow label="Stack" value="React, Zustand, Tauri, Rust, SQLite, Vite, Tailwind CSS" />
        <SettingRow
          label="Data boundary"
          value="React renders UI, Zustand owns client state, Rust exposes Tauri commands, and SQLite stores desktop library data."
        />
      </Section>
    </div>
  );
}
