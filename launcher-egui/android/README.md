# Mason Launcher (egui) — Android packaging

Prepared packaging for the pure-Rust egui launcher on Android:

- `AndroidManifest.xml` — NativeActivity, `io.github.rofiqmpi.mason`,
  INTERNET + REQUEST_INSTALL_PACKAGES (in-app APK install), FileProvider.
- `res/values/themes.xml` — **solid status/navigation bar, light `#f3f2ee`**
  with dark icons, applied before the first frame (no see-through bar,
  nothing slides under it).
- `res/values-night/themes.xml` — **solid status/navigation bar, dark
  deep navy `#101a2e`** with light icons.
- `res/xml/file_paths.xml` — FileProvider paths for downloaded APKs.
- `../Cargo.toml` `[package.metadata.android]` — cargo-apk metadata,
  theme `@style/Theme.Mason`, min SDK 26 / target 34.
- `../src/lib.rs` `android_main` — eframe Android entry point.
- Launcher icon: generate from the cut-out M with
  `../../tools/mobile_icons.py` (same final icon as every platform).

Build (needs Android SDK + NDK, not present on every machine):

```sh
export ANDROID_HOME=... ANDROID_NDK_HOME=...
./android/build-android.sh   # cargo apk build --release --lib
```

Status: packaging prepared and theme/manifest checked in; the APK build
itself still needs an NDK machine/CI run and a phone test of the solid
status bar before it can be called verified.
