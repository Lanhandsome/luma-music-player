# Luma Music Player

Current release: `v0.3.7` lyrics UX patch.

## v0.3.7 Lyrics UX Patch

- Optimizes the Now Playing right-side LyricsPanel synchronized lyrics experience.
- Keeps the current lyric line near the visual center of the fixed-height lyrics window.
- Makes the current lyric line clearly highlighted with stronger text, accent styling, and a subtle indicator.
- Weakens non-current lyric lines so the current line is easier to scan.
- Pauses automatic lyric following when the user manually scrolls.
- Adds `Back to current line` to recenter the active lyric and restore automatic following.
- Does not change manual `.lrc` import, SQLite `lyrics` data structure, playback, queue, scan/import, playlist logic, dependencies, code signing, or auto-update behavior.

## v0.3.6 Appearance Patch

- Settings > Appearance supports Dark, Light, and System themes.
- Accent color presets: rose, violet, blue, emerald, and amber.
- Desktop mode persists appearance settings in the existing SQLite `settings` table as `appearance_settings`.
- Web/Demo mode persists appearance settings with the `localStorage` fallback key `luma-music-player.appearance`.
- This patch does not change SQLite table structures, playback logic, lyrics logic, scan/import logic, playlist logic, dependencies, code signing, auto-update behavior, real music files, or real `.lrc` files.

一个跨平台音乐播放器 MVP。前端使用 React + TypeScript + Vite + Tailwind CSS，状态管理使用 Zustand，桌面端使用 Tauri v2，Web 端可通过 Docker + Nginx 部署。

当前 Windows 桌面端已经支持本地音乐库：手动导入音频文件、扫描音乐文件夹、Rust 侧解析 metadata、SQLite 持久化曲库、missing 状态同步，并通过 `tauri-plugin-persisted-scope` 保证应用重启后仍可访问和播放已授权的本地音乐。

## 功能

- 音乐播放器首页：侧边栏、专辑网格、歌曲列表、播放队列、底部播放控制栏。
- HTMLAudioElement 播放逻辑：播放、暂停、上一首、下一首、进度条、音量、队列。
- 本地音乐导入：选择一个或多个音频文件导入。
- 音乐文件夹扫描：选择文件夹后递归扫描子文件夹，批量导入音乐库。
- 扫描进度：显示总文件数、已处理、成功导入、跳过重复、解析失败、缺失或无权限数量。
- 音乐文件夹设置：保存默认音乐文件夹、重新扫描、清除默认文件夹。
- Rust metadata 解析：读取 `title`、`artist`、`album`、`duration`、`cover`、`extension`、`fileSize`。
- SQLite 本地音乐库：应用重启后本地歌曲仍在音乐库中。
- persisted-scope：持久化 Tauri 文件 / asset scope，修复重启后只有 `filePath` 但无法播放的问题。
- Web / Docker 模式保留 Demo fallback，不调用 Tauri dialog、fs、SQLite command 或 persisted-scope。

## 支持格式

```text
mp3, flac, wav, m4a, aac, ogg
```

metadata fallback 规则：

- `title` 缺失时使用文件名。
- `artist` 缺失时使用 `Unknown Artist`。
- `album` 缺失时使用 `Unknown Album`。
- `cover` 缺失时使用默认本地封面。
- metadata 解析失败时仍会导入，并记录 `metadataError`。
- 不支持的扩展名会在导入或扫描时过滤。

## 开发运行

安装依赖：

```bash
npm install
```

Web 开发：

```bash
npm run dev:web
```

桌面端开发：

```bash
npm run tauri -- info
npm run dev:desktop
```

如果当前终端识别不到 Rust / Cargo，但系统已经安装，可以重新打开终端，或临时刷新 PATH：

```powershell
$env:Path = [Environment]::GetEnvironmentVariable('Path','User') + ';' + [Environment]::GetEnvironmentVariable('Path','Machine')
```

## 文件夹扫描

1. 运行 `npm run dev:desktop`。
2. 点击 Header 的“扫描文件夹”，或在“音乐文件夹”区域点击“设置文件夹”。
3. 选择本地音乐文件夹。
4. Rust 侧会递归扫描子文件夹，解析 metadata，并写入 SQLite。
5. 已存在的 `filePath` 会跳过，不会重复写入。
6. 扫描完成后，该文件夹会保存为默认音乐文件夹。

重新扫描：

- 点击“重新扫描”会使用默认音乐文件夹。
- 如果真实文件被删除，数据库记录会保留，并标记 `missing = true`。
- 如果之前 missing 的文件恢复存在，重新扫描会改回 `missing = false`。
- 从音乐库移除只删除 SQLite 记录，不删除真实文件。

清除默认音乐文件夹：

- 点击“清除默认”只删除 settings 里的默认路径。
- 不删除歌曲记录，也不删除真实音乐文件。

## 本地音乐库位置

Windows 默认 SQLite 位置：

```text
%APPDATA%\com.luma.musicplayer\library.sqlite3
```

本机实测路径：

```text
C:\Users\Lan\AppData\Roaming\com.luma.musicplayer\library.sqlite3
```

同目录还会出现：

```text
.persisted-scope
.persisted-scope-asset
```

`settings` 表保存默认音乐文件夹。`songs` 表保存本地歌曲及 `missing`、`playCount`、`lastPlayedAt` 等状态。
`lyrics` 表保存手动 `.lrc` 绑定，包含 `song_id`、`source`、`file_path`、`raw_text` 和 `parsed_json`。导入后播放不依赖原 `.lrc` 文件继续存在。

为什么需要 persisted-scope：

- Tauri dialog 插件给用户选择的文件或文件夹添加的是运行时 scope。
- 应用重启后，仅保存 `filePath` 不足以继续通过 asset protocol 播放本地文件。
- 当前方案使用 `convertFileSrc(filePath)` 播放本地文件，并依赖 `tauri-plugin-persisted-scope` 在重启后恢复文件 / 文件夹授权。

## 重置本地音乐库

关闭应用后删除 SQLite：

```powershell
Remove-Item "$env:APPDATA\com.luma.musicplayer\library.sqlite3*" -Force
```

如果也要重置本地文件授权 scope：

```powershell
Remove-Item "$env:APPDATA\com.luma.musicplayer\.persisted-scope*" -Force
```

这不会删除用户硬盘上的真实音乐文件。

## 检查与构建

```bash
npm run typecheck
npm run build
cd src-tauri
cargo check
```

桌面端打包：

```bash
npm run build:desktop
```

## Docker 部署

```bash
docker compose up --build -d
```

访问：

```text
http://localhost:8080
```

Docker / Web 模式不启用本地 SQLite 音乐库。点击“导入音乐”或“扫描文件夹”只会显示桌面端可用提示，不会调用 Tauri API。

## 当前验证结果

- `npm run typecheck`：通过。
- `npm run build`：通过。
- `cargo check`：通过。
- `npm run tauri -- info`：通过。
- `npm run dev:desktop`：通过，桌面窗口正常打开。
- 选择包含 3 首 MP3 的测试文件夹可批量导入。
- 子文件夹中的 MP3 可导入。
- 重复扫描不会重复写入。
- 删除真实文件后重新扫描会显示 missing。
- 恢复真实文件后重新扫描会取消 missing。
- 重启应用后默认音乐文件夹仍会加载，可直接重新扫描。
- 重启后播放扫描导入的本地 MP3 成功，并更新 `playCount` / `lastPlayedAt`。
- `docker compose config`：通过。
- `docker compose build`：未运行成功，原因是当前机器 Docker Desktop Linux engine 未启动，不是项目代码错误。

完整 Windows 验证流程见 [DESKTOP_TESTING.md](./DESKTOP_TESTING.md)。

## 音乐库管理增强

### Liked Songs

- 在 Songs、Albums 专辑详情、Artists 歌手详情、Liked Songs 中，点击歌曲行右侧的爱心按钮可以喜欢 / 取消喜欢歌曲。
- 本地歌曲的 `liked` 状态会写入 SQLite `songs.liked` 字段，应用重启后保持。
- Demo/Web 模式的喜欢状态只在当前浏览器运行时内存中模拟，不要求写入 SQLite。
- Liked Songs 视图支持现有搜索框和排序控件，取消喜欢后会立即从 Liked Songs 中移除。

### Recently Played

- 歌曲实际开始播放成功后会更新 `playCount` 和 `lastPlayedAt`。
- 本地歌曲通过 Tauri command 写入 SQLite；Demo/Web 模式只在内存中更新。
- Recently Played 视图按 `lastPlayedAt` 倒序显示。
- 如果最近播放中的本地歌曲变为 missing，仍会显示缺失状态，点击时不会强制播放。

### 播放模式

底部播放器中间的播放模式按钮会循环切换：

```text
sequence -> repeat_all -> repeat_one -> shuffle
```

- `sequence`：顺序播放，队列最后一首播放结束后停止。
- `repeat_all`：列表循环，最后一首后回到第一首。
- `repeat_one`：单曲循环，当前歌曲结束后从头继续。
- `shuffle`：随机播放，尽量避免连续重复同一首。

播放模式会保存到播放状态，应用重启后恢复。

### 播放队列

- 队列中当前播放歌曲会高亮。
- 点击队列歌曲可以直接播放。
- 每首队列歌曲可以从队列移除。
- 队列右上角的清空按钮会清空后续队列，仅保留当前播放歌曲。
- 歌曲行提供 `Play Next` 和 `Add to Queue` 两个操作。
- 队列中的 missing 歌曲会显示 Missing 状态，不会导致播放器崩溃。

### 播放状态恢复

桌面端优先使用 SQLite `settings.playback_state` 保存：

- 当前歌曲
- 播放队列
- 音量 / 静音
- 播放模式
- 当前播放进度 `currentTime`

Web/Demo 模式使用 `localStorage` 保存同样的播放偏好。应用启动后只恢复状态，不会自动播放；用户点击播放后会从恢复的进度继续。

### 当前阶段验证补充

- Liked Songs、Recently Played、播放模式、队列操作和播放状态恢复已在真实 Tauri Windows 桌面端验证。
- `liked` 写入 SQLite 并在重启后保持。
- `playCount` / `lastPlayedAt` 在真实播放成功后写入 SQLite。
- `settings.playback_state` 已保存并恢复当前歌曲、队列、音量、播放模式和进度。
- Web/Demo 模式继续通过 `isTauri()` 分支跳过 SQLite / Tauri 插件调用。

### Web/Demo Smoke Test

- `npm run dev:web -- --port 1421` loads the demo library outside Tauri.
- `window.__TAURI_INTERNALS__` is absent in Web mode.
- Liked Songs works in memory for demo songs.
- Playback mode switching works in Web mode.
- Playback state is saved to `localStorage`.
- Web mode does not call SQLite, dialog, fs, or persisted-scope commands.

## Playlists 播放列表

Playlists 用于把音乐库中的歌曲组织成自定义列表。桌面端会把播放列表保存到 SQLite；Web/Demo 模式会使用 `localStorage` fallback，方便在浏览器里验证交互。

创建播放列表：

1. 打开 Library 区域的 `Playlists` tab。
2. 在创建表单中输入播放列表名称，可选填写描述。
3. 点击 `Create`。

添加歌曲到播放列表：

1. 先至少创建一个播放列表。
2. 回到 `Songs` tab。
3. 在歌曲行右侧点击播放列表按钮。
4. 如果只有一个播放列表，会直接加入；如果有多个播放列表，会弹出菜单选择目标列表。

播放播放列表：

1. 打开 `Playlists` tab。
2. 点击播放列表卡片的 `Play`，或点击 `Open` 进入详情后点击 `Play`。
3. 播放器会把该播放列表中的可播放歌曲作为当前队列。

删除播放列表：

1. 打开 `Playlists` tab。
2. 在播放列表卡片点击删除按钮，或进入详情后点击 `Delete`。
3. 删除播放列表只删除 SQLite 中的播放列表记录和歌曲关联。

播放列表安全边界：

- 从播放列表移除歌曲不会删除音乐库歌曲记录。
- 删除播放列表不会删除真实音乐文件。
- 从音乐库移除本地歌曲只删除 SQLite 曲库记录，不删除用户硬盘上的真实音乐文件。

## Settings page

The Settings entry is available from the sidebar and the header settings button.

Settings sections:

- Library: shows the default music folder, folder scan/rescan actions, missing-file recheck, and library stats.
- Playback: controls volume, playback mode, restore queue/progress preferences, queue clearing, and recent-play clearing.
- Appearance: keeps the current dark theme and shows lightweight placeholders for future light/system themes and accent colors.
- Desktop: shows whether the app is running inside Tauri, plus the app data directory and SQLite database path.
- Data: exports library JSON and resets local library records.
- About: lists version, stack, and data ownership boundaries.

Data reset safety:

- Desktop reset calls `reset_library` and clears only SQLite `songs`, `lyrics`, `playlists`, `playlist_songs`, and `settings.playback_state`.
- Desktop reset does not delete real music files from the user's disk.
- Web/Demo reset clears the app's localStorage fallback data only.

Export JSON includes `songs`, `lyrics`, `playlists`, `playlistSongs`, and `settings`.

## Windows native desktop experience

The Windows Tauri desktop app now includes the first native desktop integration pass:

- System tray icon with a tray menu.
- Close window to tray, enabled by default.
- Show / Hide Window, Play / Pause, Next, Previous, Rescan Library, Settings, and Quit tray menu entries.
- Tray playback entries emit frontend events and reuse the existing player store actions.
- Quit exits the app for real instead of hiding the window.
- Window size, position, and maximized state are saved to SQLite and restored on startup.

Settings > Desktop includes:

- Close window to tray.
- Show system tray icon.
- Remember window size and position.
- Start at login placeholder, marked coming soon.

Safety notes:

- Closing to tray only hides the main window. Playback state and the app process remain active.
- Disabling the tray icon also disables close-to-tray so the app cannot be hidden without a way back.
- Window state and desktop preferences are stored in the SQLite `settings` table as `window_state` and `desktop_settings`.
- These settings do not delete or move real music files.

Web/Demo mode:

- Does not create a tray icon.
- Does not call tray, window-state, or SQLite/Tauri desktop commands.
- Shows Desktop settings as unavailable placeholders.

## Windows installer build

Current Windows release metadata:

- Product name: `Luma Music Player`
- Version: `0.3.7`
- Bundle identifier: `com.luma.musicplayer`
- Installer target: NSIS 64-bit Windows installer
- Code signing: not configured yet

Build the installer from the repository root:

```bash
npm run typecheck
npm run build
cd src-tauri
cargo check
cd ..
npm run tauri -- info
npm run tauri build
```

The generated installer is written under:

```text
src-tauri/target/release/bundle/nsis/
```

The expected filename pattern is:

```text
Luma Music Player_0.3.7_x64-setup.exe
```

App icon assets are generated from the purple/pink/blue neon moon, vinyl record, and music-note artwork in `src-tauri/icons/source-icon.png`. Regenerate the Windows/Tauri icon set with:

```bash
python scripts/generate-icons.py
```

The installer uses a current-user NSIS install and WebView2 download bootstrapper. Installing, uninstalling, deleting playlists, resetting the SQLite library, or removing songs from the app does not delete real music files from the user's disk.

Release build and installation verification details are in [RELEASE.md](./RELEASE.md).

## v0.1.0 stability polish

The v0.1.0 stability pass focuses on existing behavior only:

- Friendlier empty states for the library, playlists, queue, liked songs, and recently played views.
- Clear import and scan feedback, including duplicate skips and metadata fallback counts.
- Unified playback and missing-file error messages.
- Clear desktop-only wording when demo songs cannot be added to SQLite-backed desktop playlists.
- Confirmation before deleting playlists, clearing playlists, removing local library records, or resetting library data.
- Disabled coming-soon controls in Settings are visually non-interactive.

Previous v0.1.0 local NSIS build:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.0_x64-setup.exe
SHA256: A0F63DAEB7AE5F4CDDC6BEF65EB3A16B8DA6C437B6DCD3BD3B81FD639FB0774F
```

## v0.1.1 Performance Release

Version `0.1.1` is a performance and stability release for larger local libraries. It does not add new product features, does not reset SQLite data, and does not delete real music files.

Upgrade notes from `0.1.0`:

- Existing SQLite data is kept.
- New SQLite indexes are created with `CREATE INDEX IF NOT EXISTS`.
- Real music files on disk are not deleted, moved, or rewritten.
- The Windows installer is still not code signed, so SmartScreen may warn.

Expected v0.1.1 NSIS build:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.1_x64-setup.exe
Size: 36,532,762 bytes
SHA256: F9CD0A151C848EFAADAA8BC30608C6D17CCFAE1EACA4ADE4CD0FACF1C9E5909F
Signature: NotSigned
```

## v0.1.2 Hotfix Release

Version `0.1.2` is a focused playback-queue hotfix. It does not add new features, does not change the SQLite schema, does not reset existing library data, and does not delete real music files.

Fix included:

- Clicking `Next` or `Previous` from the PlayerBar now advances through the correct playback queue.
- Songs started from Songs, Playlists, Album details, or Artist details initialize the queue from that visible context.
- Missing songs are skipped during next/previous queue navigation.
- Tray `Next` and `Previous` reuse the same fixed player-store actions.

Expected v0.1.2 NSIS build:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.2_x64-setup.exe
Size: 36,531,716 bytes
SHA256: E10751F0542E89C99BBEE07225655B388973CCAFEE4CD7557E189BCE2861D862
Signature: NotSigned
```

## Now Playing and Lyrics

The app includes a full-screen Now Playing overlay opened from the current-song area in the bottom player bar.

- Large album artwork with the current song title, artist, album, source, and liked state.
- Full playback controls that reuse the existing player store: play/pause, previous, next, playback mode, progress, volume, mute, and like/unlike.
- `Esc` or the close button returns to the library without interrupting playback.
- Web/Demo mode uses the same frontend store path and does not call Tauri APIs.

Lyrics support is local and manual:

- Open Now Playing, use `Import .lrc lyrics`, and choose a `.lrc` file for the current track.
- The desktop app reads the `.lrc` file, parses timed lines, and saves both `rawText` and `parsedJson` in SQLite.
- Re-importing lyrics for the same song replaces the previous lyrics record.
- `Clear lyrics` removes only the SQLite lyrics binding. It does not delete the real `.lrc` file from disk.
- Imported lyrics keep working after restart and after the original `.lrc` file is moved or deleted, because the raw text is stored in SQLite.
- Supported LRC timings include `[mm:ss]`, `[mm:ss.xx]`, `[mm:ss.xxx]`, and repeated timestamps such as `[00:12.00][00:34.00] repeated lyric`.
- Metadata tags such as `[ti:...]`, `[ar:...]`, `[al:...]`, `[by:...]`, and `[offset:...]` are ignored.
- If a file has no valid timed lines, the panel shows `No timed lyrics found` and can still display plain text.
- Web/Demo mode stores demo lyrics in browser `localStorage` and does not call Tauri, SQLite, dialog, fs, or persisted-scope APIs.
- Desktop demo songs are not written to SQLite lyrics to avoid foreign-key errors.
- Synced lyrics now keep the active line near the visual center, highlight the active line clearly, pause following during manual scrolling, and provide `Back to current line`.
- Automatic lyric downloads, online lyric APIs, and lyric scraping are intentionally not supported.

## v0.2.0 Release

Version `0.2.0` adds the Now Playing overlay and Lyrics UI reservation on top of the v0.1.2 playback-queue hotfix. It does not change the SQLite schema, does not reset existing library data, and does not delete real music files.

Release contents:

- Full-screen Now Playing overlay opened from the current-song area in the PlayerBar.
- Large cover art, current song metadata, liked state, and full playback controls.
- Lyrics panel with no-lyrics empty state and future `lyricsText` / `lyricsSource` data shape.
- No automatic lyric downloads, online lyric APIs, scraping, or synced LRC timing.

Expected v0.2.0 NSIS build:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.2.0_x64-setup.exe
Size: 36,528,371 bytes
SHA256: 80A2D7A1C7D04CA31E7CE3974B91DDB58931298439C563755B579BCFDBEE51A4
Signature: NotSigned
```

## v0.3.0 Release

Version `0.3.0` adds manual `.lrc` lyrics import and synced lyrics in Now Playing. It keeps the v0.2.0 overlay and existing playback queue behavior, and does not reset existing library data or delete real music or `.lrc` files.

Release contents:

- Import `.lrc` lyrics manually from the Now Playing Lyrics panel.
- Store imported lyrics in the SQLite `lyrics` table with `raw_text` and `parsed_json`.
- Highlight the current lyric line based on playback progress and update the highlight after seeking.
- Automatically load lyrics when switching songs with Next/Previous.
- `Clear lyrics` removes only the SQLite lyrics record for that song and does not delete the real `.lrc` file.
- Imported lyrics still display after restart and after the original `.lrc` file is moved or deleted.
- Web/Demo mode uses browser `localStorage` for demo lyrics and does not call Tauri or SQLite APIs.
- Online lyric APIs, automatic lyric download, and lyric scraping are not supported.

SQLite upgrade notes:

- Adds only the compatible `lyrics` table and `idx_lyrics_song_id(song_id)` unique index.
- Existing `songs`, `playlists`, `playlist_songs`, `settings`, liked state, recently played data, and playback state are preserved.
- `lyrics.song_id` references `songs.id` with `ON DELETE CASCADE`.

Expected v0.3.0 NSIS build:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.0_x64-setup.exe
Size: 36,551,812 bytes
SHA256: ECF12B8995217781C33B33E090B303203A928CE6704CA30CC27C0103CB8FA0C5
Signature: NotSigned
```

## v0.3.1 Hotfix Release

Version `0.3.1` is a playback hotfix for the v0.3.0 lyrics release.

Release contents:

- Fixes a high-priority playback issue where Next/Previous could switch the UI to a new song while audio sometimes did not automatically start.
- Keeps Next/Previous behavior tied to the previous playback state: if playback was active before switching songs, the new song resumes automatically; if playback was paused, the song changes without autoplay.
- Preserves the v0.3.0 manual `.lrc` import and Now Playing synced lyrics behavior.
- Does not change the SQLite `lyrics` table structure or any existing `songs`, `playlists`, `playlist_songs`, or `settings` schema.
- Does not add online lyric APIs, automatic lyric downloads, lyric scraping, dependency upgrades, code signing, auto-update, or UI changes.

Expected v0.3.1 NSIS build:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.1_x64-setup.exe
Size: 36,552,457 bytes
SHA256: 522514002A51ED44F1CE4472B9371DFA0E5FBC26F42D525E74A27A3BFA086E4D
Signature: NotSigned
```

## v0.3.2 Patch Release

Version `0.3.2` is a large-library performance patch for the v0.3.1 hotfix release.

Release contents:

- Optimizes Albums and Artists aggregation by grouping filtered songs directly instead of sorting the full library first.
- Optimizes album/artist grouping internals to track counts, durations, latest dates, and primary artists during grouped passes.
- Optimizes virtual list scroll state updates with animation-frame throttling and safer index clamping after large search/filter result changes.
- Adds compatible SQLite indexes for startup song ordering and playlist ordering: `idx_songs_added_at_title` and `idx_playlist_songs_playlist_order_added`.
- Preserves the v0.3.1 Next/Previous playback resume fix and the v0.3.0 manual `.lrc` import and synced lyrics behavior.
- Does not change existing SQLite table structures; only compatible indexes are added with `CREATE INDEX IF NOT EXISTS`.
- Does not add new features, dependency upgrades, code signing, auto-update, online lyric APIs, automatic lyric downloads, or lyric scraping.

Expected v0.3.2 NSIS build:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.2_x64-setup.exe
Size: 36,553,375 bytes
SHA256: BB95111AEA43B678814780B18617F6A025EFCD6171396542069256826AD6D46B
Signature: NotSigned
```

## v0.3.3 Polish Patch Release

Version `0.3.3` is a UI polish patch for the v0.3.2 large-library performance release.

Release contents:

- Unifies card, button, input, notice, hover, selected, disabled, and danger states.
- Polishes Sidebar, Header search, Library, PlayerBar, Now Playing, Lyrics, Playlists, Settings, Queue, loading, error, and empty states.
- Preserves the v0.3.2 large-library performance optimizations.
- Preserves the v0.3.1 Next/Previous playback resume fix.
- Preserves the v0.3.0 manual `.lrc` import and synced lyrics behavior.
- Does not change SQLite schema, playback logic, lyrics logic, queue logic, scan/import logic, playlist logic, dependencies, code signing, or auto-update behavior.

Expected v0.3.3 NSIS build:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.3_x64-setup.exe
Size: 36,607,712 bytes
SHA256: 32526663F5BBD199081BFF31CCEEF21787EE3DD0B88941614EF160D8246F39F3
Signature: NotSigned
```

## v0.3.4 Icon Refresh Patch Release

Version `0.3.4` is an app icon refresh patch for the v0.3.3 UI polish release.

Release contents:

- Replaces the app icon with the purple/pink/blue neon moon, vinyl record, and music-note artwork.
- Keeps the icon generation path reproducible through `scripts/generate-icons.py` and `src-tauri/icons/source-icon.png`.
- Preserves the v0.3.3 UI polish.
- Preserves the v0.3.2 large-library performance optimizations.
- Preserves the v0.3.1 Next/Previous playback resume fix and v0.3.0 manual `.lrc` lyrics behavior.
- Does not change SQLite schema, playback logic, lyrics logic, queue logic, scan/import logic, playlist logic, dependencies, code signing, or auto-update behavior.

Expected v0.3.4 NSIS build:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.4_x64-setup.exe
Size: 36,608,394 bytes
SHA256: 221A0A0FA5D9DA09C55FBE40328212C854B684DA9A14E1B2D44B1FE9961A0454
Signature: NotSigned
```

## v0.3.7 Lyrics UX Patch Release

Version `0.3.7` is a lyrics UX patch for the Now Playing right-side LyricsPanel.

Release contents:

- Keeps the current timed lyric line near the visual center of the fixed-height lyrics window.
- Makes the active lyric line more obvious with stronger text, accent styling, and a subtle indicator.
- Weakens non-current lyric lines.
- Pauses automatic lyric following when the user manually scrolls the lyrics.
- Adds `Back to current line` to restore automatic following and recenter the active lyric.
- Preserves manual `.lrc` import, SQLite `lyrics` data structure, playback, queue, scan/import, and playlist logic.
- Does not change SQLite schema, dependencies, code signing, auto-update behavior, real music files, or real `.lrc` files.

Current v0.3.7 NSIS build:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.7_x64-setup.exe
Size: 36,614,903 bytes
SHA256: D1EC1E93C3691D5B7E2F951E326CC835485D392922F1C58780222F9D654BC19C
Signature: NotSigned
```

## Release And Installer Notes

Current stable release: `v0.3.7`.

Release records and publishing helpers:

- [CHANGELOG.md](./CHANGELOG.md) records the version history from v0.1.0 through v0.3.7.
- [RELEASE.md](./RELEASE.md) keeps detailed release build notes and artifact records.
- [RELEASE_CHECKLIST.md](./RELEASE_CHECKLIST.md) lists the required validation, manual install test, SHA256, Git tag, and installer backup steps.
- [GITHUB_RELEASE_TEMPLATE.md](./GITHUB_RELEASE_TEMPLATE.md) provides the GitHub release note structure.

Current Windows installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.7_x64-setup.exe
Size: 36,614,903 bytes
SHA256: D1EC1E93C3691D5B7E2F951E326CC835485D392922F1C58780222F9D654BC19C
Signature: NotSigned
```

Installer notes:

- The installer is an NSIS current-user installer generated by `npm run tauri build`.
- The installer is not code signed, so Windows SmartScreen may show a warning.
- The installer uses the WebView2 download bootstrapper if WebView2 is missing or too old.
- Published installers should be backed up together with their SHA256 and Git tag.
- Do not overwrite an already published installer with a different binary.

## Large Library Performance

The v0.3.2 patch release packages this large-library performance cleanup. It does not reset SQLite, change existing table structures, or delete real music/`.lrc` files.

The current desktop build includes focused large-library work for hundreds to several thousand local songs:

- Songs and queue rows use a lightweight in-app virtual list only after large-list thresholds are reached.
- Virtualized list scroll state is throttled to animation frames and clamps after large search/filter result changes.
- Search, sort, liked/recent filters, and album/artist grouping are memoized and avoid work for inactive views.
- Songs sorting is limited to the Songs view; Albums and Artists aggregate the filtered library directly.
- Album/artist grouping tracks counts, durations, newest dates, and primary artists during grouped passes instead of repeatedly scanning each group.
- Song sorting precomputes sort keys so date parsing is not repeated inside every comparator call.
- Playlist fallback and playback-state restore use ID maps for large queues/playlists.
- Folder scan progress is throttled so thousands of scan events do not flood the React UI.
- SQLite migrations add compatible indexes for startup song ordering, source/missing/liked/recently-played lookups, playlist ordering, and playlist update time with `CREATE INDEX IF NOT EXISTS`.

Large-library test suggestions:

1. Use a disposable folder with copied audio files; do not test against the only copy of a real library.
2. Scan 500, 1,000, and 3,000+ files and watch scan progress, duplicate skips, and metadata fallback counts.
3. Test search by title, artist, album, and extension.
4. Switch between Songs, Albums, Artists, Liked Songs, Recently Played, Playlists, and Settings.
5. Build a large queue and confirm next/previous and queue scrolling remain responsive.

Known limits:

- The app still loads SQLite song rows into memory on startup; pagination is deferred until real libraries exceed the current several-thousand-song target.
- Lyrics are loaded lazily for the current song and are not loaded in bulk during normal startup.
- Metadata parsing remains bounded by disk speed and the audio files themselves.
- The current list virtualization uses fixed row height estimates to preserve the existing UI with minimal changes.
