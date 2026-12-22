#!/usr/bin/env bash
# Build the web app with Trunk and zip it.
#
# Usage: packaging/web/package.sh [--skip-build]
#
# Needs: trunk 0.22.2 or newer and the wasm32-unknown-unknown
# target. The zip holds a self-contained static site in materialcraft-web-<version>/ that works
# from any URL path and inside an <iframe>. Hosting notes: packaging/web/README.md.
set -euo pipefail
# shellcheck source=../env.sh
. "$(dirname "${BASH_SOURCE[0]}")/../env.sh"
HERE="$ROOT/packaging/web"
if [[ "${1:-}" != "--skip-build" ]]; then
  command -v trunk >/dev/null || { echo "error: trunk not found (cargo install trunk --locked)" >&2; exit 1; }
  (cd "$ROOT/apps/materialcraft-web" && trunk build --release)
fi
SITE="$ROOT/dist/web"
[[ -f "$SITE/index.html" ]] || { echo "error: $SITE/index.html missing; run without --skip-build" >&2; exit 1; }
# Paths must be relative so the site works under any prefix (public_url = "./" in Trunk.toml).
if grep -Eq '(src|href)="/[^/]' "$SITE/index.html"; then
  echo "error: $SITE/index.html has root-absolute URLs; it would break when served from a sub-path" >&2
  exit 1
fi
# Cloudflare Pages/Workers reject any single file over 25 MiB. The gzipped WASM is
# larger than that (33,788,193 bytes at the time of writing), so ship it as parts:
# gzip the WASM here (index.html therefore does not ask Trunk to compress it),
# split the payload into parts under the cap, and rewrite Trunk's loader to fetch
# the parts, concatenate them and decompress in the browser. Same approach as
# apps/uimason/packaging/web/package_site.py. Override the per-part cap with
# MATERIALCRAFT_WASM_MAX_BYTES only to investigate.
MAX_WASM_BYTES=$((10#${MATERIALCRAFT_WASM_MAX_BYTES:-25165824})) # 24 MiB
MAX_WASM_BYTES="$MAX_WASM_BYTES" python3 - "$SITE" <<'PY'
import gzip
import os
import re
import sys
from pathlib import Path

site = Path(sys.argv[1])
max_bytes = int(os.environ["MAX_WASM_BYTES"])
wasms = sorted(site.glob("*.wasm"))
if len(wasms) != 1:
    sys.exit(f"error: expected exactly one .wasm in {site}, found {len(wasms)}")
wasm = wasms[0]
raw = wasm.read_bytes()
if raw[:2] == b"\x1f\x8b":
    sys.exit("error: WASM is already gzip-compressed; index.html must not ask Trunk to compress it")
payload = gzip.compress(raw, compresslevel=9, mtime=0)
part_size = min(max_bytes, 16 * 1024 * 1024)
parts = []
for start in range(0, len(payload), part_size):
    chunk = payload[start:start + part_size]
    name = f"{wasm.name}.gz.{len(parts)}"
    (site / name).write_bytes(chunk)
    parts.append(name)
    print(f"{name}: {len(chunk)} bytes ({len(chunk) // 1048576} MiB; limit {max_bytes})")
    if len(chunk) > max_bytes:
        sys.exit(f"error: {name} is {len(chunk)} bytes, over the {max_bytes}-byte limit")
print(f"{wasm.name}: {len(raw)} bytes raw, {len(payload)} bytes gzipped in {len(parts)} part(s)")
index = site / "index.html"
html = index.read_text()
urls = ", ".join(f"'./{name}'" for name in parts)
loader = (
    "module_or_path: new Response(new Blob(await Promise.all(["
    + urls
    + "].map(async (u) => await (await fetch(u)).arrayBuffer())))"
    ".stream().pipeThrough(new DecompressionStream('gzip')), "
    "{ headers: { 'Content-Type': 'application/wasm' } })"
)
html, count = re.subn(r"module_or_path:\s*'\./[^']+_bg\.wasm'", loader, html)
if count != 1:
    sys.exit("error: could not find Trunk's module_or_path loader in index.html to rewrite")
html = re.sub(r'<link rel="preload" href="[^"]*_bg\.wasm"[^>]*>', "", html)
index.write_text(html)
wasm.unlink()
PY
NAME="materialcraft-web-$VERSION"
WORK="$CARGO_TARGET_DIR/web-package"
rm -rf "$WORK"
mkdir -p "$WORK/$NAME"
cp -R "$SITE/." "$WORK/$NAME/"
# Sample server configs (MIME type, caching, compression); harmless where unused.
cp "$HERE/_headers" "$HERE/.htaccess" "$WORK/$NAME/"
cp "$HERE/README.md" "$WORK/$NAME/HOSTING.md"
copy_docs "$WORK/$NAME"
rm -f "$DIST/$NAME.zip"
(cd "$WORK" && zip -qr9 "$DIST/$NAME.zip" "$NAME")
echo "wrote $DIST/$NAME.zip"
ls -lh "$DIST/$NAME.zip"
