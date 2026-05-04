mod database;
mod desktop;
mod metadata;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_persisted_scope::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            database::init_database(app.handle())
                .map_err(|error| std::io::Error::new(std::io::ErrorKind::Other, error))?;
            desktop::setup_desktop(app)
                .map_err(|error| std::io::Error::new(std::io::ErrorKind::Other, error))?;
            Ok(())
        })
        .on_window_event(|window, event| desktop::handle_window_event(window, event))
        .invoke_handler(tauri::generate_handler![
            metadata::parse_audio_metadata,
            database::load_library,
            database::save_imported_songs,
            database::remove_song_from_library,
            database::mark_song_missing,
            database::update_song_liked,
            database::record_song_played,
            database::import_lrc_lyrics,
            database::get_song_lyrics,
            database::clear_song_lyrics,
            database::create_playlist,
            database::update_playlist,
            database::delete_playlist,
            database::list_playlists,
            database::get_playlist_detail,
            database::add_song_to_playlist,
            database::remove_song_from_playlist,
            database::reorder_playlist_songs,
            database::load_playback_state,
            database::save_playback_state,
            database::get_app_data_info,
            database::get_library_stats,
            database::clear_recently_played,
            database::reset_library,
            database::export_library_json,
            database::load_library_settings,
            database::set_default_music_folder,
            database::clear_default_music_folder,
            database::scan_music_folder,
            database::load_appearance_settings,
            database::save_appearance_settings,
            desktop::load_desktop_settings,
            desktop::update_desktop_settings,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
