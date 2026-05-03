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
  const libraryView = usePlayerStore((state) => state.libraryView);
  const [nowPlayingOpen, setNowPlayingOpen] = useState(false);

  useAudioPlayer();

  useEffect(() => {
    void loadLibrary();
  }, [loadLibrary]);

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
    <div className="h-screen overflow-hidden bg-[#f3f4f6] text-zinc-950">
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
