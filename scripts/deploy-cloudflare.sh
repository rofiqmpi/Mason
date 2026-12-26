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
  # egui apps have no client routes to fall back to; only the main website,
  # Studio and AniMason keep the fallback. PdfMason is an egui app like the
  # rest (docs/apps/pdfmason is its workspace, not a marketing site): the
  # pdfmason.pages.dev project previously served an unrelated Astro tools
  # site, which this exclusion helped mask.
  case "$app" in
    masonapps|masonstudio|animason) ;;
    *) [ -f "$STAGE/404.html" ] || printf '<!doctype html><title>Not found</title><h1>Not found</h1>\n' > "$STAGE/404.html" ;;
  esac
  # Hashed/large payloads are immutable: cache them hard so repeat visits
  # do not re-download tens of MB of wasm parts. Cloudflare _headers rules
  # take a single splat: '/*.gz.part-*' and '/*.part-*' never matched (live
  # DeckMason/FilmMason parts served max-age=0), so use one-splat '/*.wasm*'
  # (covers .wasm, .wasm.gz, .wasm.gz.part-aa, .wasm.part-00, .parts.txt;
  # all are content-hashed names). Exact per-file rules for the large files
  # staged below are appended further down, whatever _headers already says.
  if [ ! -f "$STAGE/_headers" ]; then
    printf '/*.wasm*\n  Cache-Control: public, max-age=31536000, immutable\n/splash-art.webp\n  Cache-Control: public, max-age=86400\n/splash-logo.webp\n  Cache-Control: public, max-age=86400\n' > "$STAGE/_headers"
  fi
  # Refuse to deploy a non-app site to an app project: every published app
  # index carries the Mason splash. (pdfmason.pages.dev served a marketing
  # site with no splash/workspace while docs/apps/pdfmason held the app.)
  if [ "$app" != 'masonapps' ] && ! grep -q 'mason-splash' "$STAGE/index.html"; then
    echo "Refusing to deploy $app: staged index.html has no mason-splash (not the app?)"
    FAILED="$FAILED $app(not-app)"
    rm -rf "$STAGE"
    echo '::endgroup::'
    continue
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
interceptor = """(function(){var orig=window.fetch.bind(window);
function fetchPart(p){var attempt=0;
function go(){attempt++;var ctrl=('AbortController' in window)?new AbortController():null;var timer=null;
function arm(){if(!ctrl)return;clearTimeout(timer);timer=setTimeout(function(){ctrl.abort();},30000);}
arm();
return orig(p,ctrl?{signal:ctrl.signal}:undefined).then(function(r){
if(!r.ok)throw new Error('Mason large file: '+p+' HTTP '+r.status);
if(!r.body||!r.body.getReader)return r.arrayBuffer().then(function(b){clearTimeout(timer);return b;});
var reader=r.body.getReader();var chunks=[];var total=0;
function read(){arm();return reader.read().then(function(step){
if(step.done){clearTimeout(timer);var out=new Uint8Array(total);var off=0;
chunks.forEach(function(c){out.set(c,off);off+=c.byteLength;});return out.buffer;}
chunks.push(step.value);total+=step.value.byteLength;return read();});}
return read();
}).catch(function(e){clearTimeout(timer);
if(attempt>=3){var el=document.querySelector('[id$="_loading"]');
if(el)el.textContent='Failed to download '+p+' after 3 attempts. Reload to try again.';
throw e;}
return new Promise(function(res){setTimeout(res,1000*attempt);}).then(go);});}
return go();}
window.fetch=function(input,init){var url=typeof input==='string'?input:(input instanceof URL?input.href:((input&&input.url)||''));var path;try{path=decodeURIComponent(new URL(url,location.href).pathname);}catch(e){path=String(url).split(/[?#]/)[0];}var parts=window.__cfLarge[path];if(parts){return Promise.all(parts.map(fetchPart)).then(function(bufs){var type=path.slice(-5)==='.wasm'?'application/wasm':'application/octet-stream';var body=new Blob(bufs).stream().pipeThrough(new DecompressionStream('gzip'));return new Response(body,{status:200,headers:{'Content-Type':type}});});}return orig(input,init);};})();"""
(stage / '_cf_fetch.js').write_text('window.__cfLarge=' + json.dumps(mapping) + ';\n' + interceptor + '\n')
# Exact immutable-cache rules for each large file and its parts (the
# generic two-splat patterns used before never matched on Cloudflare).
with (stage / '_headers').open('a') as fh:
    for rel, part_paths in mapping.items():
        for path in [rel] + part_paths:
            fh.write(path + '\n  Cache-Control: public, max-age=31536000, immutable\n')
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
    # Verify the live root really is the app just deployed, not a stale or
    # unrelated site on the same project (pdfmason.pages.dev served a
    # marketing site while the app sat in docs/apps/pdfmason).
    if [ "$app" != 'masonapps' ]; then
      verified=''
      for attempt in 1 2 3 4 5 6; do
        if curl -fsSL "https://$project.pages.dev/?mason-verify=$attempt" 2>/dev/null | grep -q 'mason-splash'; then
          verified=1; break
        fi
        sleep 10
      done
      if [ -z "$verified" ]; then
        echo "Verify failed: https://$project.pages.dev/ has no mason-splash"
        FAILED="$FAILED $app(verify)"
      fi
    fi
  else
    echo "Deploy failed: $app"
    FAILED="$FAILED $app"
  fi
  rm -rf "$STAGE"
  echo '::endgroup::'
done
echo "Failed:$FAILED"
[ -z "$FAILED" ]
