import { useEffect } from 'react';
import { Header } from './components/Header';
import { HeroPanel } from './components/HeroPanel';
import { LibraryPage } from './components/LibraryPage';
import { LibrarySettings } from './components/LibrarySettings';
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

  useAudioPlayer();

  useEffect(() => {
    void loadLibrary();
  }, [loadLibrary]);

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

      <PlayerBar />
    </div>
  );
}
