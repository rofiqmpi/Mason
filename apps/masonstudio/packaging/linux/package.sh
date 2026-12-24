#!/usr/bin/env bash
set -euo pipefail
FORMATS="appimage deb rpm tar"; DIST="${DIST:-$PWD/dist/linux/masonstudio}"; SKIP=0
while [ $# -gt 0 ]; do case "$1" in --formats) FORMATS="$2"; shift 2;; --dist) DIST="$2"; shift 2;; --skip-build) SKIP=1; shift;; *) echo "unknown arg: $1" >&2; exit 2;; esac; done
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$ROOT"
arch=$(uname -m); target="${arch}-unknown-linux-gnu"
version=$(python3 -c "import json;print(json.load(open('crates/desktop/artcraft/tauri.conf.json'))['version'])")
bundles=""; want_tar=0
for f in $FORMATS; do case "$f" in deb) bundles="${bundles:+$bundles,}deb";; rpm) bundles="${bundles:+$bundles,}rpm";; appimage) bundles="${bundles:+$bundles,}appimage";; tar) want_tar=1;; *) echo "unknown format: $f" >&2; exit 2;; esac; done
if [ "$SKIP" = 0 ]; then (cd frontend && npm ci); command -v cargo-tauri >/dev/null || cargo install tauri-cli --locked; cargo tauri build --target "$target" ${bundles:+--bundles "$bundles"}; fi
mkdir -p "$DIST"; B="target/$target/release/bundle"
for f in $FORMATS; do case "$f" in deb) cp "$B"/deb/*.deb "$DIST/masonstudio-$version-linux-$arch.deb";; rpm) cp "$B"/rpm/*.rpm "$DIST/masonstudio-$version-linux-$arch.rpm";; appimage) cp "$B"/appimage/*.AppImage "$DIST/masonstudio-$version-linux-$arch.AppImage";; tar) tar -czf "$DIST/masonstudio-$version-linux-$arch.tar.gz" -C "target/$target/release" artcraft;; esac; done
ls -la "$DIST"
