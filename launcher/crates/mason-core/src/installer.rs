//! Download → verify (size + SHA-256) → extract to staging → atomic swap.
//!
//! Update safety (launcher-design.md §5.1): the new version is fully
//! downloaded, checksum-verified and extracted *beside* the old one before
//! anything is moved. The old folder is then renamed to the rollback folder
//! (`apps\.rollback\<app-id>\`, one previous version kept) and the staged
//! folder renamed into place. Any failure before or during the swap leaves
//! the previously installed version intact and runnable; `rollback()`
//! swaps current and previous back.

use serde::Serialize;
use sha2::{Digest, Sha256};
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;

use crate::manifest::{AppEntry, Manifest};
use crate::paths::MasonPaths;
use crate::state::{
    load_installed, now_unix, read_app_meta, save_installed, write_app_meta, AppMeta,
    InstalledRecord,
};

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Progress {
    pub app_id: String,
    /// "downloading" | "verifying" | "extracting" | "installing" | "done"
    pub phase: String,
    pub downloaded_bytes: u64,
    pub total_bytes: u64,
    pub percent: Option<u8>,
}

pub type ProgressFn<'a> = &'a dyn Fn(Progress);

fn report(cb: ProgressFn, app_id: &str, phase: &str, downloaded: u64, total: u64) {
    let percent = if total > 0 {
        Some(((downloaded.saturating_mul(100)) / total).min(100) as u8)
    } else {
        None
    };
    cb(Progress {
        app_id: app_id.to_string(),
        phase: phase.to_string(),
        downloaded_bytes: downloaded,
        total_bytes: total,
        percent,
    });
}

fn agent() -> ureq::Agent {
    ureq::AgentBuilder::new()
        .timeout_connect(Duration::from_secs(15))
        .timeout_read(Duration::from_secs(60))
        .user_agent(concat!("Mason-Launcher/", env!("CARGO_PKG_VERSION")))
        .build()
}

/// Fetch manifest text from a URL (HTTPS enforced by manifest validation of
/// the download URLs inside it; the manifest URL itself is pinned in code).
pub fn fetch_manifest_text(url: &str) -> Result<String, String> {
    let response = agent()
        .get(url)
        // The manifest asset is replaced in place under a fixed URL; ask
        // every cache between us and GitHub for the current copy so an
        // update notice is not delayed by a stale cached manifest.
        .set("Cache-Control", "no-cache")
        .set("Pragma", "no-cache")
        .call()
        .map_err(|e| format!("manifest download করা যায়নি (network error): {e}"))?;
    response
        .into_string()
        .map_err(|e| format!("manifest পড়া যায়নি: {e}"))
}

/// Load the manifest: local override file → live URL → cache → bundled sample.
/// Never fails just because the network is down (launcher-design.md §3.4).
/// Returns the manifest and where it came from ("file" | "network" | "cache" | "bundled").
pub fn load_manifest(paths: &MasonPaths, bundled_sample: &str) -> Result<(Manifest, String), String> {
    if let Ok(file) = std::env::var("MASON_MANIFEST_FILE") {
        let text = std::fs::read_to_string(&file)
            .map_err(|e| format!("MASON_MANIFEST_FILE পড়া যায়নি ({file}): {e}"))?;
        return Ok((crate::manifest::parse_manifest(&text)?, "file".into()));
    }

    let url = std::env::var("MASON_MANIFEST_URL")
        .unwrap_or_else(|_| crate::manifest::MANIFEST_URL.to_string());
    // Placeholder URL: don't waste time on a doomed network call.
    if !url.contains("example.com") {
        match fetch_manifest_text(&url).and_then(|text| {
            let manifest = crate::manifest::parse_manifest(&text)?;
            Ok((manifest, text))
        }) {
            Ok((manifest, text)) => {
                let _ = paths.ensure_base_dirs();
                let _ = std::fs::write(paths.cached_manifest(), text);
                return Ok((manifest, "network".into()));
            }
            Err(_) => {
                // Fall through to cache / bundled so the launcher always opens.
            }
        }
        if let Ok(text) = std::fs::read_to_string(paths.cached_manifest()) {
            if let Ok(manifest) = crate::manifest::parse_manifest(&text) {
                return Ok((manifest, "cache".into()));
            }
        }
    }
    Ok((crate::manifest::parse_manifest(bundled_sample)?, "bundled".into()))
}

pub fn sha256_of_file(path: &Path) -> Result<String, String> {
    let mut file =
        std::fs::File::open(path).map_err(|e| format!("ফাইল খোলা যায়নি ({}): {e}", path.display()))?;
    let mut hasher = Sha256::new();
    let mut buf = [0u8; 64 * 1024];
    loop {
        let n = file
            .read(&mut buf)
            .map_err(|e| format!("ফাইল পড়া যায়নি: {e}"))?;
        if n == 0 {
            break;
        }
        hasher.update(&buf[..n]);
    }
    Ok(format!("{:x}", hasher.finalize()))
}

fn download(
    app_id: &str,
    url: &str,
    expected_size: u64,
    dest_part: &Path,
    cancel: &AtomicBool,
    cb: ProgressFn,
) -> Result<(), String> {
    let response = agent().get(url).call().map_err(|e| {
        format!(
            "Internet থেকে download করা যায়নি। সংযোগ ঠিক করে আবার চেষ্টা করুন। (download failed: {e})"
        )
    })?;
    if response.status() != 200 {
        return Err(format!(
            "Download সার্ভার থেকে পাওয়া যায়নি (HTTP {}). আবার চেষ্টা করুন।",
            response.status()
        ));
    }
    let mut reader = response.into_reader();
    let mut file = std::fs::File::create(dest_part)
        .map_err(|e| format!("download ফাইল তৈরি করা যায়নি: {e}"))?;
    let mut downloaded: u64 = 0;
    let mut buf = [0u8; 64 * 1024];
    report(cb, app_id, "downloading", 0, expected_size);
    loop {
        if cancel.load(Ordering::Relaxed) {
            drop(file);
            let _ = std::fs::remove_file(dest_part);
            return Err("Download বাতিল করা হয়েছে (cancelled)।".into());
        }
        let n = reader
            .read(&mut buf)
            .map_err(|e| format!("Download মাঝপথে থেমে গেছে (network error): {e}"))?;
        if n == 0 {
            break;
        }
        file.write_all(&buf[..n])
            .map_err(|e| format!("Disk-এ লেখা যায়নি — জায়গা আছে কিনা দেখুন (write failed): {e}"))?;
        downloaded += n as u64;
        if downloaded > expected_size {
            drop(file);
            let _ = std::fs::remove_file(dest_part);
            return Err(
                "Download করা ফাইলের আকার প্রত্যাশার চেয়ে বড়, তাই install বন্ধ করা হয়েছে। (size mismatch)"
                    .into(),
            );
        }
        report(cb, app_id, "downloading", downloaded, expected_size);
    }
    file.flush().map_err(|e| e.to_string())?;
    drop(file);
    if downloaded != expected_size {
        let _ = std::fs::remove_file(dest_part);
        return Err(format!(
            "Download অসম্পূর্ণ ({downloaded} / {expected_size} bytes), তাই install বন্ধ করা হয়েছে। আবার download করুন। (incomplete download)"
        ));
    }
    Ok(())
}

/// Extract a zip into `dest`, refusing any entry that would escape `dest`
/// (path-traversal guard, launcher-design.md §7.2).
pub fn extract_zip(zip_path: &Path, dest: &Path) -> Result<(), String> {
    let file = std::fs::File::open(zip_path)
        .map_err(|e| format!("প্যাকেজ খোলা যায়নি ({}): {e}", zip_path.display()))?;
    let mut archive =
        zip::ZipArchive::new(file).map_err(|e| format!("প্যাকেজটি নষ্ট (invalid zip): {e}"))?;
    std::fs::create_dir_all(dest).map_err(|e| format!("folder তৈরি করা যায়নি: {e}"))?;
    for i in 0..archive.len() {
        let mut entry = archive
            .by_index(i)
            .map_err(|e| format!("প্যাকেজ পড়া যায়নি: {e}"))?;
        let Some(rel) = entry.enclosed_name() else {
            return Err(format!(
                "প্যাকেজে অনিরাপদ ফাইল-পথ আছে, install বন্ধ করা হয়েছে। (unsafe path in zip: {})",
                entry.name()
            ));
        };
        let out: PathBuf = dest.join(rel);
        if entry.is_dir() {
            std::fs::create_dir_all(&out).map_err(|e| e.to_string())?;
        } else {
            if let Some(parent) = out.parent() {
                std::fs::create_dir_all(parent).map_err(|e| e.to_string())?;
            }
            let mut out_file =
                std::fs::File::create(&out).map_err(|e| format!("ফাইল লেখা যায়নি: {e}"))?;
            std::io::copy(&mut entry, &mut out_file)
                .map_err(|e| format!("ফাইল বসানো যায়নি: {e}"))?;
        }
    }
    Ok(())
}

fn remove_dir_if_exists(dir: &Path) -> Result<(), String> {
    if dir.exists() {
        std::fs::remove_dir_all(dir).map_err(|e| {
            format!(
                "আগের ফাইল সরানো যায়নি — অ্যাপটি খোলা থাকলে বন্ধ করে আবার চেষ্টা করুন। ({}: {e})",
                dir.display()
            )
        })?;
    }
    Ok(())
}

/// Install or update one app. On any failure the previously installed
/// version (if any) stays in place.
pub fn install_or_update(
    paths: &MasonPaths,
    app: &AppEntry,
    cancel: &AtomicBool,
    cb: ProgressFn,
) -> Result<InstalledRecord, String> {
    if !app.is_available() {
        return Err(format!("{} এখনো আসেনি (coming soon)।", app.name));
    }
    let version = app
        .version
        .clone()
        .ok_or_else(|| format!("{}: manifest-এ version নেই।", app.name))?;
    let pkg = app
        .package()
        .ok_or_else(|| format!("{}: এই platform-এর প্যাকেজ নেই।", app.name))?
        .clone();

    paths.ensure_base_dirs()?;
    let zip_path = paths
        .downloads_dir()
        .join(format!("{}-{version}.zip", app.id));
    let part_path = paths
        .downloads_dir()
        .join(format!("{}-{version}.zip.part", app.id));
    let staging = paths.staging_dir(&app.id, &version);
    let app_dir = paths.app_dir(&app.id);
    let rollback_dir = paths.rollback_dir(&app.id);

    let cleanup = |staging: &Path, part: &Path, zip: &Path| {
        let _ = std::fs::remove_dir_all(staging);
        let _ = std::fs::remove_file(part);
        let _ = std::fs::remove_file(zip);
    };

    // 1) Download to a .part file, exact-size checked while streaming.
    if let Err(e) = download(&app.id, &pkg.url, pkg.size_bytes, &part_path, cancel, cb) {
        cleanup(&staging, &part_path, &zip_path);
        return Err(e);
    }

    // 2) SHA-256 must match the manifest, otherwise nothing is installed.
    report(cb, &app.id, "verifying", pkg.size_bytes, pkg.size_bytes);
    let actual_sha = sha256_of_file(&part_path)?;
    if !actual_sha.eq_ignore_ascii_case(&pkg.sha256) {
        cleanup(&staging, &part_path, &zip_path);
        return Err(
            "Download করা ফাইলটি ঠিকমতো নামেনি (checksum মেলেনি), তাই install বন্ধ করা হয়েছে। আবার download করুন। (SHA-256 mismatch)"
                .into(),
        );
    }
    std::fs::rename(&part_path, &zip_path)
        .map_err(|e| format!("download ফাইল প্রস্তুত করা যায়নি: {e}"))?;

    // 3) Extract beside the current install; verify the exe is really there.
    report(cb, &app.id, "extracting", pkg.size_bytes, pkg.size_bytes);
    remove_dir_if_exists(&staging)?;
    if let Err(e) = extract_zip(&zip_path, &staging) {
        cleanup(&staging, &part_path, &zip_path);
        return Err(e);
    }
    if !staging.join(&pkg.exe).is_file() {
        cleanup(&staging, &part_path, &zip_path);
        return Err(format!(
            "প্যাকেজে {} পাওয়া যায়নি, install বন্ধ করা হয়েছে। (exe missing in package)",
            pkg.exe
        ));
    }
    write_app_meta(
        &staging,
        &AppMeta {
            id: app.id.clone(),
            version: version.clone(),
            exe: pkg.exe.clone(),
        },
    )?;

    // 4) Atomic swap: current -> rollback, staging -> current.
    //    If the app is running, Windows locks its exe and the rename fails;
    //    we then leave everything exactly as it was.
    report(cb, &app.id, "installing", pkg.size_bytes, pkg.size_bytes);
    let mut previous_version: Option<String> = None;
    if app_dir.exists() {
        previous_version = read_app_meta(&app_dir).map(|m| m.version);
        if let Some(parent) = rollback_dir.parent() {
            std::fs::create_dir_all(parent).map_err(|e| e.to_string())?;
        }
        remove_dir_if_exists(&rollback_dir)?;
        std::fs::rename(&app_dir, &rollback_dir).map_err(|e| {
            let _ = std::fs::remove_dir_all(&staging);
            let _ = std::fs::remove_file(&zip_path);
            format!(
                "{} এখন খোলা আছে কিনা দেখুন — update করতে আগে অ্যাপটি বন্ধ করুন। পুরোনো version অক্ষত আছে। (could not move current install: {e})",
                app.name
            )
        })?;
    }
    if let Err(e) = std::fs::rename(&staging, &app_dir) {
        // Put the old version back.
        if rollback_dir.exists() && !app_dir.exists() {
            let _ = std::fs::rename(&rollback_dir, &app_dir);
        }
        cleanup(&staging, &part_path, &zip_path);
        return Err(format!(
            "Install সম্পূর্ণ হয়নি, পুরোনো version ফিরিয়ে দেওয়া হয়েছে। (swap failed: {e})"
        ));
    }

    let record = InstalledRecord {
        version: version.clone(),
        exe: pkg.exe.clone(),
        installed_at_unix: now_unix(),
        previous_version,
    };
    let mut db = load_installed(paths);
    db.insert(app.id.clone(), record.clone());
    save_installed(paths, &db)?;
    let _ = std::fs::remove_file(&zip_path);
    report(cb, &app.id, "done", pkg.size_bytes, pkg.size_bytes);
    Ok(record)
}

/// Roll back to the retained previous version (swap current <-> previous,
/// so rolling back again returns to the newer version).
pub fn rollback(paths: &MasonPaths, app_id: &str) -> Result<InstalledRecord, String> {
    let app_dir = paths.app_dir(app_id);
    let rollback_dir = paths.rollback_dir(app_id);
    let current_meta = read_app_meta(&app_dir)
        .ok_or_else(|| "Install করা version পাওয়া যায়নি (not installed)।".to_string())?;
    let previous_meta = read_app_meta(&rollback_dir).ok_or_else(|| {
        "আগের version সংরক্ষিত নেই, তাই ফিরে যাওয়া যাচ্ছে না। (no previous version kept)"
            .to_string()
    })?;

    let swap_dir = paths.apps_dir().join(format!(".swap-{app_id}"));
    remove_dir_if_exists(&swap_dir)?;
    std::fs::rename(&app_dir, &swap_dir).map_err(|e| {
        format!("অ্যাপটি খোলা থাকলে বন্ধ করে আবার চেষ্টা করুন। (could not move current: {e})")
    })?;
    if let Err(e) = std::fs::rename(&rollback_dir, &app_dir) {
        let _ = std::fs::rename(&swap_dir, &app_dir);
        return Err(format!("Rollback হয়নি, বর্তমান version অক্ষত আছে। ({e})"));
    }
    std::fs::rename(&swap_dir, &rollback_dir)
        .map_err(|e| format!("Rollback-এর শেষ ধাপে সমস্যা: {e}"))?;

    let record = InstalledRecord {
        version: previous_meta.version,
        exe: previous_meta.exe,
        installed_at_unix: now_unix(),
        previous_version: Some(current_meta.version),
    };
    let mut db = load_installed(paths);
    db.insert(app_id.to_string(), record.clone());
    save_installed(paths, &db)?;
    Ok(record)
}

/// Remove the app and its rollback copy. The user's own files and the app's
/// settings under %APPDATA% are never touched (launcher-design.md §4.5).
pub fn uninstall(paths: &MasonPaths, app_id: &str) -> Result<(), String> {
    remove_dir_if_exists(&paths.app_dir(app_id))?;
    remove_dir_if_exists(&paths.rollback_dir(app_id))?;
    let mut db = load_installed(paths);
    db.remove(app_id);
    save_installed(paths, &db)
}

pub fn open_app(paths: &MasonPaths, app_id: &str) -> Result<(), String> {
    let db = load_installed(paths);
    let record = db
        .get(app_id)
        .ok_or_else(|| "অ্যাপটি install করা নেই (not installed)।".to_string())?;
    let exe_path = paths.app_dir(app_id).join(&record.exe);
    if !exe_path.is_file() {
        return Err(format!(
            "অ্যাপের ফাইল পাওয়া যাচ্ছে না ({}). আবার install করুন।",
            exe_path.display()
        ));
    }
    std::process::Command::new(&exe_path)
        .current_dir(paths.app_dir(app_id))
        .spawn()
        .map_err(|e| format!("অ্যাপ খোলা যায়নি (could not launch): {e}"))?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temp_paths(name: &str) -> MasonPaths {
        let root = std::env::temp_dir().join(format!("mason-core-test-{name}-{}", now_unix()));
        let _ = std::fs::remove_dir_all(&root);
        MasonPaths { root }
    }

    fn fake_install(paths: &MasonPaths, id: &str, version: &str, dir: &Path) {
        std::fs::create_dir_all(dir).unwrap();
        std::fs::write(dir.join("FakeMason.exe"), b"fake").unwrap();
        write_app_meta(
            dir,
            &AppMeta {
                id: id.into(),
                version: version.into(),
                exe: "FakeMason.exe".into(),
            },
        )
        .unwrap();
        let _ = paths;
    }

    #[test]
    fn rollback_swaps_versions_and_uninstall_removes_both() {
        let paths = temp_paths("rollback");
        paths.ensure_base_dirs().unwrap();
        fake_install(&paths, "fakemason", "1.1.0", &paths.app_dir("fakemason"));
        fake_install(&paths, "fakemason", "1.0.0", &paths.rollback_dir("fakemason"));

        let record = rollback(&paths, "fakemason").unwrap();
        assert_eq!(record.version, "1.0.0");
        assert_eq!(record.previous_version.as_deref(), Some("1.1.0"));
        assert_eq!(
            read_app_meta(&paths.app_dir("fakemason")).unwrap().version,
            "1.0.0"
        );

        // Rolling back again returns to the newer version.
        let record = rollback(&paths, "fakemason").unwrap();
        assert_eq!(record.version, "1.1.0");

        uninstall(&paths, "fakemason").unwrap();
        assert!(!paths.app_dir("fakemason").exists());
        assert!(!paths.rollback_dir("fakemason").exists());
        assert!(!load_installed(&paths).contains_key("fakemason"));
        let _ = std::fs::remove_dir_all(&paths.root);
    }

    #[test]
    fn extract_rejects_path_traversal() {
        let paths = temp_paths("zip");
        paths.ensure_base_dirs().unwrap();
        let zip_path = paths.downloads_dir().join("evil.zip");
        {
            let file = std::fs::File::create(&zip_path).unwrap();
            let mut writer = zip::ZipWriter::new(file);
            let options = zip::write::SimpleFileOptions::default();
            writer.start_file("../evil.exe", options).unwrap();
            writer.write_all(b"evil").unwrap();
            writer.finish().unwrap();
        }
        let dest = paths.downloads_dir().join("out");
        // zip's enclosed_name() sanitises "../evil.exe" to None or a safe
        // in-folder name; either way nothing may land outside `dest`.
        let _ = extract_zip(&zip_path, &dest);
        assert!(!paths.downloads_dir().join("evil.exe").exists());
        let _ = std::fs::remove_dir_all(&paths.root);
    }

    #[test]
    fn sha256_matches_known_value() {
        let paths = temp_paths("sha");
        paths.ensure_base_dirs().unwrap();
        let file = paths.downloads_dir().join("abc.txt");
        std::fs::write(&file, b"abc").unwrap();
        assert_eq!(
            sha256_of_file(&file).unwrap(),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
        let _ = std::fs::remove_dir_all(&paths.root);
    }
    fn make_zip(exe: &str, content: &[u8]) -> Vec<u8> {
        let mut writer = zip::ZipWriter::new(std::io::Cursor::new(Vec::new()));
        let options = zip::write::SimpleFileOptions::default();
        writer.start_file(exe, options).unwrap();
        writer.write_all(content).unwrap();
        writer.finish().unwrap().into_inner()
    }

    /// Serve `body` once over plain HTTP on localhost (allowed for dev).
    fn serve_once(body: Vec<u8>) -> String {
        let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let addr = listener.local_addr().unwrap();
        std::thread::spawn(move || {
            if let Ok((mut stream, _)) = listener.accept() {
                let mut buf = [0u8; 4096];
                let _ = stream.read(&mut buf);
                let header = format!(
                    "HTTP/1.1 200 OK\r\nContent-Length: {}\r\nConnection: close\r\n\r\n",
                    body.len()
                );
                let _ = stream.write_all(header.as_bytes());
                let _ = stream.write_all(&body);
            }
        });
        format!("http://{addr}/FakeMason.zip")
    }

    fn fake_entry(version: &str, zip: &[u8], url: String, sha: String) -> AppEntry {
        let mut platforms = std::collections::BTreeMap::new();
        platforms.insert(
            crate::manifest::PLATFORM.to_string(),
            crate::manifest::PlatformPackage {
                url,
                size_bytes: zip.len() as u64,
                sha256: sha,
                exe: "FakeMason.exe".into(),
            },
        );
        AppEntry {
            id: "fakemason".into(),
            name: "FakeMason".into(),
            description_bn: "পরীক্ষা".into(),
            description_en: "Test".into(),
            status: "available".into(),
            version: Some(version.into()),
            platforms,
            release_notes_bn: None,
            release_notes_en: None,
        }
    }

    fn sha256_hex(bytes: &[u8]) -> String {
        format!("{:x}", Sha256::digest(bytes))
    }

    #[test]
    fn install_update_rollback_uninstall_end_to_end() {
        let paths = temp_paths("e2e");
        let cancel = AtomicBool::new(false);
        let noop = |_p: Progress| {};

        // Install v1.0.0
        let zip1 = make_zip("FakeMason.exe", b"version-one");
        let entry1 = fake_entry("1.0.0", &zip1, serve_once(zip1.clone()), sha256_hex(&zip1));
        let record = install_or_update(&paths, &entry1, &cancel, &noop).unwrap();
        assert_eq!(record.version, "1.0.0");
        assert_eq!(
            std::fs::read(paths.app_dir("fakemason").join("FakeMason.exe")).unwrap(),
            b"version-one"
        );

        // Update to v1.1.0; v1 must be retained for rollback.
        let zip2 = make_zip("FakeMason.exe", b"version-two");
        let entry2 = fake_entry("1.1.0", &zip2, serve_once(zip2.clone()), sha256_hex(&zip2));
        let record = install_or_update(&paths, &entry2, &cancel, &noop).unwrap();
        assert_eq!(record.version, "1.1.0");
        assert_eq!(record.previous_version.as_deref(), Some("1.0.0"));
        assert_eq!(
            std::fs::read(paths.app_dir("fakemason").join("FakeMason.exe")).unwrap(),
            b"version-two"
        );

        // Roll back to v1.0.0.
        let record = rollback(&paths, "fakemason").unwrap();
        assert_eq!(record.version, "1.0.0");
        assert_eq!(
            std::fs::read(paths.app_dir("fakemason").join("FakeMason.exe")).unwrap(),
            b"version-one"
        );

        uninstall(&paths, "fakemason").unwrap();
        assert!(!paths.app_dir("fakemason").exists());
        let _ = std::fs::remove_dir_all(&paths.root);
    }

    #[test]
    fn checksum_mismatch_installs_nothing() {
        let paths = temp_paths("badsha");
        let cancel = AtomicBool::new(false);
        let noop = |_p: Progress| {};
        let zip = make_zip("FakeMason.exe", b"whatever");
        let entry = fake_entry("1.0.0", &zip, serve_once(zip.clone()), "0".repeat(64));
        let result = install_or_update(&paths, &entry, &cancel, &noop);
        assert!(result.is_err());
        assert!(!paths.app_dir("fakemason").exists());
        let _ = std::fs::remove_dir_all(&paths.root);
    }

}

/// Download one package file inside the launcher (progress events,
/// exact size + SHA-256 when the manifest provides them) and return
/// its path. Used for launcher self-update and Android APKs, which
/// are then handed to the system installer — never a browser link.
pub fn download_verified(
    paths: &MasonPaths,
    id: &str,
    url: &str,
    size_bytes: u64,
    sha256: &str,
    file_name: &str,
    cancel: &AtomicBool,
    cb: ProgressFn,
) -> Result<PathBuf, String> {
    if !url.starts_with("https://") {
        return Err("download URL অবশ্যই HTTPS হতে হবে (URL must be HTTPS)".into());
    }
    if size_bytes == 0 {
        return Err("manifest-এ download-এর size নেই, তাই in-app download বন্ধ (missing size)".into());
    }
    paths.ensure_base_dirs()?;
    let dest = paths.downloads_dir().join(file_name);
    let part = paths.downloads_dir().join(format!("{file_name}.part"));
    download(id, url, size_bytes, &part, cancel, cb)?;
    report(cb, id, "verifying", size_bytes, size_bytes);
    if !sha256.is_empty() && !sha256.chars().all(|c| c == '0') {
        let actual = sha256_of_file(&part)?;
        if !actual.eq_ignore_ascii_case(sha256) {
            let _ = std::fs::remove_file(&part);
            return Err("Download করা ফাইলটি ঠিকমতো নামেনি (checksum মেলেনি)। (SHA-256 mismatch)".into());
        }
    }
    std::fs::rename(&part, &dest).map_err(|e| e.to_string())?;
    report(cb, id, "installing", size_bytes, size_bytes);
    Ok(dest)
}

/// Hand a downloaded installer package to the OS installer
/// (Windows Setup / macOS DMG / Linux AppImage). Android APKs go
/// through the Kotlin FileProvider bridge in the UI instead, and
/// iOS cannot sideload — both return the path / an honest error.
pub fn launch_installer_file(path: &Path) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    let mut cmd = { let mut c = std::process::Command::new(path); c };
    #[cfg(target_os = "macos")]
    let mut cmd = { let mut c = std::process::Command::new("open"); c.arg(path); c };
    #[cfg(target_os = "linux")]
    let mut cmd = {
        use std::os::unix::fs::PermissionsExt;
        if let Ok(meta) = std::fs::metadata(path) {
            let mut perms = meta.permissions();
            perms.set_mode(perms.mode() | 0o755);
            let _ = std::fs::set_permissions(path, perms);
        }
        let mut c = std::process::Command::new(path); c
    };
    #[cfg(not(any(target_os = "windows", target_os = "macos", target_os = "linux")))]
    return Err("এই platform-এ system installer bridge লাগবে (Android) বা sideload সম্ভব নয় (iOS)।".into());
    #[cfg(any(target_os = "windows", target_os = "macos", target_os = "linux"))]
    cmd.spawn().map(|_| ()).map_err(|e| e.to_string())
}
