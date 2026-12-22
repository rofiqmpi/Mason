# Installer icon slot

Tauri's NSIS bundler needs these files (referenced from `tauri.conf.json`)
before `Mason-Setup-<version>.exe` can be built. They are intentionally
absent until Mason logo v3 is final — do not ship a placeholder brand mark.

Generate them from the final logo with the Tauri CLI:

```sh
cargo tauri icon path/to/mason-logo-1024.png
```

That writes `32x32.png`, `128x128.png`, `128x128@2x.png`, `icon.icns`
and `icon.ico` into this folder. `cargo check` / `cargo test -p mason-core`
do not need them; only bundling does.
