use std::path::Path;

use tauri::menu::{MenuBuilder, MenuItemBuilder, PredefinedMenuItem};
use tauri::tray::{MouseButton, TrayIconBuilder, TrayIconEvent};
use tauri::{Manager, WindowEvent};

/// Creates `~/.quicktracker` and copies a legacy `~/qts.json` once.
/// The webview capability can only see that directory, so this runs in the shell.
fn ensure_tracker_directory(home: &Path) {
    let directory = home.join(".quicktracker");
    if std::fs::create_dir_all(&directory).is_err() {
        return;
    }

    let current = directory.join("qts.json");
    let legacy = home.join("qts.json");
    if current.exists() || !legacy.is_file() {
        return;
    }

    let _ = std::fs::copy(&legacy, &current);
}

fn toggle_main_window(app: &tauri::AppHandle) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };

    if window.is_visible().unwrap_or(false) {
        let _ = window.hide();
    } else {
        let _ = window.show();
    }
}

/// v1 checked for updates on launch and asked with a native dialog.
/// Debug builds skip the check so `tauri dev` is not replaced by a release install.
fn schedule_update_check(app: &tauri::AppHandle) {
    if cfg!(debug_assertions) {
        return;
    }

    let handle = app.clone();
    tauri::async_runtime::spawn(async move {
        if let Err(error) = install_available_update(handle).await {
            eprintln!("update check failed: {error}");
        }
    });
}

async fn install_available_update(app: tauri::AppHandle) -> tauri_plugin_updater::Result<()> {
    use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};
    use tauri_plugin_updater::UpdaterExt;

    let Some(update) = app.updater()?.check().await? else {
        return Ok(());
    };

    let notes = update.body.clone().unwrap_or_default();
    let message = if notes.is_empty() {
        format!("Version {} is available. Install it now?", update.version)
    } else {
        format!(
            "Version {} is available.\n\n{}\n\nInstall it now?",
            update.version, notes
        )
    };

    let install = app
        .dialog()
        .message(message)
        .title("Quick Tracker update")
        .kind(MessageDialogKind::Info)
        .buttons(MessageDialogButtons::YesNo)
        .blocking_show();

    if !install {
        return Ok(());
    }

    update.download_and_install(|_, _| {}, || {}).await?;
    app.restart();
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .setup(|app| {
            if let Ok(home) = app.path().home_dir() {
                ensure_tracker_directory(&home);
            }

            let show = MenuItemBuilder::with_id("show", "Show").build(app)?;
            let quit = MenuItemBuilder::with_id("quit", "Quit").build(app)?;
            let separator = PredefinedMenuItem::separator(app)?;
            let menu = MenuBuilder::new(app)
                .item(&show)
                .item(&separator)
                .item(&quit)
                .build()?;

            let _tray = TrayIconBuilder::with_id("tray")
                .icon_templated(tauri::include_image!("icons/icon.png"))
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id().as_ref() {
                    "show" => toggle_main_window(app),
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::DoubleClick {
                        button: MouseButton::Left,
                        ..
                    } = event
                    {
                        toggle_main_window(tray.app_handle());
                    }
                })
                .build(app)?;

            schedule_update_check(app.handle());
            Ok(())
        })
        .on_window_event(|window, event| {
            if window.label() != "main" {
                return;
            }

            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
            }
        })
        .build(tauri::generate_context!())
        .expect("error while running tauri application")
        .run(|_app, event| {
            if let tauri::RunEvent::ExitRequested { api, code, .. } = event {
                // Closing the window hides it. Only an explicit quit, which sets a code, may exit.
                if code.is_none() {
                    api.prevent_exit();
                }
            }
        });
}
