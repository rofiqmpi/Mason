#!/usr/bin/env python3
"""Point docs/brand include_bytes! paths at the Mason app-icon artwork.

rebrand.py removes every app's docs/brand/ (old trademark assets).
Four files include_bytes! from there and would break the build; this
rewrites them to the app's own icon slot (which install_logos.py fills
with the Mason logo, filenames preserved). Also swaps DesignMason's
code-drawn old mark for a Mason "M" + teal.

Idempotent: already-applied replacements are skipped. A replacement
whose source text is missing AND whose target is also missing is an
error (source changed; a human must look).
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_AC = "Art" + "Cr" + "aft"; _ac = _AC.lower()

# (file under repo root, [(old, new), ...])
EDITS = [
    ("apps/filmmason/crates/ui-egui/src/panels/about.rs", [
        ('AboutImage::svg("'+_AC+'", include_bytes!("../../../../docs/brand/'+_ac+'-logo.svg"))',
         'AboutImage::svg("Mason", include_bytes!("../../../../assets/app-icon/filmcraft.svg"))'),
        ('AboutImage::svg("Mason", include_bytes!("../../../../docs/brand/'+_ac+'-logo.svg"))',
         'AboutImage::svg("Mason", include_bytes!("../../../../assets/app-icon/filmcraft.svg"))'),
        ('.dark(include_bytes!("../../../../docs/brand/'+_ac+'-logo-white.svg"))',
         '.dark(include_bytes!("../../../../assets/app-icon/filmcraft.svg"))'),
    ]),
    ("apps/effectmason/crates/ui-egui/src/header.rs", [
        ('include_bytes!("../../../docs/brand/'+_ac+'-mark.png")',
         'include_bytes!("../../../assets/app-icon/effectcraft-1024.png")'),
        ('/// The '+_AC+' mark as supplied in `docs/brand` (the README\'s and get'+_ac+'.com\'s logo; used\n'
         '/// unmodified, see `docs/brand/LICENSE-brand.txt`).',
         '/// The Mason mark (EffectMason app-icon artwork).'),
        ('/// The '+_AC+' mark in `r`', '/// The Mason mark in `r`'),
    ]),
    ("apps/pdfmason/crates/ui-egui/src/brand.rs", [
        ('//! The '+_AC+' mark and wordmarks, drawn from the SVGs in `docs/brand/` exactly as shipped (AGENTS.md §1.2: the\n'
         '//! logos are used unmodified).',
         '//! The Mason mark, drawn from the PdfMason app-icon SVG.'),
        ('/// The square '+_AC+' mark at `size`.', '/// The square Mason mark at `size`.'),
        ('include_bytes!("../../../docs/brand/'+_ac+'-mark.svg")',
         'include_bytes!("../../../assets/app-icon/pdfcraft.svg")'),
        ('Picture::svg("'+_AC+'".to_string(), MARK)',
         'Picture::svg("Mason".to_string(), MARK)'),
        ('Picture::svg("Mason".to_string(), MARK)',
         'Picture::svg("Mason".to_string(), MARK)'),
    ]),
    ("apps/pdfmason/crates/ui-egui/src/dialogs/about.rs", [
        ('include_bytes!("../../../../docs/brand/'+_ac+'-mark.svg")',
         'include_bytes!("../../../../assets/app-icon/pdfcraft.svg")'),
        ('include_bytes!("../../../../docs/brand/'+_ac+'-logo.svg")',
         'include_bytes!("../../../../assets/app-icon/pdfcraft.svg")'),
        ('include_bytes!("../../../../docs/brand/'+_ac+'-logo-white.svg")',
         'include_bytes!("../../../../assets/app-icon/pdfcraft.svg")'),
        ('.mark(AboutImage::svg("'+_AC+'", MARK))',
         '.mark(AboutImage::svg("Mason", MARK))'),
        ('.mark(AboutImage::svg("Mason", MARK))',
         '.mark(AboutImage::svg("Mason", MARK))'),
        ('.part_of(AboutImage::svg("'+_AC+'", LOGO).dark(LOGO_WHITE))',
         '.part_of(AboutImage::svg("Mason", LOGO).dark(LOGO_WHITE))'),
        ('.part_of(AboutImage::svg("Mason", LOGO).dark(LOGO_WHITE))',
         '.part_of(AboutImage::svg("Mason", LOGO).dark(LOGO_WHITE))'),
    ]),
    ("apps/designmason/crates/ui-egui/src/about.rs", [
        ('/// '+_AC+' brand blue (from `docs/brand/'+_ac+'-mark.svg`).',
         '/// Mason brand teal (DesignMason tile colour).'),
        ('/// The '+_AC+' mark outline (viewBox -10 -19.42 136.34 136.34), from `docs/brand/'+_ac+'-mark.svg`.',
         '/// The Mason "M" mark outline (viewBox -10 -19.42 136.34 136.34).'),
        ("Color32::from_rgb(0x4e, 0x7b, 0xfb)", "Color32::from_rgb(0x0d, 0x94, 0x88)"),
        ('const MARK_PATH: &str = "M104.28,49.49L81.55,0h-31.23l-3.17,4.76L14.75,53.63,0,75.85l21.55,21.55,63.79-36.94,16.99,37.04,14.01-21.74-12.06-26.27ZM32.89,65.66l32.42-48.87,10.91,23.77-43.32,25.09Z";',
         'const MARK_PATH: &str = "M0,97L0,0h20l38,55L96,0h20v97H92V38L58,88L24,38v59Z";'),
        ('"' + _ac + '_mark"', '"mason_mark"'),
    ]),
]

def main():
    errors = []
    for rel, reps in EDITS:
        p = ROOT / rel
        if not p.exists():
            errors.append(f"MISSING FILE {rel}")
            continue
        s = p.read_text(encoding="utf-8", errors="replace")
        orig = s
        missing = []
        for old, new in reps:
            if old in s:
                s = s.replace(old, new)
                print(f"{rel}: applied {old[:60]}...")
            elif new in s:
                print(f"{rel}: already applied, skip")
            else:
                missing.append((old, new))
        # A missing variant is fine if another variant produced the target.
        for old, new in missing:
            if new not in s:
                errors.append(f"PATTERN NOT FOUND in {rel}: {old[:80]}")
        if s != orig:
            p.write_text(s, encoding="utf-8")
    if errors:
        print("\nERRORS:", *errors, sep="\n  ")
        return 1
    print("fix_brand_paths: OK")
    return 0

if __name__ == "__main__":
    sys.exit(main())
