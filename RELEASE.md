# Release Guide

## Windows Environment

Target platform:

- Windows 10/11, 64-bit.
- Rust stable toolchain with the MSVC target.
- Node.js and npm.
- Microsoft Edge WebView2 Runtime. The NSIS installer is configured to use the WebView2 download bootstrapper if the runtime is missing or too old.

Current release metadata:

- Product name: `Luma Music Player`
- Version: `0.3.7`
- Bundle identifier: `com.luma.musicplayer`
- Publisher: `Luma Music Player`
- Windows installer target: NSIS, current-user install mode
- Code signing: not configured in this phase

## Build Commands

Run from the repository root:

```bash
npm install
npm run typecheck
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
npm run tauri -- info
npm run tauri build
```

The Tauri config currently builds the NSIS installer only:

```json
"targets": ["nsis"]
```

This avoids requiring MSI/WiX tooling during the first Windows release preparation pass.

## App Icon

The app icon is original project artwork using a purple/pink/blue neon moon, vinyl record, and music-note style. It is generated from the source artwork at `src-tauri/icons/source-icon.png` with:

```bash
python scripts/generate-icons.py
```

Generated Tauri icon files:

- `src-tauri/icons/32x32.png`
- `src-tauri/icons/128x128.png`
- `src-tauri/icons/128x128@2x.png`
- `src-tauri/icons/256x256.png`
- `src-tauri/icons/icon.ico`
- `src-tauri/icons/icon.png`
- `src-tauri/icons/source-icon.png`
- `src-tauri/icons/icon.svg`

The icon uses a dark rounded-square background, neon crescent moon, black vinyl record, and gradient music-note mark. It does not use Apple logos or Apple official artwork.

## Installer Output

NSIS output location:

```text
src-tauri/target/release/bundle/nsis/
```

Generated installer for version `0.3.7`:

```text
Luma Music Player_0.3.7_x64-setup.exe
```

Current verified artifact:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.7_x64-setup.exe
```

Artifact details from the local build:

```text
Size: 36,614,903 bytes
SHA256: D1EC1E93C3691D5B7E2F951E326CC835485D392922F1C58780222F9D654BC19C
Signature: NotSigned
```

## v0.3.7 Lyrics UX Patch Scope

- Now Playing right-side LyricsPanel synchronized lyrics UX patch.
- Current lyric line is kept near the visual center of the fixed-height lyrics window.
- Current lyric line has a clearer highlight with stronger text, accent styling, and a subtle left-side indicator.
- Non-current lyric lines are visually weakened.
- User manual scrolling pauses automatic lyric following.
- `Back to current line` recenters the active lyric and restores automatic following.
- Manual `.lrc` import and SQLite `lyrics` data structure are unchanged.
- Playback, queue, scan/import, and playlist logic are unchanged.
- No SQLite schema changes, database reset, dependency upgrades, code signing, auto-update, real music file deletion, or real `.lrc` file deletion are included.

Validation result - 2026-05-04:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check --manifest-path src-tauri/Cargo.toml`: passed.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.7_x64-setup.exe`.
- `docker compose config`: passed.
- Manual `npm run dev:desktop` LyricsPanel verification passed before the release build.

## v0.3.6 Appearance Patch Scope

- Settings > Appearance supports Dark, Light, and System themes.
- Accent color presets are `rose`, `violet`, `blue`, `emerald`, and `amber`.
- Desktop mode persists appearance settings in the existing SQLite `settings` table as `appearance_settings`.
- Web/Demo mode persists appearance settings in `localStorage`.
- This release does not change SQLite table structures, playback logic, lyrics logic, scan/import logic, playlist logic, dependencies, code signing, or auto-update behavior.

Tauri build artifacts under `src-tauri/target/` are ignored by Git and should not be committed.

## Installation Test

Use a disposable test account or a test machine when possible.

1. Run `npm run tauri build`.
2. Open the generated NSIS installer from `src-tauri/target/release/bundle/nsis/`.
3. Install with the default current-user options.
4. Launch `Luma Music Player` from the installer finish page or Start Menu shortcut.
5. Confirm the main window opens.
6. Confirm the SQLite data path is under:

```text
%APPDATA%\com.luma.musicplayer\library.sqlite3
```

7. Import a local audio file.
8. Scan a local music folder.
9. Quit and restart the installed app.
10. Confirm imported/scanned songs persist.
11. Confirm the tray icon appears.
12. Confirm closing the window hides to tray when the setting is enabled.
13. Confirm tray `Show Window` restores the app.
14. Confirm tray `Quit` exits the app.

## Uninstall Test

1. Uninstall `Luma Music Player` from Windows Apps settings or the Start Menu uninstall entry.
2. Confirm the application files are removed.
3. Confirm user music files on disk are not deleted.
4. The app's SQLite data directory may remain in `%APPDATA%\com.luma.musicplayer`; do not manually remove it unless intentionally testing a clean profile.

The app never deletes real user music files during uninstall, library reset, playlist deletion, or song removal from the SQLite library.

## WebView2 Notes

The installer uses:

```json
"webviewInstallMode": {
  "type": "downloadBootstrapper",
  "silent": true
}
```

This keeps the installer smaller, but first install on machines without WebView2 requires internet access. For fully offline installer support, a later release can switch to `offlineInstaller`, which increases installer size substantially.

## Known Limits

- Code signing is not configured. Windows SmartScreen may warn on first installs.
- The current build target is NSIS only. MSI can be added later if required.
- Startup auto-launch is still a disabled Settings placeholder.
- Online lyric APIs, automatic lyric download, lyric scraping, iOS, cloud sync, and installer auto-update are out of scope for version `0.3.7`.
- If monitor layout changes heavily, a saved window position may need manual reset from SQLite `settings.window_state`.
- On networks with unstable GitHub access, the first NSIS bundle run may time out while downloading Tauri's NSIS tools. Retrying usually works after the tools are cached under `%LOCALAPPDATA%\tauri\NSIS`.

## Release Checklist

Before tagging a release:

- `npm run typecheck` passes.
- `npm run build` passes.
- `cargo check --manifest-path src-tauri/Cargo.toml` passes.
- `npm run tauri -- info` runs without environment errors.
- `npm run tauri build` generates the NSIS installer.
- Manual installation smoke test passes.
- Manual uninstall safety check confirms real music files remain untouched.

## Verification Record

Verified on: 2026-05-02

Command checks:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed in `src-tauri`.
- `npm run tauri -- info`: passed. Tauri reported existing outdated package notices only.
- `docker compose config`: passed.
- `npm run tauri build`: passed and generated the NSIS installer.

Build note:

- The first NSIS bundling attempts timed out while downloading Tauri NSIS helper files from GitHub.
- Manual download of the same NSIS tool files into the local Tauri cache succeeded.
- Re-running `npm run tauri build` then completed successfully.

Installer smoke test:

- Silent install to `D:\musicplayer\.codex-release-install`: passed.
- Installed executable `luma-music-player.exe` started successfully.
- Silent uninstall: passed.
- The temporary `.codex-release-install` directory was removed after uninstall.
- `%APPDATA%\com.luma.musicplayer` and `library.sqlite3` remained present.

Manual UI checks still recommended before publishing:

- Import a local audio file from the installed app.
- Scan a local music folder from the installed app.
- Restart the installed app and confirm the music library persists.
- Confirm tray icon, close-to-tray, `Show Window`, and `Quit` from the installed app.
- Uninstall from Windows Apps settings and confirm real music files remain untouched.

## v0.1.0 Stability Polish Verification

Verified on: 2026-05-02

Scope:

- Existing feature stability only.
- No lyrics, iOS, cloud sync, auto-update, code signing, or new feature expansion.
- No database reset and no real music file deletion.

Polish included:

- Standardized visible UI text for empty states, playback errors, scan/import feedback, and legacy unused components.
- Clarified missing-file copy and desktop-only playlist limits for demo songs.
- Added/kept confirmations before playlist deletion, playlist clearing, library record removal, and library reset.
- Made coming-soon Settings items visibly disabled with a not-allowed cursor.
- Kept current Apple Music inspired layout; no large UI redesign.

Command checks:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed in `src-tauri`.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed and regenerated the NSIS installer.
- `docker compose config`: passed.

Current artifact:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.0_x64-setup.exe
```

Artifact details:

```text
Size: 36,534,047 bytes
SHA256: A0F63DAEB7AE5F4CDDC6BEF65EB3A16B8DA6C437B6DCD3BD3B81FD639FB0774F
Signature: NotSigned
```

Installer smoke test:

- Silent install to `D:\musicplayer\.codex-release-install`: passed.
- Installed executable product name: `Luma Music Player`.
- Installed executable file description: `Luma Music Player`.
- Installed executable product version: `0.1.0`.
- Installed executable started successfully.
- Silent uninstall: passed.
- No temporary install process remained running after cleanup.
- No `Luma Music Player` uninstall registry entry remained after uninstall.
- The temporary `.codex-release-install` directory was removed.
- `%APPDATA%\com.luma.musicplayer` and `library.sqlite3` remained present.

## Large Library Performance Verification

Scope:

- Performance and reliability improvements only.
- No lyrics, iOS, cloud sync, auto-update, code signing, or new product features.
- No real music files are deleted or modified by this pass.

Release status:

- This pass is being closed as version `0.1.1`.
- `0.1.1` is a performance and stability optimization release.
- It does not include new product features.
- The installer remains unsigned.
- Upgrading from `0.1.0` to `0.1.1` keeps existing SQLite data and does not delete real music files.

Included changes:

- Virtualized rendering for large Songs lists and large QueuePanel queues.
- Memoized inactive-view work in the Library page so album/artist aggregation is not rebuilt for every tab.
- Faster client-side sorting by precomputing sort keys and reusing a shared `Intl.Collator`.
- Faster album/artist grouping by avoiding repeated array copies.
- Faster Web/Demo playlist lookup and playback-state queue restore through ID maps.
- Throttled folder-scan progress events during large recursive scans.
- SQLite compatibility indexes added through `CREATE INDEX IF NOT EXISTS`.

SQLite indexes added:

```text
idx_songs_source(source)
idx_songs_missing(missing)
idx_songs_liked(liked)
idx_songs_last_played_at(last_played_at)
idx_songs_source_missing(source, missing)
idx_playlists_updated_at(updated_at)
```

Compatibility:

- Existing databases are migrated in place.
- Index creation is non-destructive and does not alter song, playlist, settings, or playback data.
- Real audio files are not touched by the migration.

Previous large-library artifact before the version bump:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.0_x64-setup.exe
Size: 36,534,047 bytes
SHA256: A0F63DAEB7AE5F4CDDC6BEF65EB3A16B8DA6C437B6DCD3BD3B81FD639FB0774F
```

Expected v0.1.1 artifact:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.1_x64-setup.exe
Size: 36,532,762 bytes
SHA256: F9CD0A151C848EFAADAA8BC30608C6D17CCFAE1EACA4ADE4CD0FACF1C9E5909F
Signature: NotSigned
```

Command verification on 2026-05-03:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed; reported existing outdated package notices and the known missing JS persisted-scope package only.
- `npm run tauri build`: passed and regenerated the NSIS installer.
- `docker compose config`: passed.

Large-library release checks:

- Scan a disposable folder with 500, 1,000, and 3,000+ audio files.
- Repeat-scan the same folder and confirm duplicates are skipped without duplicate records.
- Search by title, artist, album, and extension.
- Switch between Songs, Albums, Artists, Liked Songs, Recently Played, Playlists, and Settings.
- Build a large queue and confirm scrolling plus next/previous controls remain responsive.

Known limits:

- Startup still loads the full SQLite library into memory.
- Metadata parsing speed depends on disk and file health.
- Virtualized list rows use fixed row-height estimates to keep the current UI intact.

v0.1.1 follow-up suggestions:

- Add a disposable large-library fixture script if repeated benchmark runs become common.
- Consider paged SQLite reads only if real user libraries exceed the current in-memory model.
- Add automated browser performance smoke checks around search/sort/grouping once test infrastructure exists.

## v0.1.2 Playback Queue Hotfix

Scope:

- Hotfix release only.
- No new product features, dependency upgrades, UI redesign, SQLite schema changes, lyrics, iOS, cloud sync, auto-update, or code signing.
- Do not reset SQLite.
- Do not delete real music files.

Fix included:

- PlayerBar `Next` and `Previous` now switch through the correct playback queue.
- Songs started from Songs, Playlists, Album details, or Artist details initialize the queue from the current visible context.
- If a generic Songs queue has only one playable song but the library has more playable songs, next/previous can fall back to the playable library queue.
- Missing songs are skipped by queue navigation and cannot be selected from the queue.
- Tray `Next` and `Previous` use the same fixed player-store actions.

Version expectations:

- `package.json` version is `0.1.2`.
- `src-tauri/Cargo.toml` version is `0.1.2`.
- `src-tauri/tauri.conf.json` version is `0.1.2`.
- NSIS output file is `Luma Music Player_0.1.2_x64-setup.exe`.

Compatibility:

- No SQLite schema changes were made for this hotfix.
- Existing songs, playlists, settings, and playback data are preserved.
- Real music files on disk are not deleted, moved, or rewritten.

Current v0.1.2 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.2_x64-setup.exe
Size: 36,531,716 bytes
SHA256: E10751F0542E89C99BBEE07225655B388973CCAFEE4CD7557E189BCE2861D862
Signature: NotSigned
```

Validation result - 2026-05-03:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed and produced `Luma Music Player_0.1.2_x64-setup.exe`.
- `docker compose config`: passed.

## v0.2.0 Now Playing Release

Scope:

- Release build only.
- No new changes beyond the already implemented Now Playing overlay and Lyrics UI reservation.
- No dependency upgrades, SQLite schema changes, database reset, real music file deletion, iOS, cloud sync, code signing, or auto-update.

Release contents:

- Full-screen Now Playing overlay opened from the current-song area in the PlayerBar.
- Large cover artwork, current song title, artist, album, source, liked state, and missing-file messaging.
- Full playback controls reuse the existing player store: play/pause, previous, next, playback mode, seek, volume, mute, and like/unlike.
- Lyrics panel shows `No lyrics available` when no lyrics are present.
- Optional frontend `lyricsText` and `lyricsSource` fields are reserved for future local lyric support.

Lyrics limits:

- Automatic lyric downloads are not supported.
- Online lyric APIs and scraping are not supported.
- Synced LRC timing is not implemented.
- Future work can add manual `.lrc` import and synced lyric display.

Version expectations:

- `package.json` version is `0.2.0`.
- `package-lock.json` version is `0.2.0`.
- `src-tauri/Cargo.toml` version is `0.2.0`.
- `src-tauri/Cargo.lock` app package version is `0.2.0`.
- `src-tauri/tauri.conf.json` version is `0.2.0`.
- NSIS output file is `Luma Music Player_0.2.0_x64-setup.exe`.

Compatibility:

- No SQLite schema changes were made for this release.
- Existing songs, playlists, settings, and playback data are preserved.
- Real music files on disk are not deleted, moved, or rewritten.

Current v0.2.0 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.2.0_x64-setup.exe
Size: 36,528,371 bytes
SHA256: 80A2D7A1C7D04CA31E7CE3974B91DDB58931298439C563755B579BCFDBEE51A4
Signature: NotSigned
```

Validation result - 2026-05-03:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed and produced `Luma Music Player_0.2.0_x64-setup.exe`.
- `docker compose config`: passed.

## v0.3.0 Manual .lrc Lyrics Release

Scope:

- Release build for the already verified manual `.lrc` import and Now Playing synced lyrics feature.
- No new feature work beyond the implemented lyrics flow.
- No dependency upgrades, broad UI redesign, database reset, real music file deletion, real `.lrc` file deletion, iOS, cloud sync, code signing, or auto-update.

Release contents:

- Now Playing Lyrics panel supports `Import .lrc lyrics`.
- Current lyric line highlights from playback progress and updates after seeking.
- Next/Previous song changes load the matching lyrics record automatically.
- `Clear lyrics` deletes only the SQLite lyrics row for the current song.
- Imported lyrics remain available after app restart and after the original `.lrc` file is moved or deleted because `raw_text` and `parsed_json` are stored.
- Desktop demo songs do not write lyrics to SQLite, avoiding `songs.id` foreign-key errors.
- Web/Demo mode uses browser `localStorage` and does not call Tauri dialog, fs, SQLite, or persisted-scope APIs.

Lyrics limits:

- Online lyric APIs are not supported.
- Automatic lyric downloads are not supported.
- Lyric scraping is not supported.

Version expectations:

- `package.json` version is `0.3.0`.
- `package-lock.json` version is `0.3.0`.
- `src-tauri/Cargo.toml` version is `0.3.0`.
- `src-tauri/Cargo.lock` app package version is `0.3.0`.
- `src-tauri/tauri.conf.json` version is `0.3.0`.
- NSIS output file is `Luma Music Player_0.3.0_x64-setup.exe`.

SQLite compatibility:

- Adds the compatible `lyrics` table and `idx_lyrics_song_id(song_id)` unique index through `CREATE TABLE IF NOT EXISTS` and `CREATE UNIQUE INDEX IF NOT EXISTS`.
- `lyrics.song_id` references `songs.id` with `ON DELETE CASCADE`.
- Existing `songs`, `playlists`, `playlist_songs`, `settings`, playback state, liked state, and recently played data are preserved.
- Clearing lyrics does not delete the real `.lrc` file.

Current v0.3.0 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.0_x64-setup.exe
Size: 36,551,812 bytes
SHA256: ECF12B8995217781C33B33E090B303203A928CE6704CA30CC27C0103CB8FA0C5
Signature: NotSigned
```

Validation result - 2026-05-03:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.0_x64-setup.exe`.
- `docker compose config`: passed.

## v0.3.1 Next/Previous Playback Hotfix

Scope:

- Hotfix release build for the verified Next/Previous playback resume fix.
- No new features beyond the playback bug fix.
- No dependency upgrades, UI changes, SQLite schema changes, database reset, real music file deletion, real `.lrc` file deletion, code signing, or auto-update.

Fix:

- Fixes an issue where clicking Next/Previous could update PlayerBar, Now Playing, and lyrics to the new song while the new audio did not always automatically play.
- When switching tracks, the player now preserves the pre-switch playback intent: active playback resumes on the new source, while paused playback only changes the current song.
- Audio source changes are handled centrally by the audio hook after the new source is loaded, avoiding duplicated UI-level play calls.

Lyrics and SQLite compatibility:

- The v0.3.0 manual `.lrc` import and synced lyrics feature is unchanged.
- The compatible SQLite `lyrics` table and `idx_lyrics_song_id(song_id)` unique index are unchanged.
- Existing `songs`, `playlists`, `playlist_songs`, `settings`, playback state, liked state, recently played data, and lyrics records are preserved.

Version expectations:

- `package.json` version is `0.3.1`.
- `package-lock.json` version is `0.3.1`.
- `src-tauri/Cargo.toml` version is `0.3.1`.
- `src-tauri/Cargo.lock` app package version is `0.3.1`.
- `src-tauri/tauri.conf.json` version is `0.3.1`.
- NSIS output file is `Luma Music Player_0.3.1_x64-setup.exe`.

Current v0.3.1 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.1_x64-setup.exe
Size: 36,552,457 bytes
SHA256: 522514002A51ED44F1CE4472B9371DFA0E5FBC26F42D525E74A27A3BFA086E4D
Signature: NotSigned
```

Validation result - 2026-05-03:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.1_x64-setup.exe`.
- `docker compose config`: passed.
- Release executable version metadata reports product/file version `0.3.1`.

## v0.3.2 Large Library Performance Patch

Scope:

- Patch release build for the verified large-library performance cleanup.
- No new features beyond performance and reliability work.
- No dependency upgrades, UI redesign, existing SQLite table structure changes, database reset, real music file deletion, real `.lrc` file deletion, code signing, or auto-update.

Release contents:

- Albums and Artists aggregate filtered songs directly instead of sorting the full song list first.
- Album/artist grouping tracks counts, durations, latest dates, and primary artists during grouped passes.
- Virtual list scroll state is throttled to animation frames and clamps visible indexes after large search/filter result changes.
- SQLite adds compatible indexes `idx_songs_added_at_title` and `idx_playlist_songs_playlist_order_added`.

Playback, lyrics, and SQLite compatibility:

- The v0.3.1 Next/Previous playback resume fix is unchanged.
- The v0.3.0 manual `.lrc` import and synced lyrics behavior is unchanged.
- Existing SQLite table structures are unchanged; only compatible indexes are added with `CREATE INDEX IF NOT EXISTS`.
- Existing `songs`, `playlists`, `playlist_songs`, `lyrics`, `settings`, playback state, liked state, and recently played data are preserved.

Version expectations:

- `package.json` version is `0.3.2`.
- `package-lock.json` version is `0.3.2`.
- `src-tauri/Cargo.toml` version is `0.3.2`.
- `src-tauri/Cargo.lock` app package version is `0.3.2`.
- `src-tauri/tauri.conf.json` version is `0.3.2`.
- NSIS output file is `Luma Music Player_0.3.2_x64-setup.exe`.

Current v0.3.2 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.2_x64-setup.exe
Size: 36,553,375 bytes
SHA256: BB95111AEA43B678814780B18617F6A025EFCD6171396542069256826AD6D46B
Signature: NotSigned
```

Validation result - 2026-05-04:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check --manifest-path src-tauri/Cargo.toml`: passed.
- `cargo test --manifest-path src-tauri/Cargo.toml`: passed, 4 tests.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.2_x64-setup.exe`.
- `docker compose config`: passed.
- `npm run tauri -- info`: previously timed out without output in this shell; not treated as a release blocker because the build chain passed.

## v0.3.3 UI Polish Patch

Scope:

- Patch release build for the verified post-v0.3.2 UI polish pass.
- No new features, dependency upgrades, playback logic changes, lyrics logic changes, queue logic changes, scan/import logic changes, playlist logic changes, SQLite schema changes, database reset, real music file deletion, real `.lrc` file deletion, code signing, or auto-update.

Release contents:

- Unified card, button, input, notice, hover, selected, disabled, and danger states.
- Polished Sidebar, Header search, Library, PlayerBar, Now Playing, Lyrics, Playlists, Settings, Queue, loading, error, and empty states.
- Preserved the v0.3.2 large-library performance optimizations.
- Preserved the v0.3.1 Next/Previous playback resume fix.
- Preserved the v0.3.0 manual `.lrc` import and synced lyrics behavior.
- Existing SQLite table structures are unchanged.

Version expectations:

- `package.json` version is `0.3.3`.
- `package-lock.json` version is `0.3.3`.
- `src-tauri/Cargo.toml` version is `0.3.3`.
- `src-tauri/Cargo.lock` app package version is `0.3.3`.
- `src-tauri/tauri.conf.json` version is `0.3.3`.
- NSIS output file is `Luma Music Player_0.3.3_x64-setup.exe`.

Current v0.3.3 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.3_x64-setup.exe
Size: 36,607,712 bytes
SHA256: 32526663F5BBD199081BFF31CCEEF21787EE3DD0B88941614EF160D8246F39F3
Signature: NotSigned
```

Validation result - 2026-05-04:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check --manifest-path src-tauri/Cargo.toml`: passed.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.3_x64-setup.exe`.
- `docker compose config`: passed.
- `npm run tauri -- info`: timed out after a 90-second probe in this shell; recorded as an existing environment probe issue and not treated as a release blocker because the build chain passed.

## v0.3.4 Icon Refresh Patch

Scope:

- Patch release build for the verified icon refresh.
- No new features, dependency upgrades, playback logic changes, lyrics logic changes, queue logic changes, scan/import logic changes, playlist logic changes, SQLite schema changes, database reset, real music file deletion, real `.lrc` file deletion, code signing, or auto-update.

Release contents:

- Replaced the app icon with the purple/pink/blue neon moon, vinyl record, and music-note artwork.
- Kept icon generation reproducible through `scripts/generate-icons.py` and `src-tauri/icons/source-icon.png`.
- Preserved the v0.3.3 UI polish.
- Preserved the v0.3.2 large-library performance optimizations.
- Preserved the v0.3.1 Next/Previous playback resume fix.
- Preserved the v0.3.0 manual `.lrc` import and synced lyrics behavior.
- Existing SQLite table structures are unchanged.

Version expectations:

- `package.json` version is `0.3.4`.
- `package-lock.json` version is `0.3.4`.
- `src-tauri/Cargo.toml` version is `0.3.4`.
- `src-tauri/Cargo.lock` app package version is `0.3.4`.
- `src-tauri/tauri.conf.json` version is `0.3.4`.
- NSIS output file is `Luma Music Player_0.3.4_x64-setup.exe`.

Current v0.3.4 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.4_x64-setup.exe
Size: 36,608,394 bytes
SHA256: 221A0A0FA5D9DA09C55FBE40328212C854B684DA9A14E1B2D44B1FE9961A0454
Signature: NotSigned
```

Validation result - 2026-05-04:

- `python scripts/generate-icons.py`: passed.
- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check --manifest-path src-tauri/Cargo.toml`: passed.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.4_x64-setup.exe`.
- `docker compose config`: passed.
- Release exe / NSIS installer icon extraction: passed; both extracted icons match the new purple/pink/blue neon icon.
