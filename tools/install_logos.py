#!/usr/bin/env python3
"""Install final Mason logo v10 set (installer + 17 apps, own mascots/animals) into mason-suite (idempotent).

- branding/: final logo set (svg+png+ico per app + mason)
- apps/<app>/assets/app-icon/: replace old icon artwork in place,
  keeping every filename (build/packaging paths stay valid)
- launcher/ui/assets/icons/<app>.png, launcher/src-tauri/icons/*
"""
import re, shutil
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
# Locally the artwork lives in ~/workspace/mason/logos-v10 (png/ subfolder);
# in the GitHub repo it lives flat in branding/. Support both.
_LOCAL = Path.home() / "workspace/mason/logos-v10"
SRC = _LOCAL if (_LOCAL / "png").is_dir() else ROOT / "branding"
MASON_SRC = SRC  # installer: stone mason, arms raised (2026-12-21)
APPS = ["vectormason","photomason","filmmason","lightmason","pdfmason",
        "effectmason","animason","designmason","uimason","texturemason",
        "materialmason","soundmason","wordmason","deckmason","cadmason",
        "gridmason","masonanything"]
ICO_SIZES = [(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)]

def src_png(name):
    base = MASON_SRC if name=="mason" else SRC
    p = base/"png"/f"{name}.png"
    if not p.exists(): p = base/f"{name}.png"
    return Image.open(p).convert("RGBA")

def src_svg(name):
    base = MASON_SRC if name=="mason" else SRC
    return base/f"{name}.svg"

def save_png(img, dest, size):
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.resize((size,size), Image.LANCZOS).save(dest)

def save_ico(img, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.resize((256,256), Image.LANCZOS).save(dest, format="ICO", sizes=ICO_SIZES)

def save_icns(img, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    try:
        img.resize((512,512), Image.LANCZOS).save(dest, format="ICNS")
    except Exception as e:
        print("icns failed", dest, e)

def size_for(path):
    m = re.search(r"(\d+)x(\d+)", str(path))
    if m: return int(m.group(1))
    m = re.search(r"-(\d+)\.png$", path.name)
    if m: return int(m.group(1))
    try:
        with Image.open(path) as im: return im.size[0]
    except Exception:
        return 512

def main():
    # 1. branding/ final set
    b = ROOT/"branding"
    for name in ["mason"]+APPS:
        if src_svg(name).resolve() != (b/f"{name}.svg").resolve():
            shutil.copy(src_svg(name), b/f"{name}.svg")
        _png = SRC/"png"/f"{name}.png"
        if not _png.exists(): _png = SRC/f"{name}.png"
        if _png.resolve() != (b/f"{name}.png").resolve():
            shutil.copy(_png, b/f"{name}.png")
        save_ico(src_png(name), b/f"{name}.ico")
    _sheet = SRC/"contact-sheet-v12.png"
    if _sheet.exists() and _sheet.resolve() != (b/"contact-sheet-v12.png").resolve():
        shutil.copy(_sheet, b/"contact-sheet-v12.png")

    # 2. per-app icon slots, filenames preserved
    for app in APPS:
        img = src_png(app)
        icon_dir = ROOT/"apps"/app/"assets"/"app-icon"
        if app == "masonanything" and not icon_dir.exists():
            icon_dir.mkdir(parents=True)
            for fn, kind in [("craft-anything.ico","ico"),("craft-anything.icns","icns"),
                             ("craft-anything-1024.png",1024),("craft-anything.svg","svg")]:
                if kind=="ico": save_ico(img, icon_dir/fn)
                elif kind=="icns": save_icns(img, icon_dir/fn)
                elif kind=="svg": shutil.copy(src_svg(app), icon_dir/fn)
                else: save_png(img, icon_dir/fn, kind)
            print(app, "created app-icon")
            continue
        n=0
        for p in sorted(icon_dir.rglob("*")):
            if not p.is_file(): continue
            s = p.suffix.lower()
            if s == ".png": save_png(img, p, size_for(p)); n+=1
            elif s == ".ico": save_ico(img, p); n+=1
            elif s == ".icns": save_icns(img, p); n+=1
            elif s == ".svg": shutil.copy(src_svg(app), p); n+=1
        print(app, "replaced", n, "icon files")

    # 2b. Ensure the exact .ico files builds embed exist even if an
    # app-icon folder was removed/recreated (assets/app-icon/<pkg>.ico,
    # <pkg>-nightly.ico, and src-tauri/icons/icon.ico for Tauri apps).
    import sys as _sys
    _sys.path.insert(0, str(Path(__file__).resolve().parent))
    import ensure_icons
    ensure_icons.main()

    # 3. launcher card icons + installer icons (skip if launcher/ not in repo yet)
    if not (ROOT/"launcher").is_dir():
        print("launcher/ absent, skipped launcher icons"); return
    for app in APPS:
        save_png(src_png(app), ROOT/"launcher/ui/assets/icons"/f"{app}.png", 256)
    mason = src_png("mason")
    save_png(mason, ROOT/"launcher/ui/assets/mason.png", 512)
    icons = ROOT/"launcher/src-tauri/icons"
    save_png(mason, icons/"icon.png", 1024)
    save_png(mason, icons/"32x32.png", 32)
    save_png(mason, icons/"128x128.png", 128)
    save_png(mason, icons/"128x128@2x.png", 256)
    save_ico(mason, icons/"icon.ico")
    save_icns(mason, icons/"icon.icns")
    print("launcher icons done")

if __name__ == "__main__":
    main()
