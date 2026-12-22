#!/usr/bin/env python3
"""Generate Mason mobile launcher icons from the cut-out M.

The Android/iOS projects are generated in CI (`cargo tauri android
init` / `ios init`) and ship with the default Tauri icon unless the
generated mipmap/AppIcon files are overwritten. This script writes
the padded cut-out M (off-white #f3f2ee, no yellow tile) into:
  - launcher/src-tauri/icons/android/mipmap-*/  (committed copies)
  - launcher/src-tauri/icons/ios/               (committed copies)
  - launcher/src-tauri/gen/android/...          (if init already ran)
  - launcher/src-tauri/gen/apple/...            (if init already ran)
Run it in CI right after `cargo tauri android init` / `ios init`,
before building. Idempotent.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "branding" / "mason-m.png"
BG = (243, 242, 238, 255)  # warm off-white #f3f2ee

# density -> (legacy launcher px, adaptive foreground px)
ANDROID = {
    "mdpi": (48, 108), "hdpi": (72, 162), "xhdpi": (96, 216),
    "xxhdpi": (144, 324), "xxxhdpi": (192, 432),
}
IOS_SIZES = [20, 29, 40, 58, 60, 76, 80, 87, 120, 152, 167, 180, 1024]


def compose(m, size, width_frac, bg):
    """Cut-out M centred on a square, M spanning width_frac of it."""
    canvas = Image.new("RGBA", (size, size), bg if bg else (0, 0, 0, 0))
    w = max(1, round(size * width_frac))
    h = max(1, round(w * m.height / m.width))
    canvas.alpha_composite(m.resize((w, h), Image.LANCZOS),
                           ((size - w) // 2, (size - h) // 2))
    return canvas


def write_android(base, m):
    for density, (legacy, fg) in ANDROID.items():
        d = base / f"mipmap-{density}"
        d.mkdir(parents=True, exist_ok=True)
        compose(m, legacy, 0.78, BG).save(d / "ic_launcher.png")
        compose(m, legacy, 0.72, BG).save(d / "ic_launcher_round.png")
        # adaptive foreground: transparent, M inside the safe zone
        compose(m, fg, 0.62, None).save(d / "ic_launcher_foreground.png")


def main():
    m = Image.open(SRC).convert("RGBA")
    m = m.crop(m.getbbox())
    icons = ROOT / "launcher" / "src-tauri" / "icons"
    write_android(icons / "android", m)
    ios = icons / "ios"
    ios.mkdir(parents=True, exist_ok=True)
    for s in IOS_SIZES:
        compose(m, s, 0.78, BG).save(ios / f"AppIcon-{s}.png")
    print("committed icon copies written")

    gen_android = ROOT / "launcher" / "src-tauri" / "gen" / "android"
    if gen_android.is_dir():
        res = gen_android / "app" / "src" / "main" / "res"
        write_android(res, m)
        bg = res / "drawable" / "ic_launcher_background.xml"
        bg.parent.mkdir(parents=True, exist_ok=True)
        bg.write_text(
            '<?xml version="1.0" encoding="utf-8"?>\n'
            '<shape xmlns:android="http://schemas.android.com/apk/res/android"'
            ' android:shape="rectangle">\n'
            '    <solid android:color="#F3F2EE"/>\n</shape>\n')
        print("gen/android icons overwritten")

    gen_apple = ROOT / "launcher" / "src-tauri" / "gen" / "apple"
    if gen_apple.is_dir():
        for png in gen_apple.rglob("AppIcon*.png"):
            with Image.open(png) as old:
                size = old.width
            compose(m, size, 0.78, BG).save(png)
            print("gen/apple icon overwritten:", png.name, size)


if __name__ == "__main__":
    main()
