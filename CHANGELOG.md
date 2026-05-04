# Changelog

All notable Luma Music Player releases are recorded here for maintenance, publishing, and rollback reference.

Current stable release: `v0.3.7`

## v0.3.7 - Lyrics UX Patch

- Improved the Now Playing right-side LyricsPanel synced lyric experience.
- Kept the current lyric line near the visual center of the fixed-height lyrics window.
- Made the current lyric line more prominent with stronger text, accent styling, and a subtle indicator.
- Paused automatic lyric following while the user manually scrolls the lyrics.
- Added `Back to current line` to restore automatic following and recenter the active lyric.
- Preserved manual `.lrc` import, the SQLite `lyrics` table structure, playback, queue, scan/import, playlist logic, dependencies, code signing, and auto-update behavior.

## v0.3.6 - Appearance Theme and Accent Patch

- Added Settings > Appearance support for Dark, Light, and System themes.
- Added accent presets for rose, violet, blue, emerald, and amber.
- Applied theme/accent changes immediately through root CSS variables, with accent coverage for primary buttons, active navigation, selected tabs, playback mode, progress sliders, and Now Playing highlights.
- Persisted appearance settings through the existing SQLite `settings` table in Desktop mode and `localStorage` in Web/Demo mode.
- Preserved existing playback, lyrics, scan/import logic, playlist logic, dependencies, SQLite table structures, and user media files.
- Did not add code signing, auto-update, dependency upgrades, or SQLite schema changes.

## Unreleased - Playlist Management Fix

- Improved Playlists creation with trimmed names, required-name blocking, duplicate-name blocking, loading state, immediate detail navigation, and short-lived success/error feedback.
- Improved playlist detail management with editable name/description, created/updated metadata display, empty-playlist guidance, disabled empty Play action, and confirmed delete/clear actions.
- Fixed Add to Playlist feedback so it waits for the store/command result before reporting success, shows `Already in playlist` for duplicates, and shows a clear desktop-only message for Demo songs.
- Preserved existing playback, lyrics, scan/import logic, dependencies, version metadata, SQLite table structures, and user media files.

## v0.3.4 - Icon Refresh Patch

- Replaced the app icon with the new purple/pink/blue neon moon, vinyl record, and music-note artwork.
- Updated the reproducible Tauri/Windows icon source and generated icon assets.
- Preserved the v0.3.3 UI polish, v0.3.2 large-library performance work, v0.3.1 Next/Previous playback fix, and v0.3.0 manual `.lrc` lyrics behavior.
- Did not change playback logic, lyrics logic, queue logic, scan/import logic, playlist data logic, SQLite schema, dependencies, code signing, or auto-update behavior.

## v0.3.3 - UI Polish Patch

- Polished visual consistency across Sidebar, Header search, Library views, PlayerBar, Now Playing, Lyrics, Playlists, Settings, Queue, loading states, error states, and empty states.
- Added shared Tailwind component classes for cards, buttons, field shells, and notices.
- Unified card, button, input, notice, hover, selected, disabled, and danger states.
- Preserved the v0.3.2 large-library performance work, v0.3.1 Next/Previous playback resume fix, and v0.3.0 manual `.lrc` lyrics behavior.
- Did not change playback logic, lyrics logic, queue logic, scan/import logic, playlist data logic, SQLite schema, dependencies, code signing, or auto-update behavior.

## v0.3.2 - Large Library Performance Patch

- Reduced repeated work in Albums and Artists by grouping filtered songs directly instead of sorting the whole song list first.
- Optimized album/artist grouping to track counts, durations, newest dates, and primary artists during grouped passes.
- Throttled virtual-list scroll state to animation frames and clamped visible indexes after large search/filter result changes.
- Added compatible SQLite indexes for startup song ordering and playlist ordering with `CREATE INDEX IF NOT EXISTS`.
- Preserved the v0.3.1 Next/Previous playback resume fix and v0.3.0 manual `.lrc` synced lyrics behavior.
- Did not change existing SQLite table structures; only compatible indexes were added.
- Did not add new features, dependency upgrades, code signing, auto-update, online lyrics, automatic lyric downloads, or lyric scraping.

## v0.3.1 - Next/Previous Playback Hotfix

- Fixed a high-priority playback issue where clicking Next/Previous could switch the UI to the next song while audio sometimes did not automatically start.
- Preserved the v0.3.0 manual `.lrc` import and synced lyrics behavior.
- Did not change the SQLite `lyrics` table structure.
- Did not add new features, dependency upgrades, code signing, auto-update, or UI changes.

## v0.3.0 - Manual .lrc Lyrics

- Added manual `.lrc` import from the Now Playing Lyrics panel.
- Added synced lyric highlighting based on playback progress.
- Stored imported lyrics in the SQLite `lyrics` table with raw text and parsed JSON.
- Kept imported lyrics available after restart and after the original `.lrc` file is moved or deleted.
- Added `Clear lyrics`, which removes only the SQLite lyrics record and does not delete the real `.lrc` file.
- Did not add online lyric APIs, automatic lyric downloads, or lyric scraping.

## v0.2.0 - Now Playing Overlay

- Added the full-screen Now Playing overlay opened from the PlayerBar.
- Added large cover art, current song metadata, liked state, and full playback controls.
- Added the Lyrics UI empty state and reserved the local lyrics panel area.
- Did not implement online lyrics, automatic downloads, scraping, or synced LRC timing in this release.

## v0.1.2 - Next/Previous Queue Hotfix

- Fixed Next/Previous queue switching behavior.
- Ensured queue navigation follows the active playback context from Songs, playlists, album details, and artist details.
- Skipped missing songs during queue navigation.
- Kept tray Next/Previous actions on the same fixed player-store path.

## v0.1.1 - Performance And Stability

- Improved local-library performance and responsiveness.
- Hardened playback-state persistence and library loading paths.
- Improved stability around larger queues, local metadata, and desktop startup behavior.

## v0.1.0 - Windows Local Music Baseline

- Established the Windows desktop local music player baseline.
- Added local audio import, folder scan, metadata parsing, SQLite-backed library persistence, and basic playback.
- Added PlayerBar controls for play/pause, Next/Previous, seeking, volume, and queue use.
- Kept Web/Demo mode as a non-Tauri fallback.
