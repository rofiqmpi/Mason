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
    // eframe 0.29 has no NativeOptions::android_app field; the AndroidApp
    // is handed to winit through the event-loop builder instead.
    let mut options = eframe::NativeOptions::default();
    options.event_loop_builder = Some(Box::new(
        move |builder: &mut winit::event_loop::EventLoopBuilder<eframe::UserEvent>| {
            use winit::platform::android::EventLoopBuilderExtAndroid;
            builder.with_android_app(app);
        },
    ));
    let _ = eframe::run_native(
        "Mason",
        options,
        Box::new(|_cc| Ok(Box::new(app::MasonApp::new()))),
    );
}
