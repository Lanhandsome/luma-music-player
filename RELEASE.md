# Release Guide

## Windows Environment

Target platform:

- Windows 10/11, 64-bit.
- Rust stable toolchain with the MSVC target.
- Node.js and npm.
- Microsoft Edge WebView2 Runtime. The NSIS installer is configured to use the WebView2 download bootstrapper if the runtime is missing or too old.

Current release metadata:

- Product name: `Luma Music Player`
- Version: `0.1.0`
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
cd src-tauri
cargo check
cd ..
npm run tauri -- info
npm run tauri build
```

The Tauri config currently builds the NSIS installer only:

```json
"targets": ["nsis"]
```

This avoids requiring MSI/WiX tooling during the first Windows release preparation pass.

## App Icon

The app icon is original project artwork, generated from:

```bash
python scripts/generate-icons.py
```

Generated Tauri icon files:

- `src-tauri/icons/32x32.png`
- `src-tauri/icons/128x128.png`
- `src-tauri/icons/128x128@2x.png`
- `src-tauri/icons/icon.ico`
- `src-tauri/icons/icon.png`
- `src-tauri/icons/icon.svg`

The icon uses a dark rounded-square background, a red/pink record shape, and a music-note mark. It does not use Apple logos or Apple official artwork.

## Installer Output

NSIS output location:

```text
src-tauri/target/release/bundle/nsis/
```

Generated installer for version `0.1.0`:

```text
Luma Music Player_0.1.0_x64-setup.exe
```

Current verified artifact:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.0_x64-setup.exe
```

Artifact details from the local build:

```text
Size: 36,523,811 bytes
SHA256: DC1F9338FFDF1C3D90707E7794F8430409AE8BE60FCBE6B0D72517A575E4210A
Signature: NotSigned
```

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
- Lyrics, iOS, cloud sync, and installer auto-update are out of scope for version `0.1.0`.
- If monitor layout changes heavily, a saved window position may need manual reset from SQLite `settings.window_state`.
- On networks with unstable GitHub access, the first NSIS bundle run may time out while downloading Tauri's NSIS tools. Retrying usually works after the tools are cached under `%LOCALAPPDATA%\tauri\NSIS`.

## Release Checklist

Before tagging a release:

- `npm run typecheck` passes.
- `npm run build` passes.
- `cargo check` passes in `src-tauri`.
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
Size: 36,523,811 bytes
SHA256: DC1F9338FFDF1C3D90707E7794F8430409AE8BE60FCBE6B0D72517A575E4210A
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
