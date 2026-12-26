// Mason: oversized .wasm shipped as gzip parts (see tools/publish_web.py).
(() => {
  const root = globalThis;
  if (root.__masonSplitWasm) return;
  root.__masonSplitWasm = true;
  const split = ["effectcraft_web_bg.wasm"];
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
        const names = new TextDecoder().decode(listBytes).trim().split(/\s+/).filter(Boolean);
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
        .map((k) => k + ": " + st.headers[k]).join("\r\n") +
        (Object.keys(st.headers).length ? "\r\n" : "");
    };
  }
})();
// An EffectCraft engine instance in a Web Worker (src/worker.rs, src/frames.rs,
// crates/engine/src/offload.rs and remote.rs). The page sends the compiled module, then:
// - job workers: footage files and jobs (Render Queue, analyses, Roto Brush); the worker replies
//   with JSON messages and rendered files. With `gpu: true` it opens its own WebGPU device and
//   the job's frames render on it in passes (the job awaits the device's readbacks);
// - frame workers (`frames: true`): footage files and frame messages (project syncs as diffs,
//   render requests, Roto Brush segmentations); the worker replies with frames (pixels
//   transferred). With `gpu: true` it opens its own WebGPU device and renders GPU effects on
//   it; a frame then takes several passes, awaiting the device's readbacks in between.
// Messages are handled one at a time, in order: a frame awaiting its readbacks finishes before
// the next message (a project sync, the next request) is looked at.
import init, * as ec from "./effectcraft_web.js";

let ready = null;
let queue = Promise.resolve();

async function handle(m) {
  if (m.type === "file") ec.workerFile(m.path, m.bytes);
  else if (m.type === "job") await ec.workerJob(m.json);
  else if (m.type === "frame") await ec.workerFrame(m.json);
}

self.onmessage = (e) => {
  const m = e.data;
  if (m.type === "init") {
    ready = (async () => {
      await init({ module_or_path: m.module ?? new URL("effectcraft_web_bg.wasm", m.base) });
      ec.workerInit();
      if (m.frames) await ec.workerFrameInit(!!m.gpu);
      else await ec.workerJobInit(!!m.gpu);
      self.postMessage({ type: "ready" });
    })();
    // A failed start is re-raised outside the promise so the page's `onerror` sees it: its job
    // fails instead of waiting for "ready" forever (#216).
    ready.catch((err) => setTimeout(() => { throw err; }));
    return;
  }
  // A failure (a panic) is re-raised outside the queue so the page's `onerror` sees it, as
  // before the queue: the page then drops the worker.
  queue = queue.then(() => ready).then(() => handle(m)).catch((err) => setTimeout(() => { throw err; }));
};
