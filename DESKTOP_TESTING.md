# 桌面端本地音乐库验证

本文档记录 Windows 桌面端本地音乐导入、metadata 解析、SQLite 持久化、音乐文件夹扫描、missing 同步、persisted-scope 授权恢复，以及重启后播放的验证流程。

## v0.3.7 Lyrics UX Patch Validation

Scope:

- Focused Now Playing right-side LyricsPanel synchronized lyric UX release build.
- Version numbers are `0.3.7`.
- No dependency upgrades, playback changes, queue changes, scan/import changes, playlist logic changes, SQLite table structure changes, lyric data-structure changes, database reset, code signing, auto-update, or media-file deletion.

Release artifact:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.7_x64-setup.exe
Size: 36,614,903 bytes
SHA256: D1EC1E93C3691D5B7E2F951E326CC835485D392922F1C58780222F9D654BC19C
Signature: NotSigned
```

Manual lyrics checks:

1. Now Playing right-side LyricsPanel uses a fixed-height internal scrolling window.
2. Timed `.lrc` lyrics follow the active line without scrolling on every `timeupdate`.
3. The active lyric line stays near the visual center of the lyrics window.
4. The active lyric line is visibly highlighted with stronger text and accent styling.
5. Non-current lyric lines are weakened.
6. Dragging the progress slider jumps the active lyric to the matching line and recenters it.
7. Next/Previous loads lyrics for the new current song and resets the panel position.
8. Manual scrolling pauses automatic lyric following and does not affect playback.
9. `Back to current line` recenters the active lyric and restores automatic following.
10. No timed lyrics still shows static lyrics without synchronized scrolling.
11. No lyrics still shows the existing empty state.
12. Dark and Light themes keep lyrics readable.

Required command validation:

```powershell
npm run typecheck
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
npm run tauri build
docker compose config
```

Validation result - 2026-05-04:

- Manual `npm run dev:desktop` LyricsPanel verification: passed before release build.
- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check --manifest-path src-tauri/Cargo.toml`: passed.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.7_x64-setup.exe`.
- `docker compose config`: passed.

## v0.3.4 Icon Refresh Patch Validation

Status: verified and packaged as `v0.3.4`.

Scope:

- Version numbers are `0.3.4`.
- App icon is replaced with the purple/pink/blue neon moon, vinyl record, and music-note artwork.
- No SQLite schema changes, database resets, playback changes, lyrics changes, queue changes, scan/import changes, playlist logic changes, or user media changes are included.
- The v0.3.3 UI polish, v0.3.2 performance work, v0.3.1 playback fix, and v0.3.0 lyrics feature are unchanged.

Validation checklist:

- `python scripts/generate-icons.py` can regenerate the icon set.
- `src-tauri/tauri.conf.json` references `icons/32x32.png`, `icons/128x128.png`, `icons/128x128@2x.png`, and `icons/icon.ico`.
- NSIS `installerIcon` references `icons/icon.ico`.
- Release exe and NSIS installer both embed the new icon; use a temporary unique filename when extracting icons to avoid Windows shell cache confusion.
- Required commands: `npm run typecheck`, `npm run build`, `cargo check --manifest-path src-tauri/Cargo.toml`, `npm run tauri build`, and `docker compose config`.

Release artifact:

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

## v0.3.6 Appearance Theme and Accent Patch Validation

Scope:

- Focused Settings > Appearance theme and accent release build.
- Version numbers are `0.3.6`.
- No dependency upgrades, playback changes, lyrics changes, scan/import changes, playlist logic changes, SQLite table structure changes, database reset, code signing, auto-update, or media-file deletion.

Release artifact:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.6_x64-setup.exe
Size: 36,614,028 bytes
SHA256: A503639E82E7573C6FF7E50C1DA3C9262889F002BD7AA371E0D35544BD75A847
Signature: NotSigned
```

Manual appearance checks:

1. Settings > Appearance shows clickable `Dark`, `Light`, and `System` theme controls without coming-soon labels.
2. Dark and Light apply immediately across the app shell, cards, text, borders, Sidebar, Library, PlayerBar, Settings, and shared controls.
3. System follows `prefers-color-scheme` and updates when the system light/dark preference changes.
4. Accent presets `rose`, `violet`, `blue`, `emerald`, and `amber` apply immediately.
5. Primary buttons, active Sidebar navigation, selected tabs, playback mode highlight, PlayerBar progress, and Now Playing highlights use the selected accent.
6. Desktop mode stores appearance settings in the existing SQLite `settings` table as `appearance_settings`.
7. Web/Demo mode stores appearance settings in browser `localStorage` as `luma-music-player.appearance` and does not call Tauri APIs.
8. Missing settings fall back to `dark` theme and `rose` accent.
9. Now Playing and Lyrics remain readable in both dark and light app themes.

Required command validation:

```powershell
npm run typecheck
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
npm run tauri build
docker compose config
```

Validation result - 2026-05-04:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check --manifest-path src-tauri/Cargo.toml`: passed.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.6_x64-setup.exe`.
- `docker compose config`: passed.
- Web/Demo headless Chrome CDP smoke: passed. Confirmed `window.__TAURI_INTERNALS__` was false, Dark/Light/System were clickable, coming-soon labels were removed, System followed emulated light and dark `prefers-color-scheme`, all five accent presets changed `data-accent`, PlayerBar progress `accent-color` followed the preset, Sidebar active background followed the preset, `localStorage` persisted `{ "theme": "system", "accentColor": "amber" }`, reload restored the saved settings, and Now Playing/Lyrics remained readable in light mode.
- Desktop command surface was checked through `cargo check` and Tauri command registration. Appearance settings reuse the existing key/value `settings` table and do not change `songs`, `playlists`, `playlist_songs`, or `lyrics`.

## Playlist Management Fix Validation

Scope:

- Focused Playlists create/edit/delete and Add to Playlist interaction fix.
- No dependency upgrades, version bump, packaging, playback-core changes, lyrics changes, scan/import changes, SQLite schema changes, database reset, or media-file deletion.

Manual playlist checks:

1. Empty playlist name keeps `Create` disabled.
2. Whitespace around playlist names is trimmed before create/update.
3. Duplicate playlist names are blocked with `A playlist with this name already exists`.
4. Successful create clears the form, immediately selects the new playlist detail, and briefly shows `Playlist created`.
5. Playlist detail shows name, description, song count, total duration, created timestamp, and updated timestamp.
6. Empty playlist detail shows guidance to add songs from Songs, Albums, or Artists, and the Play button is disabled.
7. Edit name/description saves through the store and briefly shows `Playlist updated`.
8. Delete and Clear require confirmation and do not delete real music files.
9. Add to Playlist waits for the store/Tauri result before displaying success or failure.
10. Re-adding the same song shows `Already in playlist` and does not duplicate playlist rows.
11. Desktop mode rejects Demo/mock songs with a clear desktop-only playlist limitation before the SQLite add command.
12. Web/Demo mode keeps using `localStorage`; Demo songs can be added there and duplicate links are skipped.

Required command validation:

```powershell
npm run typecheck
npm run build
cargo check --manifest-path src-tauri/Cargo.toml
docker compose config
```

Validation result - 2026-05-04:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check --manifest-path src-tauri/Cargo.toml`: passed.
- `docker compose config`: passed.
- Web/Demo headless Chrome CDP smoke: passed. Confirmed `window.__TAURI_INTERNALS__` was false, empty-name Create was disabled, create trimmed and selected the new playlist detail, the create form was empty after returning to the list, duplicate playlist name showed `A playlist with this name already exists`, Demo song add wrote one localStorage link, repeat add showed `Already in playlist`, edit persisted to localStorage, Clear removed playlist links, the playlist detail Play button was disabled when empty, and Delete removed the localStorage playlist.
- Web/Demo playlist playback smoke: passed. Added the Demo song `Doll` to a playlist, opened playlist detail, confirmed the detail Play button was enabled, clicked Play, and verified the PlayerBar current-song control changed to `Open Now Playing for Doll`.
- Desktop command surface was checked through `cargo check` and existing Tauri command registration. No desktop SQLite schema or Rust playlist command changes were made in this fix.

## v0.3.3 UI Polish Patch Validation

Status: verified and packaged as `v0.3.3`.

Scope:

- Version numbers are `0.3.3`.
- No SQLite schema changes, database resets, or user media changes are included.
- UI polish covers Sidebar, Header search, Songs, Albums, Artists, PlayerBar, Now Playing, Lyrics, Playlists, Settings, Queue, loading states, error states, and empty states.
- Existing playback, Next/Previous resume behavior, queue behavior, manual `.lrc` lyrics, playlists, scan, and local import flows should remain unchanged.
- The v0.3.2 large-library performance optimizations, v0.3.1 playback fix, and v0.3.0 lyrics feature are unchanged.

Validation checklist:

- Library page opens normally in desktop and Web/Demo modes.
- Songs, Albums, Artists, Liked Songs, Recently Played, and Playlists render normally.
- Search, sorting, and empty/no-results states remain usable.
- PlayerBar controls remain clickable and visually stable.
- Now Playing opens/closes normally; controls and Lyrics remain visible at 1280x800 and 1024x680.
- Lyrics import/clear controls keep their existing behavior; this pass changes only visual state.
- Settings sections make disabled and danger actions visually clear.
- Queue panel remains usable with current-song highlighting.
- Required commands: `npm run typecheck`, `npm run build`, `cargo check --manifest-path src-tauri/Cargo.toml`, and `docker compose config`.

Release artifact:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.3.3_x64-setup.exe
Size: 36,553,964 bytes
SHA256: 2C6FBB3CFF212676267EF86749F307DBC4AE8B3752952AE91511517B059FE93A
Signature: NotSigned
```

Validation result - 2026-05-04:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check --manifest-path src-tauri/Cargo.toml`: passed.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.3_x64-setup.exe`.
- `docker compose config`: passed.
- `npm run tauri -- info`: timed out after a 90-second probe in this shell; recorded as an existing environment probe issue and not treated as a release blocker because the build chain passed.

## 1. 环境检查

必需组件：

- Windows 10 / 11 x64
- WebView2 Runtime
- Node.js 20+
- npm 10+
- Rust stable toolchain
- Visual Studio 2022 Build Tools
- MSVC
- Windows SDK

检查命令：

```powershell
node --version
npm --version
rustc --version
cargo --version
rustup --version
npm run tauri -- info
```

本机验证结果：

- WebView2：通过，版本 `147.0.3912.86`
- MSVC：通过，Visual Studio Build Tools 2022
- `rustc`：通过，`1.95.0`
- `cargo`：通过，`1.95.0`
- `rustup`：通过，`1.29.0`
- Tauri plugins：`tauri-plugin-dialog 2.7.0`、`tauri-plugin-fs 2.5.0`、`tauri-plugin-persisted-scope 2.3.6`

说明：`npm run tauri -- info` 会显示 `@tauri-apps/plugin-persisted-scope` 未安装。该 npm 包当前不存在，本项目通过 Rust crate 注册 persisted-scope。

## 2. 启动桌面端

```powershell
npm install
npm run dev:desktop
```

预期：

- Vite dev server 运行在 `http://localhost:1420`
- Tauri 窗口打开，标题为 `Luma Music Player`
- 控制台出现 SQLite 初始化日志：

```text
[LumaPlayer] SQLite library initialized at C:\Users\Lan\AppData\Roaming\com.luma.musicplayer\library.sqlite3
```

如果当前终端识别不到 Rust / Cargo，可以刷新 PATH：

```powershell
$env:Path = [Environment]::GetEnvironmentVariable('Path','User') + ';' + [Environment]::GetEnvironmentVariable('Path','Machine')
```

## 3. Tauri 插件与权限

插件注册顺序在 `src-tauri/src/lib.rs`：

```rust
.plugin(tauri_plugin_fs::init())
.plugin(tauri_plugin_persisted_scope::init())
.plugin(tauri_plugin_dialog::init())
```

`persisted-scope` 必须在 `fs` 插件之后注册，本项目已满足。

`src-tauri/capabilities/default.json` 应包含：

```json
["core:default", "dialog:default", "fs:default"]
```

`src-tauri/tauri.conf.json` 已启用 asset protocol：

```json
"assetProtocol": {
  "enable": true,
  "scope": []
}
```

当前 `csp` 为 `null`。若以后启用严格 CSP，至少需要允许：

```text
media-src 'self' asset: http://asset.localhost
img-src 'self' asset: http://asset.localhost data:
```

## 4. SQLite 数据库

Windows 默认位置：

```text
%APPDATA%\com.luma.musicplayer\library.sqlite3
```

本机实测：

```text
C:\Users\Lan\AppData\Roaming\com.luma.musicplayer\library.sqlite3
```

同目录还会保存：

```text
.persisted-scope
.persisted-scope-asset
```

`songs` 表字段：

```text
id, title, artist, album, duration, coverUrl, filePath, source,
extension, fileSize, liked, playCount, addedAt, lastPlayedAt,
metadataError, missing
```

`settings` 表保存：

```text
default_music_folder
```

## 5. 音乐文件夹扫描验证

支持格式：

```text
mp3, flac, wav, m4a, aac, ogg
```

步骤：

1. 准备一个测试音乐文件夹。
2. 在根目录放至少 2 首 MP3。
3. 在子文件夹里放至少 1 首 MP3。
4. 运行 `npm run dev:desktop`。
5. 点击“扫描文件夹”或“设置文件夹”。
6. 选择测试音乐文件夹。

预期：

- Rust 侧递归扫描子文件夹。
- 支持格式写入 SQLite。
- 非音频文件忽略。
- 已存在的 `filePath` 跳过，不重复写入。
- UI 显示扫描进度。

扫描进度字段：

- 当前正在扫描的路径
- 总文件数
- 已处理数量
- 成功导入数量
- 跳过重复数量
- 解析失败数量
- 缺失或无权限数量

本轮实测：

- 测试目录：`D:\musicplayer\desktop-test-audio\folder-scan-library`
- 根目录 MP3：2 首
- 子文件夹 MP3：1 首
- 扫描结果：`total=3, imported=3, skipped=0`
- 重复扫描结果：`total=3, imported=0, skipped=3`
- 默认音乐文件夹写入 `settings.default_music_folder`

## 6. missing 同步验证

步骤：

1. 扫描音乐文件夹并确认歌曲进入 SQLite。
2. 删除其中一个真实音频文件。
3. 点击“重新扫描”。
4. 恢复该真实音频文件。
5. 再次点击“重新扫描”。

预期：

- 删除文件后，数据库记录保留，`missing = true`。
- UI 显示“缺失”和“文件不存在或权限已失效”。
- 恢复文件后，重新扫描会将 `missing` 改回 `false`。
- 不会自动删除数据库记录。

本轮实测：

- 删除 `scan root two.mp3` 后重新扫描，SQLite 中该记录 `missing = 1`。
- 恢复 `scan root two.mp3` 后重新扫描，SQLite 中该记录 `missing = 0`。

## 7. 重启后默认文件夹验证

步骤：

1. 完成一次文件夹扫描。
2. 关闭 Tauri 应用。
3. 确认生成：

```text
.persisted-scope
.persisted-scope-asset
```

4. 重新运行 `npm run dev:desktop`。
5. 确认“音乐文件夹”区域仍显示默认文件夹。
6. 直接点击“重新扫描”。
7. 播放扫描导入的本地歌曲。

本轮实测：

- 重启后默认文件夹仍从 SQLite settings 加载。
- 重启后直接“重新扫描”成功，未再次选择文件夹。
- 重启后播放扫描导入的 `scan root one.mp3` 成功。
- `playCount` 从 `0` 更新为 `1`，`lastPlayedAt` 更新。

## 8. 手动文件导入验证

基础用例：

| 用例 | 操作 | 预期 |
| --- | --- | --- |
| 单文件导入 | 选择一个 `mp3` | 歌曲进入列表，写入 SQLite |
| 批量导入 | 一次选择多个支持格式文件 | 支持格式全部进入列表 |
| 重复导入 | 再次选择同一个文件 | 不重复写入，提示跳过重复 |
| 取消选择 | 打开选择器后取消 | 不报错，不改变曲库 |
| 不支持格式 | 强制选择非音频文件 | 前端过滤并提示支持格式 |
| 播放导入歌曲 | 点击导入歌曲播放 | 播放器切换到该歌曲并播放 |

路径兼容性建议测试：

```text
D:\Music Test\song with spaces.mp3
D:\音乐测试\中文歌曲.mp3
D:\Music Test\中文 路径 [测试] #1\track (demo) - 01.mp3
D:\Music Test\Symbols & Mix\demo+mix_01.flac
```

## 9. Web / Docker 验证

Web 模式：

```powershell
npm run dev:web
```

预期：

- 页面正常加载 Demo 曲库。
- 非 Tauri 环境跳过 SQLite。
- 点击“导入音乐”显示桌面端可用提示。
- 点击“扫描文件夹”显示桌面端可用提示。
- 不会调用 Tauri dialog、SQLite command、fs 或 persisted-scope。

Docker 配置检查：

```powershell
docker compose config
```

本轮实测：

- `npm run build` 通过，Web bundle 构建成功。
- `docker compose config` 通过。
- `docker compose build` 未完成，原因是 Docker Desktop Linux engine 未启动：

```text
open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified
```

## 10. 重置本地音乐库

关闭应用后删除 SQLite：

```powershell
Remove-Item "$env:APPDATA\com.luma.musicplayer\library.sqlite3*" -Force
```

如果也要重置本地文件授权 scope：

```powershell
Remove-Item "$env:APPDATA\com.luma.musicplayer\.persisted-scope*" -Force
```

这不会删除真实音乐文件。

## 11. 本轮命令验证结果

```powershell
npm run typecheck
npm run build
cd src-tauri
cargo check
cd ..
npm run tauri -- info
npm run dev:desktop
docker compose config
```

结果：

- `npm run typecheck`：通过。
- `npm run build`：通过。
- `cargo check`：通过。
- `npm run tauri -- info`：通过。
- `npm run dev:desktop`：通过。
- `docker compose config`：通过。
- `docker compose build`：未通过，Docker daemon 未启动；不是项目代码错误。

## 12. Liked Songs / Recently Played / 播放模式验证

### Liked Songs

步骤：
1. 运行 `npm run dev:desktop`。
2. 在 Songs 中点击任意本地歌曲右侧爱心。
3. 切换到 `Liked Songs`。
4. 关闭应用并重新运行 `npm run dev:desktop`。
5. 再次进入 `Liked Songs`。
6. 点击同一首歌曲的爱心取消喜欢。

预期：
- 被喜欢的歌曲立即出现在 Liked Songs。
- SQLite `songs.liked` 从 `0` 更新为 `1`。
- 重启后 liked 状态仍然存在。
- 取消喜欢后，Liked Songs 页面立即同步移除。
- Web/Demo 模式只在内存中模拟 liked，不触发 Tauri command。

### Recently Played

步骤：
1. 播放任意一首歌曲，确认音频实际开始播放。
2. 切换到 `Recently Played`。
3. 连续播放另一首歌曲。

预期：
- 播放成功后 `playCount` 增加。
- `lastPlayedAt` 写入最近一次播放时间。
- Recently Played 按 `lastPlayedAt` 倒序显示。
- missing 歌曲显示 Missing 状态，点击不会导致播放器崩溃。

### 播放模式

步骤：
1. 点击底部播放栏的播放模式按钮。
2. 依次确认模式切换顺序：

```text
sequence -> repeat_all -> repeat_one -> shuffle
```

预期：
- `sequence`：队列末尾后停止。
- `repeat_all`：队列末尾后回到第一首。
- `repeat_one`：当前歌曲结束后从头继续。
- `shuffle`：随机下一首，尽量不连续重复当前歌曲。
- 重启应用后播放模式恢复。

### 播放队列

步骤：
1. 在歌曲行点击 `Play Next`。
2. 在歌曲行点击 `Add to Queue`。
3. 在 QueuePanel 点击队列歌曲。
4. 从 QueuePanel 移除歌曲。
5. 点击 QueuePanel 右上角清空队列按钮。

预期：
- Play Next 会把歌曲插到当前歌曲后面。
- Add to Queue 会把歌曲追加到队列末尾。
- 当前播放歌曲在队列中高亮。
- 移除队列歌曲不删除音乐库记录和真实文件。
- 清空队列保留当前播放歌曲，避免播放器进入异常状态。

### 播放状态恢复

步骤：
1. 设置音量。
2. 切换播放模式。
3. 调整播放进度。
4. 修改队列。
5. 关闭应用并重新运行 `npm run dev:desktop`。

预期：
- SQLite `settings.playback_state` 保存当前歌曲、队列、音量、静音、播放模式和 `currentTime`。
- 应用启动后恢复状态，但不会自动播放。
- 点击播放后从恢复进度继续。
- 如果恢复的当前歌曲 missing，播放器显示提示并保持停止。

### 本阶段实测结果

- `npm run typecheck`：通过。
- `npm run build`：通过。
- `cargo check`：通过。
- `npm run tauri -- info`：通过。
- `npm run dev:desktop`：通过，Tauri 窗口打开并加载 SQLite 本地库。
- Liked Songs：`scan root two` 喜欢后写入 SQLite，重启后仍出现在 Liked Songs；取消喜欢后 `songs.liked = 0`。
- Recently Played：真实点击播放 `scan root one` 后，`playCount` 从 `1` 更新到 `2`，`lastPlayedAt` 更新。
- 播放状态恢复：重启后恢复当前歌曲 `scan root one`、进度 `0:05`、音量 `0.33`、播放模式 `repeat_one`，且不会自动播放。
- 队列：`Play Next` 和 `Add to Queue` 可把 `scan child 三` 加入队列，重启后队列仍恢复。
- 播放模式：已验证 `repeat_one` next 保持当前、`shuffle` next 不连续重复当前、`sequence` 队尾停止、`repeat_all` 队尾回到队首。
- Web/Demo：生产构建通过，非 Tauri 路径通过 `isTauri()` 分支跳过 SQLite / dialog / fs / persisted-scope 调用。

## Web/Demo Smoke Test

本轮补充了纯 Web 模式验证：

```powershell
npm run dev:web -- --port 1421
```

验证结果：
- Demo 曲库正常加载。
- `window.__TAURI_INTERNALS__` 不存在，确认不是 Tauri runtime。
- Liked Songs 可在内存中模拟喜欢状态。
- 播放模式按钮可切换。
- 播放状态写入 `localStorage`。
- 没有调用 SQLite、dialog、fs 或 persisted-scope。

## 13. Playlists 播放列表验证

### 创建播放列表

步骤：
1. 运行 `npm run dev:desktop`。
2. 进入 Library 区域的 `Playlists` tab。
3. 在创建表单中输入名称，例如 `Desktop Smoke Test`。
4. 可选填写描述。
5. 点击 `Create`。

预期：
- 新播放列表出现在 Playlists 列表中。
- SQLite `playlists` 表新增记录。
- 新记录包含 `id`、`name`、`description`、`cover_url`、`created_at`、`updated_at`。

### 添加歌曲

步骤：
1. 回到 `Songs` tab。
2. 在任意歌曲行点击播放列表按钮。
3. 如果存在多个播放列表，从弹出菜单中选择目标播放列表。
4. 回到 `Playlists` tab 并打开该播放列表。

预期：
- 歌曲出现在播放列表详情中。
- SQLite `playlist_songs` 表新增关联记录。
- 重复添加同一首歌不会产生重复关联。
- 歌曲仍保留在音乐库中。

### 重启后播放列表仍存在

步骤：
1. 创建播放列表并添加至少一首歌。
2. 关闭 Tauri 应用。
3. 重新运行 `npm run dev:desktop`。
4. 进入 `Playlists` tab。
5. 打开之前创建的播放列表。

预期：
- 播放列表仍存在。
- 已添加歌曲仍在播放列表详情中。
- 歌曲顺序按 `playlist_songs.sort_order` 恢复。

### 播放播放列表

步骤：
1. 打开包含歌曲的播放列表。
2. 点击详情页 `Play` 按钮。

预期：
- 播放器队列替换为播放列表中的可播放歌曲。
- 第一首可播放歌曲开始播放。
- missing 歌曲不会导致播放器崩溃。
- 后续播放仍遵循当前播放模式。

### 移除歌曲

步骤：
1. 打开播放列表详情。
2. 在歌曲行点击移除按钮。

预期：
- 歌曲从该播放列表详情中移除。
- SQLite `playlist_songs` 对应关联被删除。
- 音乐库中的歌曲记录仍存在。
- 真实音乐文件不会被删除。

### 删除播放列表

步骤：
1. 在 Playlists 卡片点击删除按钮，或打开详情后点击 `Delete`。
2. 回到 Playlists 列表。

预期：
- 播放列表从 UI 中移除。
- SQLite `playlists` 记录被删除。
- SQLite `playlist_songs` 关联因外键 cascade 删除。
- 音乐库歌曲记录仍存在。
- 真实音乐文件不会被删除。

### Web/Demo fallback 验证

步骤：
1. 运行：

```powershell
npm run dev:web -- --port 1421
```

2. 打开 `http://localhost:1421`。
3. 确认 `window.__TAURI_INTERNALS__` 不存在。
4. 在 `Playlists` tab 创建播放列表。
5. 从 Demo 歌曲行添加歌曲。
6. 打开播放列表并播放。
7. 刷新页面后再次检查播放列表。
8. 删除播放列表。

预期：
- Web/Demo 模式不调用 Tauri commands。
- 播放列表使用 `localStorage` fallback。
- 刷新页面后播放列表仍可恢复。
- 删除播放列表只清除 Web fallback 数据。

## 14. Playlists 本轮实测结果

验证时间：2026-05-01。

### 小修复

发现的问题：
- 桌面端播放列表使用 SQLite `playlist_songs.song_id -> songs.id` 外键。
- Demo/mock 歌曲不在桌面端 SQLite `songs` 表中。
- 修复前，桌面端 UI 仍允许尝试添加 Demo 歌曲，最后会得到数据库外键错误。

已修复：
- 桌面端 Demo 歌曲的“添加到播放列表”按钮现在会禁用，提示 `Desktop playlists support local library songs only`。
- Store 的 `addSongToPlaylist` 在 Tauri 桌面端拒绝非 local 歌曲。
- Rust `add_song_to_playlist` 在插入前检查 `songs` 表是否存在该歌曲，不存在时返回 `Song not found in local SQLite library`。

限制说明：
- 桌面端播放列表只支持本地曲库歌曲。
- Web/Demo 模式仍支持 Demo 歌曲播放列表 fallback，并保存到浏览器 `localStorage`。

### 桌面端 SQLite 验证

验证数据库：

```text
C:\Users\Lan\AppData\Roaming\com.luma.musicplayer\library.sqlite3
```

验证方式：
- 使用 `codex-playlist-verify-*` 临时播放列表。
- 直接检查 SQLite 表结构、外键、重复插入、删除 cascade 和真实文件状态。
- 验证完成后清理临时播放列表。

结果：
- 创建播放列表成功。
- 添加本地歌曲 `scan root one` 成功。
- 重复添加同一首歌后 `playlist_songs` 中关联数仍为 `1`。
- 尝试添加 Demo 歌曲 `fading-light` 被 SQLite 外键拒绝，符合桌面端限制。
- 添加已有 missing 本地歌曲后，详情查询可返回该歌曲；播放队列过滤逻辑只保留非 missing 歌曲。
- 从播放列表移除歌曲成功。
- 删除播放列表后 `playlist_songs` 关联数为 `0`。
- 删除播放列表前后 `songs` 表数量保持 `4 -> 4`。
- 删除播放列表不会删除真实音乐文件，验证文件仍存在：

```text
D:\musicplayer\desktop-test-audio\folder-scan-library\scan root one.mp3
```

- 关闭并重新打开 SQLite connection 后临时播放列表仍存在，验证持久化存储有效；后续已清理。

### 桌面端启动验证

命令：

```powershell
npm run dev:desktop
```

自动化后台验证结果：
- Vite dev server 在 `http://localhost:1420` ready。
- Rust/Tauri dev profile 编译完成。
- 命令为长驻进程，验证后已清理子进程。
- 当前环境用隐藏后台方式拉起 Tauri GUI 时返回：

```text
STATUS_DLL_INIT_FAILED
```

说明：
- 该错误发生在 Windows GUI 进程初始化阶段。
- 本轮已确认不是 TypeScript 或 Rust 编译错误。
- 需要人工桌面交互时，建议在可见终端中直接运行 `npm run dev:desktop`。

### Web/Demo fallback 实测

命令：

```powershell
npm run dev:web -- --port 1421
```

验证方式：
- 使用本机 Chrome headless + DevTools Protocol。
- 由于本轮 Codex in-app browser backend 未发现可用 IAB，未使用 in-app browser 点击验证。

结果：
- `window.__TAURI_INTERNALS__` 为 false。
- 创建 Web fallback 播放列表成功。
- 从 Demo 歌曲行添加 `Doll` 成功。
- 重复添加 `Doll` 后 localStorage 中关联数仍为 `1`。
- 点击播放播放列表后，底部播放器当前歌曲显示 `Doll`。
- 从播放列表移除歌曲后关联数为 `0`。
- 删除播放列表后 localStorage 播放列表数为 `0`。
- Web/Demo fallback 未依赖 SQLite 或 Tauri commands。
## 15. Settings page validation

Scope: Settings only. Do not include iOS, lyrics, tray, Windows packaging, or broad UI redesign work in this phase.

Desktop flow:

1. Start the desktop app with `npm run dev:desktop`.
2. Open Settings from the sidebar or the header settings button.
3. Confirm the Library section shows the current default music folder, or the "No default music folder selected" fallback.
4. Use `Choose folder` only in a manual desktop session; it should open the Tauri folder picker.
5. Use `Rescan` when a default folder exists; it should call the existing folder scan path.
6. Use `Recheck missing files`; it should reload the SQLite library and refresh missing flags.
7. Confirm Library stats show local song count, demo song count, missing song count, playlist count, and total duration.
8. In Playback, change volume and playback mode, then confirm the player state updates.
9. Toggle restore queue and restore progress; preferences are stored in `localStorage` because they are UI restore preferences.
10. Click `Clear queue`; the queue should reduce to the current song when one is active.
11. Click `Clear recent plays`; SQLite local songs should have `play_count = 0` and `last_played_at = NULL`.
12. Click `Export library JSON`; output should include songs, lyrics, playlists, playlist song links, and settings.
13. For `Reset local library`, first click arms the confirmation, second click calls `reset_library`.
14. Confirm reset clears SQLite `songs`, `lyrics`, `playlists`, `playlist_songs`, and `settings.playback_state`.
15. Confirm reset does not delete real music files on disk.

Web/Demo fallback:

1. Run `npm run dev:web -- --port 1421`.
2. Open Settings.
3. Confirm `window.__TAURI_INTERNALS__` is absent.
4. Confirm folder scan buttons are disabled or show desktop-only limits.
5. Confirm Library stats are computed from demo/mock songs and Web playlists.
6. Click `Export library JSON`; output should come from mock songs and localStorage fallback data.
7. Click `Reset local library`, then `Confirm reset`; it should clear only app localStorage fallback data.
8. Confirm the page still renders mock songs after reset and no SQLite/Tauri command is called.

Notes:

- `reset_library` is destructive to SQLite records, so use a disposable database copy or explicit manual confirmation before running it against a real library.
- The command intentionally does not delete user music files.

### Settings verification result - 2026-05-01

Commands:

```powershell
npm run typecheck
npm run build
cd src-tauri
cargo check
cd ..
npm run tauri -- info
npm run dev:web -- --port 1421
npm run dev:desktop
docker compose config
```

Results:

- Settings opened from the header settings button in Web/Demo mode.
- Web/Demo mode reported `window.__TAURI_INTERNALS__ = false`.
- Library, Playback, Appearance, Desktop, Data, and About sections rendered.
- Default folder fallback displayed the desktop-only folder scanning limit in Web/Demo mode.
- Web/Demo folder scan, rescan, and missing-file recheck buttons were disabled and did not call Tauri.
- Library stats rendered with 7 demo songs in Web/Demo mode.
- Export library JSON returned `songs`, `playlists`, `playlistSongs`, and `settings`.
- Clear queue action kept the Settings page stable and did not crash.
- Reset local library required the second `Confirm reset` click.
- Web/Demo reset cleared `luma-music-player.playlists`, `luma-music-player.playback-state`, and `luma-music-player.playback-preferences`.
- Desktop SQLite read showed default folder `D:\musicplayer\desktop-test-audio\folder-scan-library`, 4 local songs, 1 missing song, 0 playlists, and total duration `697.454`.
- Desktop `dev:desktop` started Vite on `http://localhost:1420`, compiled the Tauri dev profile, initialized SQLite, and loaded 4 local songs.
- Reset safety was verified against a disposable SQLite database and sentinel audio file: records were cleared, `default_music_folder` was preserved, and the sentinel file still existed.
- The live user SQLite library was not reset during automated verification.

## 16. Windows native desktop experience validation

Scope for this phase:

- System tray.
- Close window to tray.
- Tray menu basic controls.
- Window size, position, and maximized-state memory.
- Settings Desktop switches for those features.

Desktop flow:

1. Run `npm run dev:desktop`.
2. Confirm the main window opens and the system tray icon appears.
3. Open Settings > Desktop.
4. Confirm `Close window to tray`, `Show system tray icon`, and `Remember window size and position` are enabled by default.
5. Resize and move the window.
6. Close the main window with the window close button.
7. Confirm the app remains running in the tray.
8. Click or double-click the tray icon and confirm the main window returns.
9. Use tray menu `Show / Hide Window` and confirm it toggles the main window.
10. Use tray menu `Settings` and confirm the main window opens on Settings.
11. Use tray menu `Play / Pause`, `Next`, and `Previous`; these should trigger the existing frontend player actions.
12. Use tray menu `Rescan Library` when a default music folder exists; it should call the existing rescan path.
13. Use tray menu `Quit` and confirm the app exits for real.
14. Restart `npm run dev:desktop` and confirm the window restores its previous size, position, and maximized state.
15. Turn off `Close window to tray` in Settings, close the window, and confirm the app exits instead of staying in tray.
16. Turn off `Show system tray icon` and confirm close-to-tray is also disabled.

Expected SQLite settings:

```text
settings.desktop_settings
settings.window_state
```

Safety boundary:

- Close-to-tray only hides the window.
- Tray Quit exits the process.
- Window-state memory writes only to SQLite settings.
- No real music files are deleted or modified.

Web/Demo fallback:

1. Run `npm run dev:web -- --port 1421`.
2. Open Settings > Desktop.
3. Confirm `window.__TAURI_INTERNALS__` is absent.
4. Confirm desktop-only switches are disabled or shown as unavailable.
5. Confirm no Tauri tray, window, or SQLite command errors appear in the browser console.

### Windows native desktop verification result - 2026-05-02

Commands:

```powershell
npm run typecheck
npm run build
cd src-tauri
cargo check
cargo check --no-default-features
cd ..
npm run tauri -- info
npm run dev:web -- --port 1421
npm run dev:desktop
docker compose config
```

Results:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `cargo check --no-default-features`: passed, matching the Tauri dev command's feature mode.
- `npm run tauri -- info`: passed, with existing outdated package notices only.
- `docker compose config`: passed.
- `npm run dev:web -- --port 1421`: Vite ready on port 1421 and returned HTTP 200, then the long-running process was stopped.
- `npm run dev:desktop`: Vite started on port 1420. Hidden background launch still hit the existing Windows `STATUS_DLL_INIT_FAILED` limitation in this automation environment.
- Direct desktop runtime check with Vite on port 1420 plus `cargo run --no-default-features --color never --`: app compiled, launched, initialized SQLite, loaded 4 local songs, and stayed running until deliberately stopped.

Notes:

- The direct runtime check verifies the current Tauri binary startup path and tray setup because a tray setup failure would abort `setup()` before the app remained running.
- Final visual tray interactions still require a manual Windows desktop session: confirm tray icon visibility, close-to-tray behavior, tray Show/Hide, Settings, playback controls, and Quit.

## 17. v0.1.0 stability polish validation

Scope:

- Existing functionality only.
- No lyrics, iOS, cloud sync, auto-update, code signing, or new feature development.
- Do not reset the real user music library during automated checks.
- Do not delete real user music files.

Experience checklist:

1. Install the latest NSIS package.
2. Confirm app name is `Luma Music Player`.
3. Confirm the app icon appears on the installed executable/shortcut.
4. Launch the app and confirm the SQLite path remains under:

```text
%APPDATA%\com.luma.musicplayer\library.sqlite3
```

5. Confirm empty library, empty queue, empty playlists, liked songs, and recently played states are readable.
6. Import music and confirm imported, duplicate skipped, unsupported, and metadata fallback messages are clear.
7. Scan a folder and confirm progress shows total files, processed, imported, duplicates, metadata fallback, and missing/no-access counts.
8. Make a song missing and confirm the row and player show a clear missing-file message.
9. Confirm playback failure messages use one clear wording style.
10. Confirm playback mode labels are readable: `Sequence`, `Repeat list`, `Repeat one`, `Shuffle`.
11. Confirm the current song row remains visually highlighted.
12. Confirm playlist empty state is visible before any playlist exists.
13. Confirm playlist creation works with a simple name/description form.
14. Confirm adding a song to a playlist gives clear feedback and duplicates do not duplicate rows.
15. Confirm demo songs in desktop mode show a desktop-only playlist limitation instead of a SQLite error.
16. Confirm deleting a playlist shows a confirmation and does not delete songs or real files.
17. Confirm clearing a playlist shows a confirmation and does not delete songs or real files.
18. Confirm Settings reset requires two steps and explicitly says real music files are not deleted.
19. Confirm Settings export explains that songs, lyrics, playlists, playlist links, and settings are included.
20. Confirm Web/Demo mode disables desktop-only Settings controls and does not call Tauri APIs.
21. Confirm coming-soon controls are disabled and use non-interactive styling.

Command validation - 2026-05-02:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed.
- `docker compose config`: passed.

Installer smoke validation - 2026-05-02:

- Installer path:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.0_x64-setup.exe
```

- SHA256:

```text
A0F63DAEB7AE5F4CDDC6BEF65EB3A16B8DA6C437B6DCD3BD3B81FD639FB0774F
```

- Silent install to `D:\musicplayer\.codex-release-install`: passed.
- Installed executable product name: `Luma Music Player`.
- Installed executable file description: `Luma Music Player`.
- Installed executable product version: `0.1.0`.
- Installed app process started successfully.
- Silent uninstall: passed.
- Temporary install directory was removed.
- No temporary test process remained running.
- No `Luma Music Player` uninstall registry entry remained.
- Existing `%APPDATA%\com.luma.musicplayer\library.sqlite3` remained present.

Manual checks still recommended:

- Confirm the icon visually from Start Menu/shortcut after a normal interactive install.
- Confirm tray icon, close-to-tray, tray Show/Hide, Settings, playback controls, and Quit in a visible Windows session.
- Confirm import/scan/playback flows against a disposable set of audio files before publishing.

## 18. Large library performance validation

Scope:

- Performance and reliability patch release only.
- v0.3.2 packages the post-v0.3.1 large-library cleanup.
- Version metadata is `0.3.2`.
- Do not change existing SQLite table structures except compatible indexes.
- Do not reset the real user library.
- Do not delete real music files.
- Do not delete real `.lrc` files.
- Use disposable copies of audio files for stress testing.

Command checks:

```powershell
npm run typecheck
npm run build
cd src-tauri
cargo check
cd ..
npm run tauri -- info
npm run dev:web -- --port 1421
docker compose config
```

For `npm run dev:web -- --port 1421`, do a short HTTP probe and stop the dev server. Run `npm run tauri build` only when preparing a release installer.

Songs list:

1. Prepare a disposable folder with 500+ audio files.
2. Scan the folder from the desktop app.
3. Confirm Songs can scroll without rendering every row at once.
4. Search by title, artist, album, and extension.
5. Change sort between title, artist, album, duration, added date, play count, and recent play.
6. Confirm missing songs stay visually marked and do not crash playback.
7. Confirm filtering a large list down to a small result set does not leave the virtual list blank or offset incorrectly.

Albums and Artists:

1. Switch to Albums after scanning a large folder.
2. Confirm album cards appear and search results remain correct.
3. Open an album detail and confirm songs render correctly.
4. Switch to Artists and open an artist detail.
5. Confirm album/artist aggregation does not visibly freeze the UI for normal large-library sizes.
6. Confirm Albums/Artists do not depend on the Songs sort dropdown state.

Queue:

1. Add many songs to the queue.
2. Confirm QueuePanel scrolls smoothly.
3. Use next/previous repeatedly.
4. Remove songs from the queue.
5. Clear the queue and confirm the current song is preserved when active.

Folder scanning:

1. Scan 500, 1,000, and 3,000+ files from disposable folders when available.
2. Confirm progress shows total, processed, imported, duplicate skipped, metadata fallback, and missing/no-access counts.
3. Repeat-scan the same folder and confirm duplicates are skipped.
4. Include a damaged `.mp3` and confirm it imports with fallback metadata instead of aborting the scan.
5. Include a path that cannot be read if safely reproducible and confirm the scan reports missing/no-access.

SQLite:

The large-library pass adds only compatible indexes:

```text
idx_songs_source(source)
idx_songs_missing(missing)
idx_songs_liked(liked)
idx_songs_last_played_at(last_played_at)
idx_songs_source_missing(source, missing)
idx_songs_added_at_title(added_at, title COLLATE NOCASE)
idx_playlist_songs_playlist_order(playlist_id, sort_order)
idx_playlist_songs_playlist_order_added(playlist_id, sort_order, added_at)
idx_playlist_songs_song_id(song_id)
idx_playlists_updated_at(updated_at)
```

Expected data safety:

- Existing `songs`, `playlists`, `playlist_songs`, `lyrics`, `settings`, and playback data remain intact.
- Index migration does not delete SQLite rows.
- Real music files are not deleted or modified.
- Real `.lrc` files are not deleted or modified.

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
- `cargo test`: passed, 4 tests.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.2_x64-setup.exe`.
- `npm run dev:web -- --port 1421`: short HTTP probe returned HTTP 200 on port 1421, then the dev server was stopped.
- `docker compose config`: passed.
- `npm run tauri -- info`: previously timed out without output in this shell; the release build chain passed and this remains an environment-probe issue.

## 19. v0.1.1 release validation

Scope:

- Version closure only.
- No new features, dependency upgrades, UI redesign, lyrics, iOS, cloud sync, auto-update, or code signing.
- Do not reset SQLite.
- Do not delete real music files.

Version expectations:

- `package.json` version is `0.1.1`.
- `src-tauri/Cargo.toml` version is `0.1.1`.
- `src-tauri/tauri.conf.json` version is `0.1.1`.
- NSIS output file is `Luma Music Player_0.1.1_x64-setup.exe`.

v0.1.1 release checks:

1. Run the full validation command set.
2. Confirm the installer filename includes `0.1.1`.
3. Confirm the installer remains unsigned.
4. Install over a v0.1.0 profile if available.
5. Confirm `%APPDATA%\com.luma.musicplayer\library.sqlite3` remains present.
6. Confirm existing songs, playlists, settings, and playback data remain intact.
7. Confirm no real music files are deleted.
8. Confirm large-library optimizations remain active: virtualized Songs list, virtualized QueuePanel, compatible SQLite indexes.

SQLite compatibility:

- v0.1.1 uses `CREATE INDEX IF NOT EXISTS` for new indexes.
- Existing SQLite rows are not dropped or rewritten.
- Index migration is safe for existing v0.1.0 libraries.

Current v0.1.1 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.1_x64-setup.exe
Size: 36,532,762 bytes
SHA256: F9CD0A151C848EFAADAA8BC30608C6D17CCFAE1EACA4ADE4CD0FACF1C9E5909F
Signature: NotSigned
```

Validation result - 2026-05-03:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed.
- `npm run tauri build`: passed.
- `docker compose config`: passed.

Known limits to watch:

- Startup still reads the whole SQLite song list into memory.
- Very large embedded cover art can still increase memory use.
- Metadata parsing speed is limited by file health and disk throughput.

## 20. v0.1.2 hotfix validation

Scope:

- Hotfix release only.
- No new features, UI redesign, dependency upgrades, SQLite schema changes, lyrics, iOS, cloud sync, auto-update, or code signing.
- Do not reset SQLite.
- Do not delete real music files.

Version expectations:

- `package.json` version is `0.1.2`.
- `package-lock.json` version is `0.1.2`.
- `src-tauri/Cargo.toml` version is `0.1.2`.
- `src-tauri/tauri.conf.json` version is `0.1.2`.
- NSIS output file is `Luma Music Player_0.1.2_x64-setup.exe`.

Playback queue regression checks:

1. Run `npm run dev:desktop`.
2. Clear the search box.
3. From Songs, click the first non-missing local song.
4. Click PlayerBar `Next`; current song, artwork, progress, and queue highlight should move to the next playable song.
5. Click PlayerBar `Previous`; playback should return to the previous playable song or restart the current song when progress is past the restart threshold.
6. Search down to a single visible song and confirm `Next` either falls back to the playable library queue or clearly reaches the end if no other playable songs exist.
7. Open a playlist, play a song from the playlist rows, and confirm `Next` stays inside that playlist queue.
8. Open Album detail and Artist detail, play a row, and confirm `Next` stays inside that detail context.
9. Confirm missing songs are skipped by next/previous and cannot crash playback.
10. Confirm tray `Next` and `Previous` follow the same behavior.

Compatibility:

- v0.1.2 does not add or remove SQLite tables or indexes.
- Existing songs, playlists, settings, playback state, and real music files are preserved.

Current v0.1.2 installer:

```text
D:\musicplayer\src-tauri\target\release\bundle\nsis\Luma Music Player_0.1.2_x64-setup.exe
Size: 36,531,716 bytes
SHA256: E10751F0542E89C99BBEE07225655B388973CCAFEE4CD7557E189BCE2861D862
Signature: NotSigned
```

Validation result - 2026-05-03:

- Manual `npm run dev:desktop` playback queue verification: passed.
- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed.
- `npm run tauri build`: passed.
- `docker compose config`: passed.

## 21. Now Playing and lyrics UI validation

Scope:

- Frontend Now Playing overlay and lyrics UI only.
- No automatic lyric downloads, online lyric API, scraping, iOS, cloud sync, code signing, auto-update, installer rebuild, or SQLite schema change.
- Do not reset SQLite.
- Do not delete real music files.

Manual desktop checks:

1. Run `npm run dev:desktop`.
2. Start a non-missing song from Songs.
3. Click the current-song area in the bottom PlayerBar.
4. Confirm the Now Playing overlay opens without interrupting playback.
5. Press `Esc` and confirm the overlay closes.
6. Open again and click the close button.
7. Confirm play/pause updates both Now Playing and PlayerBar.
8. Confirm Next and Previous update Now Playing, PlayerBar, Hero, and QueuePanel together.
9. Confirm seek/progress and volume controls stay synced.
10. Toggle Like and confirm the state updates in Now Playing and the song row.
11. Confirm missing songs show an error state and do not crash.
12. Confirm no-song state does not crash if the overlay is opened while no current song exists.

Web/Demo checks:

1. Run `npm run dev:web -- --port 1421`.
2. Open `http://127.0.0.1:1421`.
3. Play a demo song.
4. Click the PlayerBar current-song area and confirm Now Playing opens.
5. Confirm `Esc`, close button, play/pause, next/previous, progress, volume, and like/unlike work without Tauri APIs.
6. Confirm Lyrics shows `No lyrics available` and `Add synced lyrics support in a future version`.

Current lyric limits:

- `lyricsText` and `lyricsSource` are frontend type/UI reservations only.
- Lyrics are not saved to SQLite.
- Automatic downloads and online lyric providers are not supported.
- Manual `.lrc` import and synced lyrics are future work.

Validation result - 2026-05-03:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run dev:desktop`: short start passed; Vite, Tauri debug app, SQLite initialization, and 134-song library load were observed.
- `docker compose config`: passed.
- Web/Demo automated smoke: passed with Playwright against `npm run dev:web -- --port 1421`; Now Playing opened from PlayerBar, Lyrics empty state rendered, Next updated PlayerBar, progress/volume/like state synced, close button and `Esc` closed the overlay, and `window.__TAURI_INTERNALS__` was false.

## 22. v0.2.0 release validation

Scope:

- Release build and validation only.
- No new features beyond the completed Now Playing overlay and Lyrics UI reservation.
- No dependency upgrades, SQLite schema changes, database reset, real music file deletion, iOS, cloud sync, code signing, or auto-update.

Version expectations:

- `package.json` version is `0.2.0`.
- `package-lock.json` version is `0.2.0`.
- `src-tauri/Cargo.toml` version is `0.2.0`.
- `src-tauri/Cargo.lock` app package version is `0.2.0`.
- `src-tauri/tauri.conf.json` version is `0.2.0`.
- NSIS output file is `Luma Music Player_0.2.0_x64-setup.exe`.

Feature checks:

1. Start a song.
2. Click the PlayerBar current-song area and confirm Now Playing opens.
3. Confirm large cover art, title, artist, album, liked state, and controls render.
4. Confirm play/pause, next/previous, progress, volume, and like/unlike stay synced with PlayerBar and Hero.
5. Confirm the Lyrics panel shows the no-lyrics empty state.
6. Confirm `Esc` and the close button close the overlay.
7. Confirm missing songs do not crash the overlay.
8. Confirm Web/Demo mode opens the same overlay without Tauri API calls.

Lyrics limits:

- Automatic lyric downloads are not supported.
- Online lyric APIs and lyric scraping are not supported.
- Synced LRC timing is not implemented.
- Manual `.lrc` import is future work.

Compatibility:

- v0.2.0 does not add or remove SQLite tables or indexes.
- Existing songs, playlists, settings, playback state, and real music files are preserved.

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

## 23. Manual .lrc lyrics validation

Scope:

- Manual local `.lrc` import and Now Playing synced lyrics only.
- No online lyric API, automatic lyric download, lyric scraping, iOS, cloud sync, auto-update, code signing, installer rebuild, or version bump.
- Do not reset SQLite.
- Do not delete real music files or real `.lrc` files.

Manual desktop checks:

1. Run `npm run dev:desktop`.
2. Start a non-missing local song from Songs.
3. Open Now Playing from the PlayerBar current-song area.
4. Confirm Lyrics shows `No lyrics available` and `Import an .lrc file to sync lyrics with this track`.
5. Click `Import .lrc lyrics` and choose a valid `.lrc` file.
6. Confirm the lyrics source shows `Manual .lrc`.
7. Confirm timed lyrics render in ascending time order.
8. Play the song and confirm the current lyric line highlights as playback progresses.
9. Drag the progress slider and confirm the highlighted lyric jumps to the matching time.
10. Use Next/Previous and confirm lyrics load for the new current song.
11. Quit and restart the app, then confirm imported lyrics still display.
12. Move or delete the original `.lrc` file and confirm the imported lyrics still display from SQLite.
13. Click `Clear lyrics` and confirm the panel returns to the no-lyrics empty state.
14. Confirm `Clear lyrics` did not delete the real `.lrc` file.
15. Import a damaged, empty, or no-timestamp `.lrc` and confirm the app shows an error or `No timed lyrics found` without crashing.
16. Play a desktop Demo song and confirm the panel shows `Lyrics for demo songs are not persisted in desktop mode` instead of a SQLite foreign-key error.

Web/Demo checks:

1. Run `npm run dev:web -- --port 1421`.
2. Open `http://127.0.0.1:1421`.
3. Play a demo song and open Now Playing.
4. Import a `.lrc` file from the Lyrics panel.
5. Confirm lyrics are stored under browser `localStorage` key `luma-music-player.lyrics`.
6. Confirm `window.__TAURI_INTERNALS__` is absent and no Tauri dialog, fs, SQLite, or persisted-scope API is called.
7. Refresh the page and confirm the demo lyrics reload from `localStorage`.
8. Clear lyrics and confirm only the `localStorage` lyrics entry is removed.

SQLite expectations:

```text
lyrics.id
lyrics.song_id
lyrics.source
lyrics.file_path
lyrics.raw_text
lyrics.parsed_json
lyrics.created_at
lyrics.updated_at
idx_lyrics_song_id(song_id)
```

Compatibility expectations:

- `lyrics.song_id` references `songs.id` with `ON DELETE CASCADE`.
- Migration uses `CREATE TABLE IF NOT EXISTS` and `CREATE UNIQUE INDEX IF NOT EXISTS`.
- Existing songs, playlists, settings, playback queue, liked state, recently played state, and real files are preserved.
- Re-importing lyrics updates the existing row for the song instead of inserting duplicates.

Command validation - 2026-05-03:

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
- SQLite in-memory upsert check for one lyrics row per song: passed.

## 24. v0.3.0 release validation

Scope:

- Release build and validation for manual `.lrc` import and Now Playing synced lyrics.
- No new features beyond the verified lyrics implementation.
- No dependency upgrades, broad UI redesign, database reset, real music file deletion, real `.lrc` file deletion, iOS, cloud sync, code signing, or auto-update.

Version expectations:

- `package.json` version is `0.3.0`.
- `package-lock.json` version is `0.3.0`.
- `src-tauri/Cargo.toml` version is `0.3.0`.
- `src-tauri/Cargo.lock` app package version is `0.3.0`.
- `src-tauri/tauri.conf.json` version is `0.3.0`.
- NSIS output file is `Luma Music Player_0.3.0_x64-setup.exe`.

Feature checks:

1. Start a local song.
2. Open Now Playing from the PlayerBar.
3. Import a valid `.lrc` file from the Lyrics panel.
4. Confirm current lyric line highlighting follows playback progress.
5. Drag the progress slider and confirm highlighting jumps to the matching lyric line.
6. Use Next/Previous and confirm lyrics switch with the song.
7. Restart the app and confirm imported lyrics still display.
8. Move or delete the original `.lrc` file and confirm imported lyrics still display from SQLite.
9. Click `Clear lyrics` and confirm the no-lyrics state returns.
10. Confirm the real `.lrc` file was not deleted by `Clear lyrics`.

Compatibility:

- v0.3.0 preserves existing `songs`, `playlists`, `playlist_songs`, and `settings` table structures.
- v0.3.0 preserves the compatible `lyrics` table migration.
- Existing songs, playlists, settings, playback state, liked state, recently played data, and real files are preserved.
- Online lyric APIs, automatic lyric downloads, and lyric scraping are not supported.

Validation result - 2026-05-03:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.0_x64-setup.exe`.
- `docker compose config`: passed.
- Release executable version metadata reports product/file version `0.3.0`.

## 25. v0.3.1 hotfix release validation

Scope:

- Hotfix release validation for the verified Next/Previous playback resume fix.
- No new features beyond the playback bug fix.
- No dependency upgrades, UI changes, SQLite schema changes, database reset, real music file deletion, real `.lrc` file deletion, code signing, or auto-update.

Version expectations:

- `package.json` version is `0.3.1`.
- `package-lock.json` version is `0.3.1`.
- `src-tauri/Cargo.toml` version is `0.3.1`.
- `src-tauri/Cargo.lock` app package version is `0.3.1`.
- `src-tauri/tauri.conf.json` version is `0.3.1`.
- NSIS output file is `Luma Music Player_0.3.1_x64-setup.exe`.

Hotfix checks:

1. Start playback from the PlayerBar.
2. Click Next several times and confirm each new song starts playing automatically.
3. Click Previous several times and confirm each new song starts playing automatically.
4. Pause playback, click Next, and confirm the current song changes without autoplay.
5. Open Now Playing and confirm Next/Previous uses the same behavior.
6. Confirm progress resets to 0 after a track switch.
7. Confirm synced lyrics still load for the new current song and start from 0 seconds.

Compatibility:

- v0.3.1 does not change the v0.3.0 manual `.lrc` import flow.
- v0.3.1 does not change the SQLite `lyrics` table or unique song-id index.
- Existing songs, playlists, settings, playback state, liked state, recently played data, lyrics records, and real files are preserved.

Validation result - 2026-05-03:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check`: passed.
- `npm run tauri -- info`: passed with existing outdated package notices only.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.1_x64-setup.exe`.
- `docker compose config`: passed.
- Release executable version metadata reports product/file version `0.3.1`.

## 26. v0.3.2 performance patch release validation

Scope:

- Patch release validation for the verified large-library performance cleanup.
- No new features beyond performance and reliability work.
- No dependency upgrades, UI redesign, existing SQLite table structure changes, database reset, real music file deletion, real `.lrc` file deletion, code signing, or auto-update.

Version expectations:

- `package.json` version is `0.3.2`.
- `package-lock.json` version is `0.3.2`.
- `src-tauri/Cargo.toml` version is `0.3.2`.
- `src-tauri/Cargo.lock` app package version is `0.3.2`.
- `src-tauri/tauri.conf.json` version is `0.3.2`.
- NSIS output file is `Luma Music Player_0.3.2_x64-setup.exe`.

Patch checks:

1. Confirm Songs search/sort still works.
2. Confirm Albums and Artists aggregate correctly after search changes.
3. Confirm large Songs and QueuePanel lists scroll normally.
4. Confirm Next/Previous automatic playback behavior from v0.3.1 remains intact.
5. Confirm synced lyrics still lazy-load for the current song and are not loaded in bulk at startup.
6. Confirm the compatible SQLite indexes `idx_songs_added_at_title` and `idx_playlist_songs_playlist_order_added` are created with `CREATE INDEX IF NOT EXISTS`.

Compatibility:

- v0.3.2 does not change existing SQLite table structures.
- v0.3.2 preserves the v0.3.0 `lyrics` table and the v0.3.1 playback resume fix.
- Existing songs, playlists, settings, playback state, liked state, recently played data, lyrics records, and real files are preserved.

Validation result - 2026-05-04:

- `npm run typecheck`: passed.
- `npm run build`: passed.
- `cargo check --manifest-path src-tauri/Cargo.toml`: passed.
- `cargo test --manifest-path src-tauri/Cargo.toml`: passed, 4 tests.
- `npm run tauri build`: passed and produced `Luma Music Player_0.3.2_x64-setup.exe`.
- `docker compose config`: passed.
- `npm run tauri -- info`: previously timed out without output in this shell; not treated as a release blocker because the build chain passed.
