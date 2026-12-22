#!/usr/bin/env python3
"""Publish one app's built web site into docs/apps/<app-id>/ for GitHub Pages.

Usage: publish_web.py <app-id> <web-zip-or-site-dir>

The zip produced by apps/<app>/packaging/web/package.sh contains a single
<name>-web-<version>/ folder; its contents become docs/apps/<app-id>/ so the
app runs at https://rofiqmpi.github.io/Mason/apps/<app-id>/ .

GitHub Pages limits: published site <= 1 GB, single repo file <= 100 MB.
This script strips hosting-only files, reports sizes, and fails before
anything is committed if the whole docs/ tree would exceed the budget.
LICENSE-MIT / NOTICE files are always kept.
"""
import shutil
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
BUDGET_BYTES = 950 * 1024 * 1024  # stay under the 1 GB Pages limit
MAX_FILE_BYTES = 95 * 1024 * 1024  # stay under GitHub's 100 MB file limit
STRIP = {"HOSTING.md", "_headers", ".htaccess"}


def tree_bytes(path: Path) -> int:
    return sum(f.stat().st_size for f in path.rglob("*") if f.is_file())


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__)
        return 2
    app_id, src = sys.argv[1], Path(sys.argv[2])
    dest = DOCS / "apps" / app_id
    staging = ROOT / ".web-publish-staging" / app_id
    shutil.rmtree(staging, ignore_errors=True)
    staging.mkdir(parents=True)

    if src.suffix == ".zip":
        with zipfile.ZipFile(src) as z:
            z.extractall(staging)
        inner = [p for p in staging.iterdir() if p.is_dir()]
        site = inner[0] if len(inner) == 1 and not (staging / "index.html").exists() else staging
    else:
        shutil.copytree(src, staging, dirs_exist_ok=True)
        site = staging

    if not (site / "index.html").exists():
        print(f"error: no index.html in {src}")
        return 1
    for name in STRIP:
        (site / name).unlink(missing_ok=True)

    big = [f for f in site.rglob("*") if f.is_file() and f.stat().st_size > MAX_FILE_BYTES]
    if big:
        for f in big:
            print(f"error: {f} is {f.stat().st_size / 1e6:.0f} MB, over the repo file limit; split it first")
        return 1

    old = tree_bytes(dest) if dest.exists() else 0
    total_after = tree_bytes(DOCS) - old + tree_bytes(site)
    print(f"{app_id}: site {tree_bytes(site) / 1e6:.1f} MB, docs/ total after publish "
          f"{total_after / 1e6:.0f} MB of {BUDGET_BYTES / 1e6:.0f} MB budget")
    if total_after > BUDGET_BYTES:
        print("error: docs/ would exceed the GitHub Pages 1 GB limit; compress/split first")
        return 1

    shutil.rmtree(dest, ignore_errors=True)
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(site, dest)
    shutil.rmtree(staging.parent, ignore_errors=True)
    print(f"published docs/apps/{app_id}/ ({tree_bytes(dest) / 1e6:.1f} MB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
