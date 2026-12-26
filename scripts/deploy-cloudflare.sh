#!/usr/bin/env bash
# Deploy Mason web apps from docs/apps/<appid> to Cloudflare Pages
# projects named <appid> (https://<appid>.pages.dev).
# Usage: deploy-cloudflare.sh [all|<appid> ...]
# Requires CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in the env.
set -u
ALL_APPS='vectormason photomason filmmason lightmason pdfmason effectmason animason designmason uimason texturemason materialmason soundmason wordmason deckmason cadmason gridmason masonanything masonstudio'
if [ "$#" -eq 0 ] || [ "$1" = 'all' ]; then APPS="$ALL_APPS"; else APPS="$*"; fi
FAILED=''
for app in $APPS; do
  echo "::group::$app"
  SRC="docs/apps/$app"
  if [ ! -f "$SRC/index.html" ]; then
    echo "Missing $SRC/index.html"
    FAILED="$FAILED $app(missing)"
    echo '::endgroup::'
    continue
  fi
  STAGE="$(mktemp -d)"
  cp -a "$SRC/." "$STAGE/"
  # Cloudflare Pages rejects single files over 25 MiB. Gzip any large
  # file in place and declare Content-Encoding so browsers decompress
  # it transparently (keeps the same URL and, for wasm, MIME type).
  find "$STAGE" -type f -size +24M | while read -r f; do
    rel="${f#$STAGE/}"
    echo "Compressing large file: $rel ($(stat -c%s "$f") bytes)"
    gzip -9 -c "$f" > "$f.gz.tmp" && mv "$f.gz.tmp" "$f"
    echo "Compressed size: $(stat -c%s "$f") bytes"
    {
      echo "/$rel"
      echo '  Content-Encoding: gzip'
      case "$rel" in *.wasm) echo '  Content-Type: application/wasm' ;; esac
    } >> "$STAGE/_headers"
  done
  npx -y wrangler@latest pages project create "$app" --production-branch main || echo "Project create failed or already exists: $app"
  if npx -y wrangler@latest pages deploy "$STAGE" --project-name "$app" --branch main --commit-dirty=true; then
    echo "Deployed https://$app.pages.dev/"
  else
    echo "Deploy failed: $app"
    FAILED="$FAILED $app"
  fi
  rm -rf "$STAGE"
  echo '::endgroup::'
done
echo "Failed:$FAILED"
[ -z "$FAILED" ]
