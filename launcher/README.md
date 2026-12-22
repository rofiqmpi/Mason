# Mason Launcher

একটাই `Mason-Setup-<version>.exe` শুধু এই launcher বসাবে; তারপর launcher-এর
GUI থেকে ১৭টা Mason অ্যাপের যেকোনোটা install / update / uninstall করা যাবে।
Admin permission (UAC) লাগবে না, account লাগবে না।

Spec: `../../launcher-design.md` · পরিকল্পনা: `../../apps-plan/MasonLauncher.md`

## কোন পথ নেওয়া হয়েছে, কেন

**হালকা নতুন Tauri (Rust + Web UI) launcher।**

## কী কী আছে

- **১৭ অ্যাপের কার্ড** — নাম, বাংলা+English বর্ণনা, version, আকার (MB),
  status badge (install করা নেই / আছে / update আছে / শীঘ্রই আসছে),
  Install / খুলুন / Update / Uninstall / আগের version-এ ফিরুন বোতাম,
  download progress bar (%, MB, ধাপের নাম বাংলায়), বাতিল বোতাম।
  Filter (সব / install করা / update আছে / install করা নেই), search,
  বাংলা⇄EN toggle, dark/light (Windows theme অনুযায়ী)।
- **manifest.json** থেকে version, download URL, size, SHA-256 পড়া ও কঠোর
  যাচাই (schema, HTTPS-only URL, 64-hex checksum, id/version/exe নিয়ম)।
  নমুনা `manifest.json` এই ফোল্ডারেই — **placeholder** (example.com URL,
  শূন্য checksum, ব্যানারে সতর্কবার্তা দেখায়)। Live URL বসবে
  `crates/mason-core/src/manifest.rs`-এর `MANIFEST_URL`-এ; ততদিন launcher
  bundled নমুনা দিয়ে offline খুলবে। Manifest আসার ক্রম:
  `MASON_MANIFEST_FILE` → live URL → cache → bundled নমুনা।
- **Install জায়গা:** `%LOCALAPPDATA%\Mason\apps\<app-id>\`
  (dev-এ `MASON_HOME` দিয়ে বদলানো যায়)। Download যাচাই: streaming-এ
  exact size + install-এর আগে SHA-256 মিল — না মিললে ফাইল মুছে install
  বন্ধ। Zip খোলায় path-traversal guard।
- **Update + rollback:** নতুন version পাশে staging-এ বসে যাচাই শেষে atomic
  swap; পুরোনোটা `apps\.rollback\<app-id>\`-এ থাকে (একটা previous
  version), কার্ডের "আগের vX-এ ফিরুন" দিয়ে ফেরা যায় (আবার চাপলে নতুনটায়
  ফেরত)। মাঝপথে ব্যর্থ হলে পুরোনো version অক্ষত। অ্যাপ খোলা থাকলে rename
  ব্যর্থ হয়ে বাংলায় বন্ধ করতে বলবে।
- **Uninstall:** অ্যাপ + rollback কপি মোছে; ব্যবহারকারীর ফাইল ও `%APPDATA%`
  settings ছোঁয় না। `installed.json` হারালে apps ফোল্ডার থেকে আবার তৈরি হয়।
- **লোগোর জায়গা** তৈরি, লোগো বসানো হয়নি: `ui/assets/mason-logo.png`,
  `ui/assets/icons/<app-id>.png`, installer icon `src-tauri/icons/`
  (প্রতিটা ফোল্ডারে README)। ততদিন letter tile দেখায়।

## এখনো নেই / বাকি

- Live manifest URL + আসল Release asset (URL/size/SHA-256 workflow দিয়ে
  তৈরি হবে; হাতে নয়)। `tools/validate_manifest.py` দিয়ে প্রকাশের আগে যাচাই।
- Logo v3 বসানো (উপরের slot-গুলো) — bundle-এর আগে `src-tauri/icons/` লাগবেই।
- Launcher self-update: manifest-এ নতুন launcher version থাকলে ব্যানার
  দেখায়, কিন্তু নিজে update বসানোর helper এখনো নেই — আপাতত নতুন
  Mason-Setup চালালেই হবে (spec §৫.২-এর বিকল্প পথ)।
- Start Menu/Desktop shortcut তৈরি, "সব Update করুন" বোতাম, code signing —
  পরের ধাপ। UiMason নামটা চূড়ান্ত কিনা (FigMason বনাম UiMason) সিদ্ধান্ত বাকি;
  id `uimason` ধরা হয়েছে।

## Build (Windows)

দরকার: Rust stable, WebView2 (Windows 10/11-এ সাধারণত থাকে), Tauri CLI।

```powershell
cargo test -p mason-core          # core logic-এর test (যেকোনো OS-এ)
cargo tauri icon <mason-logo-1024.png>   # logo v3 এলে, একবার
cargo tauri build                 # NSIS installer বানাবে
```

Tauri NSIS ফাইলের নাম দেয় `Mason_<version>_x64-setup.exe` — Release-এ
তোলার সময় নাম বদলে `Mason-Setup-<version>.exe` করতে হবে (workflow-এ)।
Installer `currentUser` mode-এ: admin ছাড়া `%LOCALAPPDATA%\Mason\`-এ বসে।

GUI preview (browser-এ, install ছাড়া শুধু কার্ড):
launcher ফোল্ডার থেকে `python3 -m http.server` চালিয়ে
`http://localhost:8000/ui/` খুলুন।

Dev override: `MASON_HOME` (install root), `MASON_MANIFEST_FILE`
(স্থানীয় manifest), `MASON_MANIFEST_URL`।

## কাঠামো

```
launcher/
  manifest.json            নমুনা manifest (placeholder, ১৭ অ্যাপ)
  crates/mason-core/       manifest, download, checksum, install/update/rollback/uninstall + test
  src-tauri/               Tauri shell (commands + progress event), NSIS config
  ui/                      কার্ড GUI (HTML/CSS/JS, বাংলা+EN) — পরে ওয়েবেও এই UI
  tools/validate_manifest.py
```

## যাচাইয়ের অবস্থা (2026-12-21, Linux মেশিনে)

- ✅ `cargo test -p mason-core` — 10/10 pass (manifest যাচাই, version তুলনা,
  SHA-256, zip path-traversal, স্থানীয় HTTP server দিয়ে আসল
  download→checksum→install→update→rollback→uninstall, checksum না মিললে
  কিছুই install হয় না)। মেশিনে cargo ছিল না; অস্থায়ী Rust 1.100.1 বসিয়ে
  চালানো হয়েছে, পরে সরিয়ে দেওয়া হয়েছে।
- ✅ `python3 tools/validate_manifest.py` — নমুনা manifest বৈধ (17 অ্যাপ);
  ভুল URL/checksum/duplicate id/traversal exe দিলে reject করে, সেটাও পরীক্ষিত।
- ✅ `node --check ui/app.js`, সব JSON parse, browser preview server-এ
  UI + manifest 200।
- ❌ Tauri shell compile যাচাই হয়নি: Linux-এ `gdk-3.0` system library নেই,
  Windows target-এ MSVC `lib.exe` নেই — দুটোই এই মেশিনের সীমা, কোডের
  error নয়। Windows/CI-তে প্রথম `cargo tauri build`-এই এটা যাচাই হবে।
- ❌ Windows GUI চালিয়ে দেখা হয়নি, NSIS `Mason-Setup-*.exe` বানানো হয়নি
  (logo v3 icon slot খালি থাকায় bundle এখন হবেও না)।
