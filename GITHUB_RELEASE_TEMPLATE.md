# Luma Music Player vX.Y.Z

## Version Summary

Briefly describe the release purpose here.

Example:

`v0.3.1` is a hotfix release for the Next/Previous playback resume issue found after `v0.3.0`.

## New Features

- None for hotfix releases.
- For feature releases, list user-visible additions here.

## Fixes

- List fixed bugs here.

## Known Issues

- The Windows installer is currently not code signed.
- Windows SmartScreen may show a warning because the installer is `NotSigned`.
- Tauri package update notices from `npm run tauri -- info` may appear; they do not mean this release upgraded dependencies.
- Online lyric APIs, automatic lyric downloads, and lyric scraping are not supported.
- Auto-update is not configured.

## Installer

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_X.Y.Z_x64-setup.exe
```

## SHA256

```text
<SHA256>
```

## Signature

```text
NotSigned
```

The installer is intentionally unsigned in the current release process. Users may see a Windows SmartScreen warning.

## WebView2

Luma Music Player uses Tauri v2 and Microsoft Edge WebView2 on Windows. The NSIS installer is configured to use the WebView2 download bootstrapper if WebView2 is missing or too old, so installation may require internet access on those machines.
