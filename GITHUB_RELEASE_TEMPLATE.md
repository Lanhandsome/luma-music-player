# Luma Music Player v0.3.7

## Summary

`v0.3.7` is a lyrics UX patch for the Now Playing right-side LyricsPanel. It improves synced lyric scrolling, current-line highlighting, and manual-scroll recovery without changing playback, queue, scan/import, playlist logic, `.lrc` import, or the SQLite `lyrics` data structure.

## What's New

- Current lyric line now stays near the visual center of the fixed-height LyricsPanel.
- Current lyric line has stronger highlighting, accent styling, and a subtle active indicator.
- Non-current lyric lines are visually softened so the active lyric is easier to scan.
- Manual scrolling pauses automatic lyric following.
- `Back to current line` recenters the active lyric and restores automatic following.

## Fixes

- Reduced the previous long-page lyric scrolling feel.
- Avoided forcing automatic lyric scrolling on every playback time update.
- Prevented user manual lyric scrolling from being immediately overridden by auto-follow.

## Known Issues

- The Windows installer is not code signed.
- Windows SmartScreen may show a warning because the installer is `NotSigned`.
- Online lyric APIs, automatic lyric downloads, and lyric scraping are not supported.
- Auto-update is not configured.
- The installer is NSIS only; MSI is not produced in this release.

## Download

Attach this installer to the release:

```text
Luma Music Player_0.3.7_x64-setup.exe
```

Local build path:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.7_x64-setup.exe
```

## SHA256

```text
D1EC1E93C3691D5B7E2F951E326CC835485D392922F1C58780222F9D654BC19C
```

## Signature

```text
NotSigned
```

The installer is intentionally unsigned in the current release process.

## WebView2 Note

Luma Music Player uses Tauri v2 and Microsoft Edge WebView2 on Windows. The NSIS installer uses the WebView2 download bootstrapper if WebView2 is missing or too old, so first install may require internet access on those machines.
