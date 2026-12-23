//! Manifest: the single JSON file that tells the launcher every app's latest
//! version, download URL, size and SHA-256 (launcher-design.md §3.3).

use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, HashSet};

use crate::version::is_valid_version;

pub const SUPPORTED_SCHEMA_VERSION: u32 = 1;
/// Platform key used for the first (Windows x64) release.
#[cfg(windows)]
pub const PLATFORM: &str = "win64";
#[cfg(target_os = "macos")]
pub const PLATFORM: &str = "macos";
#[cfg(target_os = "android")]
pub const PLATFORM: &str = "android";
#[cfg(target_os = "ios")]
pub const PLATFORM: &str = "ios";
#[cfg(all(not(windows), not(target_os = "macos"), not(target_os = "android"), not(target_os = "ios")))]
pub const PLATFORM: &str = "linux";

/// Where the live manifest will be published.
///
/// The fixed `manifest` release asset of the Mason GitHub repo; every
/// app/launcher release refreshes it. If the fetch fails (offline, or
/// the release does not exist yet) the launcher falls back to the
/// bundled sample manifest.
/// Override at runtime for development with `MASON_MANIFEST_URL`
/// or `MASON_MANIFEST_FILE` (local file path).
pub const MANIFEST_URL: &str = "https://github.com/rofiqmpi/Mason-Releases/releases/download/v1.0.0/manifest.json";

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Manifest {
    pub schema_version: u32,
    #[serde(default)]
    pub generated_at: Option<String>,
    /// True only for the bundled sample; the UI shows a warning banner.
    #[serde(default)]
    pub placeholder: bool,
    #[serde(default)]
    pub note: Option<String>,
    #[serde(default)]
    pub launcher: Option<LauncherInfo>,
    pub apps: Vec<AppEntry>,
    #[serde(default)]
    pub games: Vec<AppEntry>,
    #[serde(default)]
    pub mobile_apps: Vec<AppEntry>,
    /// Extensible store categories. Header categories stay in the
    /// header; any extra category appears in the More dropdown.
    #[serde(default)]
    pub categories: Vec<Category>,
    #[serde(default)]
    pub fonts: Vec<AppEntry>,
    /// Items for extra categories (each carries its `category` id).
    #[serde(default)]
    pub items: Vec<AppEntry>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Category {
    pub id: String,
    pub label: String,
    #[serde(default)]
    pub header: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LauncherInfo {
    pub version: String,
    pub url: String,
    pub size_bytes: u64,
    pub sha256: String,
    #[serde(default)]
    pub min_supported_version: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppEntry {
    /// Stable id, never changes: folder name, settings key. Lowercase slug.
    pub id: String,
    pub name: String,
    pub description_bn: String,
    pub description_en: String,
    /// "available" | "coming-soon"
    pub status: String,
    /// "mason" | "community"
    #[serde(default = "default_source")]
    pub source: String,
    #[serde(default)]
    pub category: Option<String>,
    #[serde(default)]
    pub version: Option<String>,
    #[serde(default)]
    pub platforms: BTreeMap<String, PlatformPackage>,
    #[serde(default)]
    pub release_notes_bn: Option<String>,
    #[serde(default)]
    pub release_notes_en: Option<String>,
}

fn default_source() -> String { "mason".into() }

impl AppEntry {
    pub fn is_available(&self) -> bool {
        self.status == "available"
    }
    pub fn package(&self) -> Option<&PlatformPackage> {
        self.platforms.get(PLATFORM)
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PlatformPackage {
    pub url: String,
    pub size_bytes: u64,
    pub sha256: String,
    /// Executable file name inside the zip, e.g. "VectorMason.exe".
    pub exe: String,
}

pub fn parse_manifest(text: &str) -> Result<Manifest, String> {
    let manifest: Manifest =
        serde_json::from_str(text).map_err(|e| format!("manifest.json পড়া যায়নি (invalid JSON): {e}"))?;
    manifest.validate()?;
    Ok(manifest)
}

fn is_slug(id: &str) -> bool {
    !id.is_empty()
        && id.len() <= 64
        && id
            .chars()
            .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-')
        && !id.starts_with('-')
        && !id.ends_with('-')
}

fn is_sha256(s: &str) -> bool {
    s.len() == 64 && s.chars().all(|c| c.is_ascii_hexdigit())
}

/// HTTPS only (launcher-design.md §7.2). Plain HTTP is accepted solely for
/// localhost, so a developer can test against a local file server.
fn is_allowed_url(url: &str) -> bool {
    url.starts_with("https://")
        || url.starts_with("http://127.0.0.1")
        || url.starts_with("http://localhost")
}

/// Plain file name only: no folders, no `..`. Windows .exe, Android .apk,
/// macOS/Linux plain binary or .app name.
fn is_plain_exe_name(exe: &str) -> bool {
    !exe.is_empty() && !exe.contains('/') && !exe.contains('\\') && !exe.contains("..")
}

impl Manifest {
    pub fn validate(&self) -> Result<(), String> {
        if self.schema_version != SUPPORTED_SCHEMA_VERSION {
            return Err(format!(
                "manifest schemaVersion {} সমর্থিত নয় (unsupported schema version, expected {})",
                self.schema_version, SUPPORTED_SCHEMA_VERSION
            ));
        }
        if self.apps.is_empty() {
            return Err("manifest-এ কোনো অ্যাপ নেই (no apps in manifest)".into());
        }
        let mut seen: HashSet<&str> = HashSet::new();
        for app in self.apps.iter().chain(&self.games).chain(&self.mobile_apps).chain(&self.fonts).chain(&self.items) {
            if !is_slug(&app.id) {
                return Err(format!("অ্যাপের id ঠিক নয় (invalid app id): {:?}", app.id));
            }
            if !seen.insert(app.id.as_str()) {
                return Err(format!("manifest-এ id দুইবার আছে (duplicate app id): {}", app.id));
            }
            if app.name.trim().is_empty() {
                return Err(format!("{}: নাম খালি (empty name)", app.id));
            }
            match app.status.as_str() {
                "coming-soon" => {}
                "available" => {
                    let version = app.version.as_deref().unwrap_or("");
                    if !is_valid_version(version) {
                        return Err(format!(
                            "{}: version ঠিক নয় (invalid version): {:?}",
                            app.id, app.version
                        ));
                    }
                    // An app may have no package for this platform (e.g.
                    // desktop apps browsed from the phone launcher): it is
                    // then browse-only here, not a manifest error.
                    for pkg in app.platforms.values() {
                    if !is_allowed_url(&pkg.url) {
                        return Err(format!(
                            "{}: download URL অবশ্যই HTTPS হতে হবে (URL must be HTTPS): {}",
                            app.id, pkg.url
                        ));
                    }
                    if pkg.size_bytes == 0 {
                        return Err(format!("{}: sizeBytes 0 হতে পারে না (size must be > 0)", app.id));
                    }
                    if !is_sha256(&pkg.sha256) {
                        return Err(format!(
                            "{}: sha256 অবশ্যই 64 অক্ষরের hex হতে হবে (invalid SHA-256)",
                            app.id
                        ));
                    }
                    if !is_plain_exe_name(&pkg.exe) {
                        return Err(format!(
                            "{}: exe শুধু ফাইলের নাম হতে হবে (exe must be a plain .exe file name): {:?}",
                            app.id, pkg.exe
                        ));
                    }
                    }
                }
                other => {
                    return Err(format!(
                        "{}: status অজানা (unknown status): {other:?}",
                        app.id
                    ));
                }
            }
        }
        if let Some(launcher) = &self.launcher {
            if !is_valid_version(&launcher.version) || !is_sha256(&launcher.sha256) {
                return Err("manifest-এর launcher অংশ ঠিক নয় (invalid launcher entry)".into());
            }
            if !is_allowed_url(&launcher.url) {
                return Err("launcher download URL অবশ্যই HTTPS হতে হবে (URL must be HTTPS)".into());
            }
        }
        Ok(())
    }

    pub fn app(&self, id: &str) -> Option<&AppEntry> {
        self.apps.iter().chain(&self.games).chain(&self.mobile_apps).chain(&self.fonts).chain(&self.items)
            .find(|a| a.id == id)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample() -> Manifest {
        parse_manifest(include_str!("../../../manifest.json")).expect("bundled sample manifest")
    }

    #[test]
    fn bundled_sample_is_valid_and_has_17_apps() {
        let m = sample();
        assert_eq!(m.apps.len(), 17);
        assert!(m.placeholder, "sample manifest must stay marked placeholder");
    }

    #[test]
    fn rejects_http_and_bad_checksum() {
        let mut m = sample();
        m.apps[0].platforms.values_mut().next().unwrap().url =
            "http://example.com/x.zip".into();
        assert!(m.validate().is_err());

        let mut m = sample();
        m.apps[0].platforms.values_mut().next().unwrap().sha256 = "xyz".into();
        assert!(m.validate().is_err());
    }

    #[test]
    fn rejects_path_traversal_exe_and_duplicate_ids() {
        let mut m = sample();
        m.apps[0].platforms.values_mut().next().unwrap().exe = "..\\evil.exe".into();
        assert!(m.validate().is_err());

        let mut m = sample();
        m.apps[1].id = m.apps[0].id.clone();
        assert!(m.validate().is_err());
    }
}
