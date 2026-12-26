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
<name>.parts.txt, and a small shim injected first into index.html
reassembles and inflates it in the browser, so the app's own loader
(fetch of a string/URL/Request, XHR, wasm-bindgen init,
compileStreaming/instantiateStreaming) sees the original .wasm
response unchanged. Preloads of the split file are dropped, service
worker precache lists are rewritten to the parts, and worker entry
points get the same shim, since none of those go through page fetch.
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

# The shim is a classic (non-module, non-async) script placed as the first
# thing in <head> (right after <meta charset>, which must stay within the
# first 1024 bytes), so it is installed before any loader script, module
# import, or preload in the page can run. It must cope with every way the
# apps' loaders ask for the .wasm:
#   FilmMason:   init({ module_or_path: new URL("filmcraft_web_bg.wasm?v=…",
#                location.href) }) -- wasm-bindgen then does fetch(URL).
#   EffectMason: WebAssembly.compileStreaming(fetch(new URL(
#                "effectcraft_web_bg.wasm", location.href))), with an
#                arrayBuffer() refetch as fallback; its worker.js likewise
#                falls back to init({ module_or_path: new URL(…) }).
# A URL object has no `.url` property (that is Request), so reading
# `input.url` for anything non-string silently matched nothing and the
# browser fetched the deleted .wasm itself -> HTTP 404. String, URL and
# Request inputs, relative paths and ?v= cache-busters are all handled,
# as is XMLHttpRequest (some loaders fetch wasm with progress via XHR).
# The reassembled bytes are materialised once (briefly cached, so a
# streaming-compile fallback refetch does not re-download the parts) and
# handed out as a fresh 200 application/wasm Response per fetch, so
# response.ok / .clone() / .arrayBuffer() all behave like the real file.
SHIM_JS = """// Mason: oversized .wasm shipped as gzip parts (see tools/publish_web.py).
(() => {
  const root = globalThis;
  if (root.__masonSplitWasm) return;
  root.__masonSplitWasm = true;
  const split = %s;
  const origFetch = root.fetch.bind(root);
  const cache = new Map();
  const match = (raw) => {
    let url;
    try { url = new URL(raw, location.href); } catch { return null; }
    let pathname = url.pathname;
    try { pathname = decodeURIComponent(pathname); } catch { /* keep raw */ }
    const rels = split.slice().sort((a, b) => b.length - a.length);
    for (const rel of rels) {
      if (pathname === "/" + rel || pathname.endsWith("/" + rel)) {
        return { url, rel, pathname };
      }
    }
    return null;
  };
  const inputUrl = (input) => {
    if (typeof input === "string") return input;
    if (typeof URL !== "undefined" && input instanceof URL) return input.href;
    if (input && typeof input.url === "string") return input.url;
    return String(input);
  };
  const sibling = (found, name) => {
    const u = new URL(found.url.href);
    u.search = "";
    u.hash = "";
    const dir = found.rel.slice(0, found.rel.lastIndexOf("/") + 1);
    const base = found.pathname.slice(0, found.pathname.length - found.rel.length);
    u.pathname = base + dir + name;
    return u.href;
  };

  // A part fetch that stalls (no bytes for 30 s) or fails is retried, so one
  // hung connection cannot leave the app on its Loading screen forever
  // (DeckMason/PdfMason parts are 12-24 MB each). Slow-but-moving downloads
  // are never aborted: the timer resets on every chunk.
  const fetchBytes = async (url, signal) => {
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
      const ctrl = typeof AbortController !== "undefined"
        ? new AbortController() : null;
      const onAbort = () => { if (ctrl) ctrl.abort(); };
      if (signal && ctrl) {
        if (signal.aborted) ctrl.abort();
        else signal.addEventListener("abort", onAbort, { once: true });
      }
      let timer = null;
      const arm = () => {
        if (!ctrl) return;
        clearTimeout(timer);
        timer = setTimeout(() => ctrl.abort(), 30000);
      };
      try {
        arm();
        const res = await origFetch(url, {
          signal: ctrl ? ctrl.signal : signal,
          credentials: "same-origin",
        });
        if (!res.ok) throw new Error(url + ": HTTP " + res.status);
        if (!res.body || !res.body.getReader) {
          const buf = await res.arrayBuffer();
          clearTimeout(timer);
          return buf;
        }
        const reader = res.body.getReader();
        const chunks = [];
        let total = 0;
        for (;;) {
          arm();
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          total += value.byteLength;
        }
        clearTimeout(timer);
        const out = new Uint8Array(total);
        let offset = 0;
        for (const chunk of chunks) { out.set(chunk, offset); offset += chunk.byteLength; }
        return out.buffer;
      } catch (e) {
        clearTimeout(timer);
        lastError = e;
        if (signal && signal.aborted) throw e;
        if (attempt < 3) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
        }
      } finally {
        if (signal && ctrl) signal.removeEventListener("abort", onAbort);
      }
    }
    throw new Error("Mason split wasm: " + url + " failed after 3 attempts: " +
      (lastError && lastError.message ? lastError.message : lastError));
  };
  const loadBytes = (found, signal) => {
    const key = found.url.origin + found.pathname;
    let pending = cache.get(key);
    if (!pending) {
      pending = (async () => {
        if (typeof DecompressionStream === "undefined") {
          throw new Error("Mason split wasm: this browser has no DecompressionStream, " +
            "so " + found.rel + " cannot be reassembled");
        }
        const manifestUrl = sibling(found, found.rel.split("/").pop() + ".parts.txt");
        const listBytes = await fetchBytes(manifestUrl, signal);
        const names = new TextDecoder().decode(listBytes).trim().split(/\\s+/).filter(Boolean);
        if (!names.length) throw new Error("Mason split wasm: empty " + manifestUrl);
        for (const name of names) {
          if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name) || name.includes("..")) {
            throw new Error("Mason split wasm: bad part name " + JSON.stringify(name));
          }
        }
        const chunks = await Promise.all(names.map((name) =>
          fetchBytes(sibling(found, name), signal)));
        const stream = new Blob(chunks).stream()
          .pipeThrough(new DecompressionStream("gzip"));
        return new Response(stream).arrayBuffer();
      })();
      cache.set(key, pending);
      pending.then(
        () => {
          const timer = setTimeout(() => {
            if (cache.get(key) === pending) cache.delete(key);
          }, 60000);
          if (timer && typeof timer.unref === "function") timer.unref();
        },
        () => cache.delete(key));
    }
    return pending;
  };
  const makeResponse = (bytes, url) => {
    const res = new Response(bytes, {
      status: 200,
      statusText: "OK",
      headers: {
        "Content-Type": "application/wasm",
        "Content-Length": String(bytes.byteLength),
      },
    });
    try { Object.defineProperty(res, "url", { value: url.href }); } catch { /* synthetic */ }
    return res;
  };
  root.fetch = async (input, init) => {
    const method = String((init && init.method) ||
      (input && input.method) || "GET").toUpperCase();
    const found = (method === "GET" || method === "HEAD")
      ? match(inputUrl(input)) : null;
    if (!found) return origFetch(input, init);
    if (method === "HEAD") return makeResponse(new ArrayBuffer(0), found.url);
    const signal = (init && init.signal) || (input && input.signal) || undefined;
    return makeResponse(await loadBytes(found, signal), found.url);
  };
  if (typeof XMLHttpRequest !== "undefined") {
    const proto = XMLHttpRequest.prototype;
    const origOpen = proto.open;
    const origSend = proto.send;
    const origAbort = proto.abort;
    const origSetHeader = proto.setRequestHeader;
    const origGetHeader = proto.getResponseHeader;
    const origGetAllHeaders = proto.getAllResponseHeaders;
    const origOverrideMime = proto.overrideMimeType;
    const states = new WeakMap();
    const setProps = (xhr, props) => {
      for (const k of Object.keys(props)) {
        try {
          Object.defineProperty(xhr, k,
            { value: props[k], writable: true, configurable: true });
        } catch { /* read-only in some engines; events still fire */ }
      }
    };
    const dispatch = (xhr, type, loaded, total) => {
      let ev;
      try {
        ev = new ProgressEvent(type,
          { lengthComputable: total > 0, loaded: loaded || 0, total: total || 0 });
      } catch { ev = new Event(type); }
      xhr.dispatchEvent(ev);
    };
    proto.open = function (method, url, async, user, password) {
      const found = String(method).toUpperCase() === "GET"
        ? match(String(url)) : null;
      if (!found) {
        states.delete(this);
        return origOpen.call(this, method, url, async, user, password);
      }
      states.set(this, {
        found, async: async !== false, aborted: false, sent: false, headers: {},
      });
      setProps(this, {
        readyState: 1, status: 0, statusText: "",
        response: null, responseText: "", responseURL: found.url.href,
      });
      dispatch(this, "readystatechange", 0, 0);
    };
    proto.send = function (body) {
      const st = states.get(this);
      if (!st) return origSend.call(this, body);
      if (!st.async) {
        throw new Error("Mason split wasm: synchronous XHR cannot reassemble " +
          st.found.rel + "; use async XHR or fetch");
      }
      st.sent = true;
      loadBytes(st.found, undefined).then((bytes) => {
        if (st.aborted) return;
        st.headers = {
          "content-type": "application/wasm",
          "content-length": String(bytes.byteLength),
        };
        const type = this.responseType || "";
        let response;
        if (type === "arraybuffer") response = bytes.slice(0);
        else if (type === "blob") response = new Blob([bytes], { type: "application/wasm" });
        else if (type === "json" || type === "document") response = null;
        else response = new TextDecoder().decode(bytes);
        setProps(this, {
          readyState: 4, status: 200, statusText: "OK", response,
          responseText: (type === "" || type === "text") ? response : "",
          responseXML: null, responseURL: st.found.url.href,
        });
        dispatch(this, "readystatechange", bytes.byteLength, bytes.byteLength);
        dispatch(this, "load", bytes.byteLength, bytes.byteLength);
        dispatch(this, "loadend", bytes.byteLength, bytes.byteLength);
      }, () => {
        if (st.aborted) return;
        setProps(this, { readyState: 4, status: 0, statusText: "" });
        dispatch(this, "readystatechange", 0, 0);
        dispatch(this, "error", 0, 0);
        dispatch(this, "loadend", 0, 0);
      });
    };
    proto.abort = function () {
      const st = states.get(this);
      if (!st) return origAbort.call(this);
      st.aborted = true;
      if (st.sent) {
        setProps(this, { readyState: 4, status: 0, statusText: "" });
        dispatch(this, "readystatechange", 0, 0);
        dispatch(this, "abort", 0, 0);
        dispatch(this, "loadend", 0, 0);
      }
    };
    proto.setRequestHeader = function (name, value) {
      if (!states.has(this)) return origSetHeader.call(this, name, value);
    };
    proto.overrideMimeType = function (mime) {
      if (!states.has(this)) return origOverrideMime.call(this, mime);
    };
    proto.getResponseHeader = function (name) {
      const st = states.get(this);
      if (!st) return origGetHeader.call(this, name);
      const v = st.headers[String(name).toLowerCase()];
      return v === undefined ? null : v;
    };
    proto.getAllResponseHeaders = function () {
      const st = states.get(this);
      if (!st) return origGetAllHeaders.call(this);
      return Object.keys(st.headers)
        .map((k) => k + ": " + st.headers[k]).join("\\r\\n") +
        (Object.keys(st.headers).length ? "\\r\\n" : "");
    };
  }
})();
"""


def _shim_js(done: list[str]) -> str:
    return SHIM_JS % json.dumps(done)


def _strip_old_shim(html: str) -> str:
    html = re.sub(r"<script[^>]*data-mason-split-wasm[^>]*>.*?</script>\s*",
                  "", html, flags=re.S | re.I)
    return re.sub(r"<script>\s*// Mason: oversized \.wasm.*?</script>\s*",
                  "", html, flags=re.S | re.I)


def _strip_wasm_preloads(html: str, done: list[str]) -> str:
    """Drop <link rel=preload/prefetch> of a split .wasm: the browser would
    fetch the deleted file itself, bypassing the fetch shim (-> 404)."""
    def drop(m: re.Match) -> str:
        tag = m.group(0)
        rel = re.search(r'rel\s*=\s*"([^"]*)"', tag, re.I)
        href = re.search(r'href\s*=\s*"([^"]*)"', tag, re.I)
        if not rel or not href:
            return tag
        if not {"preload", "prefetch"} & set(rel.group(1).lower().split()):
            return tag
        path = href.group(1).split("?")[0].split("#")[0]
        return "" if any(path == p or path.endswith("/" + p) for p in done) else tag
    return re.sub(r"<link\b[^>]*>", drop, html, flags=re.I)


def _inject_shim_html(html: str, done: list[str]) -> str:
    """Shim first in <head> (after <meta charset>), before any loader."""
    html = _strip_wasm_preloads(_strip_old_shim(html), done)
    shim = ('<script data-mason-split-wasm="1">\n' + _shim_js(done) +
            "</script>\n")
    charset = re.search(r"<meta\b[^>]*\bcharset\b[^>]*>", html, re.I)
    if charset and charset.end() < 1024:
        return html[:charset.end()] + "\n" + shim + html[charset.end():]
    for pat in (r"<head\b[^>]*>", r"<html\b[^>]*>"):
        m = re.search(pat, html, re.I)
        if m:
            return html[:m.end()] + "\n" + shim + html[m.end():]
    return shim + html


def _patch_service_workers(site: Path, parts: dict[str, list[str]]) -> None:
    """A service worker precaching the deleted .wasm (EffectMason's sw.js
    lists every dist file) would 404 on install; precache the parts."""
    for name in ("sw.js", "service-worker.js", "service_worker.js"):
        for f in sorted(site.rglob(name)):
            text = f.read_text(encoding="utf-8")
            patched = text
            for rel, names in parts.items():
                directory = rel.rsplit("/", 1)[0] + "/" if "/" in rel else ""
                entries = [rel.rsplit("/", 1)[-1] + ".parts.txt", *names]
                for prefix in ("./", "/", ""):
                    replacement = ", ".join(
                        json.dumps(prefix + directory + e) for e in entries)
                    patched = re.sub(
                        r'"' + re.escape(prefix + rel) + r'(?:\?[^"]*)?"',
                        lambda _m, r=replacement: r, patched)
                    patched = re.sub(
                        r"'" + re.escape(prefix + rel) + r"(?:\?[^']*)?'",
                        lambda _m, r=replacement.replace('"', "'"): r, patched)
            if patched != text:
                f.write_text(patched, encoding="utf-8")
                print(f"{f.relative_to(site).as_posix()}: precache split wasm parts")


def _inject_shim_workers(site: Path, done: list[str]) -> None:
    """Worker entry points fetch outside the page, so the page shim cannot
    help them (EffectMason worker.js falls back to fetching the .wasm)."""
    basenames = [rel.rsplit("/", 1)[-1] for rel in done]
    for f in sorted(site.rglob("*.js")):
        if f.name in ("sw.js", "service-worker.js", "service_worker.js"):
            continue
        if "worker" not in f.name.lower():
            continue
        text = f.read_text(encoding="utf-8")
        if "__masonSplitWasm" in text or not any(b in text for b in basenames):
            continue
        f.write_text(_shim_js(done) + text, encoding="utf-8")
        print(f"{f.relative_to(site).as_posix()}: split-wasm shim prepended")


def split_big_wasm(site: Path) -> list[str]:
    """Gzip+split every .wasm over the repo file limit; return site-relative paths."""
    big = [f for f in sorted(site.rglob("*.wasm"))
           if f.is_file() and f.stat().st_size > MAX_FILE_BYTES]
    if big and not (site / "index.html").exists():
        raise SystemExit("error: oversized .wasm but no index.html to shim")
    done: list[str] = []
    parts: dict[str, list[str]] = {}
    for f in big:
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
        parts[rel] = names
    if done:
        basenames = [rel.rsplit("/", 1)[-1] for rel in done]
        for page in sorted(site.rglob("*.html")):
            html = page.read_text(encoding="utf-8")
            if page != site / "index.html" and not any(
                    b in html for b in basenames):
                continue
            page.write_text(_inject_shim_html(html, done), encoding="utf-8")
        _patch_service_workers(site, parts)
        _inject_shim_workers(site, done)
    return done

SPLASH = """<style id="mason-splash-style">
#mason-splash{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:#eef2f6;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;transition:opacity .45s ease}
#mason-splash.done{opacity:0;pointer-events:none}
#mason-splash .card{position:relative;width:min(760px,94vw);aspect-ratio:3/2;max-height:92vh;overflow:hidden;border-radius:10px;box-shadow:0 24px 70px rgba(40,60,90,.28);background:#f4f7fa}
#mason-splash .art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:right center;display:block;transform:scale(1.16) translateX(5%)}
#mason-splash .shade{position:absolute;inset:auto 0 0 0;height:30%;background:linear-gradient(transparent,rgba(255,255,255,.88))}
#mason-splash .brand{position:absolute;left:22px;top:18px;display:flex;align-items:center;gap:10px;color:#16233a}
#mason-splash .brand img{width:56px;height:56px;border-radius:22%;object-fit:cover;box-shadow:0 4px 14px rgba(40,60,90,.25)}
#mason-splash .brand b{font-size:24px;letter-spacing:.2px}#mason-splash .brand .ver{font-size:12px;font-weight:700;color:#33415c}
#mason-splash .brand span{display:block;font-size:11px;color:#5b6b82;font-weight:500;margin-top:1px}
#mason-splash .desc{position:absolute;left:22px;top:104px;max-width:330px;font-size:18px;font-weight:600;line-height:1.5;color:#26344e}#mason-splash .desc small{display:block;margin-top:14px;font-size:14px;font-weight:500;color:#5b6b82;line-height:1.6}
#mason-splash .bottom{position:absolute;left:22px;right:22px;bottom:16px;display:flex;justify-content:space-between;align-items:flex-end;gap:16px;color:#33415c}
#mason-splash .loading{font-size:13px;opacity:.95}
#mason-splash .copy{font-size:11px;color:#5b6b82;text-align:right;line-height:1.5}#mason-splash .copy a{color:#2f6fed;text-decoration:none;font-weight:600}
#mason-splash .loadblock{flex:1;max-width:64%;margin-left:18px;transform:translateY(-10px)}#mason-splash .bar{margin-top:9px;height:9px;border-radius:99px;background:rgba(47,111,237,.16);box-shadow:inset 0 1px 3px rgba(38,52,78,.18);overflow:hidden}
#mason-splash .fill{height:100%;width:8%;border-radius:99px;background:linear-gradient(90deg,#2f6fed,#7db4ff,#2f6fed);background-size:200% 100%;animation:ms-shimmer 1.2s linear infinite;transition:width .3s ease}
@keyframes ms-shimmer{to{background-position:-200% 0}}
@media (max-width:560px){#mason-splash{padding:24px;box-sizing:border-box}#mason-splash .card{width:min(86vw,480px);max-height:86dvh;border-radius:14px}#mason-splash .brand{left:16px;top:14px}#mason-splash .brand b{font-size:16px}#mason-splash .desc{position:absolute;left:22px;top:104px;max-width:330px;font-size:18px;font-weight:600;line-height:1.5;color:#26344e}#mason-splash .desc small{display:block;margin-top:14px;font-size:14px;font-weight:500;color:#5b6b82;line-height:1.6}
#mason-splash .bottom{left:16px;right:16px;bottom:14px}#mason-splash .copy{display:none}}
@media (prefers-reduced-motion:reduce){#mason-splash .fill{animation:none}}
</style>
<div id="mason-splash" role="status" aria-label="Loading __NAME__"><div class="card">
__ARTIMG__
<div class="shade"></div>
<div class="brand">__LOGO__<div><b>__NAME__</b><span><span class="ver">v__VERSION__</span> &middot; by Mason</span></div></div>
<div class="desc">__DESC__</div>
<div class="bottom"><div class="loadblock"><div class="loading" id="mason-splash-pct">Loading\u2026</div><div class="bar"><div class="fill" id="mason-splash-fill"></div></div></div><div class="copy">Support: <a href="https://__APPID__.pages.dev/" target="_blank" rel="noopener">__APPID__.pages.dev</a><br>\u00a9 2026 Mason. All rights reserved.</div></div>
</div></div>
<script>
(() => {
  // The app's own loading element stays in the DOM under the splash (the splash
  // covers it): the app removes it when it starts and writes its startup error
  // into it when it cannot, so hiding it would turn every failure into a silent
  // black screen once the splash dismisses.
  const loadingEl = () => document.querySelector('[id$="_loading"]');
  const hadLoading = !!loadingEl();
  const fill = document.getElementById("mason-splash-fill");
  const pct = document.getElementById("mason-splash-pct");
  let p = 8;
  let stalled = false;
  const tick = setInterval(() => { p += (90 - p) * 0.04; fill.style.width = p + "%";
    if (!stalled) pct.textContent = "Loading\u2026 " + Math.round(p) + "%"; }, 180);
  const ready = () => {
    // Canvas apps remove their loading element once the renderer starts; that
    // (not the canvas size, which defaults to 300x150 before any wasm runs) is
    // the ready signal. A loading element carrying a startup error also ends
    // the splash, so the error itself becomes visible. Apps word that error
    // differently ("failed to start", "could not start in this browser:
    // WebGL isn't supported"), and LightMason also writes it to its status
    // element, so check both elements and the wider wording: matching only
    // "failed|crashed|couldn" left the splash up forever over a dead app.
    const errRe = /failed|crashed|could ?n|error|not supported|isn.t supported|no canvas|missing/i;
    const status = document.querySelector('[id$="_status"]');
    if (status && errRe.test(status.textContent || "")) return true;
    const loading = loadingEl();
    if (hadLoading) {
      if (!loading) return true;
      // PhotoMason's loading element carries a hidden "taking longer than
      // usual… may have failed to download" paragraph from the start; that
      // boilerplate must not read as a startup error (it dismissed the
      // splash after ~600 ms, long before the app was ready).
      const clone = loading.cloneNode(true);
      clone.querySelectorAll('[id$="_stalled"]').forEach((el) => el.remove());
      return errRe.test(clone.textContent || "");
    }
    const c = document.querySelector("canvas");
    if (c && c.width > 300 && c.height > 150) return true;
    const root = document.getElementById("root");
    return !!(root && root.children.length && root.textContent.trim().length > 20);
  };
  let finished = false;
  const done = () => { if (finished) return; finished = true;
    clearInterval(tick); fill.style.width = "100%"; pct.textContent = "Ready";
    const s = document.getElementById("mason-splash");
    if (s) { s.classList.add("done"); setTimeout(() => s.remove(), 500); } };
  const started = Date.now();
  const poll = setInterval(() => { if (ready() && Date.now() - started > 600) { clearInterval(poll); done(); } }, 200);
  // Big wasm downloads (VectorMason 85 MB gz) can take minutes on slow links:
  // never dismiss into a plain Loading screen. After 45 s say so honestly and
  // keep waiting for the real ready signal (error text also ends the splash).
  // `stalled` stops the tick overwriting that message 180 ms later, which is
  // what left every slow load showing a frozen "Loading… 90%" forever.
  setTimeout(() => { if (!finished) { stalled = true;
    pct.textContent = "Still loading\u2026 large download, please wait"; } }, 45000);
  // A WebGL context lost after start (GPU process crash/reset, too many live
  // contexts) leaves a black canvas with no text and no console error: the
  // loading element is already gone, so nothing on the page says what
  // happened. Say it, with a reload, instead of a silent black workspace.
  const canvas = document.querySelector("canvas");
  if (canvas) canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    if (document.getElementById("mason-context-lost")) return;
    const box = document.createElement("div");
    box.id = "mason-context-lost";
    box.setAttribute("role", "alert");
    box.style.cssText = "position:fixed;inset:0;z-index:2147483646;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;background:rgba(19,19,22,.94);color:#e8e8ec;font:15px/1.5 system-ui,sans-serif;text-align:center;padding:2em";
    box.innerHTML = "<div>The graphics context was lost, so this app can no longer draw.<br>Reload the page to start it again.</div>";
    const btn = document.createElement("button");
    btn.textContent = "Reload";
    btn.style.cssText = "padding:8px 22px;border:0;border-radius:6px;background:#2f6fed;color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer";
    btn.onclick = () => location.reload();
    box.appendChild(btn);
    document.body.appendChild(box);
  });
})();
</script>
"""


FEATURES = {'vectormason': 'Pen · Shapes · Layers · Export', 'photomason': 'Layers · Retouch · Filters · Export', 'filmmason': 'Timeline · Effects · Audio · Export', 'lightmason': 'RAW · Colour · Library · Export', 'pdfmason': 'Bookmarks · Forms · Signatures · Search', 'effectmason': 'Motion · VFX · Keyframes · Render', 'animason': 'Frames · Onion skin · Timeline · Export', 'designmason': 'Pages · Type · Layout · Print', 'uimason': 'Frames · Components · Prototype · Export', 'texturemason': 'Paint · Layers · 3D preview · Export', 'materialmason': 'Nodes · Preview · Maps · Export', 'soundmason': 'Tracks · Mixer · Effects · Export', 'wordmason': 'Styles · Tables · Review · Export', 'deckmason': 'Slides · Themes · Present · Export', 'cadmason': 'Sketch · Dimensions · Layers · Export', 'gridmason': 'Formulas · Charts · Tables · Export', 'masonanything': 'Explore · Build · Test · Share', 'masonstudio': 'Image · Video · 2D · 3D'}
DESCRIPTIONS = {'vectormason': 'Vector illustration editor', 'photomason': 'Photo editor', 'filmmason': 'Video editor', 'lightmason': 'Photo library and RAW developer', 'pdfmason': 'PDF tools', 'effectmason': 'Motion graphics and VFX', 'animason': '2D animation editor', 'designmason': 'Page layout design', 'uimason': 'UI design editor', 'texturemason': '3D texture painting', 'materialmason': 'Procedural materials', 'soundmason': 'Audio editor', 'wordmason': 'Word processor', 'deckmason': 'Presentations', 'cadmason': 'CAD drafting', 'gridmason': 'Spreadsheet', 'masonanything': 'Software exploration and creation', 'masonstudio': 'AI image and video studio'}


def inject_splash(site: Path, app_id: str) -> None:
    """Smart Mason loading splash instead of blank + plain 'Loading…' text."""
    index = site / "index.html"
    html = index.read_text(encoding="utf-8")
    # Replace any older splash instead of skipping: a stale splash (missing
    # art/logo, old wording) otherwise survives every republish forever.
    html = re.sub(r'<style id="mason-splash-style">.*?</style>\s*'
                  r'<div id="mason-splash".*?</script>\s*', "", html,
                  flags=re.S | re.I)
    m = re.search(r"<title>([^<]+)</title>", html, re.I)
    name = (m.group(1).strip() if m else app_id) or app_id
    icons = re.findall(r'<link[^>]+rel="(?:icon|apple-touch-icon)"[^>]+href="([^"]+)"', html)
    icons += re.findall(r'<link[^>]+href="([^"]+)"[^>]+rel="(?:icon|apple-touch-icon)"', html)
    # Real app logo first (tools/splash-logo), then a usable site icon.
    # data: icons (LightMason href="data:,") and empty hrefs are broken logos.
    logo = ""
    logo_file = ROOT / "tools" / "splash-logo" / f"{app_id}.webp"
    if logo_file.exists():
        shutil.copyfile(logo_file, site / "splash-logo.webp")
        logo = "splash-logo.webp"
    else:
        usable = [h for h in icons if h and not h.startswith("data:")]
        for href in usable:
            if href.endswith(".png") and "256" in href:
                logo = href; break
        if not logo and usable:
            logo = usable[0]
    logo_html = (f'<img src="{html_mod.escape(logo, quote=True)}" alt="">' if logo else "")
    art_file = ROOT / "tools" / "splash-art" / f"{app_id}.webp"
    if art_file.exists():
        shutil.copyfile(art_file, site / "splash-art.webp")
        art = "splash-art.webp"
    else:
        art = logo  # fallback: app artwork fills the card edge-to-edge
    splash = (SPLASH.replace("__NAME__", html_mod.escape(name))
              .replace("__LOGO__", logo_html)
              .replace("__VERSION__", "1.0.0")
              .replace("__APPID__", {"animason": "animasonweb", "masonstudio": "masonstudioweb"}.get(app_id, app_id))
              .replace("__DESC__", html_mod.escape(DESCRIPTIONS.get(app_id, "")) + "<small>" + html_mod.escape(FEATURES.get(app_id, "")) + "</small>")
              .replace("__ARTIMG__", f'<img class="art" src="{html_mod.escape(art, quote=True)}" alt="">' if art else ""))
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
