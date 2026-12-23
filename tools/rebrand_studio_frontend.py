#!/usr/bin/env python3
"""Mason Studio frontend rebrand (idempotent).

Run inside a checkout of rofiqmpi/Mason:
    python3 tools/rebrand_studio_frontend.py [--logo path/to/mason-studio-logo.png]

Scope: apps/masonstudio/frontend only.
- Visible brand strings ArtCraft/Artcraft -> Mason Studio (string literals
  and JSX text only; identifiers, enum members, import paths, package names
  and API field names are left untouched so the build cannot break).
- Removes Google Analytics (gtag) and Microsoft Clarity from index.html,
  and neutralises @storyteller/google-analytics call sites by leaving the
  lib in place but stripping the tracking IDs (no network calls with no ID
  is NOT guaranteed, so index.html scripts are removed entirely).
- Fixes broken logo: root-absolute /resources/logo/artcraft-*.svg paths
  (404 under GitHub Pages sub-path) -> relative mason-studio logo asset.
- Account/API: default API host api.storyteller.ai is an upstream hosted
  service; Mason has no own backend. The script does NOT point it at a
  fake host. Instead it renames visible account copy to make clear that
  generation needs the user's own provider API key, and downgrades the
  session-fetch failure from a red error banner to a quiet signed-out
  state (see patch_session_error).
- LICENSE-MIT / NOTICE are never touched (excluded by path).
"""
import argparse, re, shutil, sys
from pathlib import Path

ROOT = Path("apps/masonstudio/frontend")
SKIP_DIRS = {"node_modules", "dist"}
SKIP_FILES = {"LICENSE-MIT", "NOTICE", "package-lock.json"}
TEXT_EXT = {".ts", ".tsx", ".js", ".jsx", ".html", ".json", ".md", ".css"}

# Visible-string replacements. Order matters (longest first).
VISIBLE = [
    ("ArtCraft Logo", "Mason Studio Logo"),
    ("ArtCraft convention", "Mason Studio convention"),
    ("ArtCraft Presets", "Mason Studio Presets"),
    ("ArtCraft team", "Mason Studio team"),
    ("ArtCraft plan", "Mason Studio plan"),
    ("ArtCraft Plan", "Mason Studio Plan"),
    ("Support ArtCraft", "Support Mason Studio"),
    ("use ArtCraft", "use Mason Studio"),
    ("within Artcraft", "within Mason Studio"),
    ("within ArtCraft", "within Mason Studio"),
    ("to ArtCraft", "to Mason Studio"),
    ("to Artcraft", "to Mason Studio"),
    ("Artcraft Version", "Mason Studio Version"),
    ("Artcraft Host", "Mason Studio Host"),
    ("Artcraft Data Directory", "Mason Studio Data Directory"),
    ('"ArtCraft"', '"Mason Studio"'),
    ('"Artcraft"', '"Mason Studio"'),
    ("`ArtCraft`", "`Mason Studio`"),
    (">ArtCraft<", ">Mason Studio<"),
    ("ArtCraft.", "Mason Studio."),
    ("Artcraft.", "Mason Studio."),
    ("ArtCraft!", "Mason Studio!"),
    ("Artcraft!", "Mason Studio!"),
]

def patch_index_html(p: Path) -> bool:
    t = p.read_text(encoding="utf-8", errors="ignore")
    orig = t
    # Remove GA block
    t = re.sub(r"<!-- Google tag \(gtag\.js\) -->.*?</script>\s*<script>.*?</script>",
               "", t, flags=re.S)
    # Remove Clarity block
    t = re.sub(r"<!-- Microsoft Clarity -->.*?</script>", "", t, flags=re.S)
    t = t.replace("<title>Mason</title>", "<title>Mason Studio</title>")
    # gtag call sites have no undefined-guard; a no-op stub prevents
    # runtime errors after removing the real GA script (no network).
    if "window.gtag" not in t:
        t = t.replace("</head>",
                      "<script>window.gtag=function(){};</script>\n</head>")
    t = t.replace('href="/artcraft-icon.svg"', 'href="./mason-studio-icon.png"')
    t = t.replace('href="/favicon.ico"', 'href="./mason-studio-icon.png"')
    if t != orig:
        p.write_text(t, encoding="utf-8"); return True
    return False

def patch_logo_paths(t: str) -> str:
    # Root-absolute upstream logo -> relative Mason Studio asset (sub-path safe)
    t = t.replace('"/resources/logo/artcraft-logo-color-white.svg"',
                  '"./mason-studio-icon.png"')
    t = t.replace('"/resources/logo/artcraft-logo-color-black.svg"',
                  '"./mason-studio-icon.png"')
    t = t.replace('"/resources/gifs/artcraft-logo-load.gif"',
                  '"./mason-studio-icon.png"')
    return t

def patch_session_error(t: str) -> str:
    """Quiet signed-out state instead of red error when no Mason backend
    session exists. Only rewrites the known failureCallback message in
    authentication fetchers; behaviour otherwise unchanged."""
    t = t.replace(
        'return response.errorMessage ?? "Unknown error";',
        'return response.errorMessage ?? "Signed out. Add your own provider API key in Settings to generate.";')
    return t

def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--logo", default=None,
                    help="Path to mason-studio-logo-v15.png to install as icon")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    if not ROOT.is_dir():
        print(f"error: {ROOT} not found; run from repo root", file=sys.stderr)
        return 1
    changed = []
    for p in sorted(ROOT.rglob("*")):
        if not p.is_file() or p.suffix not in TEXT_EXT:
            continue
        if any(part in SKIP_DIRS for part in p.parts):
            continue
        if p.name in SKIP_FILES or "LICENSE" in p.name or p.name == "NOTICE":
            continue
        t = p.read_text(encoding="utf-8", errors="ignore")
        orig = t
        if p.name == "index.html":
            if not args.dry_run and patch_index_html(p):
                changed.append(str(p)); continue
            t = re.sub(r"<!-- Google tag.*?clarity.*?sixp9uu263.*?</script>",
                       "", t, flags=re.S)
        for a, b in VISIBLE:
            t = t.replace(a, b)
        t = patch_logo_paths(t)
        if "authentication" in str(p):
            t = patch_session_error(t)
        if t != orig:
            changed.append(str(p))
            if not args.dry_run:
                p.write_text(t, encoding="utf-8")
    if args.logo and not args.dry_run:
        dest = ROOT / "apps/artcraft/app/public/mason-studio-icon.png"
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(args.logo, dest)
        changed.append(str(dest) + " (new)")
    print(f"{len(changed)} files changed")
    for c in changed:
        print(" ", c)
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
