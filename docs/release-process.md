# Release Process

This project uses focused patch releases with explicit scope boundaries.

## Version Files

Update all version fields together:

- `package.json`
- `package-lock.json`
- `src-tauri/Cargo.toml`
- `src-tauri/Cargo.lock`
- `src-tauri/tauri.conf.json`

## Required Validation

Run from the repository root:

```bash
npm run typecheck
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
npm run tauri build
docker compose config
```

## Installer Artifact

Current `v0.3.7` installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.7_x64-setup.exe
```

Record:

- File size.
- SHA256.
- Signature status.
- Build date.
- Known issues.

PowerShell:

```powershell
$path = "D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.7_x64-setup.exe"
Get-Item -LiteralPath $path | Select-Object FullName,Length,LastWriteTime
Get-FileHash -Algorithm SHA256 -LiteralPath $path
Get-AuthenticodeSignature -LiteralPath $path | Select-Object Status,SignerCertificate
```

## GitHub Release

Use `GITHUB_RELEASE_TEMPLATE.md` for the release body.

Attach:

```text
Luma Music Player_0.3.7_x64-setup.exe
```

Include:

- SHA256.
- `Signature: NotSigned`.
- WebView2 bootstrapper note.
- Known issues.

## Safety Rules

- Do not reset SQLite data.
- Do not delete real music files.
- Do not delete real `.lrc` files.
- Do not overwrite a previously published installer with a different binary.
- Do not change scope after the tag is created without creating a new tag.
