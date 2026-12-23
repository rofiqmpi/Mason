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
import html as html_mod
import json
import re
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


SPLASH = """<style id="mason-splash-style">
#mason-splash{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:#111318;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;transition:opacity .45s ease}
#mason-splash.done{opacity:0;pointer-events:none}
#mason-splash .card{position:relative;width:min(760px,94vw);aspect-ratio:3/2;max-height:92vh;overflow:hidden;border-radius:10px;box-shadow:0 30px 90px rgba(0,0,0,.65);background:#000}
#mason-splash .art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
#mason-splash .shade{position:absolute;inset:auto 0 0 0;height:34%;background:linear-gradient(transparent,rgba(0,0,0,.82))}
#mason-splash .brand{position:absolute;left:22px;top:18px;display:flex;align-items:center;gap:10px;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.7)}
#mason-splash .brand img{width:34px;height:34px;border-radius:22%;object-fit:cover;box-shadow:0 4px 14px rgba(0,0,0,.5)}
#mason-splash .brand b{font-size:19px;letter-spacing:.2px}
#mason-splash .brand span{display:block;font-size:11px;opacity:.85;font-weight:400}
#mason-splash .bottom{position:absolute;left:22px;right:22px;bottom:16px;display:flex;justify-content:space-between;align-items:flex-end;gap:16px;color:#fff}
#mason-splash .loading{font-size:13px;opacity:.95}
#mason-splash .copy{font-size:11px;opacity:.75;text-align:right;white-space:nowrap}
#mason-splash .bar{position:absolute;left:0;right:0;bottom:0;height:4px;background:rgba(255,255,255,.25)}
#mason-splash .fill{height:100%;width:8%;background:linear-gradient(90deg,#2f6fed,#7db4ff,#2f6fed);background-size:200% 100%;animation:ms-shimmer 1.2s linear infinite;transition:width .3s ease}
@keyframes ms-shimmer{to{background-position:-200% 0}}
@media (max-width:560px){#mason-splash{padding:24px;box-sizing:border-box}#mason-splash .card{width:min(86vw,480px);max-height:86dvh;border-radius:14px}#mason-splash .brand{left:16px;top:14px}#mason-splash .brand b{font-size:16px}#mason-splash .bottom{left:16px;right:16px;bottom:14px}#mason-splash .copy{display:none}}
@media (prefers-reduced-motion:reduce){#mason-splash .fill{animation:none}}
</style>
<div id="mason-splash" role="status" aria-label="Loading __NAME__"><div class="card">
<img class="art" src="__ART__" alt="">
<div class="shade"></div>
<div class="brand">__LOGO__<div><b>__NAME__</b><span>by Mason</span></div></div>
<div class="bottom"><div class="loading" id="mason-splash-pct">Loading\u2026</div><div class="copy">\u00a9 2026 Mason. All rights reserved.</div></div>
<div class="bar"><div class="fill" id="mason-splash-fill"></div></div>
</div></div>
<script>
(() => {
  document.querySelectorAll('[id$="_loading"]').forEach(e => e.style.display = "none");
  const fill = document.getElementById("mason-splash-fill");
  const pct = document.getElementById("mason-splash-pct");
  let p = 8;
  const tick = setInterval(() => { p += (90 - p) * 0.04; fill.style.width = p + "%"; pct.textContent = "Loading\u2026 " + Math.round(p) + "%"; }, 180);
  const ready = () => {
    const c = document.querySelector("canvas");
    if (c && c.width > 10 && c.height > 10) return true;
    const root = document.getElementById("root");
    return !!(root && root.children.length && root.textContent.trim().length > 20);
  };
  const done = () => { clearInterval(tick); fill.style.width = "100%"; pct.textContent = "Ready";
    const s = document.getElementById("mason-splash"); s.classList.add("done"); setTimeout(() => s.remove(), 500); };
  const started = Date.now();
  const poll = setInterval(() => { if (ready() && Date.now() - started > 600) { clearInterval(poll); done(); } }, 200);
  setTimeout(() => { clearInterval(poll); done(); }, 45000);
})();
</script>
"""


def inject_splash(site: Path, app_id: str) -> None:
    """Smart Mason loading splash instead of blank + plain 'Loading…' text."""
    index = site / "index.html"
    html = index.read_text(encoding="utf-8")
    if "mason-splash" in html:
        return
    m = re.search(r"<title>([^<]+)</title>", html, re.I)
    name = (m.group(1).strip() if m else app_id) or app_id
    icons = re.findall(r'<link[^>]+rel="(?:icon|apple-touch-icon)"[^>]+href="([^"]+)"', html)
    icons += re.findall(r'<link[^>]+href="([^"]+)"[^>]+rel="(?:icon|apple-touch-icon)"', html)
    logo = ""
    for href in icons:
        if href.endswith(".png") and "256" in href:
            logo = href; break
    if not logo and icons:
        logo = icons[0]
    logo_html = (f'<img src="{html_mod.escape(logo, quote=True)}" alt="">' if logo else "")
    art_file = ROOT / "tools" / "splash-art" / f"{app_id}.webp"
    if art_file.exists():
        shutil.copyfile(art_file, site / "splash-art.webp")
        art = "splash-art.webp"
    else:
        art = logo  # fallback: app artwork fills the card edge-to-edge
    splash = (SPLASH.replace("__NAME__", html_mod.escape(name))
              .replace("__LOGO__", logo_html)
              .replace("__ART__", html_mod.escape(art, quote=True)))
    html = html.replace("</body>", splash + "</body>", 1) if "</body>" in html else html + splash
    index.write_text(html, encoding="utf-8")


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
    inject_splash(site, app_id)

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
