//! Mason Launcher (egui / pure Rust). Desktop entry is `run()`;
//! Android entry is `android_main` (see android/README.md packaging).

pub mod app;
pub mod i18n;
pub mod manifest;
pub mod studio_tiles;

pub use app::run;

#[cfg(target_os = "android")]
#[no_mangle]
fn android_main(app: winit::platform::android::activity::AndroidApp) {
    let options = eframe::NativeOptions {
        android_app: Some(app),
        ..Default::default()
    };
    let _ = eframe::run_native(
        "Mason",
        options,
        Box::new(|_cc| Ok(Box::new(app::MasonApp::new()))),
    );
}
