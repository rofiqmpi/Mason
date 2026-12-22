#!/usr/bin/env python3
"""Ensure every app has the Windows icon files its build expects.

Root cause of the 2026-12-21 all-apps build failure: winresource /
tauri-winres could not find icon.ico at build time. The icon slots
(assets/app-icon/*.ico, and src-tauri/icons/icon.ico for Tauri apps)
must exist before `cargo build`, generated from the final Mason logo
in branding/<app>.png. This script (re)creates them idempotently.

Usage: ensure_icons.py [app-id ...]   (default: all 17 apps)
"""
import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ICO_SIZES = [(16, 16), (24, 24), (32, 32), (48, 48), (64, 64),
             (128, 128), (256, 256)]


def save_ico(img, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.resize((256, 256), Image.LANCZOS).save(
        dest, format="ICO", sizes=ICO_SIZES)


def save_png(img, dest, size):
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.resize((size, size), Image.LANCZOS).save(dest)


def ensure_app(entry):
    app_id, package = entry["id"], entry["package"]
    app_root = ROOT / entry["dir"]
    src = ROOT / "branding" / f"{app_id}.png"
    if not src.exists():
        src = ROOT / "branding" / "png" / f"{app_id}.png"
        if not src.exists(): print(app_id, "skip: no branding logo"); return []
    img = Image.open(src).convert("RGBA")
    made = []

    # egui/winresource apps: build.rs embeds
    # assets/app-icon/<package>[-nightly].ico (pdf also -document).
    icon_dir = app_root / "assets" / "app-icon"
    names = {f"{package}.ico", f"{package}-nightly.ico"}
    if package == "pdfcraft":
        names.add("pdfcraft-document.ico")
    if icon_dir.is_dir():
        names |= {p.name for p in icon_dir.glob("*.ico")}
    for name in sorted(names):
        save_ico(img, icon_dir / name)
        made.append(str((icon_dir / name).relative_to(ROOT)))

    # Tauri apps (if any): tauri-winres expects src-tauri/icons/icon.ico.
    for tauri_dir in sorted(app_root.rglob("src-tauri")):
        if not tauri_dir.is_dir() or "target" in tauri_dir.parts:
            continue
        icons = tauri_dir / "icons"
        save_ico(img, icons / "icon.ico")
        save_png(img, icons / "32x32.png", 32)
        save_png(img, icons / "128x128.png", 128)
        save_png(img, icons / "128x128@2x.png", 256)
        made.append(str((icons / "icon.ico").relative_to(ROOT)))

    print(app_id, "icons ensured:", len(made))
    return made


def main():
    apps = json.loads((ROOT / ".github" / "apps.json")
                      .read_text(encoding="utf-8"))["apps"]
    wanted = sys.argv[1:]
    if wanted:
        apps = [a for a in apps if a["id"] in wanted]
        if len(apps) != len(wanted):
            print("unknown app id in", wanted, file=sys.stderr)
            return 1
    for entry in apps:
        if not entry.get("package"):
            print(entry["id"], "has empty package in apps.json",
                  file=sys.stderr)
            return 1
        ensure_app(entry)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
