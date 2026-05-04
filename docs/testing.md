# Testing

## Required Command Checks

Run before each release:

```bash
npm run typecheck
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
docker compose config
```

For release builds, also run:

```bash
npm run tauri build
```

## Manual Desktop Smoke

1. Start `npm run dev:desktop`.
2. Confirm the desktop window opens.
3. Play a non-missing local song.
4. Confirm PlayerBar play/pause, seek, volume, next, and previous.
5. Open Now Playing from the PlayerBar current-song area.
6. Confirm Now Playing controls stay synchronized with PlayerBar.
7. Confirm playlists, queue, liked state, and recently played still load.

## Lyrics Checks

For `v0.3.7` and later lyrics UX patches:

1. Import a valid `.lrc` file from Now Playing.
2. Confirm timed lyrics render in order.
3. Confirm the active lyric line stays near the visual center.
4. Confirm the active line is clearly highlighted.
5. Drag the progress slider and confirm the active lyric jumps and recenters.
6. Manually scroll the lyrics and confirm automatic following pauses.
7. Confirm `Back to current line` recenters the active lyric and restores following.
8. Switch Next/Previous and confirm lyrics load or empty state updates correctly.
9. Import a no-timestamp `.lrc` and confirm static lyric fallback.
10. Clear lyrics and confirm the real `.lrc` file is not deleted.

## Install And Uninstall Smoke

1. Build the NSIS installer.
2. Install on a disposable test account or test machine when possible.
3. Launch from Start Menu or installer finish page.
4. Confirm existing local library data is not reset.
5. Confirm imported/scanned songs persist after restart.
6. Uninstall from Windows Apps settings or Start Menu.
7. Confirm real music files and real `.lrc` files remain on disk.

## Known Environment Notes

- The installer is not code signed, so Windows SmartScreen may warn.
- Machines without WebView2 may need internet access during install because the NSIS installer uses the WebView2 download bootstrapper.
- `npm run tauri -- info` may report package update notices; those notices are not dependency upgrades by themselves.
