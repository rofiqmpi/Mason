// Mason Launcher — thin Tauri shell around `mason-core`.
// All install/update/rollback logic lives in crates/mason-core so it can be
// tested without a GUI. This file only exposes commands to the web UI and
// forwards progress events.

use mason_core::manifest::Manifest;
use mason_core::paths::MasonPaths;
use mason_core::version::is_newer;
use serde::Serialize;
use std::collections::{HashMap, HashSet};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use tauri::{AppHandle, Emitter, State};

/// Bundled sample manifest: offline first run + placeholder until the live
/// manifest URL is published (see crates/mason-core/src/manifest.rs).
const BUNDLED_MANIFEST: &str = include_str!("../../manifest.json");
const LAUNCHER_VERSION: &str = env!("CARGO_PKG_VERSION");

struct Inner {
    paths: MasonPaths,
    /// (manifest, source) once loaded.
    manifest: Mutex<Option<(Manifest, String)>>,
    busy: Mutex<HashSet<String>>,
    cancels: Mutex<HashMap<String, Arc<AtomicBool>>>,
}

struct AppState {
    inner: Arc<Inner>,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
struct AppCard {
    id: String,
    name: String,
    description_bn: String,
    description_en: String,
    status: String,
    latest_version: Option<String>,
    installed_version: Option<String>,
    previous_version: Option<String>,
    update_available: bool,
    size_bytes: Option<u64>,
    source: String,
    /// False when this platform has no package (browse-only card).
    installable: bool,
    release_notes_bn: Option<String>,
    release_notes_en: Option<String>,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
struct LauncherState {
    launcher_version: String,
    launcher_update_version: Option<String>,
    manifest_source: String,
    placeholder: bool,
    install_root: String,
    apps: Vec<AppCard>,
    games: Vec<AppCard>,
    mobile_apps: Vec<AppCard>,
}

#[derive(Serialize, Clone)]
#[serde(rename_all = "camelCase")]
struct FinishedEvent {
    app_id: String,
    ok: bool,
    message: String,
}

fn ensure_manifest(inner: &Inner) -> Result<(Manifest, String), String> {
    let mut guard = inner.manifest.lock().map_err(|_| "state lock poisoned")?;
    if let Some((manifest, source)) = guard.as_ref() {
        return Ok((manifest.clone(), source.clone()));
    }
    let loaded = mason_core::load_manifest(&inner.paths, BUNDLED_MANIFEST)?;
    *guard = Some(loaded.clone());
    Ok(loaded)
}

fn build_state(inner: &Inner) -> Result<LauncherState, String> {
    let (manifest, source) = ensure_manifest(inner)?;
    let installed = mason_core::load_installed(&inner.paths);
    let card = |app: &mason_core::manifest::AppEntry| {
        let record = installed.get(&app.id);
        let installed_version = record.map(|r| r.version.clone());
        let update_available = match (&app.version, &installed_version) {
            (Some(latest), Some(current)) => app.is_available() && is_newer(latest, current),
            _ => false,
        };
        AppCard {
            id: app.id.clone(),
            name: app.name.clone(),
            description_bn: app.description_bn.clone(),
            description_en: app.description_en.clone(),
            status: app.status.clone(),
            latest_version: app.version.clone(),
            installed_version,
            previous_version: record.and_then(|r| r.previous_version.clone()),
            update_available,
            size_bytes: app.package().map(|p| p.size_bytes),
            source: app.source.clone(),
            installable: app.package().is_some(),
            release_notes_bn: app.release_notes_bn.clone(),
            release_notes_en: app.release_notes_en.clone(),
        }
    };
    let apps: Vec<AppCard> = manifest.apps.iter().map(&card).collect();
    let games: Vec<AppCard> = manifest.games.iter().map(&card).collect();
    let mobile_apps: Vec<AppCard> = manifest.mobile_apps.iter().map(&card).collect();
    let launcher_update_version = manifest
        .launcher
        .as_ref()
        .filter(|l| is_newer(&l.version, LAUNCHER_VERSION))
        .map(|l| l.version.clone());
    Ok(LauncherState {
        launcher_version: LAUNCHER_VERSION.to_string(),
        launcher_update_version,
        manifest_source: source,
        placeholder: manifest.placeholder,
        install_root: inner.paths.root.display().to_string(),
        apps,
        games,
        mobile_apps,
    })
}

#[tauri::command]
async fn get_state(state: State<'_, AppState>) -> Result<LauncherState, String> {
    let inner = state.inner.clone();
    tauri::async_runtime::spawn_blocking(move || build_state(&inner))
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn refresh_manifest(state: State<'_, AppState>) -> Result<LauncherState, String> {
    let inner = state.inner.clone();
    tauri::async_runtime::spawn_blocking(move || {
        if let Ok(mut guard) = inner.manifest.lock() {
            *guard = None;
        }
        build_state(&inner)
    })
    .await
    .map_err(|e| e.to_string())?
}

/// Shared install/update path: runs on a worker thread, progress arrives as
/// `install-progress` events, completion as `install-finished`.
fn start_install(app: AppHandle, inner: Arc<Inner>, app_id: String) -> Result<(), String> {
    {
        let mut busy = inner.busy.lock().map_err(|_| "state lock poisoned")?;
        if !busy.insert(app_id.clone()) {
            return Err("এই অ্যাপের কাজ ইতিমধ্যে চলছে (already in progress)।".into());
        }
    }
    let cancel = Arc::new(AtomicBool::new(false));
    if let Ok(mut cancels) = inner.cancels.lock() {
        cancels.insert(app_id.clone(), cancel.clone());
    }

    std::thread::spawn(move || {
        let result = (|| -> Result<String, String> {
            let (manifest, _) = ensure_manifest(&inner)?;
            let entry = manifest
                .app(&app_id)
                .cloned()
                .ok_or_else(|| format!("manifest-এ {app_id} নেই (unknown app)"))?;
            let progress_app = app.clone();
            let record = mason_core::install_or_update(
                &inner.paths,
                &entry,
                &cancel,
                &move |progress| {
                    let _ = progress_app.emit("install-progress", progress);
                },
            )?;
            Ok(format!(
                "{} v{} install হয়েছে ✓ (installed)",
                entry.name, record.version
            ))
        })();

        if let Ok(mut busy) = inner.busy.lock() {
            busy.remove(&app_id);
        }
        if let Ok(mut cancels) = inner.cancels.lock() {
            cancels.remove(&app_id);
        }
        let event = match result {
            Ok(message) => FinishedEvent {
                app_id,
                ok: true,
                message,
            },
            Err(message) => FinishedEvent {
                app_id,
                ok: false,
                message,
            },
        };
        let _ = app.emit("install-finished", event);
    });
    Ok(())
}

#[tauri::command]
fn install_app(app: AppHandle, state: State<'_, AppState>, app_id: String) -> Result<(), String> {
    start_install(app, state.inner.clone(), app_id)
}

/// Update is the same verified download + atomic swap; the previous version
/// is kept for rollback either way.
#[tauri::command]
fn update_app(app: AppHandle, state: State<'_, AppState>, app_id: String) -> Result<(), String> {
    start_install(app, state.inner.clone(), app_id)
}

#[tauri::command]
fn cancel_install(state: State<'_, AppState>, app_id: String) {
    if let Ok(cancels) = state.inner.cancels.lock() {
        if let Some(flag) = cancels.get(&app_id) {
            flag.store(true, Ordering::Relaxed);
        }
    }
}

#[tauri::command]
async fn uninstall_app(state: State<'_, AppState>, app_id: String) -> Result<(), String> {
    let inner = state.inner.clone();
    tauri::async_runtime::spawn_blocking(move || mason_core::uninstall(&inner.paths, &app_id))
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn rollback_app(
    state: State<'_, AppState>,
    app_id: String,
) -> Result<mason_core::InstalledRecord, String> {
    let inner = state.inner.clone();
    tauri::async_runtime::spawn_blocking(move || mason_core::rollback(&inner.paths, &app_id))
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
fn open_app(state: State<'_, AppState>, app_id: String) -> Result<(), String> {
    mason_core::open_app(&state.inner.paths, &app_id)
}

/// Open an https link in the system browser (never inside the launcher).
#[tauri::command]
fn open_url(url: String) -> Result<(), String> {
    if !url.starts_with("https://") {
        return Err("only https links can be opened".into());
    }
    #[cfg(target_os = "windows")]
    let mut cmd = { let mut c = std::process::Command::new("cmd"); c.args(["/C", "start", "", &url]); c };
    #[cfg(target_os = "macos")]
    let mut cmd = { let mut c = std::process::Command::new("open"); c.arg(&url); c };
    #[cfg(not(any(target_os = "windows", target_os = "macos")))]
    let mut cmd = { let mut c = std::process::Command::new("xdg-open"); c.arg(&url); c };
    cmd.spawn().map(|_| ()).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let paths = MasonPaths::discover();
    let _ = paths.ensure_base_dirs();
    tauri::Builder::default()
        .manage(AppState {
            inner: Arc::new(Inner {
                paths,
                manifest: Mutex::new(None),
                busy: Mutex::new(HashSet::new()),
                cancels: Mutex::new(HashMap::new()),
            }),
        })
        .invoke_handler(tauri::generate_handler![
            get_state,
            refresh_manifest,
            install_app,
            update_app,
            cancel_install,
            uninstall_app,
            rollback_app,
            open_app,
            open_url
        ])
        .run(tauri::generate_context!())
        .expect("error while running Mason Launcher");
}
