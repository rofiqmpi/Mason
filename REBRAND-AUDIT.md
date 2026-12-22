# Rebrand audit — বাকি নামের হিসাব

তৈরি: `tools/rebrand.py --audit`। "User-visible বাকি" = README/docs,
packaging/installer, desktop/web title, UI-scope Rust string-এ এখনো
পুরোনো ব্র্যান্ডের নাম। "ইচ্ছা করে রাখা" = LICENSE/NOTICE/ATTRIBUTION/
licenses/ অংশ। "Internal" = crate/কোডের ভেতরের
নাম, comment, test, AGENTS.md ইত্যাদি (ব্যবহারকারী দেখে না)।
Launcher এই audit-এ নেই: ওটা craft-launcher rebrand নয়, নতুন Mason
Tauri launcher (`launcher/README.md` দেখো)।

| অ্যাপ | User-visible বাকি (ফাইল/বার) | ইচ্ছা করে রাখা (ফাইল/বার) | Internal (ফাইল/বার) |
|---|---|---|---|
| VectorMason | 7/44 | 3/13 | 1360/23404 |
| PhotoMason | 4/34 | 9/72 | 2876/21228 |
| FilmMason | 2/6 | 81/425 | 529/3691 |
| LightMason | 2/39 | 4/94 | 862/6829 |
| PdfMason | 3/22 | 5/176 | 545/3665 |
| EffectMason | 1/2 | 63/309 | 648/4477 |
| AniMason | 0/0 | 5/75 | 296/955 |
| DesignMason | 0/0 | 3/11 | 223/1500 |
| UiMason | 0/0 | 4/35 | 349/3028 |
| TextureMason | 1/1 | 5/67 | 423/2921 |
| MaterialMason | 0/0 | 4/102 | 288/2714 |
| SoundMason | 0/0 | 4/56 | 143/500 |
| WordMason | 0/0 | 3/824 | 255/1105 |
| DeckMason | 0/0 | 3/51 | 134/481 |
| CadMason | 0/0 | 3/102 | 322/1642 |
| GridMason | 0/0 | 4/78 | 243/787 |
| MasonAnything | 0/0 | 3/11 | 205/1262 |
| Mason Studio | 2/3 | 2/8 | 1104/5971 |

## User-visible বাকির উদাহরণ ফাইল

- **VectorMason**: `crates/ui-egui/src/print.rs`, `crates/ui-egui/src/i18n/tests.rs`, `crates/ui-egui/src/dialogs/composite_fonts.rs`, `crates/ui-egui/src/dialogs/effect.rs`, `crates/ui-egui/src/dialogs/graph_data.rs`, `crates/ui-egui/src/tests/automation.rs`, `apps/vectorcraft-cli/src/main.rs`
- **PhotoMason**: `crates/ui-egui/src/file_info_ui.rs`, `crates/ui-egui/src/panels/preset_browser.rs`, `crates/ui-egui/src/dialogs/export_dialog/layer_name_sanitise_tests.rs`, `crates/ui-egui/src/prefs/prefs_ui/shortcuts.rs`
- **FilmMason**: `crates/ui-egui/src/panels/transcript_export.rs`, `crates/ui-egui/src/panels/frame_export.rs`
- **LightMason**: `crates/ui-egui/src/shortcuts.rs`, `crates/ui-egui/src/panels/grid/header_tests.rs`
- **PdfMason**: `crates/ui-egui/tests/it/document_links.rs`, `crates/ui-egui/src/i18n/tests.rs`, `crates/ui-egui/src/home/folders_ui.rs`
- **EffectMason**: `crates/ui-egui/src/menus/tests.rs`
- **TextureMason**: `crates/ui-egui/tests/it/export_materialx.rs`
- **Mason Studio**: `README.md`, `crates/desktop/artcraft/Cargo.toml`
