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
  # Cloudflare Pages rejects single files over 25 MiB (the wasm binaries
  # are ~40 MiB). Gzip large files to <name>.gz and inject a fetch
  # interceptor that decompresses them in the browser, so the app still
  # requests the original URL. Also strip SRI integrity attributes,
  # which no longer match the staged files.
  find "$STAGE" -type f -size +24M | while read -r f; do
    rel="${f#$STAGE/}"
    echo "Compressing large file: $rel ($(stat -c%s "$f") bytes)"
    gzip -9 -c "$f" > "$f.gz" && rm "$f"
    echo "Compressed size: $(stat -c%s "$f.gz") bytes"
    echo "$rel" >> "$STAGE/_cf_large.txt"
  done
  if [ -f "$STAGE/_cf_large.txt" ]; then
    python3 - "$STAGE" <<'PYEOF'
import json, pathlib, re, sys
stage = pathlib.Path(sys.argv[1])
large = [l.strip() for l in (stage / '_cf_large.txt').read_text().splitlines() if l.strip()]
interceptor = """(function(){var orig=window.fetch.bind(window);window.fetch=function(input,init){var url=typeof input==='string'?input:((input&&input.url)||'');var path;try{path=new URL(url,location.href).pathname;}catch(e){path=url;}if(window.__cfLarge.indexOf(path)>=0){return orig(path+'.gz',init).then(function(r){var type=path.slice(-5)==='.wasm'?'application/wasm':'application/octet-stream';var body=r.body.pipeThrough(new DecompressionStream('gzip'));return new Response(body,{status:200,headers:{'Content-Type':type}});});}return orig(input,init);};})();"""
(stage / '_cf_fetch.js').write_text('window.__cfLarge=' + json.dumps(['/' + r for r in large]) + ';\n' + interceptor + '\n')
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
