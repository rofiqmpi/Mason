//! Install locations (launcher-design.md §4).
//!
//! Windows: everything lives under `%LOCALAPPDATA%\Mason\` so no admin/UAC
//! prompt is ever needed. Apps go to `%LOCALAPPDATA%\Mason\apps\<app-id>\`.
//! `MASON_HOME` overrides the root (development / portable testing).

use std::path::PathBuf;

#[derive(Debug, Clone)]
pub struct MasonPaths {
    pub root: PathBuf,
}

impl MasonPaths {
    pub fn discover() -> MasonPaths {
        if let Ok(home) = std::env::var("MASON_HOME") {
            if !home.trim().is_empty() {
                return MasonPaths {
                    root: PathBuf::from(home),
                };
            }
        }
        #[cfg(windows)]
        {
            if let Ok(local) = std::env::var("LOCALAPPDATA") {
                return MasonPaths {
                    root: PathBuf::from(local).join("Mason"),
                };
            }
        }
        // Non-Windows fallback, for development only (the shipped target is Windows).
        let home = std::env::var("HOME").unwrap_or_else(|_| ".".into());
        MasonPaths {
            root: PathBuf::from(home).join(".local/share/Mason"),
        }
    }

    pub fn apps_dir(&self) -> PathBuf {
        self.root.join("apps")
    }

    /// `%LOCALAPPDATA%\Mason\apps\<app-id>\`
    pub fn app_dir(&self, app_id: &str) -> PathBuf {
        self.apps_dir().join(app_id)
    }

    /// Previous version kept for rollback: `apps\.rollback\<app-id>\`
    /// (exactly one previous version is retained).
    pub fn rollback_dir(&self, app_id: &str) -> PathBuf {
        self.apps_dir().join(".rollback").join(app_id)
    }

    pub fn downloads_dir(&self) -> PathBuf {
        self.root.join("downloads")
    }

    pub fn staging_dir(&self, app_id: &str, version: &str) -> PathBuf {
        self.downloads_dir()
            .join(format!("staging-{app_id}-{version}"))
    }

    pub fn cache_dir(&self) -> PathBuf {
        self.root.join("cache")
    }

    pub fn cached_manifest(&self) -> PathBuf {
        self.cache_dir().join("manifest.json")
    }

    pub fn installed_file(&self) -> PathBuf {
        self.root.join("installed.json")
    }

    pub fn ensure_base_dirs(&self) -> Result<(), String> {
        for dir in [self.apps_dir(), self.downloads_dir(), self.cache_dir()] {
            std::fs::create_dir_all(&dir)
                .map_err(|e| format!("folder তৈরি করা যায়নি ({}): {e}", dir.display()))?;
        }
        Ok(())
    }
}
