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

A .wasm over the file limit (FilmMason 145 MB, EffectMason 107 MB) is
gzipped and cut into parts next to where it was, listed in
<name>.parts.txt, and a small fetch shim injected into index.html
reassembles and inflates it in the browser, so the app's own loader
(fetch / wasm-bindgen init) sees the original .wasm response unchanged.
"""
import gzip
import json
import shutil
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
BUDGET_BYTES = 950 * 1024 * 1024  # stay under the 1 GB Pages limit
MAX_FILE_BYTES = 95 * 1024 * 1024  # stay under GitHub's 100 MB file limit
PART_BYTES = 24 * 1024 * 1024
STRIP = {"HOSTING.md", "_headers", ".htaccess"}

SHIM = """<script>
// Mason: oversized .wasm shipped as gzip parts (see tools/publish_web.py).
(() => {
  const split = %s;
  const origFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = new URL(typeof input === "string" ? input : input.url, location.href);
    const rel = split.find((p) => url.pathname.endsWith("/" + p) || url.pathname.endsWith(p));
    if (!rel) return origFetch(input, init);
    const path = url.origin + url.pathname;
    const base = path.slice(0, path.length - rel.length);
    const dir = rel.slice(0, rel.lastIndexOf("/") + 1);
    const list = await (await origFetch(base + rel + ".parts.txt")).text();
    const names = list.trim().split(/\\s+/).filter(Boolean);
    const chunks = [];
    for (const name of names) chunks.push(await (await origFetch(base + dir + name)).arrayBuffer());
    const gz = new Blob(chunks);
    const stream = gz.stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream, { headers: { "Content-Type": "application/wasm" } });
  };
})();
</script>
"""


def split_big_wasm(site: Path) -> list[str]:
    """Gzip+split every .wasm over the repo file limit; return site-relative paths."""
    done = []
    for f in sorted(site.rglob("*.wasm")):
        if not f.is_file() or f.stat().st_size <= MAX_FILE_BYTES:
            continue
        data = gzip.compress(f.read_bytes(), compresslevel=9, mtime=0)
        names = []
        for i in range(0, len(data), PART_BYTES):
            name = f"{f.name}.part-{len(names):02d}"
            (f.parent / name).write_bytes(data[i:i + PART_BYTES])
            names.append(name)
        (f.parent / f"{f.name}.parts.txt").write_text("\n".join(names) + "\n")
        rel = f.relative_to(site).as_posix()
        print(f"{rel}: {f.stat().st_size / 1e6:.0f} MB wasm -> "
              f"{len(data) / 1e6:.0f} MB gzip in {len(names)} part(s)")
        f.unlink()
        done.append(rel)
    if done:
        index = site / "index.html"
        html = index.read_text(encoding="utf-8")
        shim = SHIM % json.dumps(done)
        if "</head>" in html:
            html = html.replace("</head>", shim + "</head>", 1)
        else:
            html = shim + html
        index.write_text(html, encoding="utf-8")
    return done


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

    split_big_wasm(site)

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
