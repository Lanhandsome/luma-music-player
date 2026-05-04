# Release Checklist

Use this checklist for every Luma Music Player release or hotfix.

## Scope Lock

- Confirm the release version and target tag, for example `v0.3.7`.
- Confirm no unrelated feature work is included.
- Confirm SQLite schema changes are intentional and documented.
- Confirm no database reset, real music file deletion, or real `.lrc` file deletion is part of the release.
- Confirm dependency upgrades are intentional. Hotfix releases should avoid dependency upgrades unless required.

## Version Metadata

Update and verify all release version fields:

- `package.json`
- `package-lock.json`
- `src-tauri/Cargo.toml`
- `src-tauri/Cargo.lock`
- `src-tauri/tauri.conf.json`

Confirm `src-tauri/tauri.conf.json` contains exactly one `version` field.

## Required Commands

Run from the repository root unless noted:

```bash
npm run typecheck
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
npm run tauri -- info
npm run tauri build
docker compose config
```

## Manual Install Test

1. Install the generated NSIS package on a disposable test account or test machine when possible.
2. Launch `Luma Music Player` from the installer finish page or Start Menu shortcut.
3. Confirm the main window opens.
4. Confirm existing local library data is not reset.
5. Confirm imported/scanned songs still play.
6. Confirm playlists, liked songs, recently played, playback state, and lyrics records still load.
7. For lyric releases, confirm imported `.lrc` lyrics still display after restart.
8. For lyrics UX releases, confirm the active lyric stays near center, manual scroll pauses following, and `Back to current line` restores following.
9. For playback hotfixes, confirm PlayerBar and Now Playing controls use the same playback behavior.

## Artifact Record

Record the final installer path:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_<version>_x64-setup.exe
```

Record:

- File size in bytes
- SHA256
- Signature status, normally `NotSigned` unless signing has been explicitly added
- Build date
- Known issues

PowerShell helpers:

```powershell
$path = "D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_<version>_x64-setup.exe"
Get-Item -LiteralPath $path | Select-Object FullName,Length,LastWriteTime
Get-FileHash -Algorithm SHA256 -LiteralPath $path
Get-AuthenticodeSignature -LiteralPath $path | Select-Object Status,SignerCertificate
```

## Git Tag

After validation and artifact recording:

```bash
git status
git tag v<version>
git push origin v<version>
```

Use an annotated tag if release notes should be stored directly in Git:

```bash
git tag -a v<version> -m "Luma Music Player v<version>"
```

## Installer Backup

- Copy the final NSIS installer to the release archive location.
- Store the SHA256 next to the installer.
- Keep older installers available for rollback.
- Do not overwrite a previously published installer with a different binary.

## GitHub Release

- Create a GitHub release from the matching tag.
- Use `GITHUB_RELEASE_TEMPLATE.md`.
- Attach the NSIS installer.
- Include the SHA256 and `NotSigned` notice.
- Include the WebView2 download bootstrapper note.
- Confirm the release page links to the same tag and does not upload installers from `src-tauri/target` under a different filename without updating SHA256.
