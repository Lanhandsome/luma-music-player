# Luma Music Player

Luma Music Player is a local-first Windows desktop music player built with React, TypeScript, Tauri v2, and SQLite. The current stable release is `v0.3.7`, a lyrics UX patch focused on the Now Playing LyricsPanel.

The app is designed around a local music library: import audio files, scan folders, persist metadata and playback state, manage playlists, and attach manual `.lrc` lyrics without uploading user media anywhere.

## Current Stable Release

`v0.3.7` is the current stable release.

Release focus:

- Improves the Now Playing right-side LyricsPanel synchronized lyrics experience.
- Keeps the active lyric line near the visual center of the fixed-height lyrics window.
- Makes the active lyric line clearly highlighted with accent styling.
- Pauses automatic lyric following while the user manually scrolls.
- Adds `Back to current line` to restore automatic lyric following.
- Does not change manual `.lrc` import, SQLite `lyrics` structure, playback, queue, scan/import, or playlist logic.

Current Windows installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.7_x64-setup.exe
Size: 36,614,903 bytes
SHA256: D1EC1E93C3691D5B7E2F951E326CC835485D392922F1C58780222F9D654BC19C
Signature: NotSigned
```

## Features

- Local audio import for `mp3`, `flac`, `wav`, `m4a`, `aac`, and `ogg`.
- Recursive folder scanning with duplicate-file skipping and progress reporting.
- Metadata parsing through Rust, including title, artist, album, duration, extension, file size, and cover fallback.
- SQLite-backed local library persistence.
- Missing-file detection without deleting the library record.
- Playback controls for play/pause, next/previous, seek, volume, mute, and playback mode.
- Playback modes: sequence, repeat all, repeat one, and shuffle.
- Queue management with current-track highlighting.
- Liked Songs and Recently Played.
- Playlist create/edit/delete/detail flows and Add to Playlist interactions.
- Full-screen Now Playing overlay with large cover art and playback controls.
- Manual `.lrc` import, synced lyric highlighting, static lyric fallback, and `Clear lyrics`.
- LyricsPanel UX with centered active line, clear current-line highlighting, manual-scroll pause, and `Back to current line`.
- Settings for Desktop, Playback, Library, Appearance, and Data.
- Dark, Light, and System themes with accent colors: rose, violet, blue, emerald, and amber.
- Windows tray integration and window-state persistence.
- Web/Demo fallback mode for non-Tauri environments.

## Screenshots

Current project screenshots are tracked at the repository root:

- `desktop-library-screenshot.png`
- `desktop-library-screenshot-2.png`

For GitHub presentation, place future public screenshots under a `screenshots/` directory and reference them from this README. Keep screenshots small enough for normal repository browsing.

## Tech Stack

- Frontend: React 18, TypeScript, Vite, Tailwind CSS.
- State: Zustand.
- Icons/UI helpers: lucide-react, clsx.
- Desktop runtime: Tauri v2.
- Native layer: Rust.
- Database: SQLite through `rusqlite`.
- Metadata parsing: `lofty`.
- Web deployment option: Docker and Nginx.

## Local Development

Install dependencies:

```bash
npm install
```

Run Web/Demo mode:

```bash
npm run dev:web
```

Run Windows desktop development mode:

```bash
npm run dev:desktop
```

Useful validation commands:

```bash
npm run typecheck
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
docker compose config
```

## Windows Installer Build

Build the Windows NSIS installer from the repository root:

```bash
npm run typecheck
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
npm run tauri build
docker compose config
```

The generated installer is written to:

```text
src-tauri/target/release/bundle/nsis/
```

Expected `v0.3.7` installer:

```text
Luma Music Player_0.3.7_x64-setup.exe
```

Detailed release notes are in [RELEASE.md](./RELEASE.md), and the repeatable release checklist is in [RELEASE_CHECKLIST.md](./RELEASE_CHECKLIST.md).

## Web/Demo Mode

Web/Demo mode runs outside Tauri:

- Demo songs are loaded from the frontend mock library.
- SQLite, Tauri dialog, Tauri fs, and persisted-scope APIs are not called.
- Playback state and demo lyrics use browser `localStorage` fallback.
- Local file import and folder scanning show desktop-only guidance.

Run it with:

```bash
npm run dev:web
```

Docker configuration can be checked with:

```bash
docker compose config
```

## Data Safety

Luma Music Player stores app data under the platform app-data directory. On Windows, the SQLite database is under:

```text
%APPDATA%\com.luma.musicplayer\library.sqlite3
```

Safety boundaries:

- Removing a song from the library deletes only the SQLite record, not the real audio file.
- Deleting or clearing playlists deletes only playlist records and relationships.
- `Clear lyrics` deletes only the SQLite lyrics record, not the real `.lrc` file.
- Imported lyrics keep working after restart because raw lyric text is stored in SQLite.
- Installer uninstall removes application files but does not delete real music files.
- No online lyric API, automatic lyric download, lyric scraping, cloud sync, or user media upload is implemented.

## Known Limits

- The Windows installer is not code signed. Windows SmartScreen may warn on first install.
- The NSIS installer uses the WebView2 download bootstrapper if WebView2 is missing or too old; first install may require internet access on those machines.
- Online lyric APIs, automatic lyric downloads, and lyric scraping are not supported.
- Auto-update is not configured.
- iOS/mobile builds are out of scope.
- Startup still loads the SQLite song list into memory; pagination is deferred until larger real-world libraries require it.

## Documentation

- [Architecture](./docs/architecture.md)
- [Development](./docs/development.md)
- [Release process](./docs/release-process.md)
- [Testing](./docs/testing.md)
- [Desktop testing record](./DESKTOP_TESTING.md)
- [Changelog](./CHANGELOG.md)
- [GitHub release template](./GITHUB_RELEASE_TEMPLATE.md)
