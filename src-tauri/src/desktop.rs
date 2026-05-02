use std::sync::atomic::{AtomicBool, Ordering};

use tauri::menu::{MenuBuilder, MenuEvent};
use tauri::tray::{MouseButton, TrayIconBuilder, TrayIconEvent};
use tauri::{
    App, AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize, Position, Size,
    WebviewWindow, Window, WindowEvent,
};

use crate::database::{
    load_desktop_settings_record, load_window_state_record, save_desktop_settings_record,
    save_window_state_record, DesktopSettings, WindowStateRecord,
};

const MAIN_WINDOW_LABEL: &str = "main";
const TRAY_ID: &str = "luma-main-tray";

const TRAY_SHOW_HIDE: &str = "tray-show-hide";
const TRAY_PLAY_PAUSE: &str = "tray-play-pause";
const TRAY_NEXT: &str = "tray-next";
const TRAY_PREVIOUS: &str = "tray-previous";
const TRAY_RESCAN: &str = "tray-rescan";
const TRAY_SETTINGS: &str = "tray-settings";
const TRAY_QUIT: &str = "tray-quit";

const EVENT_TOGGLE_PLAY: &str = "desktop-tray-toggle-play";
const EVENT_NEXT: &str = "desktop-tray-next";
const EVENT_PREVIOUS: &str = "desktop-tray-previous";
const EVENT_RESCAN: &str = "desktop-tray-rescan-library";
const EVENT_OPEN_SETTINGS: &str = "desktop-tray-open-settings";

pub struct DesktopRuntimeState {
    close_to_tray: AtomicBool,
    show_tray_icon: AtomicBool,
    remember_window_state: AtomicBool,
    is_quitting: AtomicBool,
}

impl DesktopRuntimeState {
    fn new(settings: &DesktopSettings) -> Self {
        Self {
            close_to_tray: AtomicBool::new(settings.close_to_tray),
            show_tray_icon: AtomicBool::new(settings.show_tray_icon),
            remember_window_state: AtomicBool::new(settings.remember_window_state),
            is_quitting: AtomicBool::new(false),
        }
    }

    fn update(&self, settings: &DesktopSettings) {
        self.close_to_tray
            .store(settings.close_to_tray, Ordering::Relaxed);
        self.show_tray_icon
            .store(settings.show_tray_icon, Ordering::Relaxed);
        self.remember_window_state
            .store(settings.remember_window_state, Ordering::Relaxed);
    }
}

pub fn setup_desktop(app: &mut App) -> Result<(), String> {
    let app_handle = app.handle().clone();
    let settings = load_desktop_settings_record(&app_handle)?;

    let _ = app.manage(DesktopRuntimeState::new(&settings));

    if let Some(window) = app.get_webview_window(MAIN_WINDOW_LABEL) {
        if settings.remember_window_state {
            restore_window_state(&app_handle, &window);
        }
    }

    create_tray(app, &settings)?;

    if let Some(window) = app.get_webview_window(MAIN_WINDOW_LABEL) {
        if let Err(error) = window.show() {
            println!("[LumaPlayer] Unable to show main window: {error}");
        }
        if let Err(error) = window.set_focus() {
            println!("[LumaPlayer] Unable to focus main window: {error}");
        }
    }

    Ok(())
}

pub fn handle_window_event(window: &Window, event: &WindowEvent) {
    if window.label() != MAIN_WINDOW_LABEL {
        return;
    }

    let Some(runtime) = window.try_state::<DesktopRuntimeState>() else {
        return;
    };

    if matches!(event, WindowEvent::CloseRequested { .. })
        && runtime.remember_window_state.load(Ordering::Relaxed)
    {
        save_current_window_state(window);
    }

    if let WindowEvent::CloseRequested { api, .. } = event {
        let should_hide = runtime.close_to_tray.load(Ordering::Relaxed)
            && runtime.show_tray_icon.load(Ordering::Relaxed)
            && !runtime.is_quitting.load(Ordering::Relaxed);

        if should_hide {
            api.prevent_close();
            if let Err(error) = window.hide() {
                println!("[LumaPlayer] Unable to hide main window: {error}");
            }
        } else {
            runtime.is_quitting.store(true, Ordering::Relaxed);
            window.app_handle().exit(0);
        }
    }
}

#[tauri::command]
pub fn load_desktop_settings(app: AppHandle) -> Result<DesktopSettings, String> {
    let settings = load_desktop_settings_record(&app)?;
    apply_desktop_settings_runtime(&app, &settings);
    Ok(settings)
}

#[tauri::command]
pub fn update_desktop_settings(
    app: AppHandle,
    settings: DesktopSettings,
) -> Result<DesktopSettings, String> {
    let settings = save_desktop_settings_record(&app, &settings)?;
    apply_desktop_settings_runtime(&app, &settings);
    Ok(settings)
}

fn create_tray(app: &mut App, settings: &DesktopSettings) -> Result<(), String> {
    let app_handle = app.handle().clone();

    if app.tray_by_id(TRAY_ID).is_some() {
        apply_tray_visibility(&app_handle, settings.show_tray_icon);
        return Ok(());
    }

    let menu = MenuBuilder::new(&app_handle)
        .text(TRAY_SHOW_HIDE, "Show / Hide Window")
        .separator()
        .text(TRAY_PLAY_PAUSE, "Play / Pause")
        .text(TRAY_NEXT, "Next")
        .text(TRAY_PREVIOUS, "Previous")
        .text(TRAY_RESCAN, "Rescan Library")
        .separator()
        .text(TRAY_SETTINGS, "Settings")
        .text(TRAY_QUIT, "Quit")
        .build()
        .map_err(|error| format!("Unable to build tray menu: {error}"))?;

    let mut tray_builder = TrayIconBuilder::with_id(TRAY_ID)
        .menu(&menu)
        .show_menu_on_left_click(false)
        .tooltip("Luma Music Player")
        .on_menu_event(|app, event| handle_tray_menu_event(app, event))
        .on_tray_icon_event(|tray, event| handle_tray_icon_event(tray.app_handle(), event));

    if let Some(icon) = app.default_window_icon().cloned() {
        tray_builder = tray_builder.icon(icon);
    }

    let tray = tray_builder
        .build(&app_handle)
        .map_err(|error| format!("Unable to create tray icon: {error}"))?;

    tray.set_visible(settings.show_tray_icon)
        .map_err(|error| format!("Unable to set tray visibility: {error}"))?;

    Ok(())
}

fn handle_tray_menu_event(app: &AppHandle, event: MenuEvent) {
    match event.id().as_ref() {
        TRAY_SHOW_HIDE => toggle_main_window(app),
        TRAY_PLAY_PAUSE => emit_tray_event(app, EVENT_TOGGLE_PLAY),
        TRAY_NEXT => emit_tray_event(app, EVENT_NEXT),
        TRAY_PREVIOUS => emit_tray_event(app, EVENT_PREVIOUS),
        TRAY_RESCAN => emit_tray_event(app, EVENT_RESCAN),
        TRAY_SETTINGS => {
            show_main_window(app);
            emit_tray_event(app, EVENT_OPEN_SETTINGS);
        }
        TRAY_QUIT => quit_app(app),
        _ => {}
    }
}

fn handle_tray_icon_event(app: &AppHandle, event: TrayIconEvent) {
    match event {
        TrayIconEvent::Click {
            button: MouseButton::Left,
            ..
        }
        | TrayIconEvent::DoubleClick {
            button: MouseButton::Left,
            ..
        } => show_main_window(app),
        _ => {}
    }
}

fn toggle_main_window(app: &AppHandle) {
    let Some(window) = app.get_webview_window(MAIN_WINDOW_LABEL) else {
        return;
    };

    let visible = window.is_visible().unwrap_or(false);
    let minimized = window.is_minimized().unwrap_or(false);

    if visible && !minimized {
        if let Err(error) = window.hide() {
            println!("[LumaPlayer] Unable to hide main window from tray: {error}");
        }
    } else {
        show_main_window(app);
    }
}

fn show_main_window(app: &AppHandle) {
    let Some(window) = app.get_webview_window(MAIN_WINDOW_LABEL) else {
        return;
    };

    if let Err(error) = window.show() {
        println!("[LumaPlayer] Unable to show main window from tray: {error}");
    }
    if let Err(error) = window.unminimize() {
        println!("[LumaPlayer] Unable to unminimize main window from tray: {error}");
    }
    if let Err(error) = window.set_focus() {
        println!("[LumaPlayer] Unable to focus main window from tray: {error}");
    }
}

fn emit_tray_event(app: &AppHandle, event: &str) {
    if let Err(error) = app.emit(event, ()) {
        println!("[LumaPlayer] Unable to emit tray event {event}: {error}");
    }
}

fn quit_app(app: &AppHandle) {
    if let Some(runtime) = app.try_state::<DesktopRuntimeState>() {
        runtime.is_quitting.store(true, Ordering::Relaxed);
        if runtime.remember_window_state.load(Ordering::Relaxed) {
            if let Some(window) = app.get_webview_window(MAIN_WINDOW_LABEL) {
                save_current_webview_window_state(&window);
            }
        }
    }

    app.exit(0);
}

fn apply_desktop_settings_runtime(app: &AppHandle, settings: &DesktopSettings) {
    if let Some(runtime) = app.try_state::<DesktopRuntimeState>() {
        runtime.update(settings);
    }

    apply_tray_visibility(app, settings.show_tray_icon);
}

fn apply_tray_visibility(app: &AppHandle, visible: bool) {
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        if let Err(error) = tray.set_visible(visible) {
            println!("[LumaPlayer] Unable to update tray visibility: {error}");
        }
    }
}

fn restore_window_state(app: &AppHandle, window: &WebviewWindow) {
    let Ok(Some(state)) = load_window_state_record(app) else {
        return;
    };

    if state.width < 640 || state.height < 480 {
        return;
    }

    if let Err(error) =
        window.set_position(Position::Physical(PhysicalPosition::new(state.x, state.y)))
    {
        println!("[LumaPlayer] Unable to restore window position: {error}");
    }
    if let Err(error) =
        window.set_size(Size::Physical(PhysicalSize::new(state.width, state.height)))
    {
        println!("[LumaPlayer] Unable to restore window size: {error}");
    }
    if state.maximized {
        if let Err(error) = window.maximize() {
            println!("[LumaPlayer] Unable to restore maximized window state: {error}");
        }
    }
}

fn save_current_window_state(window: &Window) {
    let app = window.app_handle().clone();
    let Ok(state) = read_window_state(window) else {
        return;
    };

    if let Err(error) = save_window_state_record(&app, &state) {
        println!("[LumaPlayer] Unable to save window state: {error}");
    }
}

fn save_current_webview_window_state(window: &WebviewWindow) {
    let Ok(position) = window.outer_position() else {
        return;
    };
    let Ok(size) = window.inner_size() else {
        return;
    };
    let maximized = window.is_maximized().unwrap_or(false);
    let state = WindowStateRecord {
        x: position.x,
        y: position.y,
        width: size.width,
        height: size.height,
        maximized,
    };

    if let Err(error) = save_window_state_record(window.app_handle(), &state) {
        println!("[LumaPlayer] Unable to save window state: {error}");
    }
}

fn read_window_state(window: &Window) -> Result<WindowStateRecord, tauri::Error> {
    let position = window.outer_position()?;
    let size = window.inner_size()?;
    let maximized = window.is_maximized().unwrap_or(false);

    Ok(WindowStateRecord {
        x: position.x,
        y: position.y,
        width: size.width,
        height: size.height,
        maximized,
    })
}
