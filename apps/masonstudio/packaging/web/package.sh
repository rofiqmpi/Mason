#!/usr/bin/env bash
# Build Mason Studio's browser version and zip it:
#   $DIST/masonstudio-web-<version>.zip
#
# Usage: packaging/web/package.sh [--skip-build]
#
# Studio is React/Vite (frontend/apps/artcraft), not trunk/wasm like the
# other Mason apps. The zip holds one masonstudio-web-<version>/ folder
# with the static site, so tools/publish_web.py can publish it to
# docs/apps/masonstudio/ (https://rofiqmpi.github.io/Mason/apps/masonstudio/).
# Built with --base=./ so assets resolve under any URL sub-path.
set -euo pipefail
# shellcheck source=../env.sh
. "$(dirname "${BASH_SOURCE[0]}")/../env.sh"

FRONTEND="$ROOT/frontend"
APP="$FRONTEND/apps/artcraft"
SITE="$APP/dist"

if [[ "${1:-}" != "--skip-build" ]]; then
  command -v node >/dev/null || { echo "error: node not found" >&2; exit 1; }
  command -v npm >/dev/null || { echo "error: npm not found" >&2; exit 1; }
  # Workspace deps live at frontend/ (package-lock.json there).
  (cd "$FRONTEND" && npm ci --no-audit --no-fund)
  (cd "$APP" && npx vite build --base=./ --emptyOutDir)
fi

[[ -f "$SITE/index.html" ]] || { echo "error: $SITE/index.html missing; run without --skip-build" >&2; exit 1; }

NAME="masonstudio-web-$VERSION"
WORK="$CARGO_TARGET_DIR/web-package"
rm -rf "$WORK"
mkdir -p "$WORK/$NAME"
cp -R "$SITE/." "$WORK/$NAME/"
# index.html carries <base href="/"> for the hosted site; under the
# Pages sub-path that would break asset URLs, so make it relative.
# Vite --base=./ rewrites bundle assets, but hand-written root-absolute
# URLs in app/index.html (icons: /artcraft-icon.svg, /favicon.ico) and
# the <base href="/"> survive the build; relativize them all so the
# site works under the Pages sub-path.
sed -E -i.sed -e 's|<base href="/" />|<base href="./" />|' \
  -e 's#(src|href)="/([^/"])#\1="./\2#g' "$WORK/$NAME/index.html"
rm -f "$WORK/$NAME/index.html.sed"
if grep -Eq '(src|href)="/[^/"]' "$WORK/$NAME/index.html"; then
  echo "error: index.html has root-absolute URLs; it would break under a sub-path" >&2
  exit 1
fi
# Licence papers ship with the site (never removed).
for f in LICENSE-MIT NOTICE README.md; do
  [[ -f "$ROOT/$f" ]] && cp "$ROOT/$f" "$WORK/$NAME/"
done

mkdir -p "$DIST"
rm -f "$DIST/$NAME.zip"
(cd "$WORK" && zip -qr9 "$DIST/$NAME.zip" "$NAME")
echo "wrote $DIST/$NAME.zip"
ls -lh "$DIST/$NAME.zip"
