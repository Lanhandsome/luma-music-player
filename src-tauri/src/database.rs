use std::{
    collections::{HashMap, HashSet},
    fs,
    path::{Path, PathBuf},
    time::{Duration, Instant},
};

use chrono::{SecondsFormat, Utc};
use rusqlite::{params, Connection, OptionalExtension, Row};
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter, Manager};

use crate::metadata;

const DATABASE_FILENAME: &str = "library.sqlite3";
const DEFAULT_MUSIC_FOLDER_KEY: &str = "default_music_folder";
const PLAYBACK_STATE_KEY: &str = "playback_state";
const DESKTOP_SETTINGS_KEY: &str = "desktop_settings";
const APPEARANCE_SETTINGS_KEY: &str = "appearance_settings";
const WINDOW_STATE_KEY: &str = "window_state";
const SCAN_PROGRESS_EVENT: &str = "library-scan-progress";
const SCAN_PROGRESS_EMIT_INTERVAL: Duration = Duration::from_millis(120);
const LOCAL_MUSIC_COVER: &str = "/covers/local-import.svg";
const UNKNOWN_ARTIST: &str = "Unknown Artist";
const UNKNOWN_ALBUM: &str = "Unknown Album";

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LibrarySong {
    pub id: String,
    pub title: String,
    pub artist: String,
    pub album: String,
    pub duration: f64,
    pub cover_url: String,
    pub file_path: String,
    pub source: String,
    pub extension: String,
    pub file_size: u64,
    pub liked: bool,
    pub play_count: i64,
    pub added_at: String,
    pub last_played_at: Option<String>,
    pub metadata_error: Option<String>,
    pub missing: bool,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveImportedSongsResult {
    pub saved: usize,
    pub skipped: usize,
    pub parse_failed: usize,
    pub songs: Vec<LibrarySong>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LibrarySettings {
    pub default_music_folder: Option<String>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PlaybackState {
    pub queue_ids: Vec<String>,
    pub current_song_id: Option<String>,
    pub current_time: f64,
    pub volume: f64,
    pub muted: bool,
    pub playback_mode: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DesktopSettings {
    pub close_to_tray: bool,
    pub show_tray_icon: bool,
    pub remember_window_state: bool,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppearanceSettings {
    pub theme: String,
    pub accent_color: String,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WindowStateRecord {
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
    pub maximized: bool,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Playlist {
    pub id: String,
    pub name: String,
    pub description: String,
    pub cover_url: String,
    pub created_at: String,
    pub updated_at: String,
    pub song_count: i64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PlaylistSong {
    pub song: LibrarySong,
    pub added_at: String,
    pub sort_order: i64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PlaylistDetail {
    pub playlist: Playlist,
    pub songs: Vec<PlaylistSong>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppDataInfo {
    pub app_data_dir: String,
    pub database_path: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LibraryStats {
    pub local_song_count: i64,
    pub demo_song_count: i64,
    pub missing_song_count: i64,
    pub playlist_count: i64,
    pub total_duration: f64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PlaylistSongLink {
    pub playlist_id: String,
    pub song_id: String,
    pub added_at: String,
    pub sort_order: i64,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SettingRecord {
    pub key: String,
    pub value: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LibraryExport {
    pub exported_at: String,
    pub songs: Vec<LibrarySong>,
    pub lyrics: Vec<SongLyrics>,
    pub playlists: Vec<Playlist>,
    pub playlist_songs: Vec<PlaylistSongLink>,
    pub settings: Vec<SettingRecord>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FolderScanProgress {
    pub is_scanning: bool,
    pub folder_path: Option<String>,
    pub current_path: Option<String>,
    pub total_files: usize,
    pub processed: usize,
    pub imported: usize,
    pub skipped: usize,
    pub parse_failed: usize,
    pub missing_or_no_access: usize,
    pub message: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FolderScanResult {
    pub folder_path: String,
    pub total_files: usize,
    pub processed: usize,
    pub imported: usize,
    pub skipped: usize,
    pub parse_failed: usize,
    pub missing_or_no_access: usize,
    pub songs: Vec<LibrarySong>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LyricLine {
    pub time: f64,
    pub text: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SongLyrics {
    pub id: String,
    pub song_id: String,
    pub source: String,
    pub file_path: Option<String>,
    pub raw_text: String,
    pub parsed_json: String,
    pub lines: Vec<LyricLine>,
    pub created_at: String,
    pub updated_at: String,
}

pub fn init_database(app: &AppHandle) -> Result<(), String> {
    let path = database_path(app)?;
    let conn = Connection::open(&path)
        .map_err(|error| format!("Unable to open SQLite database: {error}"))?;
    migrate(&conn)?;
    println!(
        "[LumaPlayer] SQLite library initialized at {}",
        path.display()
    );
    Ok(())
}

pub fn database_path(app: &AppHandle) -> Result<PathBuf, String> {
    let app_data_dir = app
        .path()
        .app_data_dir()
        .map_err(|error| format!("Unable to resolve app data directory: {error}"))?;

    fs::create_dir_all(&app_data_dir)
        .map_err(|error| format!("Unable to create app data directory: {error}"))?;

    Ok(app_data_dir.join(DATABASE_FILENAME))
}

fn open_connection(app: &AppHandle) -> Result<Connection, String> {
    let path = database_path(app)?;
    Connection::open(path).map_err(|error| format!("Unable to open SQLite database: {error}"))
}

fn migrate(conn: &Connection) -> Result<(), String> {
    conn.execute_batch(
        r#"
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS songs (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            artist TEXT NOT NULL,
            album TEXT NOT NULL,
            duration REAL NOT NULL DEFAULT 0,
            cover_url TEXT NOT NULL,
            file_path TEXT NOT NULL UNIQUE,
            source TEXT NOT NULL,
            extension TEXT NOT NULL,
            file_size INTEGER NOT NULL DEFAULT 0,
            liked INTEGER NOT NULL DEFAULT 0,
            play_count INTEGER NOT NULL DEFAULT 0,
            added_at TEXT NOT NULL,
            last_played_at TEXT,
            metadata_error TEXT,
            missing INTEGER NOT NULL DEFAULT 0
        );

        CREATE INDEX IF NOT EXISTS idx_songs_file_path ON songs(file_path);
        CREATE INDEX IF NOT EXISTS idx_songs_added_at ON songs(added_at);
        CREATE INDEX IF NOT EXISTS idx_songs_source ON songs(source);
        CREATE INDEX IF NOT EXISTS idx_songs_missing ON songs(missing);
        CREATE INDEX IF NOT EXISTS idx_songs_liked ON songs(liked);
        CREATE INDEX IF NOT EXISTS idx_songs_last_played_at ON songs(last_played_at);
        CREATE INDEX IF NOT EXISTS idx_songs_source_missing ON songs(source, missing);
        CREATE INDEX IF NOT EXISTS idx_songs_added_at_title
            ON songs(added_at, title COLLATE NOCASE);

        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS lyrics (
            id TEXT PRIMARY KEY,
            song_id TEXT NOT NULL,
            source TEXT NOT NULL,
            file_path TEXT,
            raw_text TEXT NOT NULL,
            parsed_json TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
        );

        CREATE UNIQUE INDEX IF NOT EXISTS idx_lyrics_song_id
            ON lyrics(song_id);

        CREATE TABLE IF NOT EXISTS playlists (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            cover_url TEXT NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS playlist_songs (
            playlist_id TEXT NOT NULL,
            song_id TEXT NOT NULL,
            added_at TEXT NOT NULL,
            sort_order INTEGER NOT NULL DEFAULT 0,
            PRIMARY KEY (playlist_id, song_id),
            FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
            FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_playlist_songs_playlist_order
            ON playlist_songs(playlist_id, sort_order);
        CREATE INDEX IF NOT EXISTS idx_playlist_songs_playlist_order_added
            ON playlist_songs(playlist_id, sort_order, added_at);
        CREATE INDEX IF NOT EXISTS idx_playlist_songs_song_id
            ON playlist_songs(song_id);
        CREATE INDEX IF NOT EXISTS idx_playlists_updated_at
            ON playlists(updated_at);
        "#,
    )
    .map_err(|error| format!("Unable to migrate SQLite database: {error}"))?;

    Ok(())
}

#[tauri::command]
pub fn load_library(app: AppHandle) -> Result<Vec<LibrarySong>, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;

    let mut songs = query_all_songs(&conn)?;
    let mut update_missing_state = conn
        .prepare_cached("UPDATE songs SET missing = ?1 WHERE id = ?2")
        .map_err(|error| format!("Unable to prepare missing state update: {error}"))?;

    for song in &mut songs {
        let missing = fs::metadata(&song.file_path).is_err();

        if missing != song.missing {
            update_missing_state
                .execute(params![bool_to_i64(missing), &song.id])
                .map_err(|error| format!("Unable to update missing state: {error}"))?;
            println!(
                "[LumaPlayer] Missing state changed for {}: {}",
                song.file_path, missing
            );
            song.missing = missing;
        }
    }

    println!(
        "[LumaPlayer] Loaded {} songs from SQLite library",
        songs.len()
    );
    Ok(songs)
}

#[tauri::command]
pub fn save_imported_songs(
    app: AppHandle,
    songs: Vec<LibrarySong>,
) -> Result<SaveImportedSongsResult, String> {
    let mut conn = open_connection(&app)?;
    migrate(&conn)?;

    let mut existing_paths = query_existing_file_paths(&conn)?;
    let tx = conn
        .transaction()
        .map_err(|error| format!("Unable to start SQLite transaction: {error}"))?;
    let parse_failed = songs
        .iter()
        .filter(|song| {
            song.metadata_error
                .as_deref()
                .is_some_and(|error| !error.is_empty())
        })
        .count();

    let mut saved = Vec::new();
    let mut skipped = 0;

    for mut song in songs {
        if existing_paths.contains(&song.file_path) {
            skipped += 1;
            continue;
        }

        song.source = "local".to_string();
        song.missing = fs::metadata(&song.file_path).is_err();
        let saved_file_path = song.file_path.clone();

        tx.execute(
            r#"
            INSERT INTO songs (
                id, title, artist, album, duration, cover_url, file_path, source,
                extension, file_size, liked, play_count, added_at, last_played_at,
                metadata_error, missing
            )
            VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16)
            "#,
            params![
                &song.id,
                &song.title,
                &song.artist,
                &song.album,
                song.duration,
                &song.cover_url,
                &song.file_path,
                &song.source,
                &song.extension,
                song.file_size as i64,
                bool_to_i64(song.liked),
                song.play_count,
                &song.added_at,
                &song.last_played_at,
                &song.metadata_error,
                bool_to_i64(song.missing),
            ],
        )
        .map_err(|error| format!("Unable to insert song into SQLite database: {error}"))?;

        saved.push(song);
        existing_paths.insert(saved_file_path);
    }

    tx.commit()
        .map_err(|error| format!("Unable to commit SQLite transaction: {error}"))?;

    println!(
        "[LumaPlayer] Imported songs saved: {}, skipped duplicates: {}, metadata parse failures: {}",
        saved.len(), skipped, parse_failed
    );

    Ok(SaveImportedSongsResult {
        saved: saved.len(),
        skipped,
        parse_failed,
        songs: saved,
    })
}

#[tauri::command]
pub fn remove_song_from_library(app: AppHandle, id: String) -> Result<bool, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;
    let removed = conn
        .execute("DELETE FROM songs WHERE id = ?1", params![id])
        .map_err(|error| format!("Unable to remove song from SQLite database: {error}"))?;

    Ok(removed > 0)
}

#[tauri::command]
pub fn mark_song_missing(app: AppHandle, id: String, missing: bool) -> Result<bool, String> {
    let conn = open_connection(&app)?;
    let updated = conn
        .execute(
            "UPDATE songs SET missing = ?1 WHERE id = ?2",
            params![bool_to_i64(missing), id],
        )
        .map_err(|error| format!("Unable to mark song missing: {error}"))?;

    Ok(updated > 0)
}

#[tauri::command]
pub fn update_song_liked(app: AppHandle, song_id: String, liked: bool) -> Result<bool, String> {
    let conn = open_connection(&app)?;
    let updated = conn
        .execute(
            "UPDATE songs SET liked = ?1 WHERE id = ?2",
            params![bool_to_i64(liked), song_id],
        )
        .map_err(|error| format!("Unable to update song liked state: {error}"))?;

    Ok(updated > 0)
}

#[tauri::command]
pub fn record_song_played(app: AppHandle, id: String, played_at: String) -> Result<bool, String> {
    let conn = open_connection(&app)?;
    let updated = conn
        .execute(
            r#"
            UPDATE songs
            SET play_count = play_count + 1,
                last_played_at = ?1,
                missing = 0
            WHERE id = ?2
            "#,
            params![played_at, id],
        )
        .map_err(|error| format!("Unable to record song playback: {error}"))?;

    Ok(updated > 0)
}

#[tauri::command]
pub fn import_lrc_lyrics(
    app: AppHandle,
    song_id: String,
    file_path: String,
) -> Result<SongLyrics, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;

    ensure_song_exists(&conn, &song_id)?;
    ensure_lrc_file_path(&file_path)?;

    let raw_bytes =
        fs::read(&file_path).map_err(|error| format!("Unable to read .lrc lyrics file: {error}"))?;
    let raw_text = String::from_utf8_lossy(&raw_bytes)
        .trim_start_matches('\u{feff}')
        .to_string();

    if raw_text.trim().is_empty() {
        return Err("Selected .lrc lyrics file is empty".to_string());
    }

    let lines = parse_lrc_lines(&raw_text);
    let parsed_json = serde_json::to_string(&lines)
        .map_err(|error| format!("Unable to serialize parsed lyrics: {error}"))?;
    let now = timestamp_now();
    let id = format!("lyrics-{}", stable_hash(&song_id));

    conn.execute(
        r#"
        INSERT INTO lyrics (id, song_id, source, file_path, raw_text, parsed_json, created_at, updated_at)
        VALUES (?1, ?2, 'manual_lrc', ?3, ?4, ?5, ?6, ?7)
        ON CONFLICT(song_id) DO UPDATE SET
            source = excluded.source,
            file_path = excluded.file_path,
            raw_text = excluded.raw_text,
            parsed_json = excluded.parsed_json,
            updated_at = excluded.updated_at
        "#,
        params![&id, &song_id, &file_path, &raw_text, &parsed_json, &now, &now],
    )
    .map_err(|error| format!("Unable to save .lrc lyrics to SQLite: {error}"))?;

    query_lyrics_by_song_id(&conn, &song_id)?
        .ok_or_else(|| "Imported lyrics were not found after saving".to_string())
}

#[tauri::command]
pub fn get_song_lyrics(app: AppHandle, song_id: String) -> Result<Option<SongLyrics>, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;
    query_lyrics_by_song_id(&conn, &song_id)
}

#[tauri::command]
pub fn clear_song_lyrics(app: AppHandle, song_id: String) -> Result<bool, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;
    let deleted = conn
        .execute("DELETE FROM lyrics WHERE song_id = ?1", params![song_id])
        .map_err(|error| format!("Unable to clear lyrics from SQLite: {error}"))?;

    Ok(deleted > 0)
}

#[tauri::command]
pub fn create_playlist(
    app: AppHandle,
    name: String,
    description: Option<String>,
    cover_url: Option<String>,
) -> Result<Playlist, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;

    let name = normalize_playlist_name(name)?;
    let description = normalize_playlist_text(description);
    let cover_url = normalize_playlist_cover(cover_url);
    let created_at = timestamp_now();
    let updated_at = created_at.clone();
    let id = format!("playlist-{}", stable_hash(&format!("{name}:{created_at}")));

    conn.execute(
        r#"
        INSERT INTO playlists (id, name, description, cover_url, created_at, updated_at)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6)
        "#,
        params![
            &id,
            &name,
            &description,
            &cover_url,
            &created_at,
            &updated_at
        ],
    )
    .map_err(|error| format!("Unable to create playlist: {error}"))?;

    query_playlist_by_id(&conn, &id)?.ok_or_else(|| "Created playlist was not found".to_string())
}

#[tauri::command]
pub fn update_playlist(
    app: AppHandle,
    id: String,
    name: Option<String>,
    description: Option<String>,
    cover_url: Option<String>,
) -> Result<Playlist, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;

    let name = name.map(normalize_playlist_name).transpose()?;
    let description = description.map(|value| value.trim().to_string());
    let cover_url = cover_url.map(|value| normalize_playlist_cover(Some(value)));
    let updated_at = timestamp_now();

    let updated = conn
        .execute(
            r#"
            UPDATE playlists
            SET name = COALESCE(?1, name),
                description = COALESCE(?2, description),
                cover_url = COALESCE(?3, cover_url),
                updated_at = ?4
            WHERE id = ?5
            "#,
            params![
                name.as_deref(),
                description.as_deref(),
                cover_url.as_deref(),
                &updated_at,
                &id,
            ],
        )
        .map_err(|error| format!("Unable to update playlist: {error}"))?;

    if updated == 0 {
        return Err("Playlist not found".to_string());
    }

    query_playlist_by_id(&conn, &id)?.ok_or_else(|| "Updated playlist was not found".to_string())
}

#[tauri::command]
pub fn delete_playlist(app: AppHandle, id: String) -> Result<bool, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;

    let deleted = conn
        .execute("DELETE FROM playlists WHERE id = ?1", params![id])
        .map_err(|error| format!("Unable to delete playlist: {error}"))?;

    Ok(deleted > 0)
}

#[tauri::command]
pub fn list_playlists(app: AppHandle) -> Result<Vec<Playlist>, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;
    query_playlists(&conn)
}

#[tauri::command]
pub fn get_playlist_detail(app: AppHandle, id: String) -> Result<Option<PlaylistDetail>, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;
    query_playlist_detail(&conn, &id)
}

#[tauri::command]
pub fn add_song_to_playlist(
    app: AppHandle,
    playlist_id: String,
    song_id: String,
) -> Result<PlaylistDetail, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;

    if query_playlist_by_id(&conn, &playlist_id)?.is_none() {
        return Err("Playlist not found".to_string());
    }

    let song_exists = conn
        .query_row(
            "SELECT COUNT(1) FROM songs WHERE id = ?1",
            params![&song_id],
            |row| row.get::<_, i64>(0),
        )
        .map_err(|error| format!("Unable to check playlist song: {error}"))?;
    if song_exists == 0 {
        return Err("Song not found in local SQLite library".to_string());
    }

    let next_sort_order = conn
        .query_row(
            "SELECT COALESCE(MAX(sort_order) + 1, 0) FROM playlist_songs WHERE playlist_id = ?1",
            params![&playlist_id],
            |row| row.get::<_, i64>(0),
        )
        .map_err(|error| format!("Unable to read playlist order: {error}"))?;
    let added_at = timestamp_now();

    conn.execute(
        r#"
        INSERT OR IGNORE INTO playlist_songs (playlist_id, song_id, added_at, sort_order)
        VALUES (?1, ?2, ?3, ?4)
        "#,
        params![&playlist_id, &song_id, &added_at, next_sort_order],
    )
    .map_err(|error| format!("Unable to add song to playlist: {error}"))?;
    touch_playlist(&conn, &playlist_id)?;

    query_playlist_detail(&conn, &playlist_id)?
        .ok_or_else(|| "Playlist not found after adding song".to_string())
}

#[tauri::command]
pub fn remove_song_from_playlist(
    app: AppHandle,
    playlist_id: String,
    song_id: String,
) -> Result<PlaylistDetail, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;

    conn.execute(
        "DELETE FROM playlist_songs WHERE playlist_id = ?1 AND song_id = ?2",
        params![&playlist_id, &song_id],
    )
    .map_err(|error| format!("Unable to remove song from playlist: {error}"))?;
    touch_playlist(&conn, &playlist_id)?;

    query_playlist_detail(&conn, &playlist_id)?
        .ok_or_else(|| "Playlist not found after removing song".to_string())
}

#[tauri::command]
pub fn reorder_playlist_songs(
    app: AppHandle,
    playlist_id: String,
    song_ids: Vec<String>,
) -> Result<PlaylistDetail, String> {
    let mut conn = open_connection(&app)?;
    migrate(&conn)?;

    if query_playlist_by_id(&conn, &playlist_id)?.is_none() {
        return Err("Playlist not found".to_string());
    }

    let mut ordered_song_ids = Vec::new();
    let mut seen_song_ids = HashSet::new();
    for song_id in song_ids {
        if seen_song_ids.insert(song_id.clone()) {
            ordered_song_ids.push(song_id);
        }
    }

    let mut existing_statement = conn
        .prepare("SELECT song_id, added_at FROM playlist_songs WHERE playlist_id = ?1")
        .map_err(|error| format!("Unable to prepare playlist reorder query: {error}"))?;
    let existing_rows = existing_statement
        .query_map(params![&playlist_id], |row| {
            Ok((
                row.get::<_, String>("song_id")?,
                row.get::<_, String>("added_at")?,
            ))
        })
        .map_err(|error| format!("Unable to query existing playlist songs: {error}"))?;
    let mut existing_added_at = HashMap::new();
    for row in existing_rows {
        let (song_id, added_at) =
            row.map_err(|error| format!("Unable to read existing playlist song: {error}"))?;
        existing_added_at.insert(song_id, added_at);
    }
    drop(existing_statement);

    let tx = conn
        .transaction()
        .map_err(|error| format!("Unable to start playlist reorder transaction: {error}"))?;
    tx.execute(
        "DELETE FROM playlist_songs WHERE playlist_id = ?1",
        params![&playlist_id],
    )
    .map_err(|error| format!("Unable to clear playlist order: {error}"))?;

    for (index, song_id) in ordered_song_ids.iter().enumerate() {
        let added_at = existing_added_at
            .get(song_id)
            .cloned()
            .unwrap_or_else(timestamp_now);
        tx.execute(
            r#"
            INSERT INTO playlist_songs (playlist_id, song_id, added_at, sort_order)
            VALUES (?1, ?2, ?3, ?4)
            "#,
            params![&playlist_id, song_id, &added_at, index as i64],
        )
        .map_err(|error| format!("Unable to update playlist order: {error}"))?;
    }

    tx.execute(
        "UPDATE playlists SET updated_at = ?1 WHERE id = ?2",
        params![timestamp_now(), &playlist_id],
    )
    .map_err(|error| format!("Unable to update playlist timestamp: {error}"))?;
    tx.commit()
        .map_err(|error| format!("Unable to commit playlist reorder transaction: {error}"))?;

    query_playlist_detail(&conn, &playlist_id)?
        .ok_or_else(|| "Playlist not found after reordering songs".to_string())
}

#[tauri::command]
pub fn load_playback_state(app: AppHandle) -> Result<Option<PlaybackState>, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;

    let Some(value) = get_setting_value(&conn, PLAYBACK_STATE_KEY)? else {
        return Ok(None);
    };

    serde_json::from_str::<PlaybackState>(&value)
        .map(Some)
        .map_err(|error| format!("Unable to parse playback state setting: {error}"))
}

#[tauri::command]
pub fn save_playback_state(app: AppHandle, state: PlaybackState) -> Result<(), String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;
    let value = serde_json::to_string(&state)
        .map_err(|error| format!("Unable to serialize playback state: {error}"))?;
    set_setting_value(&conn, PLAYBACK_STATE_KEY, &value)?;

    Ok(())
}

pub fn default_desktop_settings() -> DesktopSettings {
    DesktopSettings {
        close_to_tray: true,
        show_tray_icon: true,
        remember_window_state: true,
    }
}

pub fn load_desktop_settings_record(app: &AppHandle) -> Result<DesktopSettings, String> {
    let conn = open_connection(app)?;
    migrate(&conn)?;

    let Some(value) = get_setting_value(&conn, DESKTOP_SETTINGS_KEY)? else {
        return Ok(default_desktop_settings());
    };

    serde_json::from_str::<DesktopSettings>(&value)
        .map(normalize_desktop_settings)
        .map_err(|error| format!("Unable to parse desktop settings: {error}"))
}

pub fn save_desktop_settings_record(
    app: &AppHandle,
    settings: &DesktopSettings,
) -> Result<DesktopSettings, String> {
    let conn = open_connection(app)?;
    migrate(&conn)?;
    let settings = normalize_desktop_settings(settings.clone());
    let value = serde_json::to_string(&settings)
        .map_err(|error| format!("Unable to serialize desktop settings: {error}"))?;
    set_setting_value(&conn, DESKTOP_SETTINGS_KEY, &value)?;

    Ok(settings)
}

pub fn default_appearance_settings() -> AppearanceSettings {
    AppearanceSettings {
        theme: "dark".to_string(),
        accent_color: "rose".to_string(),
    }
}

#[tauri::command]
pub fn load_appearance_settings(app: AppHandle) -> Result<AppearanceSettings, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;

    let Some(value) = get_setting_value(&conn, APPEARANCE_SETTINGS_KEY)? else {
        return Ok(default_appearance_settings());
    };

    serde_json::from_str::<AppearanceSettings>(&value)
        .map(normalize_appearance_settings)
        .map_err(|error| format!("Unable to parse appearance settings: {error}"))
}

#[tauri::command]
pub fn save_appearance_settings(
    app: AppHandle,
    settings: AppearanceSettings,
) -> Result<AppearanceSettings, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;
    let settings = normalize_appearance_settings(settings);
    let value = serde_json::to_string(&settings)
        .map_err(|error| format!("Unable to serialize appearance settings: {error}"))?;
    set_setting_value(&conn, APPEARANCE_SETTINGS_KEY, &value)?;

    Ok(settings)
}

pub fn load_window_state_record(app: &AppHandle) -> Result<Option<WindowStateRecord>, String> {
    let conn = open_connection(app)?;
    migrate(&conn)?;

    let Some(value) = get_setting_value(&conn, WINDOW_STATE_KEY)? else {
        return Ok(None);
    };

    serde_json::from_str::<WindowStateRecord>(&value)
        .map(Some)
        .map_err(|error| format!("Unable to parse window state: {error}"))
}

pub fn save_window_state_record(app: &AppHandle, state: &WindowStateRecord) -> Result<(), String> {
    let conn = open_connection(app)?;
    migrate(&conn)?;
    let value = serde_json::to_string(state)
        .map_err(|error| format!("Unable to serialize window state: {error}"))?;
    set_setting_value(&conn, WINDOW_STATE_KEY, &value)?;

    Ok(())
}

#[tauri::command]
pub fn get_app_data_info(app: AppHandle) -> Result<AppDataInfo, String> {
    let app_data_dir = app
        .path()
        .app_data_dir()
        .map_err(|error| format!("Unable to resolve app data directory: {error}"))?;
    let database_path = database_path(&app)?;

    Ok(AppDataInfo {
        app_data_dir: app_data_dir.display().to_string(),
        database_path: database_path.display().to_string(),
    })
}

#[tauri::command]
pub fn get_library_stats(app: AppHandle) -> Result<LibraryStats, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;

    let local_song_count = conn
        .query_row(
            "SELECT COUNT(1) FROM songs WHERE source = 'local'",
            [],
            |row| row.get::<_, i64>(0),
        )
        .map_err(|error| format!("Unable to count local songs: {error}"))?;
    let missing_song_count = conn
        .query_row("SELECT COUNT(1) FROM songs WHERE missing != 0", [], |row| {
            row.get::<_, i64>(0)
        })
        .map_err(|error| format!("Unable to count missing songs: {error}"))?;
    let playlist_count = conn
        .query_row("SELECT COUNT(1) FROM playlists", [], |row| {
            row.get::<_, i64>(0)
        })
        .map_err(|error| format!("Unable to count playlists: {error}"))?;
    let total_duration = conn
        .query_row("SELECT COALESCE(SUM(duration), 0) FROM songs", [], |row| {
            row.get::<_, f64>(0)
        })
        .map_err(|error| format!("Unable to calculate library duration: {error}"))?;

    Ok(LibraryStats {
        local_song_count,
        demo_song_count: 0,
        missing_song_count,
        playlist_count,
        total_duration,
    })
}

#[tauri::command]
pub fn clear_recently_played(app: AppHandle) -> Result<bool, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;
    conn.execute("UPDATE songs SET play_count = 0, last_played_at = NULL", [])
        .map_err(|error| format!("Unable to clear recently played data: {error}"))?;

    Ok(true)
}

#[tauri::command]
pub fn reset_library(app: AppHandle) -> Result<(), String> {
    let mut conn = open_connection(&app)?;
    migrate(&conn)?;

    let tx = conn
        .transaction()
        .map_err(|error| format!("Unable to start library reset transaction: {error}"))?;
    tx.execute("DELETE FROM playlist_songs", [])
        .map_err(|error| format!("Unable to clear playlist songs: {error}"))?;
    tx.execute("DELETE FROM playlists", [])
        .map_err(|error| format!("Unable to clear playlists: {error}"))?;
    tx.execute("DELETE FROM lyrics", [])
        .map_err(|error| format!("Unable to clear lyrics: {error}"))?;
    tx.execute("DELETE FROM songs", [])
        .map_err(|error| format!("Unable to clear songs: {error}"))?;
    tx.execute(
        "DELETE FROM settings WHERE key = ?1",
        params![PLAYBACK_STATE_KEY],
    )
    .map_err(|error| format!("Unable to clear playback state: {error}"))?;
    tx.commit()
        .map_err(|error| format!("Unable to commit library reset: {error}"))?;

    Ok(())
}

#[tauri::command]
pub fn export_library_json(app: AppHandle) -> Result<String, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;

    let export = LibraryExport {
        exported_at: timestamp_now(),
        songs: query_all_songs(&conn)?,
        lyrics: query_all_lyrics(&conn)?,
        playlists: query_playlists(&conn)?,
        playlist_songs: query_playlist_song_links(&conn)?,
        settings: query_settings(&conn)?,
    };

    serde_json::to_string_pretty(&export)
        .map_err(|error| format!("Unable to serialize library export: {error}"))
}

#[tauri::command]
pub fn load_library_settings(app: AppHandle) -> Result<LibrarySettings, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;

    Ok(LibrarySettings {
        default_music_folder: get_setting_value(&conn, DEFAULT_MUSIC_FOLDER_KEY)?,
    })
}

#[tauri::command]
pub fn set_default_music_folder(
    app: AppHandle,
    folder_path: String,
) -> Result<LibrarySettings, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;
    set_setting_value(&conn, DEFAULT_MUSIC_FOLDER_KEY, &folder_path)?;

    Ok(LibrarySettings {
        default_music_folder: Some(folder_path),
    })
}

#[tauri::command]
pub fn clear_default_music_folder(app: AppHandle) -> Result<LibrarySettings, String> {
    let conn = open_connection(&app)?;
    migrate(&conn)?;
    conn.execute(
        "DELETE FROM settings WHERE key = ?1",
        params![DEFAULT_MUSIC_FOLDER_KEY],
    )
    .map_err(|error| format!("Unable to clear default music folder: {error}"))?;

    Ok(LibrarySettings {
        default_music_folder: None,
    })
}

#[tauri::command]
pub async fn scan_music_folder(
    app: AppHandle,
    folder_path: String,
    save_as_default: bool,
) -> Result<FolderScanResult, String> {
    let task_app = app.clone();

    tauri::async_runtime::spawn_blocking(move || {
        scan_music_folder_blocking(task_app, folder_path, save_as_default)
    })
    .await
    .map_err(|error| format!("Music folder scan task failed: {error}"))?
}

fn scan_music_folder_blocking(
    app: AppHandle,
    folder_path: String,
    save_as_default: bool,
) -> Result<FolderScanResult, String> {
    let root = PathBuf::from(&folder_path);
    let metadata =
        fs::metadata(&root).map_err(|error| format!("Unable to access music folder: {error}"))?;

    if !metadata.is_dir() {
        return Err("Selected path is not a folder".to_string());
    }

    let mut conn = open_connection(&app)?;
    migrate(&conn)?;

    if save_as_default {
        set_setting_value(&conn, DEFAULT_MUSIC_FOLDER_KEY, &folder_path)?;
    }

    let mut progress = FolderScanProgress {
        is_scanning: true,
        folder_path: Some(folder_path.clone()),
        current_path: Some(folder_path.clone()),
        total_files: 0,
        processed: 0,
        imported: 0,
        skipped: 0,
        parse_failed: 0,
        missing_or_no_access: 0,
        message: Some("Scanning music folder".to_string()),
    };
    let mut progress_reporter = ScanProgressReporter::new(&app);
    progress_reporter.emit(&progress, true);

    let mut audio_paths = Vec::new();
    collect_audio_paths(
        &root,
        &mut audio_paths,
        &mut progress,
        &mut progress_reporter,
    );

    progress.total_files = audio_paths.len();
    progress.current_path = None;
    progress.message = Some("Parsing metadata and syncing library".to_string());
    progress_reporter.emit(&progress, true);

    let mut existing_paths = query_existing_file_paths(&conn)?;
    let tx = conn
        .transaction()
        .map_err(|error| format!("Unable to start folder scan transaction: {error}"))?;

    for path in audio_paths {
        let file_path = path.to_string_lossy().into_owned();
        progress.current_path = Some(file_path.clone());
        progress.processed += 1;

        if existing_paths.contains(&file_path) {
            progress.skipped += 1;
            tx.execute(
                "UPDATE songs SET missing = 0 WHERE file_path = ?1",
                params![&file_path],
            )
            .map_err(|error| format!("Unable to refresh duplicate song missing state: {error}"))?;
            progress_reporter.emit(&progress, false);
            continue;
        }

        match build_song_from_path(&path) {
            Ok(song) => {
                if song
                    .metadata_error
                    .as_deref()
                    .is_some_and(|error| !error.is_empty())
                {
                    progress.parse_failed += 1;
                }

                insert_song(&tx, &song)?;
                progress.imported += 1;
                existing_paths.insert(file_path);
            }
            Err(error) => {
                progress.missing_or_no_access += 1;
                println!("[LumaPlayer] Unable to import scanned file {file_path}: {error}");
            }
        }

        progress_reporter.emit(&progress, false);
    }

    tx.commit()
        .map_err(|error| format!("Unable to commit folder scan transaction: {error}"))?;

    let missing_count = sync_missing_flags(&conn)?;
    progress.missing_or_no_access += missing_count;
    let songs = query_all_songs(&conn)?;

    progress.is_scanning = false;
    progress.current_path = None;
    progress.message = Some("Scan completed".to_string());
    progress_reporter.emit(&progress, true);

    println!(
        "[LumaPlayer] Folder scan completed: total={}, imported={}, skipped={}, parse_failed={}, missing_or_no_access={}",
        progress.total_files,
        progress.imported,
        progress.skipped,
        progress.parse_failed,
        progress.missing_or_no_access
    );

    Ok(FolderScanResult {
        folder_path,
        total_files: progress.total_files,
        processed: progress.processed,
        imported: progress.imported,
        skipped: progress.skipped,
        parse_failed: progress.parse_failed,
        missing_or_no_access: progress.missing_or_no_access,
        songs,
    })
}

fn collect_audio_paths(
    folder: &Path,
    audio_paths: &mut Vec<PathBuf>,
    progress: &mut FolderScanProgress,
    progress_reporter: &mut ScanProgressReporter<'_>,
) {
    let entries = match fs::read_dir(folder) {
        Ok(entries) => entries,
        Err(error) => {
            progress.missing_or_no_access += 1;
            progress.current_path = Some(folder.to_string_lossy().into_owned());
            progress.message = Some(format!("Unable to read folder: {error}"));
            progress_reporter.emit(progress, true);
            return;
        }
    };

    for entry in entries {
        let entry = match entry {
            Ok(entry) => entry,
            Err(error) => {
                progress.missing_or_no_access += 1;
                progress.message = Some(format!("Unable to read folder entry: {error}"));
                progress_reporter.emit(progress, true);
                continue;
            }
        };

        let path = entry.path();
        let file_type = match entry.file_type() {
            Ok(file_type) => file_type,
            Err(error) => {
                progress.missing_or_no_access += 1;
                progress.current_path = Some(path.to_string_lossy().into_owned());
                progress.message = Some(format!("Unable to inspect path: {error}"));
                progress_reporter.emit(progress, true);
                continue;
            }
        };

        if file_type.is_dir() {
            collect_audio_paths(&path, audio_paths, progress, progress_reporter);
            continue;
        }

        if file_type.is_file() && metadata::is_supported_audio_path(&path) {
            audio_paths.push(path.clone());
            progress.total_files = audio_paths.len();
            progress.current_path = Some(path.to_string_lossy().into_owned());
            progress.message = Some("Scanning music folder".to_string());
            progress_reporter.emit(progress, false);
        }
    }
}

fn build_song_from_path(path: &Path) -> Result<LibrarySong, String> {
    let metadata = metadata::parse_audio_metadata_for_path(path)?;
    let file_path = path.to_string_lossy().into_owned();
    let title = metadata
        .title
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .map(str::to_string)
        .unwrap_or_else(|| fallback_title(path));

    Ok(LibrarySong {
        id: format!("local-{}", stable_hash(&file_path)),
        title,
        artist: metadata
            .artist
            .filter(|value| !value.trim().is_empty())
            .unwrap_or_else(|| UNKNOWN_ARTIST.to_string()),
        album: metadata
            .album
            .filter(|value| !value.trim().is_empty())
            .unwrap_or_else(|| UNKNOWN_ALBUM.to_string()),
        duration: metadata.duration.unwrap_or(0.0),
        cover_url: metadata
            .cover_data_url
            .unwrap_or_else(|| LOCAL_MUSIC_COVER.to_string()),
        file_path,
        source: "local".to_string(),
        extension: metadata.extension,
        file_size: metadata.file_size,
        liked: false,
        play_count: 0,
        added_at: Utc::now().to_rfc3339_opts(SecondsFormat::Millis, true),
        last_played_at: None,
        metadata_error: metadata.parse_error,
        missing: false,
    })
}

fn insert_song(conn: &Connection, song: &LibrarySong) -> Result<(), String> {
    conn.execute(
        r#"
        INSERT INTO songs (
            id, title, artist, album, duration, cover_url, file_path, source,
            extension, file_size, liked, play_count, added_at, last_played_at,
            metadata_error, missing
        )
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16)
        "#,
        params![
            &song.id,
            &song.title,
            &song.artist,
            &song.album,
            song.duration,
            &song.cover_url,
            &song.file_path,
            &song.source,
            &song.extension,
            song.file_size as i64,
            bool_to_i64(song.liked),
            song.play_count,
            &song.added_at,
            &song.last_played_at,
            &song.metadata_error,
            bool_to_i64(song.missing),
        ],
    )
    .map_err(|error| format!("Unable to insert scanned song into SQLite database: {error}"))?;

    Ok(())
}

fn query_playlists(conn: &Connection) -> Result<Vec<Playlist>, String> {
    let mut statement = conn
        .prepare(
            r#"
            SELECT
                p.id, p.name, p.description, p.cover_url, p.created_at, p.updated_at,
                COUNT(ps.song_id) AS song_count
            FROM playlists p
            LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
            GROUP BY p.id
            ORDER BY p.updated_at DESC, p.name COLLATE NOCASE ASC
            "#,
        )
        .map_err(|error| format!("Unable to prepare playlist query: {error}"))?;
    let rows = statement
        .query_map([], row_to_playlist)
        .map_err(|error| format!("Unable to query playlists: {error}"))?;

    let mut playlists = Vec::new();
    for row in rows {
        playlists.push(row.map_err(|error| format!("Unable to read playlist row: {error}"))?);
    }

    Ok(playlists)
}

fn query_playlist_by_id(conn: &Connection, id: &str) -> Result<Option<Playlist>, String> {
    conn.query_row(
        r#"
        SELECT
            p.id, p.name, p.description, p.cover_url, p.created_at, p.updated_at,
            COUNT(ps.song_id) AS song_count
        FROM playlists p
        LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
        WHERE p.id = ?1
        GROUP BY p.id
        "#,
        params![id],
        row_to_playlist,
    )
    .optional()
    .map_err(|error| format!("Unable to read playlist: {error}"))
}

fn query_playlist_detail(conn: &Connection, id: &str) -> Result<Option<PlaylistDetail>, String> {
    let Some(playlist) = query_playlist_by_id(conn, id)? else {
        return Ok(None);
    };

    let mut statement = conn
        .prepare(
            r#"
            SELECT
                ps.added_at AS playlist_added_at,
                ps.sort_order,
                s.id, s.title, s.artist, s.album, s.duration, s.cover_url, s.file_path, s.source,
                s.extension, s.file_size, s.liked, s.play_count, s.added_at, s.last_played_at,
                s.metadata_error, s.missing
            FROM playlist_songs ps
            INNER JOIN songs s ON s.id = ps.song_id
            WHERE ps.playlist_id = ?1
            ORDER BY ps.sort_order ASC, ps.added_at ASC
            "#,
        )
        .map_err(|error| format!("Unable to prepare playlist detail query: {error}"))?;
    let rows = statement
        .query_map(params![id], |row| {
            Ok(PlaylistSong {
                song: row_to_song(row)?,
                added_at: row.get("playlist_added_at")?,
                sort_order: row.get("sort_order")?,
            })
        })
        .map_err(|error| format!("Unable to query playlist songs: {error}"))?;

    let mut songs = Vec::new();
    for row in rows {
        songs.push(row.map_err(|error| format!("Unable to read playlist song: {error}"))?);
    }

    Ok(Some(PlaylistDetail { playlist, songs }))
}

fn query_playlist_song_links(conn: &Connection) -> Result<Vec<PlaylistSongLink>, String> {
    let mut statement = conn
        .prepare(
            r#"
            SELECT playlist_id, song_id, added_at, sort_order
            FROM playlist_songs
            ORDER BY playlist_id ASC, sort_order ASC, added_at ASC
            "#,
        )
        .map_err(|error| format!("Unable to prepare playlist song export query: {error}"))?;
    let rows = statement
        .query_map([], |row| {
            Ok(PlaylistSongLink {
                playlist_id: row.get("playlist_id")?,
                song_id: row.get("song_id")?,
                added_at: row.get("added_at")?,
                sort_order: row.get("sort_order")?,
            })
        })
        .map_err(|error| format!("Unable to query playlist song links: {error}"))?;

    let mut links = Vec::new();
    for row in rows {
        links.push(row.map_err(|error| format!("Unable to read playlist song link: {error}"))?);
    }

    Ok(links)
}

fn query_settings(conn: &Connection) -> Result<Vec<SettingRecord>, String> {
    let mut statement = conn
        .prepare(
            r#"
            SELECT key, value, updated_at
            FROM settings
            ORDER BY key COLLATE NOCASE ASC
            "#,
        )
        .map_err(|error| format!("Unable to prepare settings export query: {error}"))?;
    let rows = statement
        .query_map([], |row| {
            Ok(SettingRecord {
                key: row.get("key")?,
                value: row.get("value")?,
                updated_at: row.get("updated_at")?,
            })
        })
        .map_err(|error| format!("Unable to query settings: {error}"))?;

    let mut settings = Vec::new();
    for row in rows {
        settings.push(row.map_err(|error| format!("Unable to read setting row: {error}"))?);
    }

    Ok(settings)
}

fn row_to_playlist(row: &Row<'_>) -> rusqlite::Result<Playlist> {
    Ok(Playlist {
        id: row.get("id")?,
        name: row.get("name")?,
        description: row.get("description")?,
        cover_url: row.get("cover_url")?,
        created_at: row.get("created_at")?,
        updated_at: row.get("updated_at")?,
        song_count: row.get("song_count")?,
    })
}

fn touch_playlist(conn: &Connection, playlist_id: &str) -> Result<(), String> {
    let updated = conn
        .execute(
            "UPDATE playlists SET updated_at = ?1 WHERE id = ?2",
            params![timestamp_now(), playlist_id],
        )
        .map_err(|error| format!("Unable to update playlist timestamp: {error}"))?;

    if updated == 0 {
        return Err("Playlist not found".to_string());
    }

    Ok(())
}

fn normalize_playlist_name(name: String) -> Result<String, String> {
    let trimmed = name.trim();

    if trimmed.is_empty() {
        return Err("Playlist name is required".to_string());
    }

    Ok(trimmed.to_string())
}

fn normalize_playlist_text(value: Option<String>) -> String {
    value
        .map(|text| text.trim().to_string())
        .unwrap_or_default()
}

fn normalize_playlist_cover(value: Option<String>) -> String {
    value
        .map(|cover_url| cover_url.trim().to_string())
        .filter(|cover_url| !cover_url.is_empty())
        .unwrap_or_else(|| LOCAL_MUSIC_COVER.to_string())
}

fn ensure_song_exists(conn: &Connection, song_id: &str) -> Result<(), String> {
    let song_exists = conn
        .query_row(
            "SELECT COUNT(1) FROM songs WHERE id = ?1",
            params![song_id],
            |row| row.get::<_, i64>(0),
        )
        .map_err(|error| format!("Unable to check local song before importing lyrics: {error}"))?;

    if song_exists == 0 {
        return Err("Lyrics can only be imported for local songs in the SQLite library".to_string());
    }

    Ok(())
}

fn ensure_lrc_file_path(file_path: &str) -> Result<(), String> {
    let path = Path::new(file_path);
    let extension = path
        .extension()
        .and_then(|value| value.to_str())
        .map(|value| value.to_ascii_lowercase());

    if extension.as_deref() != Some("lrc") {
        return Err("Only .lrc lyric files are supported".to_string());
    }

    if !path.is_file() {
        return Err("Selected .lrc lyrics file was not found".to_string());
    }

    Ok(())
}

fn query_lyrics_by_song_id(conn: &Connection, song_id: &str) -> Result<Option<SongLyrics>, String> {
    conn.query_row(
        r#"
        SELECT id, song_id, source, file_path, raw_text, parsed_json, created_at, updated_at
        FROM lyrics
        WHERE song_id = ?1
        "#,
        params![song_id],
        row_to_lyrics,
    )
    .optional()
    .map_err(|error| format!("Unable to query lyrics: {error}"))
}

fn query_all_lyrics(conn: &Connection) -> Result<Vec<SongLyrics>, String> {
    let mut statement = conn
        .prepare(
            r#"
            SELECT id, song_id, source, file_path, raw_text, parsed_json, created_at, updated_at
            FROM lyrics
            ORDER BY updated_at DESC, song_id ASC
            "#,
        )
        .map_err(|error| format!("Unable to prepare lyrics export query: {error}"))?;
    let rows = statement
        .query_map([], row_to_lyrics)
        .map_err(|error| format!("Unable to query lyrics export: {error}"))?;

    let mut lyrics = Vec::new();
    for row in rows {
        lyrics.push(row.map_err(|error| format!("Unable to read lyrics export row: {error}"))?);
    }

    Ok(lyrics)
}

fn row_to_lyrics(row: &Row<'_>) -> rusqlite::Result<SongLyrics> {
    let parsed_json: String = row.get("parsed_json")?;
    let lines = serde_json::from_str::<Vec<LyricLine>>(&parsed_json).unwrap_or_default();

    Ok(SongLyrics {
        id: row.get("id")?,
        song_id: row.get("song_id")?,
        source: row.get("source")?,
        file_path: row.get("file_path")?,
        raw_text: row.get("raw_text")?,
        parsed_json,
        lines,
        created_at: row.get("created_at")?,
        updated_at: row.get("updated_at")?,
    })
}

fn parse_lrc_lines(raw_text: &str) -> Vec<LyricLine> {
    let mut lines = Vec::new();

    for raw_line in raw_text.trim_start_matches('\u{feff}').lines() {
        let line = raw_line.trim();

        if line.is_empty() || is_lrc_metadata_tag(line) {
            continue;
        }

        let (times, text) = strip_lrc_time_tags(line);
        let text = text.trim();

        if times.is_empty() || text.is_empty() {
            continue;
        }

        for time in times {
            lines.push(LyricLine {
                time,
                text: text.to_string(),
            });
        }
    }

    lines.sort_by(|left, right| {
        left.time
            .partial_cmp(&right.time)
            .unwrap_or(std::cmp::Ordering::Equal)
    });

    lines
}

fn strip_lrc_time_tags(line: &str) -> (Vec<f64>, String) {
    let mut times = Vec::new();
    let mut text = String::new();
    let mut index = 0;

    while index < line.len() {
        let Some(open_offset) = line[index..].find('[') else {
            text.push_str(&line[index..]);
            break;
        };
        let open_index = index + open_offset;
        let Some(close_offset) = line[open_index + 1..].find(']') else {
            text.push_str(&line[index..]);
            break;
        };
        let close_index = open_index + 1 + close_offset;
        let tag = &line[open_index + 1..close_index];

        if let Some(time) = parse_lrc_time_tag(tag) {
            text.push_str(&line[index..open_index]);
            times.push(time);
        } else {
            text.push_str(&line[index..=close_index]);
        }

        index = close_index + 1;
    }

    (times, text)
}

fn parse_lrc_time_tag(tag: &str) -> Option<f64> {
    let (minutes_text, seconds_text) = tag.split_once(':')?;

    if minutes_text.is_empty() || !minutes_text.chars().all(|value| value.is_ascii_digit()) {
        return None;
    }

    let (seconds_whole_text, fraction_text) = seconds_text
        .split_once('.')
        .map_or((seconds_text, None), |(whole, fraction)| (whole, Some(fraction)));

    if seconds_whole_text.is_empty()
        || seconds_whole_text.len() > 2
        || !seconds_whole_text
            .chars()
            .all(|value| value.is_ascii_digit())
    {
        return None;
    }

    let minutes = minutes_text.parse::<f64>().ok()?;
    let seconds = seconds_whole_text.parse::<f64>().ok()?;
    if seconds >= 60.0 {
        return None;
    }

    let fraction = match fraction_text {
        Some(value) if !value.is_empty() && value.len() <= 3 && value.chars().all(|item| item.is_ascii_digit()) => {
            format!("0.{}", value).parse::<f64>().ok()?
        }
        Some(_) => return None,
        None => 0.0,
    };

    Some(minutes * 60.0 + seconds + fraction)
}

fn is_lrc_metadata_tag(line: &str) -> bool {
    let Some(tag) = line.strip_prefix('[').and_then(|value| value.strip_suffix(']')) else {
        return false;
    };
    let Some((name, _value)) = tag.split_once(':') else {
        return false;
    };

    matches!(
        name.to_ascii_lowercase().as_str(),
        "ti" | "ar" | "al" | "by" | "offset"
    )
}

fn normalize_desktop_settings(mut settings: DesktopSettings) -> DesktopSettings {
    if !settings.show_tray_icon {
        settings.close_to_tray = false;
    }

    settings
}

fn normalize_appearance_settings(mut settings: AppearanceSettings) -> AppearanceSettings {
    if !matches!(settings.theme.as_str(), "dark" | "light" | "system") {
        settings.theme = "dark".to_string();
    }

    if !matches!(
        settings.accent_color.as_str(),
        "rose" | "violet" | "blue" | "emerald" | "amber"
    ) {
        settings.accent_color = "rose".to_string();
    }

    settings
}

fn query_existing_file_paths(conn: &Connection) -> Result<HashSet<String>, String> {
    let mut statement = conn
        .prepare("SELECT file_path FROM songs WHERE source = 'local'")
        .map_err(|error| format!("Unable to prepare existing file path query: {error}"))?;
    let rows = statement
        .query_map([], |row| row.get::<_, String>(0))
        .map_err(|error| format!("Unable to query existing file paths: {error}"))?;

    let mut paths = HashSet::new();
    for row in rows {
        paths.insert(row.map_err(|error| format!("Unable to read existing file path: {error}"))?);
    }

    Ok(paths)
}

fn sync_missing_flags(conn: &Connection) -> Result<usize, String> {
    let mut statement = conn
        .prepare("SELECT id, file_path, missing FROM songs WHERE source = 'local'")
        .map_err(|error| format!("Unable to prepare missing sync query: {error}"))?;
    let rows = statement
        .query_map([], |row| {
            Ok((
                row.get::<_, String>("id")?,
                row.get::<_, String>("file_path")?,
                row.get::<_, i64>("missing")? != 0,
            ))
        })
        .map_err(|error| format!("Unable to query songs for missing sync: {error}"))?;
    let mut update_missing_state = conn
        .prepare_cached("UPDATE songs SET missing = ?1 WHERE id = ?2")
        .map_err(|error| format!("Unable to prepare missing sync update: {error}"))?;

    let mut missing_count = 0;
    for row in rows {
        let (id, file_path, previous_missing) =
            row.map_err(|error| format!("Unable to read song for missing sync: {error}"))?;
        let missing = fs::metadata(&file_path).is_err();

        if missing {
            missing_count += 1;
        }

        if missing != previous_missing {
            update_missing_state
                .execute(params![bool_to_i64(missing), id])
                .map_err(|error| format!("Unable to update missing state during sync: {error}"))?;
            println!("[LumaPlayer] Missing state changed for {file_path}: {missing}");
        }
    }

    Ok(missing_count)
}

fn get_setting_value(conn: &Connection, key: &str) -> Result<Option<String>, String> {
    conn.query_row(
        "SELECT value FROM settings WHERE key = ?1",
        params![key],
        |row| row.get(0),
    )
    .optional()
    .map_err(|error| format!("Unable to read library setting: {error}"))
}

fn set_setting_value(conn: &Connection, key: &str, value: &str) -> Result<(), String> {
    conn.execute(
        r#"
        INSERT INTO settings (key, value, updated_at)
        VALUES (?1, ?2, ?3)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
        "#,
        params![
            key,
            value,
            Utc::now().to_rfc3339_opts(SecondsFormat::Millis, true),
        ],
    )
    .map_err(|error| format!("Unable to save library setting: {error}"))?;

    Ok(())
}

struct ScanProgressReporter<'a> {
    app: &'a AppHandle,
    last_emit: Option<Instant>,
}

impl<'a> ScanProgressReporter<'a> {
    fn new(app: &'a AppHandle) -> Self {
        Self {
            app,
            last_emit: None,
        }
    }

    fn emit(&mut self, progress: &FolderScanProgress, force: bool) {
        let should_emit = force
            || self
                .last_emit
                .map(|last_emit| last_emit.elapsed() >= SCAN_PROGRESS_EMIT_INTERVAL)
                .unwrap_or(true);

        if !should_emit {
            return;
        }

        emit_scan_progress(self.app, progress);
        self.last_emit = Some(Instant::now());
    }
}

fn emit_scan_progress(app: &AppHandle, progress: &FolderScanProgress) {
    if let Err(error) = app.emit(SCAN_PROGRESS_EVENT, progress.clone()) {
        println!("[LumaPlayer] Unable to emit scan progress: {error}");
    }
}

fn fallback_title(path: &Path) -> String {
    let title = path
        .file_stem()
        .and_then(|value| value.to_str())
        .unwrap_or("Untitled Track")
        .chars()
        .map(|value| {
            if value == '_' || value == '-' {
                ' '
            } else {
                value
            }
        })
        .collect::<String>()
        .trim()
        .to_string();

    if title.is_empty() {
        "Untitled Track".to_string()
    } else {
        title
    }
}

fn timestamp_now() -> String {
    Utc::now().to_rfc3339_opts(SecondsFormat::Millis, true)
}

fn stable_hash(value: &str) -> String {
    let mut hash = 0xcbf29ce484222325_u64;

    for byte in value.as_bytes() {
        hash ^= u64::from(*byte);
        hash = hash.wrapping_mul(0x100000001b3);
    }

    format!("{hash:x}")
}

fn query_all_songs(conn: &Connection) -> Result<Vec<LibrarySong>, String> {
    let mut statement = conn
        .prepare(
            r#"
            SELECT
                id, title, artist, album, duration, cover_url, file_path, source,
                extension, file_size, liked, play_count, added_at, last_played_at,
                metadata_error, missing
            FROM songs
            ORDER BY added_at ASC, title COLLATE NOCASE ASC
            "#,
        )
        .map_err(|error| format!("Unable to prepare library query: {error}"))?;

    let rows = statement
        .query_map([], row_to_song)
        .map_err(|error| format!("Unable to query SQLite library: {error}"))?;

    let mut songs = Vec::new();
    for row in rows {
        songs.push(row.map_err(|error| format!("Unable to read SQLite song row: {error}"))?);
    }

    Ok(songs)
}

fn row_to_song(row: &Row<'_>) -> rusqlite::Result<LibrarySong> {
    Ok(LibrarySong {
        id: row.get("id")?,
        title: row.get("title")?,
        artist: row.get("artist")?,
        album: row.get("album")?,
        duration: row.get("duration")?,
        cover_url: row.get("cover_url")?,
        file_path: row.get("file_path")?,
        source: row.get("source")?,
        extension: row.get("extension")?,
        file_size: row.get::<_, i64>("file_size")? as u64,
        liked: row.get::<_, i64>("liked")? != 0,
        play_count: row.get("play_count")?,
        added_at: row.get("added_at")?,
        last_played_at: row.get("last_played_at")?,
        metadata_error: row.get("metadata_error")?,
        missing: row.get::<_, i64>("missing")? != 0,
    })
}

fn bool_to_i64(value: bool) -> i64 {
    if value {
        1
    } else {
        0
    }
}

#[cfg(test)]
mod tests {
    use super::parse_lrc_lines;

    #[test]
    fn parses_common_lrc_timestamps_and_repeated_lines() {
        let lines = parse_lrc_lines(
            r#"
            [ti:Sample]
            [00:12] first
            [00:12.34] second
            [00:12.345] third
            [00:34.00][01:02.50] repeated
            "#,
        );

        assert_eq!(lines.len(), 5);
        assert_eq!(lines[0].time, 12.0);
        assert_eq!(lines[0].text, "first");
        assert_eq!(lines[1].time, 12.34);
        assert_eq!(lines[2].time, 12.345);
        assert_eq!(lines[3].time, 34.0);
        assert_eq!(lines[3].text, "repeated");
        assert_eq!(lines[4].time, 62.5);
    }

    #[test]
    fn ignores_metadata_and_no_timed_text() {
        let lines = parse_lrc_lines(
            r#"
            [ar:Artist]
            plain lyric line
            [bad]
            "#,
        );

        assert!(lines.is_empty());
    }
}
