# Development Checklist

Last updated: 2026-05-01

## 每次开发前要检查什么

1. 确认当前工作目录：`D:\musicplayer`。
2. 如果有 `.git`，先运行 `git status`；当前目录暂时没有 `.git`。
3. 阅读最近上下文：
   - `PROJECT_STATUS.md`
   - `README.md`
   - `DESKTOP_TESTING.md`
4. 确认任务范围，不要夹带歌词、iOS、系统托盘、Windows 打包等未要求内容。
5. 先搜索相关文件和现有模式，再编辑。
6. 若涉及桌面端能力，确认是否需要改：
   - `src-tauri/src/database.rs`
   - `src-tauri/src/lib.rs`
   - `src/store/playerStore.ts`
7. 若涉及 Web/Demo 模式，确认 `isTauri()` fallback 不会调用 Tauri API。
8. 若涉及本地文件播放，确认 persisted-scope 和 `convertFileSrc(filePath)` 逻辑不被破坏。
9. 若涉及 SQLite，确认 migration 是 `CREATE TABLE IF NOT EXISTS` / `CREATE INDEX IF NOT EXISTS`，兼容已有用户数据库。
10. 若涉及删除行为，确认不会删除真实音乐文件，除非用户明确要求。

## 每次开发后要运行哪些命令

在项目根目录运行：

```powershell
npm run typecheck
npm run build
npm run tauri -- info
docker compose config
```

Rust 检查在 Tauri 目录运行：

```powershell
cd src-tauri
cargo check
cd ..
```

如果改了 Rust 格式：

```powershell
cd src-tauri
cargo fmt
cd ..
```

如果改了前端 UI，建议额外运行：

```powershell
npm run dev:web -- --port 1421
```

`npm run dev:desktop` 是长驻命令。验证时只需要确认 Vite/Tauri 启动成功和窗口可打开，不要等待它自然退出。

## 桌面端验证清单

启动：

```powershell
npm run dev:desktop
```

基础预期：

- Vite dev server 在 `http://localhost:1420`。
- Tauri 窗口标题为 `Luma Music Player`。
- SQLite 初始化日志出现。
- 音乐库能从 SQLite 加载。

本地曲库：

- 手动导入本地音频。
- 扫描音乐文件夹。
- 重复扫描不重复写入。
- 默认音乐文件夹重启后仍存在。
- 删除真实文件后重新扫描显示 missing。
- 恢复真实文件后重新扫描取消 missing。
- 从音乐库移除只删除 SQLite 记录，不删除真实文件。

播放：

- 播放本地音频成功。
- 播放后 `playCount` / `lastPlayedAt` 更新。
- Liked Songs 重启后保持。
- Recently Played 按最近播放排序。
- 播放模式切换顺序正确。
- 队列操作正确。
- 播放状态重启后恢复但不自动播放。

Playlists：

- 创建播放列表。
- 从 Songs 行添加歌曲到播放列表。
- 打开播放列表详情。
- 播放播放列表。
- 从播放列表移除歌曲。
- 清空播放列表。
- 删除播放列表。
- 重启后播放列表和歌曲关系仍存在。
- 删除播放列表不会删除真实音乐文件。

## Web/Demo 验证清单

启动：

```powershell
npm run dev:web -- --port 1421
```

预期：

- 页面正常加载 Demo 曲库。
- `window.__TAURI_INTERNALS__` 不存在。
- 不调用 SQLite、dialog、fs 或 persisted-scope。
- 导入/扫描显示桌面端可用提示。
- 播放、暂停、队列、播放模式可用。
- Liked Songs 在当前 Web 会话中可用。
- 播放状态写入 `localStorage`。
- Playlists 使用 `localStorage` fallback，可创建、添加 Demo 歌曲、播放、删除。

## Docker 验证清单

配置验证：

```powershell
docker compose config
```

如果 Docker Desktop Linux engine 已启动，可继续：

```powershell
docker compose build
docker compose up -d
```

访问：

```text
http://localhost:8080
```

预期：

- 只运行 Web/Demo bundle。
- 不启用 Tauri、SQLite、dialog、fs、persisted-scope。
- Demo 播放器可加载。

## 不要轻易重构的模块

- `src/store/playerStore.ts`: 播放、曲库、扫描、播放状态、播放列表都集中在这里，改动前先定位最小切口。
- `src/hooks/useAudioPlayer.ts`: 实际播放副作用和播放记录触发点，改动风险较高。
- `src-tauri/src/database.rs`: SQLite schema 和 Tauri command 都在这里，必须兼容已有数据库。
- `src-tauri/src/lib.rs`: 插件注册和 command 注册顺序不要随意调整。
- `src/components/SongsView.tsx`: 多个视图复用的行级操作组件，避免为单个页面大改版。
- `src/components/PlayerBar.tsx`: 播放控制入口，影响核心播放体验。
- `src/components/QueuePanel.tsx`: 队列状态和当前播放关系紧密。
- `src/utils/librarySorting.ts` / `src/utils/libraryFilters.ts`: 多视图共享搜索和排序。

## 开发约束提醒

- 不要做歌词。
- 不要做 iOS。
- 不要做系统托盘。
- 不要做 Windows 打包，除非任务明确要求。
- 不要大规模 UI 重设计。
- 不要删除用户真实音乐文件。
- 不要重写已经通过验证的核心逻辑。
- 文档更新和功能开发尽量分开提交/分开任务。
