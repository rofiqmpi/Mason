//! `installed.json` — the launcher's record of what is installed
//! (launcher-design.md §4.3). If it is lost or corrupted it is rebuilt by
//! scanning `apps\<app-id>\.mason-app.json` metadata files.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::path::Path;
use std::time::{SystemTime, UNIX_EPOCH};

use crate::paths::MasonPaths;

/// Metadata written inside every installed app folder (and its rollback copy).
pub const APP_META_FILE: &str = ".mason-app.json";

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppMeta {
    pub id: String,
    pub version: String,
    pub exe: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InstalledRecord {
    pub version: String,
    pub exe: String,
    pub installed_at_unix: u64,
    /// Version kept in the rollback folder, if any.
    #[serde(default)]
    pub previous_version: Option<String>,
}

pub type InstalledDb = BTreeMap<String, InstalledRecord>;

pub fn now_unix() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

pub fn read_app_meta(dir: &Path) -> Option<AppMeta> {
    let text = std::fs::read_to_string(dir.join(APP_META_FILE)).ok()?;
    serde_json::from_str(&text).ok()
}

pub fn write_app_meta(dir: &Path, meta: &AppMeta) -> Result<(), String> {
    let text = serde_json::to_string_pretty(meta).map_err(|e| e.to_string())?;
    std::fs::write(dir.join(APP_META_FILE), text)
        .map_err(|e| format!("app metadata লেখা যায়নি: {e}"))
}

pub fn load_installed(paths: &MasonPaths) -> InstalledDb {
    if let Ok(text) = std::fs::read_to_string(paths.installed_file()) {
        if let Ok(db) = serde_json::from_str::<InstalledDb>(&text) {
            // Drop records whose folder vanished (manual deletion etc.).
            return db
                .into_iter()
                .filter(|(id, _)| paths.app_dir(id).is_dir())
                .collect();
        }
    }
    rebuild_installed(paths)
}

/// Rebuild the record from the apps folder; the user never has to reinstall
/// just because `installed.json` was lost.
pub fn rebuild_installed(paths: &MasonPaths) -> InstalledDb {
    let mut db = InstalledDb::new();
    if let Ok(entries) = std::fs::read_dir(paths.apps_dir()) {
        for entry in entries.flatten() {
            let dir = entry.path();
            if !dir.is_dir() {
                continue;
            }
            if let Some(meta) = read_app_meta(&dir) {
                let previous_version =
                    read_app_meta(&paths.rollback_dir(&meta.id)).map(|m| m.version);
                db.insert(
                    meta.id.clone(),
                    InstalledRecord {
                        version: meta.version,
                        exe: meta.exe,
                        installed_at_unix: now_unix(),
                        previous_version,
                    },
                );
            }
        }
    }
    db
}

pub fn save_installed(paths: &MasonPaths, db: &InstalledDb) -> Result<(), String> {
    paths.ensure_base_dirs()?;
    let text = serde_json::to_string_pretty(db).map_err(|e| e.to_string())?;
    // Write-then-rename so a crash mid-write cannot corrupt the record.
    let tmp = paths.root.join("installed.json.tmp");
    std::fs::write(&tmp, text).map_err(|e| format!("installed.json লেখা যায়নি: {e}"))?;
    std::fs::rename(&tmp, paths.installed_file())
        .map_err(|e| format!("installed.json সংরক্ষণ করা যায়নি: {e}"))
}
