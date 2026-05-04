# Architecture

Luma Music Player is split into a React frontend, a Zustand player store, and a Tauri/Rust desktop layer.

## Frontend

- `src/App.tsx` mounts the main application shell and opens the Now Playing overlay.
- `src/components/` contains the visible UI: library views, player bar, queue, playlists, settings, Now Playing, and lyrics.
- `src/hooks/useAudioPlayer.ts` owns the HTMLAudioElement side effects and keeps browser playback aligned with `playerStore`.
- `src/store/playerStore.ts` is the central Zustand store for library, playback, queue, playlists, settings, appearance, and current lyrics state.
- `src/utils/` contains focused helpers such as time formatting, library sorting/grouping, and LRC parsing.

## Desktop Layer

- `src-tauri/src/lib.rs` registers Tauri plugins and commands.
- `src-tauri/src/database.rs` owns SQLite migrations and command implementations for library, settings, playback state, playlists, and lyrics.
- `src-tauri/src/metadata.rs` parses audio metadata through Rust.
- `src-tauri/tauri.conf.json` configures the Windows app, NSIS installer, asset protocol, and WebView2 bootstrapper.

## Persistence

Desktop mode stores data in SQLite under the app data directory:

```text
%APPDATA%\com.luma.musicplayer\library.sqlite3
```

Primary data areas:

- `songs`: imported/scanned local music metadata.
- `lyrics`: manual `.lrc` raw text and parsed timed lines.
- `playlists` and `playlist_songs`: playlist metadata and song relationships.
- `settings`: app settings, appearance settings, window state, desktop settings, and playback state.

Web/Demo mode does not call SQLite or Tauri commands. It uses in-memory state and limited `localStorage` fallbacks for demo playback and demo lyrics.

## Data Safety Boundaries

- The app does not delete real music files from disk when removing library records.
- `Clear lyrics` removes only the app's lyrics record, not the real `.lrc` file.
- Playlist deletion removes playlist records and relationships only.
- The installer/uninstaller does not remove user music files.

## Release Boundaries

`v0.3.7` is a lyrics UX patch. It does not change playback logic, queue logic, scanning, importing, playlist core behavior, SQLite schema, `.lrc` data structure, dependencies, code signing, or auto-update.
