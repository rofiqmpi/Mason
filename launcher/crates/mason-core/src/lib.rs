//! Mason Launcher core logic, kept free of any GUI/Tauri dependency so it
//! can be unit-tested on any platform (`cargo test -p mason-core`).
//!
//! The Tauri shell in `src-tauri/` is a thin wrapper around this crate.

pub mod installer;
pub mod manifest;
pub mod paths;
pub mod state;
pub mod version;

pub use installer::{download_verified, install_or_update, launch_installer_file, load_manifest, open_app, rollback, uninstall, Progress};
pub use manifest::{AppEntry, Category, Manifest};
pub use paths::MasonPaths;
pub use state::{load_installed, InstalledRecord};
