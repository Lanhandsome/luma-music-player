# Project Status

Last updated: 2026-05-04

## Current Stable Release

- Current stable version: `v0.3.7`.
- `v0.3.7` is the latest verified lyrics UX patch release.
- Release focus: Now Playing right-side LyricsPanel synced lyric scrolling, current-line highlighting, manual-scroll pause, and `Back to current line`.
- `v0.3.7` keeps the active lyric line near the visual center of the fixed-height lyrics window.
- `v0.3.7` preserves manual `.lrc` import, SQLite `lyrics` table structure, playback, queue, scan/import, playlist logic, dependency versions, user media files, and existing SQLite table structures.
- Current installer: `D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.7_x64-setup.exe`
- Current installer SHA256: `D1EC1E93C3691D5B7E2F951E326CC835485D392922F1C58780222F9D654BC19C`
- Signature status: `NotSigned`

## v0.3.7 Lyrics UX Patch Checkpoint

- Status: verified and packaged as `v0.3.7`.
- Version numbers are `0.3.7`.
- Scope: Now Playing right-side LyricsPanel synchronized lyric UX only.
- Current lyric line is auto-scrolled toward the panel visual center using an explicit clamped scroll target.
- Current lyric line has stronger highlight, accent styling, and a subtle left-side indicator.
- Non-current lyric lines are visually weakened by distance from the active line.
- User manual scrolling pauses automatic following; `Back to current line` recenters the active line and restores following.
- Manual `.lrc` import, `Clear lyrics`, Web/Demo localStorage fallback, and Desktop SQLite lyrics persistence are unchanged.
- No SQLite table structure changes were made. Existing `songs`, `lyrics`, `playlists`, `playlist_songs`, settings, playback state, real music files, and real `.lrc` files are preserved.
- Validation on 2026-05-04: `npm run typecheck`, `npm run build`, `cargo check --manifest-path src-tauri/Cargo.toml`, `npm run tauri build`, and `docker compose config` passed. Manual `npm run dev:desktop` LyricsPanel verification passed before release build.
- Release artifact: `D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.7_x64-setup.exe`, size `36,614,903` bytes, SHA256 `D1EC1E93C3691D5B7E2F951E326CC835485D392922F1C58780222F9D654BC19C`, signature `NotSigned`.

## v0.3.4 Icon Refresh Checkpoint

- Status: verified and packaged as `v0.3.4`.
- Version numbers are `0.3.4`.
- Scope: app icon source, generated Tauri/Windows icon assets, release packaging, and icon-related documentation.
- The new icon source is `src-tauri/icons/source-icon.png`.
- The icon can be regenerated with `python scripts/generate-icons.py`.
- Business logic is intentionally unchanged: no playback, queue, lyrics, scan/import, playlist, or SQLite schema changes.

## Appearance Theme and Accent Checkpoint

- Status: verified and packaged as `v0.3.6`.
- Version numbers are `0.3.6`.
- Scope: Settings > Appearance now supports `dark`, `light`, and `system` themes plus `rose`, `violet`, `blue`, `emerald`, and `amber` accent presets.
- Theme and accent changes apply immediately through `document.documentElement` data attributes and CSS variables.
- System theme uses `prefers-color-scheme` and updates when the OS light/dark preference changes.
- Desktop mode persists appearance settings as the `appearance_settings` key in the existing SQLite `settings` table.
- Web/Demo mode persists appearance settings in `localStorage` under `luma-music-player.appearance` and does not call Tauri APIs.
- No SQLite table structure changes were made. Existing `songs`, `lyrics`, `playlists`, `playlist_songs`, settings, playback state, real music files, and real `.lrc` files are preserved.
- Validation on 2026-05-04: `npm run typecheck`, `npm run build`, `cargo check --manifest-path src-tauri/Cargo.toml`, `npm run tauri build`, and `docker compose config` passed. Web/Demo headless Chrome CDP smoke passed for Dark/Light/System clicks, system media emulation, accent switching, localStorage persistence, Sidebar active accent, PlayerBar progress accent, and Now Playing/Lyrics readability.
- Release artifact: `D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.6_x64-setup.exe`, size `36,614,028` bytes, SHA256 `A503639E82E7573C6FF7E50C1DA3C9262889F002BD7AA371E0D35544BD75A847`, signature `NotSigned`.

## Playlist Management Fix Checkpoint

- Status: implemented in the current working tree; not packaged and no version bump has been made.
- Scope: Playlists page create/edit/delete feedback, duplicate-name prevention, playlist detail metadata display, and Add to Playlist result handling.
- Creating a playlist trims the name, blocks empty names, blocks duplicate names case-insensitively, clears the form on success, selects the new playlist detail, and shows `Playlist created` briefly.
- Playlist detail supports editing name/description, shows song count, total duration, created/updated timestamps, disables Play for empty playlists, and confirms delete/clear before changing playlist data.
- Add to Playlist now waits for the store/Tauri result before showing success, reports `Already in playlist` for duplicates, and reports failures without a false `Added` state.
- Desktop mode playlists are SQLite-backed and accept only local songs already present in the SQLite `songs` table; Demo/mock songs show a clear desktop-only playlist limitation instead of calling the SQLite add command.
- Web/Demo mode does not call Tauri APIs for playlists; Demo songs can be added to the browser `localStorage` playlist fallback and duplicate links are skipped.
- No SQLite table structure changes were made. Existing `songs`, `lyrics`, `playlists`, `playlist_songs`, settings, playback state, real music files, and real `.lrc` files are preserved.
- Validation on 2026-05-04: `npm run typecheck`, `npm run build`, `cargo check --manifest-path src-tauri/Cargo.toml`, and `docker compose config` passed. Web/Demo headless Chrome CDP smoke passed for create, duplicate-name blocking, add, duplicate add, edit, clear, empty-play disabled state, delete, playlist playback, and localStorage fallback.

## v0.3.3 UI Polish Checkpoint

- Status: verified and packaged as `v0.3.3`.
- Version numbers are `0.3.3`.
- Scope: visual consistency and interaction polish for Sidebar, Header search, Library views, PlayerBar, Now Playing, Lyrics, Playlists, Settings, Queue, loading states, error states, and empty states.
- Shared Tailwind component classes were added for cards, buttons, fields, and notices to keep small UI elements consistent.
- Business logic is intentionally unchanged: no playback queue changes, no lyrics behavior changes, no scan/import logic changes, and no playlist data changes.
- SQLite schema and user data are unchanged in this UI polish patch.

Release management docs:

- `CHANGELOG.md`
- `RELEASE.md`
- `RELEASE_CHECKLIST.md`
- `GITHUB_RELEASE_TEMPLATE.md`

## 当前项目目标

Luma Music Player 是一个跨平台音乐播放器 MVP。当前重点是 Windows 桌面端本地音乐库能力：导入/扫描本地音频、解析 metadata、SQLite 持久化、重启后恢复授权和播放状态，并保留 Web/Demo 模式作为无 Tauri 环境的演示入口。

## 当前技术栈

- Frontend: React 18, TypeScript, Vite, Tailwind CSS.
- State: Zustand.
- Icons/UI helpers: lucide-react, clsx.
- Desktop: Tauri v2.
- Rust: Tauri commands, SQLite access, metadata parsing.
- Database: SQLite via `rusqlite` bundled feature.
- Metadata: `lofty`.
- Packaging/deploy: npm scripts, Docker + Nginx for Web bundle.

## 当前已完成功能

- Demo/Web 音乐播放器基础 UI。
- HTMLAudioElement 播放、暂停、上一首、下一首、进度、音量、静音。
- 播放队列、Play Next、Add to Queue、队列移除、队列清空。
- 播放模式：`sequence`、`repeat_all`、`repeat_one`、`shuffle`。
- 本地文件导入。
- 音乐文件夹递归扫描。
- Rust metadata 解析和 fallback。
- SQLite 本地音乐库持久化。
- missing 文件状态检测和重新扫描同步。
- 默认音乐文件夹保存和清除。
- Tauri persisted-scope 授权恢复。
- Liked Songs 持久化。
- Recently Played / `playCount` / `lastPlayedAt`。
- 播放状态恢复：队列、当前歌曲、进度、音量、静音、播放模式。
- Playlists 播放列表：创建、编辑、删除、列表、详情、添加歌曲、移除歌曲、清空、播放。
- Now Playing 手动 `.lrc` 歌词导入、SQLite `lyrics` 保存、同步高亮和 `Clear lyrics`。
- Web/Demo 模式下播放状态和播放列表使用 `localStorage` fallback。

## 当前未完成功能

- 在线歌词 API、自动歌词下载、歌词网站爬取。
- iOS / mobile。
- 系统托盘。
- Windows 安装包/打包交付验证。
- 播放列表拖拽排序 UI。
- 专辑/歌手 metadata 深度编辑。
- 音频波形、均衡器、跨设备同步。

## 当前重要架构

- `App.tsx` 启动时调用 `loadLibrary()`，再由 store 加载 settings、playlists、播放状态。
- 前端所有播放器和曲库状态集中在 `src/store/playerStore.ts`。
- 桌面端通过 `isTauri()` 分支调用 Tauri commands。
- Web/Demo 模式跳过 Tauri API，使用 mock songs、内存状态和少量 `localStorage` fallback。
- Rust database 层在每个 command 内打开 SQLite connection 并调用 `migrate()`，保证新表自动创建。
- 本地音频播放 URL 由 `convertFileSrc(filePath)` 生成，依赖 Tauri asset protocol 和 persisted-scope。

## 职责划分

### Tauri

- 初始化插件：fs、persisted-scope、dialog。
- 注册 Rust commands。
- 提供桌面窗口、asset protocol 和本地文件访问边界。

### Rust

- 解析本地音频 metadata。
- 管理 SQLite 数据库迁移和查询。
- 处理文件夹递归扫描。
- 维护 missing 状态。
- 通过 commands 给前端提供稳定 API。

### SQLite

- 保存本地歌曲、设置、播放状态、播放列表和播放列表歌曲关系。
- 不保存真实音频文件内容。
- 删除库记录或播放列表不会删除用户硬盘上的真实音乐文件。

### React

- 呈现播放器、曲库、专辑、歌手、喜欢、最近播放、播放列表和队列 UI。
- 复用 `SongsView` 行操作，播放列表只增加轻量入口和移除操作。

### Zustand

- 集中管理歌曲、队列、播放状态、曲库视图、扫描状态、播放列表状态。
- 桌面端调用 Tauri commands。
- Web/Demo 模式使用 mock/localStorage fallback。

## Web/Demo 模式和 Desktop 模式区别

Desktop 模式：
- `isTauri()` 为 true。
- 使用 Tauri dialog 选择文件/文件夹。
- 使用 Rust metadata 解析。
- 使用 SQLite 持久化歌曲、设置、播放状态和播放列表。
- 使用 persisted-scope 恢复本地文件授权。

Web/Demo 模式：
- `isTauri()` 为 false。
- 加载 `mockSongs`。
- 不调用 dialog、fs、SQLite、persisted-scope 或 Rust commands。
- 播放状态和播放列表使用 browser `localStorage` fallback。
- 本地导入/扫描只显示桌面端可用提示。

## 当前数据库表结构

### `songs`

```text
id TEXT PRIMARY KEY
title TEXT NOT NULL
artist TEXT NOT NULL
album TEXT NOT NULL
duration REAL NOT NULL DEFAULT 0
cover_url TEXT NOT NULL
file_path TEXT NOT NULL UNIQUE
source TEXT NOT NULL
extension TEXT NOT NULL
file_size INTEGER NOT NULL DEFAULT 0
liked INTEGER NOT NULL DEFAULT 0
play_count INTEGER NOT NULL DEFAULT 0
added_at TEXT NOT NULL
last_played_at TEXT
metadata_error TEXT
missing INTEGER NOT NULL DEFAULT 0
```

Indexes:

```text
idx_songs_file_path(file_path)
idx_songs_added_at(added_at)
```

### `settings`

```text
key TEXT PRIMARY KEY
value TEXT NOT NULL
updated_at TEXT NOT NULL
```

Known keys:

```text
default_music_folder
playback_state
desktop_settings
appearance_settings
window_state
```

### `playlists`

```text
id TEXT PRIMARY KEY
name TEXT NOT NULL
description TEXT NOT NULL DEFAULT ''
cover_url TEXT NOT NULL
created_at TEXT NOT NULL
updated_at TEXT NOT NULL
```

### `playlist_songs`

```text
playlist_id TEXT NOT NULL
song_id TEXT NOT NULL
added_at TEXT NOT NULL
sort_order INTEGER NOT NULL DEFAULT 0
PRIMARY KEY (playlist_id, song_id)
FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE
FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
```

Indexes:

```text
idx_playlist_songs_playlist_order(playlist_id, sort_order)
idx_playlist_songs_song_id(song_id)
```

## 当前 Tauri Commands 列表

Metadata:

- `parse_audio_metadata`

Library:

- `load_library`
- `save_imported_songs`
- `remove_song_from_library`
- `mark_song_missing`
- `update_song_liked`
- `record_song_played`
- `scan_music_folder`

Settings / playback:

- `load_playback_state`
- `save_playback_state`
- `load_library_settings`
- `set_default_music_folder`
- `clear_default_music_folder`
- `load_appearance_settings`
- `save_appearance_settings`

Playlists:

- `create_playlist`
- `update_playlist`
- `delete_playlist`
- `list_playlists`
- `get_playlist_detail`
- `add_song_to_playlist`
- `remove_song_from_playlist`
- `reorder_playlist_songs`

## 当前关键文件说明

- `src/App.tsx`: 应用入口，加载曲库并挂载主布局。
- `src/store/playerStore.ts`: 核心 Zustand store，包含播放、曲库、扫描、设置、播放列表逻辑。
- `src/components/LibraryPage.tsx`: 曲库主区域，按当前 tab 渲染歌曲/专辑/歌手/喜欢/最近播放/播放列表。
- `src/components/SongsView.tsx`: 歌曲行列表和行级操作。
- `src/components/AddToPlaylistMenu.tsx`: 歌曲行内添加到播放列表菜单。
- `src/components/PlaylistsView.tsx`: 播放列表列表和创建表单。
- `src/components/PlaylistDetailView.tsx`: 播放列表详情、编辑、播放、清空、移除歌曲、删除。
- `src/components/ViewTabs.tsx`: 曲库 tab 入口。
- `src/components/PlayerBar.tsx`: 底部播放器。
- `src/components/QueuePanel.tsx`: 播放队列。
- `src/hooks/useAudioPlayer.ts`: HTMLAudioElement 播放副作用。
- `src-tauri/src/database.rs`: SQLite schema、library/settings/playback/playlists commands。
- `src-tauri/src/metadata.rs`: metadata 解析。
- `src-tauri/src/lib.rs`: Tauri 插件和 command 注册。
- `src-tauri/tauri.conf.json`: Tauri app 配置。
- `docker-compose.yml`: Web/Demo Docker 配置。
- `README.md`: 用户和开发说明。
- `DESKTOP_TESTING.md`: 桌面端验证流程。

## 已知问题

- 当前 `D:\musicplayer` 目录没有 `.git`，无法用 `git status` / `git diff` 追踪变更。
- `npm run dev:desktop` 是长驻命令；自动化验证时需要启动、探活、再停止，不能等待自然退出。
- 在非交互隐藏窗口方式启动 Tauri GUI 时，可能出现 Windows GUI 初始化失败；普通 `tauri dev` 编译链路和 Vite 服务已验证。
- 桌面端播放列表只支持 SQLite `songs` 表里的本地曲库歌曲。Demo/mock 歌曲不在桌面端 SQLite 曲库中，不能持久加入桌面端播放列表；当前 UI/store/Rust 已明确限制并避免外键错误。
- 本轮 Codex in-app browser backend 未发现可用 IAB，Web/Demo UI 验证改用本机 Chrome headless + DevTools Protocol。
- `npm run tauri -- info` 会提示若干 Tauri 包 outdated，这是版本提示，不是当前功能错误。
- `@tauri-apps/plugin-persisted-scope` JS 包未安装；当前项目通过 Rust plugin 注册 persisted-scope。
- Docker build 依赖本机 Docker Desktop Linux engine；`docker compose config` 可在 daemon 未启动时验证配置。

## 最新 Playlists 验证记录

验证时间：2026-05-01。

桌面端 SQLite 数据层验证：

- 数据库：`C:\Users\Lan\AppData\Roaming\com.luma.musicplayer\library.sqlite3`。
- 使用 `codex-playlist-verify-*` 临时播放列表验证，验证完成后已清理。
- 创建播放列表成功。
- 添加本地歌曲 `scan root one` 成功。
- 重复添加同一首本地歌曲后关联数仍为 `1`。
- 尝试把 Demo 歌曲 `fading-light` 写入桌面端 `playlist_songs` 被 SQLite 外键拒绝；这是预期限制。
- 播放列表详情可包含 missing 本地歌曲；模拟播放队列过滤后只包含非 missing 歌曲。
- 从播放列表移除歌曲成功。
- 删除播放列表后 `playlist_songs` 关联为 `0`。
- 删除播放列表前后 `songs` 表记录数保持 `4 -> 4`，真实音乐文件仍存在。
- 关闭并重新打开 SQLite connection 后临时播放列表仍存在，确认持久化存储路径有效。

桌面端启动验证：

- `npm run dev:desktop` 在自动化后台验证中确认 Vite `http://localhost:1420` ready。
- Rust/Tauri dev profile 编译完成。
- 隐藏后台方式启动 GUI 进程返回 `STATUS_DLL_INIT_FAILED`；这是当前验证环境拉起 GUI 的限制，不是 Rust 编译失败。

Web/Demo fallback 验证：

- `npm run dev:web -- --port 1421` ready。
- 使用 Chrome headless + DevTools Protocol 完成 UI 验证。
- `window.__TAURI_INTERNALS__` 为 false。
- 创建 Web fallback 播放列表成功。
- 添加 Demo 歌曲 `doll` 成功。
- 重复添加 `doll` 后 localStorage 关联数仍为 `1`。
- 播放播放列表后 footer 当前歌曲为 `Doll`。
- 从播放列表移除歌曲后关联数为 `0`。
- 删除播放列表后 localStorage 播放列表数为 `0`。

## 下一阶段建议

- 先补端到端手工验证记录：真实桌面端创建播放列表、添加歌曲、重启恢复、播放、删除。
- 再考虑播放列表拖拽排序 UI，复用已有 `reorder_playlist_songs` command。
- 若继续扩大功能，优先拆小任务，避免改动 `playerStore.ts` 时同时重构 UI。
- 若要做打包交付，单独建立 Windows build 验证任务。
- 若要修复编码或文案问题，应作为独立文案清理任务，不要夹在功能开发里。
## Settings phase checkpoint

Last updated: 2026-05-01

Current stage:

- Settings page enhancement is implemented as a focused phase.
- No iOS, lyrics, system tray, Windows packaging, or broad UI redesign work is included.

Implemented Settings scope:

- New `SettingsPage.tsx`.
- Settings entry in `Sidebar` and the header settings button.
- Library section with default folder display, choose/rescan/clear actions, missing-file recheck, and stats.
- Playback section with volume, playback mode, restore queue/progress toggles, clear queue, and clear recent plays.
- Appearance section with dark theme active and future light/system/accent placeholders.
- Desktop section with Tauri runtime state, app data directory, SQLite database path, and desktop/Web limits.
- Data section with JSON export and two-step reset confirmation.
- About section with version, stack, and data boundary notes.

New Tauri commands:

- `get_app_data_info`
- `get_library_stats`
- `clear_recently_played`
- `reset_library`
- `export_library_json`

New Zustand state/actions:

- `libraryStats`
- `appDataInfo`
- `settingsError`
- `restorePlaybackQueue`
- `restorePlaybackProgress`
- `loadLibraryStats()`
- `loadAppDataInfo()`
- `resetLibrary()`
- `clearRecentlyPlayed()`
- `exportLibraryJson()`
- `setRestorePlaybackQueue()`
- `setRestorePlaybackProgress()`

Data safety boundary:

- Desktop reset clears only SQLite records in `songs`, `playlists`, `playlist_songs`, and `settings.playback_state`.
- Desktop reset does not delete user music files.
- The default music folder setting is preserved by the Rust reset command.
- Web/Demo reset clears only localStorage fallback keys used by this app.

Architecture notes:

- React owns the Settings UI.
- Zustand owns settings state and decides desktop vs Web fallback through `isTauri()`.
- Rust commands provide desktop-only SQLite/app data operations.
- SQLite stores local songs, settings, playback state, playlists, and playlist song links.
- Web/Demo mode computes stats from in-memory mock songs plus localStorage playlists, and does not call Tauri APIs.

Key files added or changed:

- `src/components/SettingsPage.tsx`
- `src/components/Sidebar.tsx`
- `src/components/Header.tsx`
- `src/App.tsx`
- `src/store/playerStore.ts`
- `src-tauri/src/database.rs`
- `src-tauri/src/lib.rs`
- `README.md`
- `DESKTOP_TESTING.md`

Known caveat:

- `reset_library` is intentionally destructive to SQLite library records. Verification against the user's real database should be done only with explicit manual confirmation or a disposable database copy.

## Settings verification record

Verified on: 2026-05-01

Build and command checks:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed, with existing Tauri package outdated notices only.
- `docker compose config`: passed.

Runtime checks:

- `npm run dev:web -- --port 1421`: Vite ready on port 1421.
- Web/Demo Settings opened from the header settings button.
- Web/Demo mode did not expose `window.__TAURI_INTERNALS__`.
- Web/Demo folder scanning controls were disabled and showed desktop-only limits.
- Web/Demo export returned JSON with songs, playlists, playlist song links, and settings.
- Web/Demo reset required two clicks and cleared the app localStorage fallback keys.
- `npm run dev:desktop`: Vite ready on port 1420, Tauri dev profile compiled, SQLite initialized, and local library loaded.
- Desktop SQLite read confirmed default folder, local song count, missing count, playlist count, and total duration.

Small fix made during verification:

- Web/Demo reset originally cleared localStorage but playback state was immediately recreated by the audio hook.
- `resetLibrary()` now clears the queue and playback state after reset, so `luma-music-player.playback-state` remains cleared.

## Windows native desktop phase checkpoint

Last updated: 2026-05-02

Current stage:

- Windows native desktop experience enhancement is implemented as a focused phase.
- Scope includes system tray, close-to-tray, tray menu basic controls, window state memory, and Settings Desktop switches.
- No iOS, lyrics, Windows installer packaging, cloud sync, or broad UI redesign work is included.

Implemented desktop scope:

- Tauri system tray icon created from Rust.
- Tray menu entries: `Show / Hide Window`, `Play / Pause`, `Next`, `Previous`, `Rescan Library`, `Settings`, and `Quit`.
- Single-click or double-click on the tray icon shows the main window.
- `Quit` marks the app as quitting and exits the process.
- Close-window behavior follows `desktop_settings.closeToTray`.
- Window size, position, and maximized state are saved to SQLite and restored at startup.
- Main window starts hidden in Tauri config, then Rust restores bounds and shows it to reduce startup flicker.
- Settings > Desktop now controls close-to-tray, tray icon visibility, and window-state memory.
- Turning off the tray icon also disables close-to-tray to avoid hiding the app with no restore path.

New SQLite settings keys:

```text
desktop_settings
window_state
```

Desktop settings JSON:

```json
{
  "closeToTray": true,
  "showTrayIcon": true,
  "rememberWindowState": true
}
```

Window state JSON:

```json
{
  "x": 100,
  "y": 100,
  "width": 1240,
  "height": 820,
  "maximized": false
}
```

New Tauri commands:

- `load_desktop_settings`
- `update_desktop_settings`

New key files:

- `src-tauri/src/desktop.rs`: tray creation, tray menu handling, close-to-tray, window state save/restore, desktop settings commands.
- `src-tauri/src/database.rs`: structured desktop settings and window state helpers stored in the existing `settings` table.
- `src/App.tsx`: frontend Tauri event listeners for tray playback/settings/rescan events.
- `src/components/SettingsPage.tsx`: Desktop section switches.
- `src/store/playerStore.ts`: `desktopSettings`, `loadDesktopSettings()`, and `updateDesktopSettings()`.

Web/Demo boundary:

- Web/Demo mode does not call the new Tauri commands.
- Web/Demo mode does not create tray icons or persist window state.
- Settings Desktop controls are disabled outside Tauri.

Known issues and limits:

- Startup auto-launch remains a disabled `Coming soon` UI placeholder.
- Tray playback controls depend on the already-mounted frontend event listeners and reuse existing player actions.
- `Rescan Library` from the tray only does useful work when a default music folder is already saved.
- Window state is restored from saved coordinates without multi-monitor bounds correction; if a display layout changes drastically, users may need to delete `settings.window_state` from SQLite.

Verification record:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `cargo check --no-default-features`: passed.
- `npm run tauri -- info`: passed, with existing outdated package notices only.
- `npm run dev:web -- --port 1421`: Vite ready on port 1421 and returned HTTP 200.
- `docker compose config`: passed.
- `npm run dev:desktop`: Vite started on port 1420; hidden automation launch still hit the known Windows `STATUS_DLL_INIT_FAILED` environment issue.
- Direct desktop runtime check with Vite plus `cargo run --no-default-features --color never --`: app compiled, launched, initialized SQLite, loaded 4 local songs, and stayed running until stopped.

Reset safety verification:

- The live user SQLite library was not reset automatically.
- A disposable SQLite database plus sentinel audio file verified the reset SQL clears library records without deleting files.

## Windows release preparation checkpoint

Last updated: 2026-05-02

Current stage:

- The project is in Windows release preparation for version `0.1.0`.
- Scope is limited to app metadata, icon assets, Windows installer configuration, release build validation, and release documentation.
- No iOS, lyrics, cloud sync, new feature expansion, or broad UI redesign work is included.

Release metadata:

- Product name: `Luma Music Player`
- Version: `0.1.0`
- Bundle identifier: `com.luma.musicplayer`
- Publisher: `Luma Music Player`
- Description: local music player built with Tauri
- Windows bundle target: NSIS only
- Code signing: not configured

Packaging configuration:

- `src-tauri/tauri.conf.json` now references generated project icons.
- NSIS uses current-user install mode.
- WebView2 install mode uses the silent download bootstrapper.
- MSI/WiX is not enabled in this release pass.

Icon assets:

- `scripts/generate-icons.py` generates original app icon artwork.
- Generated files live under `src-tauri/icons/`.
- The icon uses a dark rounded-square base, a red/pink record shape, and a music-note mark.
- No Apple logo or Apple official artwork is used.

Release documentation:

- `RELEASE.md` records Windows requirements, build commands, installer output location, install test steps, uninstall safety checks, WebView2 behavior, and known limits.
- `README.md` includes the Windows installer build command and output path.

Data safety boundary:

- Release build and installer work must not delete or reset `%APPDATA%\com.luma.musicplayer\library.sqlite3`.
- Uninstall testing must confirm real user music files remain untouched.
- Generated build outputs under `src-tauri/target/` are ignored by Git and should not be committed.

Known release limits:

- Windows SmartScreen may warn because code signing is not configured.
- Offline WebView2 installation is not bundled; first install on a machine without WebView2 requires internet access.
- Startup auto-launch remains a disabled placeholder.
- Manual installed-app smoke testing is still required after each release build.

Release verification record:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `docker compose config`: passed.
- `npm run tauri build`: passed after Tauri's NSIS helper files were cached locally.
- Generated installer: `D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.0_x64-setup.exe`.
- Installer size: 36,520,978 bytes.
- Installer SHA256: `514CF122698CECA1A56FD2923331834434FD8711B76E0CF469D7455ADB355D32`.
- Authenticode status: `NotSigned`.
- Silent install smoke test to `D:\musicplayer\.codex-release-install`: passed.
- Installed executable started successfully.
- Silent uninstall smoke test: passed.
- The Codex temporary install directory was removed after uninstall.
- Existing `%APPDATA%\com.luma.musicplayer\library.sqlite3` remained present.

## v0.1.0 stability polish checkpoint

Last updated: 2026-05-02

Current stage:

- The project is in v0.1.0 stability testing and experience polish.
- Scope is limited to bug fixes, empty states, clearer errors, confirmation wording, disabled states, and documentation.
- No lyrics, iOS, cloud sync, auto-update, code signing, or large UI redesign work is included.

Polish completed:

- Source UI text was normalized to readable English for visible labels, empty states, playback messages, scan/import feedback, and legacy unused components.
- Remaining non-ASCII source UI separators were replaced with ASCII separators to avoid terminal/codepage display issues.
- Queue empty state remains visible instead of disappearing when no song is selected.
- Player bar shows a disabled empty state when no song is selected.
- Missing songs clearly state that the file is missing or permission expired.
- Import feedback now distinguishes imported files, duplicate skips, unsupported files, and metadata fallback.
- Scan progress labels now show total files, processed count, imported count, duplicates, metadata fallback, and missing/no-access counts.
- Playlist deletion and playlist clearing require confirmation and state that real music files are not deleted.
- Local library record removal requires confirmation and states that the real file is not deleted.
- Settings reset keeps the existing two-step confirmation and clarifies that real music files are not deleted.
- Coming-soon Settings controls use disabled styling and a not-allowed cursor.

Verification record:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed and regenerated the NSIS installer.
- `docker compose config`: passed.
- Silent install smoke test to `D:\musicplayer\.codex-release-install`: passed.
- Installed app executable started successfully.
- Installed executable product name/file description: `Luma Music Player`.
- Installed executable version: `0.1.0`.
- Silent uninstall smoke test: passed.
- No temporary install process or uninstall registry entry remained after cleanup.
- Existing `%APPDATA%\com.luma.musicplayer\library.sqlite3` remained present.

Previous v0.1.0 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.0_x64-setup.exe
```

Current installer SHA256:

```text
A0F63DAEB7AE5F4CDDC6BEF65EB3A16B8DA6C437B6DCD3BD3B81FD639FB0774F
```

Known remaining issues:

- Installer is still unsigned, so Windows SmartScreen may warn.
- `npm run tauri -- info` reports Tauri packages as outdated; this is not treated as a v0.1.1 blocker.
- `@tauri-apps/plugin-persisted-scope` JavaScript package is not installed; the project currently relies on the Rust persisted-scope plugin.
- Full tray visual interaction still needs manual desktop verification in a visible Windows session.

## Large library performance checkpoint

Last updated: 2026-05-04

Current stage:

- The project is closing a focused large-library performance and reliability patch release.
- This is the `v0.3.2` patch release.
- Scope is limited to performance optimization, reliability hardening, and small fixes.
- Version metadata is `0.3.2`.
- No online lyrics, automatic lyric downloads, lyric scraping, iOS, cloud sync, auto-update, code signing, or new feature development is included.

Performance changes completed:

- Added a small internal `useVirtualList` hook.
- `SongsView` virtualizes rows only when the list is large, preserving the existing row UI for normal libraries.
- `QueuePanel` virtualizes large queues and keeps the current queue controls unchanged.
- `LibraryPage` avoids sorting/grouping data for inactive views.
- `LibraryPage` no longer sorts the full song list before Albums/Artists aggregation.
- Search/filter/sort results remain memoized with `useMemo`.
- `librarySorting.ts` precomputes sort keys and reuses an `Intl.Collator`.
- `libraryGrouping.ts` tracks album/artist counts, durations, newest dates, and primary artists during grouped passes.
- `useVirtualList` throttles scroll state updates to animation frames and clamps visible indexes after large result-count changes.
- Web/Demo playlist detail and playback queue restore use maps instead of repeated linear searches.
- Folder scan progress events are throttled to reduce UI event pressure during large scans.
- Import duplicate checks use a single existing-file-path set instead of one SQLite query per file.

SQLite changes:

- New indexes are added with `CREATE INDEX IF NOT EXISTS`, so existing user databases migrate in place.
- Existing SQLite table structures are unchanged; this pass only adds compatible indexes.
- No tables are dropped or recreated.
- No user data is cleared.
- No real music or `.lrc` files are touched.

Added indexes:

```text
idx_songs_source(source)
idx_songs_missing(missing)
idx_songs_liked(liked)
idx_songs_last_played_at(last_played_at)
idx_songs_source_missing(source, missing)
idx_songs_added_at_title(added_at, title COLLATE NOCASE)
idx_lyrics_song_id(song_id)
idx_playlist_songs_playlist_order(playlist_id, sort_order)
idx_playlist_songs_playlist_order_added(playlist_id, sort_order, added_at)
idx_playlist_songs_song_id(song_id)
idx_playlists_updated_at(updated_at)
```

Reliability notes:

- Folder scanning already runs through Tauri `spawn_blocking`; the UI receives throttled progress updates.
- Corrupt supported audio files still import with fallback metadata and a metadata error.
- Missing or inaccessible local files remain represented by the existing `missing` flag.
- Reset/delete operations still affect SQLite records only and do not delete real audio files.

Known limits:

- Startup still loads all SQLite song rows into memory.
- Lyrics are loaded lazily for the current song and are not loaded in bulk during normal startup.
- Metadata parsing remains sequential and depends on disk speed/file health.
- Virtualized rows use fixed row height estimates to avoid a larger UI rewrite.

Next performance suggestions:

- Add repeatable benchmark fixtures for 1k/5k/10k mock-song UI checks.
- Consider paged SQLite commands only if real libraries grow beyond several thousand songs.
- Add automated UI performance smoke tests around search, sort, grouping, and queue scrolling.

Current v0.3.2 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.2_x64-setup.exe
Size: 36,553,375 bytes
SHA256: BB95111AEA43B678814780B18617F6A025EFCD6171396542069256826AD6D46B
Signature: NotSigned
```

Verification record - 2026-05-04:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check --manifest-path src-tauri/Cargo.toml`: passed.
- `cargo test`: passed, 4 tests.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.2_x64-setup.exe`.
- `npm run dev:web -- --port 1421`: short HTTP probe passed on port 1421, then the dev server was stopped.
- `docker compose config`: passed.
- `npm run tauri -- info`: previously timed out without output in this shell; the release build chain passed and this remains an environment-probe issue.

## v0.1.1 release closure checkpoint

Last updated: 2026-05-03

Current stage:

- The current release target is `0.1.1`.
- `0.1.1` is a performance and stability optimization release.
- No new product features, dependency upgrades, UI redesign, lyrics, iOS, cloud sync, auto-update, or code signing are included.

Version metadata:

- `package.json`: `0.1.1`
- `src-tauri/Cargo.toml`: `0.1.1`
- `src-tauri/tauri.conf.json`: `0.1.1`
- Expected NSIS installer: `Luma Music Player_0.1.1_x64-setup.exe`

Release contents:

- Large Songs lists use the lightweight internal virtual list.
- Large QueuePanel queues use the same virtual list approach.
- Search, sorting, grouping, playlist fallback lookup, and playback queue restore have lower repeated-computation cost.
- SQLite adds compatible indexes with `CREATE INDEX IF NOT EXISTS`.

Upgrade safety from `0.1.0`:

- Existing SQLite rows are preserved.
- New indexes are created in place.
- Real music files are not deleted, moved, or rewritten.
- The installer remains unsigned.

Current v0.1.1 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.1_x64-setup.exe
Size: 36,532,762 bytes
SHA256: F9CD0A151C848EFAADAA8BC30608C6D17CCFAE1EACA4ADE4CD0FACF1C9E5909F
Signature: NotSigned
```

v0.1.1 verification record:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed and produced `Luma Music Player_0.1.1_x64-setup.exe`.
- `docker compose config`: passed.

## v0.1.2 hotfix release checkpoint

Last updated: 2026-05-03

Current stage:

- The current release target is `0.1.2`.
- `0.1.2` is a focused playback-queue hotfix for the v0.1.1 desktop release.
- No new product features, dependency upgrades, UI redesign, SQLite schema changes, lyrics, iOS, cloud sync, auto-update, or code signing are included.

Version metadata:

- `package.json`: `0.1.2`
- `package-lock.json`: `0.1.2`
- `src-tauri/Cargo.toml`: `0.1.2`
- `src-tauri/Cargo.lock`: `0.1.2` for the app package
- `src-tauri/tauri.conf.json`: `0.1.2`
- Expected NSIS installer: `Luma Music Player_0.1.2_x64-setup.exe`

Fix included:

- PlayerBar `Next` and `Previous` now navigate through the correct queue instead of appearing stuck when a song was started from a one-song queue.
- Songs started from Songs, Playlist detail, Album detail, and Artist detail initialize playback from the current view context.
- Queue navigation skips missing songs.
- Tray `Next` and `Previous` share the same fixed store actions.

Data safety:

- No SQLite schema changes were made for v0.1.2.
- Existing SQLite data is preserved.
- Real music files are not deleted, moved, or rewritten.

Current v0.1.2 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.2_x64-setup.exe
Size: 36,531,716 bytes
SHA256: E10751F0542E89C99BBEE07225655B388973CCAFEE4CD7557E189BCE2861D862
Signature: NotSigned
```

v0.1.2 verification record:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed and produced `Luma Music Player_0.1.2_x64-setup.exe`.
- `docker compose config`: passed.

## Now Playing and lyrics UI checkpoint

Last updated: 2026-05-03

Current stage:

- The project is implementing a Now Playing full-screen overlay and lyrics display area.
- Scope is limited to frontend UI and existing playback-store integration.
- No version bump, installer rebuild, SQLite schema change, lyric API, lyric scraping, iOS, cloud sync, code signing, auto-update, or large playback-logic rewrite is included.

Implemented:

- `NowPlayingOverlay.tsx`: full-screen dark immersive overlay with cover-based blurred background, large cover art, current song info, close button, and `Esc` close.
- `NowPlayingControls.tsx`: full controls that reuse existing `playerStore` actions for play/pause, previous, next, playback mode, seek, volume, mute, and like/unlike.
- `LyricsPanel.tsx`: Lyrics area with no-lyrics empty state and plain-text lyric display if `lyricsText` is provided in the future.
- `PlayerBar.tsx`: bottom current-song area opens Now Playing when a song is selected.
- `App.tsx`: manages `nowPlayingOpen` UI state and renders the overlay.
- `types/music.ts`: reserves optional `lyricsText` and `lyricsSource` fields.

Data and compatibility:

- No SQLite schema changes were made.
- Existing songs, playlists, settings, queue state, and real music files are preserved.
- Lyrics are not persisted yet.
- Web/Demo mode uses the same frontend overlay and does not call SQLite or Tauri APIs.

Known limits:

- Automatic lyrics download is not supported.
- Online lyric APIs and scraping are intentionally out of scope.
- Synced LRC timing is not implemented yet.
- Future work should support manual `.lrc` import and synced lyric display without disrupting the existing playback queue.

## v0.2.0 release build checkpoint

Last updated: 2026-05-03

Current stage:

- The current release target is `0.2.0`.
- `0.2.0` packages the completed Now Playing overlay and Lyrics UI reservation.
- Scope is limited to version metadata, release documentation, validation, and NSIS installer build.
- No new feature development, dependency upgrades, SQLite schema changes, database reset, real music file deletion, iOS, cloud sync, code signing, or auto-update are included.

Version metadata:

- `package.json`: `0.2.0`
- `package-lock.json`: `0.2.0`
- `src-tauri/Cargo.toml`: `0.2.0`
- `src-tauri/Cargo.lock`: `0.2.0` for the app package
- `src-tauri/tauri.conf.json`: `0.2.0`
- Expected NSIS installer: `Luma Music Player_0.2.0_x64-setup.exe`

Release contents:

- Now Playing full-screen overlay opens from the PlayerBar current-song area.
- Large cover art, current-song metadata, liked state, and missing-file state are shown in the overlay.
- Now Playing controls reuse existing `playerStore` playback actions.
- Lyrics panel provides a no-lyrics empty state and frontend-only `lyricsText` / `lyricsSource` reservation.

Lyrics limits:

- Automatic lyric downloads are not supported.
- Online lyric APIs and lyric scraping are not supported.
- Synced LRC timing is not implemented.
- Manual `.lrc` import and synced lyric display remain future work.

Data safety:

- No SQLite schema changes were made for v0.2.0.
- Existing SQLite data is preserved.
- Real music files are not deleted, moved, or rewritten.

Current v0.2.0 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.2.0_x64-setup.exe
Size: 36,528,371 bytes
SHA256: 80A2D7A1C7D04CA31E7CE3974B91DDB58931298439C563755B579BCFDBEE51A4
Signature: NotSigned
```

v0.2.0 verification record:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed and produced `Luma Music Player_0.2.0_x64-setup.exe`.
- `docker compose config`: passed.

## Manual .lrc lyrics checkpoint

Last updated: 2026-05-03

Current stage:

- The project is implementing local manual `.lrc` import and Now Playing synced lyrics after the stable `0.2.0` release.
- No version bump, installer rebuild, online lyric API, automatic lyric download, lyric scraping, iOS, cloud sync, code signing, auto-update, or broad UI refactor is included.

Implemented:

- `LyricsPanel.tsx` now has `Import .lrc lyrics`, `Clear lyrics`, lyrics source display, timed lyric rendering, current-line highlighting, and current-line auto-scroll.
- `playerStore.ts` now owns `currentLyrics`, `lyricsLoading`, `lyricsError`, `loadLyricsForSong(songId)`, `importLyricsForCurrentSong()`, and `clearLyricsForCurrentSong()`.
- Desktop import uses Tauri dialog filtering for `.lrc` files, then calls Rust to read, parse, and persist lyrics.
- Web/Demo import uses a browser file picker and stores lyrics in `localStorage` under `luma-music-player.lyrics`.
- Desktop demo songs show `Lyrics for demo songs are not persisted in desktop mode` and do not call SQLite lyrics commands.
- `src/utils/lrc.ts` parses `[mm:ss]`, `[mm:ss.xx]`, `[mm:ss.xxx]`, and repeated timestamps on one line.
- Metadata tags `[ti:...]`, `[ar:...]`, `[al:...]`, `[by:...]`, and `[offset:...]` are ignored.
- LRC files with no timed lines show `No timed lyrics found` and can still display plain text.

SQLite changes:

- New table `lyrics`:

```text
id TEXT PRIMARY KEY
song_id TEXT NOT NULL
source TEXT NOT NULL
file_path TEXT
raw_text TEXT NOT NULL
parsed_json TEXT NOT NULL
created_at TEXT NOT NULL
updated_at TEXT NOT NULL
FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
```

- New unique index:

```text
idx_lyrics_song_id(song_id)
```

Compatibility:

- Migration uses `CREATE TABLE IF NOT EXISTS` and `CREATE UNIQUE INDEX IF NOT EXISTS`.
- Existing `songs`, `playlists`, `playlist_songs`, `settings`, and playback state are not dropped or rewritten.
- Re-importing lyrics updates the one existing lyrics row for that song.
- Clearing lyrics deletes only the SQLite lyrics row and does not delete the real `.lrc` file.
- Imported desktop lyrics keep working after restart and after the original `.lrc` file is moved or deleted because `raw_text` and `parsed_json` are saved.

New Tauri commands:

- `import_lrc_lyrics(songId, filePath)`
- `get_song_lyrics(songId)`
- `clear_song_lyrics(songId)`

Verification record:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `cargo test parses -- --nocapture`: passed for the timed LRC parser test plus existing metadata parser test.
- `cargo test ignores_metadata_and_no_timed_text -- --nocapture`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run dev:desktop`: short start passed; Vite returned HTTP 200 on port 1420, Rust compiled, SQLite initialized, and the process stayed running until stopped.
- `npm run dev:web -- --port 1421`: short start passed and returned HTTP 200.
- Web/Demo headless smoke: passed. Verified no Tauri runtime, no-lyrics empty state, timed lyric rendering, seek-driven highlight jump, localStorage clear, plain-text/no-timed fallback, and lyrics switching on Next.
- `docker compose config`: passed.
- SQLite in-memory upsert check for `lyrics.song_id`: passed.

## v0.3.0 release build checkpoint

Last updated: 2026-05-03

Current stage:

- The current release target is `0.3.0`.
- `0.3.0` packages manual `.lrc` import and Now Playing synced lyrics after desktop verification.
- Scope is limited to version metadata, release documentation, validation, and NSIS installer build.
- No new feature development, dependency upgrades, broad UI redesign, database reset, real music file deletion, real `.lrc` file deletion, iOS, cloud sync, code signing, or auto-update is included.

Version metadata:

- `package.json`: `0.3.0`
- `package-lock.json`: `0.3.0`
- `src-tauri/Cargo.toml`: `0.3.0`
- `src-tauri/Cargo.lock`: `0.3.0` for the app package
- `src-tauri/tauri.conf.json`: `0.3.0`
- Expected NSIS installer: `Luma Music Player_0.3.0_x64-setup.exe`

Release contents:

- Manual `.lrc` import from the Now Playing Lyrics panel.
- Synced lyric highlighting based on playback progress.
- Lyrics highlight jumps after seeking.
- Next/Previous loads lyrics for the new current song.
- `Clear lyrics` deletes only the SQLite lyrics record, not the real `.lrc` file.
- Imported lyrics persist after restart and after the original `.lrc` file is moved or deleted.
- Web/Demo mode uses `localStorage` and does not call Tauri or SQLite APIs.

Lyrics limits:

- Online lyric APIs are not supported.
- Automatic lyric downloads are not supported.
- Lyric scraping is not supported.

Data safety:

- The existing `songs`, `playlists`, `playlist_songs`, and `settings` table structures are unchanged.
- The `lyrics` table migration is preserved.
- Existing SQLite data is preserved.
- Real music files and real `.lrc` files are not deleted, moved, or rewritten.

Current v0.3.0 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.0_x64-setup.exe
Size: 36,551,812 bytes
SHA256: ECF12B8995217781C33B33E090B303203A928CE6704CA30CC27C0103CB8FA0C5
Signature: NotSigned
```

v0.3.0 verification record:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.0_x64-setup.exe`.
- `docker compose config`: passed.
- Release executable version metadata reports product/file version `0.3.0`.

## v0.3.1 hotfix release checkpoint

Last updated: 2026-05-03

Current stage:

- The current release target is `0.3.1`.
- `0.3.1` is a hotfix for the Next/Previous playback resume issue found after v0.3.0.
- Scope is limited to the already verified playback bug fix, version metadata, release documentation, validation, and NSIS installer build.
- No new feature development, dependency upgrades, UI changes, SQLite schema changes, database reset, real music file deletion, real `.lrc` file deletion, code signing, or auto-update is included.

Version metadata:

- `package.json`: `0.3.1`
- `package-lock.json`: `0.3.1`
- `src-tauri/Cargo.toml`: `0.3.1`
- `src-tauri/Cargo.lock`: `0.3.1` for the app package
- `src-tauri/tauri.conf.json`: `0.3.1`
- Expected NSIS installer: `Luma Music Player_0.3.1_x64-setup.exe`

Hotfix contents:

- Fixes a playback issue where Next/Previous could switch the UI to a new song while the audio sometimes did not automatically start.
- Keeps autoplay after track switch only when playback was active before the switch.
- Keeps paused track switching non-autoplaying.
- Keeps PlayerBar, Now Playing, progress reset, and lyrics state aligned with the current song.

Lyrics and data safety:

- The v0.3.0 manual `.lrc` import and synced lyrics behavior is unchanged.
- The SQLite `lyrics` table migration is preserved and unchanged.
- Existing `songs`, `playlists`, `playlist_songs`, `settings`, playback state, liked state, recently played data, and lyrics records are preserved.
- Real music files and real `.lrc` files are not deleted, moved, or rewritten.

Current v0.3.1 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.1_x64-setup.exe
Size: 36,552,457 bytes
SHA256: 522514002A51ED44F1CE4472B9371DFA0E5FBC26F42D525E74A27A3BFA086E4D
Signature: NotSigned
```

v0.3.1 verification record:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.1_x64-setup.exe`.
- `docker compose config`: passed.
- Release executable version metadata reports product/file version `0.3.1`.
