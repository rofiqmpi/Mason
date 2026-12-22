# Mason Launcher (egui / pure Rust prototype)

Prototype of the Mason launcher screen drawn entirely by Rust + egui —
no HTML, no JavaScript, no WebView. Same design as the current launcher:
header with HOME / MASON APPS / GAMES / FONTS / STUDIO / SUPPORT / More,
opens directly on Mason Apps, app cards (icon, name, description, By Mason,
version, size, Install), search + filters, light/dark, and the orbital hero
(6 spiral arms, travelling thick segments, orbiting icons, centre keep-out)
on Home and Mason Studio.

The existing Tauri launcher in `../launcher/` is untouched. This folder is a
parallel prototype to judge speed/smoothness before deciding to switch.

Run: `cargo run --release`
Screenshot proof: `MASON_SHOT=out.png MASON_TAB=apps|home|studio ./target/release/mason-launcher-egui`

Not yet wired: real manifest download/install/update (prototype UI only).
Icons are embedded from `../launcher/ui/assets/icons/` at build time.
