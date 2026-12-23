//! Real manifest download / install / update engine (pure Rust).
//!
//! Source of truth: the live schema-v2 manifest published with the launcher
//! releases. Direct public URLs only — a URL carrying a token is rejected,
//! and no token is ever embedded in the app or the manifest.
//! Installs happen in-app: download -> SHA-256 verify -> unzip into
//! <data>/Mason/apps/<id>/<version>/ -> record in installed.json.
//! Non-zip assets (APK/EXE/DMG/AppImage/IPA) are downloaded + verified and
//! handed to the OS installer by the UI layer.

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::collections::BTreeMap;
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::sync::mpsc::Sender;

pub const DEFAULT_MANIFEST_URL: &str =
    "https://github.com/rofiqmpi/Mason-Releases/releases/download/v1.0.0/manifest.json";
pub const LAUNCHER_VERSION: &str = env!("CARGO_PKG_VERSION");

pub fn manifest_url() -> String {
    std::env::var("MASON_MANIFEST_URL").unwrap_or_else(|_| DEFAULT_MANIFEST_URL.to_string())
}

#[derive(Debug, Clone, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct Manifest {
    pub schema_version: Option<u32>,
    pub generated_at: Option<String>,
    pub launcher: Option<LauncherInfo>,
    #[serde(default)]
    pub apps: Vec<AppEntry>,
    #[serde(default)]
    pub games: Vec<AppEntry>,
    #[serde(default)]
    pub fonts: Vec<AppEntry>,
    #[serde(default)]
    pub mobile_apps: Vec<AppEntry>,
}

#[derive(Debug, Clone, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct LauncherInfo {
    pub version: Option<String>,
    pub url: Option<String>,
    pub setup_url: Option<String>,
    pub size_bytes: Option<u64>,
    pub sha256: Option<String>,
    pub exe: Option<String>,
}

#[derive(Debug, Clone, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct AppEntry {
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub description_en: String,
    #[serde(default)]
    pub description_bn: String,
    pub status: Option<String>,
    pub version: Option<String>,
    #[serde(default)]
    pub platforms: BTreeMap<String, PlatformAsset>,
    pub release_notes_en: Option<String>,
    pub release_notes_bn: Option<String>,
    pub category: Option<String>,
    pub web_url: Option<String>,
}

impl AppEntry {
    pub fn description(&self, lang: &str) -> &str {
        if lang == "bn" && !self.description_bn.is_empty() {
            &self.description_bn
        } else {
            &self.description_en
        }
    }
    pub fn is_coming_soon(&self) -> bool {
        self.status.as_deref() == Some("coming-soon") || self.platforms.is_empty()
    }
    /// Asset for this OS, falling back to any desktop asset present.
    pub fn own_asset(&self) -> Option<(&str, &PlatformAsset)> {
        let keys: &[&str] = if cfg!(target_os = "windows") {
            &["win64", "windows", "win32"]
        } else if cfg!(target_os = "macos") {
            &["macos", "mac", "darwin"]
        } else if cfg!(target_os = "android") {
            &["android", "apk"]
        } else if cfg!(target_os = "ios") {
            &["ios", "ipa"]
        } else {
            &["linux", "linux64", "appimage"]
        };
        for k in keys {
            if let Some(a) = self.platforms.get(*k) {
                return Some((k, a));
            }
        }
        None
    }
}

#[derive(Debug, Clone, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct PlatformAsset {
    pub url: String,
    #[serde(default)]
    pub mirrors: Vec<String>,
    pub size_bytes: Option<u64>,
    pub sha256: Option<String>,
    pub exe: Option<String>,
}

/// A download URL must be a plain public link: https, no embedded token.
pub fn url_is_safe(url: &str) -> bool {
    let lower = url.to_lowercase();
    lower.starts_with("https://")
        && !lower.contains("token=")
        && !lower.contains("access_token")
        && !lower.contains("ghp_")
        && !lower.contains("github_pat_")
        && !lower.contains('@')
}

#[allow(deprecated)] // ring provider: light TLS, no aws-lc build
fn ensure_tls_provider() {
    static ONCE: std::sync::Once = std::sync::Once::new();
    ONCE.call_once(|| {
        let _ = rustls::crypto::ring::default_provider().install_default();
    });
}

pub fn fetch_manifest() -> Result<Manifest, String> {
    ensure_tls_provider();
    // Local file override for tests / offline development.
    if let Ok(path) = std::env::var("MASON_MANIFEST_FILE") {
        let text = std::fs::read_to_string(&path).map_err(|e| e.to_string())?;
        return serde_json::from_str(&text).map_err(|e| e.to_string());
    }
    let url = manifest_url();
    if !url_is_safe(&url) {
        return Err("manifest URL rejected (not a plain public https link)".into());
    }
    let mut resp = ureq::get(&url)
        .header("User-Agent", "Mason-Launcher-egui")
        .header("Cache-Control", "no-cache")
        .call()
        .map_err(|e| e.to_string())?;
    let text = resp.body_mut().read_to_string().map_err(|e| e.to_string())?;
    serde_json::from_str(&text).map_err(|e| e.to_string())
}

/// Numeric dotted-version compare: is `candidate` newer than `current`?
pub fn is_newer(candidate: &str, current: &str) -> bool {
    let parse = |v: &str| -> Vec<u64> {
        v.trim_start_matches('v')
            .split(|c: char| !c.is_ascii_digit())
            .filter(|p| !p.is_empty())
            .map(|p| p.parse().unwrap_or(0))
            .collect()
    };
    let (a, b) = (parse(candidate), parse(current));
    for i in 0..a.len().max(b.len()) {
        let (x, y) = (a.get(i).copied().unwrap_or(0), b.get(i).copied().unwrap_or(0));
        if x != y {
            return x > y;
        }
    }
    false
}

// ---------- installed state ----------

pub fn data_dir() -> PathBuf {
    if let Ok(d) = std::env::var("MASON_DATA_DIR") {
        return PathBuf::from(d);
    }
    if cfg!(target_os = "windows") {
        if let Ok(d) = std::env::var("LOCALAPPDATA") {
            return PathBuf::from(d).join("Mason");
        }
    }
    if let Ok(d) = std::env::var("XDG_DATA_HOME") {
        return PathBuf::from(d).join("Mason");
    }
    let home = std::env::var("HOME").unwrap_or_else(|_| ".".into());
    if cfg!(target_os = "macos") {
        PathBuf::from(home).join("Library/Application Support/Mason")
    } else {
        PathBuf::from(home).join(".local/share/Mason")
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct InstalledApp {
    pub version: String,
    pub path: String,
    pub exe: Option<String>,
}

pub type InstalledMap = BTreeMap<String, InstalledApp>;

pub fn load_installed() -> InstalledMap {
    let path = data_dir().join("installed.json");
    std::fs::read_to_string(path)
        .ok()
        .and_then(|t| serde_json::from_str(&t).ok())
        .unwrap_or_default()
}

pub fn save_installed(map: &InstalledMap) {
    let dir = data_dir();
    let _ = std::fs::create_dir_all(&dir);
    if let Ok(text) = serde_json::to_string_pretty(map) {
        let _ = std::fs::write(dir.join("installed.json"), text);
    }
}

pub fn uninstall(id: &str) -> Result<(), String> {
    let mut map = load_installed();
    if let Some(app) = map.remove(id) {
        let _ = std::fs::remove_dir_all(&app.path);
        save_installed(&map);
        Ok(())
    } else {
        Err("not installed".into())
    }
}

// ---------- download + install ----------

#[derive(Debug, Clone)]
pub enum Progress {
    Downloading { id: String, done: u64, total: u64 },
    Verifying { id: String },
    Installing { id: String },
    Done { id: String, version: String, path: PathBuf, needs_os_installer: bool },
    Failed { id: String, error: String },
}

fn sha256_hex(bytes: &[u8]) -> String {
    let mut h = Sha256::new();
    h.update(bytes);
    h.finalize().iter().map(|b| format!("{b:02x}")).collect()
}

fn verify_sha(bytes: &[u8], expected: Option<&str>) -> Result<(), String> {
    match expected {
        // Placeholder all-zero hashes in old sample manifests are not checks.
        Some(exp) if !exp.chars().all(|c| c == '0') && exp.len() == 64 => {
            let got = sha256_hex(bytes);
            if got.eq_ignore_ascii_case(exp) {
                Ok(())
            } else {
                Err(format!("SHA-256 mismatch (got {got})"))
            }
        }
        _ => Ok(()),
    }
}

fn download(url: &str, id: &str, tx: &Sender<Progress>) -> Result<Vec<u8>, String> {
    ensure_tls_provider();
    if !url_is_safe(url) {
        return Err("download URL rejected (not a plain public https link)".into());
    }
    let mut resp = ureq::get(url)
        .header("User-Agent", "Mason-Launcher-egui")
        .call()
        .map_err(|e| e.to_string())?;
    let total: u64 = resp
        .headers()
        .get("content-length")
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.parse().ok())
        .unwrap_or(0);
    let mut reader = resp.body_mut().as_reader();
    let mut buf = Vec::new();
    let mut chunk = [0u8; 64 * 1024];
    loop {
        let n = reader.read(&mut chunk).map_err(|e| e.to_string())?;
        if n == 0 {
            break;
        }
        buf.extend_from_slice(&chunk[..n]);
        let _ = tx.send(Progress::Downloading { id: id.to_string(), done: buf.len() as u64, total });
    }
    Ok(buf)
}

/// Install one app asset in-app. Runs on a worker thread; progress via `tx`.
pub fn install_asset(
    id: &str,
    version: &str,
    asset: &PlatformAsset,
    tx: Sender<Progress>,
) {
    let result = (|| -> Result<(PathBuf, bool), String> {
        let mut last_err = String::new();
        let mut bytes = None;
        for url in std::iter::once(&asset.url).chain(asset.mirrors.iter()) {
            match download(url, id, &tx) {
                Ok(b) => {
                    bytes = Some(b);
                    break;
                }
                Err(e) => last_err = e,
            }
        }
        let bytes = bytes.ok_or(last_err)?;
        let _ = tx.send(Progress::Verifying { id: id.to_string() });
        verify_sha(&bytes, asset.sha256.as_deref())?;
        let _ = tx.send(Progress::Installing { id: id.to_string() });
        install_bytes(id, version, &asset.url, &bytes, asset.exe.as_deref())
    })();
    match result {
        Ok((path, needs_os)) => {
            let mut map = load_installed();
            map.insert(
                id.to_string(),
                InstalledApp {
                    version: version.to_string(),
                    path: path.to_string_lossy().into_owned(),
                    exe: asset.exe.clone(),
                },
            );
            save_installed(&map);
            let _ = tx.send(Progress::Done {
                id: id.to_string(),
                version: version.to_string(),
                path,
                needs_os_installer: needs_os,
            });
        }
        Err(e) => {
            let _ = tx.send(Progress::Failed { id: id.to_string(), error: e });
        }
    }
}

/// Unzip into apps/<id>/<version>/, or stage a single-file asset for the
/// OS installer. Returns (install dir or staged file, needs_os_installer).
pub fn install_bytes(
    id: &str,
    version: &str,
    url: &str,
    bytes: &[u8],
    _exe: Option<&str>,
) -> Result<(PathBuf, bool), String> {
    let dest = data_dir().join("apps").join(id).join(version);
    let lower = url.to_lowercase();
    if lower.ends_with(".zip") {
        std::fs::create_dir_all(&dest).map_err(|e| e.to_string())?;
        let mut archive =
            zip::ZipArchive::new(std::io::Cursor::new(bytes.to_vec())).map_err(|e| e.to_string())?;
        for i in 0..archive.len() {
            let mut file = archive.by_index(i).map_err(|e| e.to_string())?;
            let Some(rel) = file.enclosed_name() else { continue }; // zip-slip guard
            let out = dest.join(rel);
            if file.is_dir() {
                std::fs::create_dir_all(&out).map_err(|e| e.to_string())?;
            } else {
                if let Some(parent) = out.parent() {
                    std::fs::create_dir_all(parent).map_err(|e| e.to_string())?;
                }
                let mut f = std::fs::File::create(&out).map_err(|e| e.to_string())?;
                std::io::copy(&mut file, &mut f).map_err(|e| e.to_string())?;
                #[cfg(unix)]
                {
                    use std::os::unix::fs::PermissionsExt;
                    if let Some(mode) = file.unix_mode() {
                        let _ = std::fs::set_permissions(&out, std::fs::Permissions::from_mode(mode));
                    }
                }
            }
        }
        Ok((dest, false))
    } else {
        // APK / EXE / DMG / AppImage / IPA: stage verified file, OS installs it.
        let dl = data_dir().join("downloads");
        std::fs::create_dir_all(&dl).map_err(|e| e.to_string())?;
        let name = url.rsplit('/').next().unwrap_or("download.bin");
        let path = dl.join(name);
        let mut f = std::fs::File::create(&path).map_err(|e| e.to_string())?;
        f.write_all(bytes).map_err(|e| e.to_string())?;
        #[cfg(unix)]
        if lower.ends_with(".appimage") {
            use std::os::unix::fs::PermissionsExt;
            let _ = std::fs::set_permissions(&path, std::fs::Permissions::from_mode(0o755));
        }
        Ok((path, true))
    }
}

/// Open a URL / file with the OS default handler (web version, installer).
pub fn open_external(target: &str) {
    #[cfg(target_os = "windows")]
    let _ = std::process::Command::new("cmd").args(["/C", "start", "", target]).spawn();
    #[cfg(target_os = "macos")]
    let _ = std::process::Command::new("open").arg(target).spawn();
    #[cfg(not(any(target_os = "windows", target_os = "macos")))]
    let _ = std::process::Command::new("xdg-open").arg(target).spawn();
}

/// Launch an installed app's executable if it can be found.
pub fn launch_installed(app: &InstalledApp) -> Result<(), String> {
    let dir = Path::new(&app.path);
    let candidate = app
        .exe
        .as_ref()
        .map(|e| dir.join(e))
        .filter(|p| p.exists())
        .or_else(|| {
            std::fs::read_dir(dir).ok().and_then(|rd| {
                rd.flatten().map(|e| e.path()).find(|p| {
                    p.is_file()
                        && p.extension().map(|x| x == "exe" || x == "AppImage").unwrap_or(false)
                })
            })
        })
        .ok_or("executable not found in install folder")?;
    std::process::Command::new(&candidate)
        .current_dir(dir)
        .spawn()
        .map(|_| ())
        .map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn version_compare() {
        assert!(is_newer("1.0.5", "1.0.4"));
        assert!(is_newer("v2.0", "1.9.9"));
        assert!(!is_newer("1.0.4", "1.0.4"));
        assert!(!is_newer("0.1.0", "1.0.0"));
    }

    #[test]
    fn token_urls_rejected() {
        assert!(url_is_safe("https://github.com/rofiqmpi/Mason-Releases/releases/download/x/y.zip"));
        assert!(!url_is_safe("https://github.com/x?token=abc"));
        assert!(!url_is_safe("http://example.com/y.zip"));
    }

    #[test]
    fn manifest_schema_v2_parses() {
        let m: Manifest = serde_json::from_str(
            r#"{"schemaVersion":2,"launcher":{"version":"1.0.5"},
                "apps":[{"id":"vectormason","name":"VectorMason","status":"coming-soon",
                         "version":null,"platforms":{}}]}"#,
        )
        .unwrap();
        assert_eq!(m.launcher.unwrap().version.as_deref(), Some("1.0.5"));
        assert!(m.apps[0].is_coming_soon());
    }

    #[test]
    fn zip_install_and_sha() {
        let dir = std::env::temp_dir().join("mason-egui-test");
        std::env::set_var("MASON_DATA_DIR", &dir);
        let mut buf = Vec::new();
        {
            let mut zw = zip::ZipWriter::new(std::io::Cursor::new(&mut buf));
            zw.start_file("VectorMason.txt", zip::write::SimpleFileOptions::default()).unwrap();
            zw.write_all(b"mason").unwrap();
            zw.finish().unwrap();
        }
        verify_sha(&buf, Some(&sha256_hex(&buf))).unwrap();
        assert!(verify_sha(&buf, Some(&"a".repeat(64))).is_err());
        let (dest, needs_os) =
            install_bytes("vectormason", "0.1.0", "https://x/y.zip", &buf, None).unwrap();
        assert!(!needs_os);
        assert_eq!(std::fs::read_to_string(dest.join("VectorMason.txt")).unwrap(), "mason");
        let _ = std::fs::remove_dir_all(&dir);
    }
}
