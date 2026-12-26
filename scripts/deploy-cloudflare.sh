#!/usr/bin/env bash
# Deploy Mason web apps from docs/apps/<appid> to Cloudflare Pages
# projects named <appid> (https://<appid>.pages.dev).
# Usage: deploy-cloudflare.sh [all|<appid> ...]
# Requires CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in the env.
set -u
ALL_APPS='masonapps vectormason photomason filmmason lightmason pdfmason effectmason animason:animasonweb designmason uimason texturemason materialmason soundmason wordmason deckmason cadmason gridmason masonanything masonstudio:masonstudioweb'
if [ "$#" -eq 0 ] || [ "$1" = 'all' ]; then APPS="$ALL_APPS"; else APPS="$*"; fi
FAILED=''
for entry in $APPS; do app="${entry%%:*}"; project="${entry##*:}"; case "$app" in animason) project='animasonweb' ;; masonstudio) project='masonstudioweb' ;; esac
  echo "::group::$app"
  if [ "$app" = 'masonapps' ]; then SRC="docs"; else SRC="docs/apps/$app"; fi
  if [ ! -f "$SRC/index.html" ]; then
    echo "Missing $SRC/index.html"
    FAILED="$FAILED $app(missing)"
    echo '::endgroup::'
    continue
  fi
  STAGE="$(mktemp -d)"
  if [ "$app" = 'masonapps' ]; then rsync -a --exclude '/apps/' --exclude '/LICENSE-MIT' --exclude '/NOTICE*' "$SRC/" "$STAGE/"; else cp -a "$SRC/." "$STAGE/"; fi
  # A real 404 page stops Cloudflare's SPA fallback serving index.html
  # (HTTP 200, text/html) for missing assets: LightMason fetched its absent
  # Chinese font, got HTML, and panicked parsing it as a font. Single-page
  # egui apps have no client routes to fall back to; the Astro PDF site,
  # Studio and AniMason keep the fallback.
  case "$app" in
    masonapps|pdfmason|masonstudio|animason) ;;
    *) [ -f "$STAGE/404.html" ] || printf '<!doctype html><title>Not found</title><h1>Not found</h1>\n' > "$STAGE/404.html" ;;
  esac
  # Hashed/large payloads are immutable: cache them hard so repeat visits
  # do not re-download tens of MB of wasm parts.
  if [ ! -f "$STAGE/_headers" ]; then
    printf '/*.wasm\n  Cache-Control: public, max-age=31536000, immutable\n/*.wasm.gz\n  Cache-Control: public, max-age=31536000, immutable\n/*.gz.part-*\n  Cache-Control: public, max-age=31536000, immutable\n/*.part-*\n  Cache-Control: public, max-age=31536000, immutable\n/splash-art.webp\n  Cache-Control: public, max-age=86400\n/splash-logo.webp\n  Cache-Control: public, max-age=86400\n' > "$STAGE/_headers"
  fi
  # Cloudflare Pages rejects single files over 25 MiB (wasm binaries are
  # 40-85 MiB). Gzip large files, splitting the .gz into <24 MiB parts
  # when needed, and inject a fetch interceptor that reassembles and
  # decompresses them in the browser, so the app still requests the
  # original URL. Also strip SRI integrity attributes, which no longer
  # match the staged files.
  find "$STAGE" -type f -size +24M | while read -r f; do
    rel="${f#$STAGE/}"
    echo "Compressing large file: $rel ($(stat -c%s "$f") bytes)"
    gzip -9 -c "$f" > "$f.gz" && rm "$f"
    echo "Compressed size: $(stat -c%s "$f.gz") bytes"
    if [ "$(stat -c%s "$f.gz")" -gt 25165824 ]; then
      split -b 20M "$f.gz" "$f.gz.part-" && rm "$f.gz"
      echo "Split into parts: $(ls "$f.gz.part-"* | wc -l)"
    fi
    echo "$rel" >> "$STAGE/_cf_large.txt"
  done
  if [ -f "$STAGE/_cf_large.txt" ]; then
    python3 - "$STAGE" <<'PYEOF'
import json, pathlib, re, sys
stage = pathlib.Path(sys.argv[1])
large = [l.strip() for l in (stage / '_cf_large.txt').read_text().splitlines() if l.strip()]
mapping = {}
for rel in large:
    parts = sorted(p.name for p in (stage / rel).parent.glob(pathlib.Path(rel).name + '.gz.part-*'))
    parent = str(pathlib.Path(rel).parent)
    prefix = '' if parent == '.' else parent + '/'
    mapping['/' + rel] = ['/' + prefix + p for p in parts] if parts else ['/' + rel + '.gz']
interceptor = """(function(){var orig=window.fetch.bind(window);window.fetch=function(input,init){var url=typeof input==='string'?input:(input instanceof URL?input.href:((input&&input.url)||''));var path;try{path=decodeURIComponent(new URL(url,location.href).pathname);}catch(e){path=String(url).split(/[?#]/)[0];}var parts=window.__cfLarge[path];if(parts){return Promise.all(parts.map(function(p){return orig(p).then(function(r){if(!r.ok)throw new Error('Mason large file: '+p+' HTTP '+r.status);return r.arrayBuffer();});})).then(function(bufs){var type=path.slice(-5)==='.wasm'?'application/wasm':'application/octet-stream';var body=new Blob(bufs).stream().pipeThrough(new DecompressionStream('gzip'));return new Response(body,{status:200,headers:{'Content-Type':type}});});}return orig(input,init);};})();"""
(stage / '_cf_fetch.js').write_text('window.__cfLarge=' + json.dumps(mapping) + ';\n' + interceptor + '\n')
index = stage / 'index.html'
html = index.read_text()
html = re.sub(r'\s+integrity="[^"]*"', '', html)
for rel in large:
    html = re.sub(r'<link[^>]*href="\.?/?' + re.escape(rel) + r'"[^>]*>', '', html)
html = html.replace('</head>', '<script src="/_cf_fetch.js"></script></head>', 1)
index.write_text(html)
(stage / '_cf_large.txt').unlink()
PYEOF
  fi
  npx -y wrangler@latest pages project create "$project" --production-branch main || echo "Project create failed or already exists: $app"
  if npx -y wrangler@latest pages deploy "$STAGE" --project-name "$project" --branch main --commit-dirty=true; then
    echo "Deployed https://$project.pages.dev/"
  else
    echo "Deploy failed: $app"
    FAILED="$FAILED $app"
  fi
  rm -rf "$STAGE"
  echo '::endgroup::'
done
echo "Failed:$FAILED"
[ -z "$FAILED" ]
