# Development

## Prerequisites

- Windows 10/11 x64 for desktop verification.
- Node.js 20+ and npm.
- Rust stable toolchain with MSVC target.
- Visual Studio Build Tools and Windows SDK.
- Microsoft Edge WebView2 Runtime.

## Install

```bash
npm install
```

## Web/Demo Mode

```bash
npm run dev:web
```

Web/Demo mode:

- Runs without Tauri.
- Loads demo songs from the frontend.
- Does not call SQLite, Tauri dialog, Tauri fs, or persisted-scope APIs.
- Uses browser `localStorage` for fallback playback state and demo lyrics.

## Desktop Development Mode

```bash
npm run dev:desktop
```

Use this for Windows desktop behavior, Tauri commands, SQLite persistence, local file access, tray behavior, and persisted-scope checks.

## Validation Commands

```bash
npm run typecheck
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
docker compose config
```

## Release Build

```bash
npm run typecheck
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
npm run tauri build
docker compose config
```

The NSIS installer is generated under:

```text
src-tauri/target/release/bundle/nsis/
```

## Dependency Policy

Do not upgrade dependencies as part of hotfix or patch release preparation unless the release scope explicitly calls for it.
