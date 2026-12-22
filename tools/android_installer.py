#!/usr/bin/env python3
"""Patch the CI-generated Android project with the APK installer bridge.

Run in CI right after `cargo tauri android init` (same place as
tools/mobile_icons.py), before building. Idempotent.

Adds:
- REQUEST_INSTALL_PACKAGES permission
- FileProvider (${applicationId}.fileprovider) + res/xml/file_paths.xml
- MasonAndroidInstaller JavascriptInterface on the WebView:
  window.MasonAndroidInstaller.installApk(path) opens the Android
  system installer for a downloaded APK (or the unknown-apps
  permission screen first, returning "permission").
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GEN = ROOT / "launcher" / "src-tauri" / "gen" / "android"

BRIDGE_KT = '''
class MasonInstallerBridge(private val activity: android.app.Activity) {
    @android.webkit.JavascriptInterface
    fun installApk(path: String): String {
        val file = java.io.File(path)
        if (!file.exists()) return "missing"
        if (android.os.Build.VERSION.SDK_INT >= 26 &&
            !activity.packageManager.canRequestPackageInstalls()) {
            val intent = android.content.Intent(
                android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                android.net.Uri.parse("package:" + activity.packageName))
            activity.startActivity(intent)
            return "permission"
        }
        val uri = androidx.core.content.FileProvider.getUriForFile(
            activity, activity.packageName + ".fileprovider", file)
        val intent = android.content.Intent(android.content.Intent.ACTION_VIEW)
        intent.setDataAndType(uri, "application/vnd.android.package-archive")
        intent.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
        intent.addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
        activity.startActivity(intent)
        return "installing"
    }
}
'''

FILE_PATHS = """<?xml version="1.0" encoding="utf-8"?>
<paths>
    <files-path name="files" path="." />
    <cache-path name="cache" path="." />
    <external-files-path name="external_files" path="." />
    <external-cache-path name="external_cache" path="." />
</paths>
"""


def patch_manifest() -> None:
    manifest = GEN / "app" / "src" / "main" / "AndroidManifest.xml"
    if not manifest.is_file():
        print("no gen/android AndroidManifest.xml; skipping")
        return
    s = manifest.read_text()
    if "REQUEST_INSTALL_PACKAGES" not in s:
        s = s.replace(
            "<application",
            '<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\n    <application',
            1,
        )
    if "fileprovider" not in s:
        provider = (
            '        <provider\n'
            '            android:name="androidx.core.content.FileProvider"\n'
            '            android:authorities="${applicationId}.fileprovider"\n'
            '            android:exported="false"\n'
            '            android:grantUriPermissions="true">\n'
            '            <meta-data\n'
            '                android:name="android.support.FILE_PROVIDER_PATHS"\n'
            '                android:resource="@xml/file_paths" />\n'
            '        </provider>\n'
        )
        s = s.replace("</application>", provider + "    </application>", 1)
    manifest.write_text(s)
    xml_dir = GEN / "app" / "src" / "main" / "res" / "xml"
    xml_dir.mkdir(parents=True, exist_ok=True)
    (xml_dir / "file_paths.xml").write_text(FILE_PATHS)
    print("AndroidManifest + file_paths patched")


def patch_main_activity() -> None:
    candidates = list(GEN.rglob("MainActivity.kt"))
    if not candidates:
        print("no MainActivity.kt found; skipping bridge")
        return
    for path in candidates:
        s = path.read_text()
        if "MasonInstallerBridge" in s:
            continue
        if "onWebViewCreate" not in s:
            # Insert the override just before the final closing brace
            # of the MainActivity class.
            override = (
                "\n    override fun onWebViewCreate(webView: android.webkit.WebView) {\n"
                "        super.onWebViewCreate(webView)\n"
                "        webView.addJavascriptInterface(\n"
                "            MasonInstallerBridge(this), \"MasonAndroidInstaller\")\n"
                "    }\n"
            )
            idx = s.rstrip().rfind("}")
            s = s.rstrip()[:idx] + override + "}\n"
        s = s.rstrip() + "\n" + BRIDGE_KT
        path.write_text(s)
        print("installer bridge added:", path)


def main() -> None:
    if not GEN.is_dir():
        print("gen/android not generated yet; run after cargo tauri android init")
        return
    patch_manifest()
    patch_main_activity()


if __name__ == "__main__":
    main()
