# Mason Launcher (egui / pure Rust)

The Mason launcher drawn entirely by Rust + egui — no HTML, no JavaScript,
no WebView. Design pixel-matched to the website/launcher: 64px header
(brand = cut-out M image + "ASON", 13px tabs full-height, 52px icon
buttons, desktop window controls flush in the corner with red close
hover), cards (26px padding, 88px final icons radius 18%, 22px name,
46px menu button, actions row), orbital hero (centre = big M image +
"ASON" full MASON wordmark, 6 spiral arms, travelling thick segments,
orbiting final icons, centre keep-out) on Home and Mason Studio.
Opens directly on Mason Apps.

Wired for real:
- **Manifest**: fetches the live schema-v2 manifest
  (`releases/download/manifest/manifest.json`, override with
  `MASON_MANIFEST_URL` / `MASON_MANIFEST_FILE`), refresh button re-checks,
  status line shows manifest time + launcher version.
- **Install / update in-app**: download with progress → SHA-256 verify →
  unzip into `<data>/Mason/apps/<id>/<version>/` → `installed.json`.
  APK/EXE/DMG/AppImage assets are verified then handed to the OS
  installer. Token-carrying URLs are rejected; mirrors are tried.
  Installed apps show Open; newer manifest version shows Update;
  card `···` menu has Details + Uninstall. Launcher self-update check
  in Settings/Notifications (red dot when available).
- **Dropdowns**: Language (15), Notifications, Settings, More,
  platform filter, card menu — 320px square panels, icon rows, hover dark.
- **Detail screen**: logo, name, description, Download/Install +
  Use on Web, per-platform download choices, release notes.
- **15 languages**: English, বাংলা, हिन्दी, اردو, العربية, 中文, 日本語,
  한국어, Русский, Deutsch, Français, Español, Português, Türkçe,
  Bahasa Indonesia. Layout never flips; system fonts are loaded for
  Bengali/Devanagari/Arabic/CJK.
- **Android**: packaging in `android/` — solid status/navigation bar
  (light `#f3f2ee`, dark `#101a2e`), NativeActivity, FileProvider.
  See `android/README.md`.

Run: `cargo run --release`
Screenshot proof:
`MASON_SHOT=out.png MASON_TAB=apps|home|studio|games MASON_LANG=bn MASON_DROPDOWN=language MASON_DETAIL=vectormason ./target/release/mason-launcher-egui`
Tests: `cargo test` (manifest parse, version compare, token-URL
rejection, SHA-256 + zip install).
Icons are the final launcher icons embedded unchanged from
`../launcher/ui/assets/icons/` at build time.
