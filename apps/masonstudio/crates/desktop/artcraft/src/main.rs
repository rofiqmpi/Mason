// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
  // Linux/WebKitGTK: DMABUF renderer paints a black window on some
  // GPU/driver combos (incl. software GL). Default it off unless the
  // user set it explicitly.
  #[cfg(target_os = "linux")]
  if std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none() {
    std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
  }
  if let Some(result) = artcraft_app_lib::updates::finish_helper() {
    let failed = result.is_err();
    if let Err(error) = result { log::error!("Update failed: {error}"); }
    std::process::exit(i32::from(failed));
  }
  artcraft_app_lib::run();
}
