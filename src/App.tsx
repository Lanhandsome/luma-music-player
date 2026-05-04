import { useEffect, useState } from 'react';
import { isTauri } from '@tauri-apps/api/core';
import { Header } from './components/Header';
import { HeroPanel } from './components/HeroPanel';
import { LibraryPage } from './components/LibraryPage';
import { LibrarySettings } from './components/LibrarySettings';
import { NowPlayingOverlay } from './components/NowPlayingOverlay';
import { PlayerBar } from './components/PlayerBar';
import { QueuePanel } from './components/QueuePanel';
import { ScanProgressPanel } from './components/ScanProgressPanel';
import { SettingsPage } from './components/SettingsPage';
import { Sidebar } from './components/Sidebar';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { usePlayerStore } from './store/playerStore';

export default function App() {
  const loadLibrary = usePlayerStore((state) => state.loadLibrary);
  const loadAppearanceSettings = usePlayerStore((state) => state.loadAppearanceSettings);
  const applyTheme = usePlayerStore((state) => state.applyTheme);
  const libraryView = usePlayerStore((state) => state.libraryView);
  const appearanceTheme = usePlayerStore((state) => state.appearanceTheme);
  const accentColor = usePlayerStore((state) => state.accentColor);
  const [nowPlayingOpen, setNowPlayingOpen] = useState(false);

  useAudioPlayer();

  useEffect(() => {
    applyTheme();
    void loadAppearanceSettings();
    void loadLibrary();
  }, [applyTheme, loadAppearanceSettings, loadLibrary]);

  useEffect(() => {
    applyTheme();

    if (appearanceTheme !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    const handleChange = () => applyTheme();

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [accentColor, appearanceTheme, applyTheme]);

  useEffect(() => {
    if (!isTauri()) {
      return;
    }

    let active = true;
    let cleanup: Array<() => void> = [];

    void import('@tauri-apps/api/event').then(async ({ listen }) => {
      const unlisteners = await Promise.all([
        listen('desktop-tray-toggle-play', () => usePlayerStore.getState().togglePlay()),
        listen('desktop-tray-next', () => usePlayerStore.getState().playNext()),
        listen('desktop-tray-previous', () => usePlayerStore.getState().playPrevious()),
        listen('desktop-tray-rescan-library', () => {
          const state = usePlayerStore.getState();

          if (state.defaultMusicFolder && !state.isScanning) {
            void state.rescanLibrary();
          }
        }),
        listen('desktop-tray-open-settings', () => usePlayerStore.getState().setLibraryView('settings')),
      ]);

      if (active) {
        cleanup = unlisteners;
      } else {
        unlisteners.forEach((unlisten) => unlisten());
      }
    });

    return () => {
      active = false;
      cleanup.forEach((unlisten) => unlisten());
    };
  }, []);

  return (
    <div className="h-screen overflow-hidden bg-app text-app">
      <div className="flex h-full pb-36 lg:pb-28">
        <Sidebar />

        <main className="min-w-0 flex-1 overflow-y-auto px-4 pb-10 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-col gap-7">
            <Header />
            <ScanProgressPanel />
            {libraryView === 'settings' ? (
              <SettingsPage />
            ) : (
              <>
                <LibrarySettings />
                <HeroPanel />
                <LibraryPage />
              </>
            )}
          </div>
        </main>

        <QueuePanel />
      </div>

      <PlayerBar onOpenNowPlaying={() => setNowPlayingOpen(true)} />
      <NowPlayingOverlay isOpen={nowPlayingOpen} onClose={() => setNowPlayingOpen(false)} />
    </div>
  );
}
