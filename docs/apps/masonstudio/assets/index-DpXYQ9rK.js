import { ao as Y, bQ as F, r as s, j as e, b3 as Z, b4 as G, bz as ee, bR as te, bA as ne, bS as ve, bT as we, au as je, b0 as Ne, t as J, bd as ye, D as se, be as ke, bf as Ce, bg as Se, bB as De, bU as Re } from "./index-DG-KWF1K.js";
/**
* @license lucide-react v0.512.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Pe = [["polygon", { points: "13 19 22 12 13 5 13 19", key: "587y9g" }], ["polygon", { points: "2 19 11 12 2 5 2 19", key: "3pweh0" }]], Ie = Y("fast-forward", Pe);
/**
* @license lucide-react v0.512.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ee = [["polygon", { points: "11 19 2 12 11 5 11 19", key: "14yba5" }], ["polygon", { points: "22 19 13 12 22 5 22 19", key: "1pi1cj" }]], Be = Y("rewind", Ee), P = 80, Te = 40, Ue = 0.5, M = 1280, A = 720, _ = (a) => {
  let o = 0;
  return a.map((v) => {
    const u = o;
    return o += v.duration, { board: v, startTime: u };
  });
}, K = (a) => {
  const o = Math.max(0, a), v = Math.floor(o / 60), u = (o % 60).toFixed(1);
  return v > 0 ? `${v}:${u.padStart(4, "0")}` : `${u}s`;
}, Fe = ({ onAdd: a }) => e.jsx("div", { className: "flex h-[calc(100vh-56px)] w-full items-center justify-center bg-ui-background", children: e.jsxs("div", { className: "flex flex-col items-center gap-4 text-center", children: [e.jsx("div", { className: "flex h-20 w-20 items-center justify-center border border-white/15 bg-white/[0.015]", children: e.jsx(Z, { className: "text-4xl text-base-fg/40" }) }), e.jsxs("div", { children: [e.jsx("p", { className: "font-display text-2xl tracking-tight text-base-fg", children: "No shots yet" }), e.jsx("p", { className: "mt-1 text-sm text-base-fg/50", children: "Add your first shot to get started" })] }), e.jsx(G, { variant: "primary", icon: ee, onClick: a, children: "Add your first shot" })] }) }), Me = ({ board: a, onUpdate: o, onDelete: v, onUpload: u, onSketch: x }) => e.jsxs("aside", { className: "flex w-[280px] shrink-0 flex-col border-r border-ui-panel-border bg-ui-panel", children: [e.jsx("div", { className: "flex-1 overflow-y-auto p-4", children: e.jsxs("div", { className: "flex flex-col gap-3", children: [e.jsxs("div", { className: "hud-label text-base-fg/40", children: ["Shot ", a.shotNumber] }), e.jsxs("div", { children: [e.jsx("label", { htmlFor: "storyboard-title", className: "mb-1 block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: "Title" }), e.jsx("input", { id: "storyboard-title", type: "text", value: a.title, onChange: (i) => o({ title: i.target.value }), placeholder: "Shot title", className: "w-full rounded-[3px] border border-white/15 bg-ui-controls px-3 py-2 text-sm text-base-fg placeholder:text-base-fg/30 focus:border-white/60 focus:outline-none" })] }), e.jsxs("div", { children: [e.jsx("label", { htmlFor: "storyboard-dialogue", className: "mb-1 block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: "Dialogue" }), e.jsx("textarea", { id: "storyboard-dialogue", value: a.dialogue, onChange: (i) => o({ dialogue: i.target.value }), placeholder: "Character dialogue...", rows: 3, className: "w-full resize-none rounded-[3px] border border-white/15 bg-ui-controls px-3 py-2 text-sm text-base-fg placeholder:text-base-fg/30 focus:border-white/60 focus:outline-none" })] }), e.jsxs("div", { children: [e.jsx("label", { htmlFor: "storyboard-action", className: "mb-1 block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: "Action" }), e.jsx("textarea", { id: "storyboard-action", value: a.action, onChange: (i) => o({ action: i.target.value }), placeholder: "On-screen action...", rows: 3, className: "w-full resize-none rounded-[3px] border border-white/15 bg-ui-controls px-3 py-2 text-sm text-base-fg placeholder:text-base-fg/30 focus:border-white/60 focus:outline-none" })] }), e.jsxs("div", { children: [e.jsx("label", { htmlFor: "storyboard-notes", className: "mb-1 block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: "Notes" }), e.jsx("textarea", { id: "storyboard-notes", value: a.notes, onChange: (i) => o({ notes: i.target.value }), placeholder: "Director notes...", rows: 3, className: "w-full resize-none rounded-[3px] border border-white/15 bg-ui-controls px-3 py-2 text-sm text-base-fg placeholder:text-base-fg/30 focus:border-white/60 focus:outline-none" })] }), e.jsxs("div", { children: [e.jsx("label", { htmlFor: "storyboard-duration", className: "mb-1 block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: "Duration (seconds)" }), e.jsx("input", { id: "storyboard-duration", type: "number", min: 0, step: 0.5, value: a.duration, onChange: (i) => o({ duration: Number.parseFloat(i.target.value) || 0 }), className: "w-full rounded-[3px] border border-white/15 bg-ui-controls px-3 py-2 font-mono text-sm tabular-nums text-base-fg focus:border-white/60 focus:outline-none" })] })] }) }), e.jsxs("div", { className: "flex flex-col gap-2 border-t border-ui-panel-border p-4", children: [e.jsx(G, { variant: "action", icon: te, onClick: x, className: "w-full justify-center", children: "Sketch" }), e.jsx(G, { variant: "action", icon: ne, onClick: u, className: "w-full justify-center", children: "Upload Image" }), e.jsx(G, { variant: "action", icon: ve, onClick: v, className: "w-full justify-center text-red-400 hover:text-red-300", children: "Delete Shot" })] })] }), Ae = ({ board: a, onUploadClick: o }) => e.jsx("div", { className: "relative flex flex-1 items-center justify-center overflow-hidden bg-ui-background", children: a === null ? e.jsx("p", { className: "text-sm text-base-fg/30", children: "Select a shot" }) : a.imageDataUrl ? e.jsxs(e.Fragment, { children: [e.jsx("img", { src: a.imageDataUrl, alt: a.title || `Shot ${a.shotNumber}`, className: "max-h-full max-w-full object-contain", style: { pointerEvents: "none" } }), a.title && e.jsx("div", { className: "absolute bottom-4 left-1/2 -translate-x-1/2 border border-white/15 bg-black/70 px-4 py-2", children: e.jsx("p", { className: "text-sm font-medium text-white", children: a.title }) })] }) : e.jsxs("button", { onClick: o, className: "flex flex-col items-center gap-3 border border-dashed border-white/20 bg-white/[0.015] p-12 text-base-fg/40 transition-colors hover:border-white/40 hover:bg-white/5 hover:text-base-fg/70", children: [e.jsx(ne, { className: "text-3xl" }), e.jsx("span", { className: "text-sm", children: "Click to upload an image" })] }) }), Le = ({ initialImageDataUrl: a, onSave: o, onExit: v }) => {
  const u = s.useRef(null), x = s.useRef(false), i = s.useRef(null), [k, j] = s.useState("pencil"), [p, f] = s.useState("#1a1a1a"), [N, C] = s.useState(4), [m, R] = s.useState([]);
  s.useEffect(() => {
    const t = u.current, n = t == null ? void 0 : t.getContext("2d");
    if (!(!t || !n) && (n.fillStyle = "#ffffff", n.fillRect(0, 0, M, A), a)) {
      const r = new Image();
      r.onload = () => {
        const h = Math.min(M / r.width, A / r.height), S = (M - r.width * h) / 2, X = (A - r.height * h) / 2;
        n.drawImage(r, S, X, r.width * h, r.height * h);
      }, r.src = a;
    }
  }, []);
  const E = (t) => {
    const r = u.current.getBoundingClientRect();
    return { x: (t.clientX - r.left) / r.width * M, y: (t.clientY - r.top) / r.height * A };
  }, T = (t) => {
    t.lineCap = "round", t.lineJoin = "round", t.globalAlpha = 1, k === "eraser" ? (t.globalCompositeOperation = "destination-out", t.lineWidth = N * 3) : (t.globalCompositeOperation = "source-over", t.strokeStyle = p, t.fillStyle = p, t.lineWidth = N);
  }, B = () => {
    var _a;
    const t = (_a = u.current) == null ? void 0 : _a.getContext("2d");
    if (!t) return;
    const n = t.getImageData(0, 0, M, A);
    R((r) => [...r.slice(-19), n]);
  }, y = (t) => {
    var _a;
    t.currentTarget.setPointerCapture(t.pointerId);
    const n = (_a = u.current) == null ? void 0 : _a.getContext("2d");
    if (!n) return;
    B(), x.current = true;
    const r = E(t);
    i.current = r, T(n), n.beginPath(), n.arc(r.x, r.y, n.lineWidth / 2, 0, Math.PI * 2), n.fill();
  }, L = (t) => {
    var _a;
    if (!x.current || !i.current) return;
    const n = (_a = u.current) == null ? void 0 : _a.getContext("2d");
    if (!n) return;
    const r = E(t), h = { x: (i.current.x + r.x) / 2, y: (i.current.y + r.y) / 2 };
    T(n), n.beginPath(), n.moveTo(i.current.x, i.current.y), n.quadraticCurveTo(i.current.x, i.current.y, h.x, h.y), n.stroke(), i.current = r;
  }, D = (t) => {
    var _a;
    if (!x.current) return;
    x.current = false, i.current = null, t.currentTarget.releasePointerCapture(t.pointerId);
    const n = (_a = u.current) == null ? void 0 : _a.toDataURL("image/png");
    n && o(n);
  }, c = () => {
    var _a, _b;
    if (m.length === 0) return;
    const t = (_a = u.current) == null ? void 0 : _a.getContext("2d");
    if (!t) return;
    const n = m[m.length - 1];
    t.putImageData(n, 0, 0), R((h) => h.slice(0, -1));
    const r = (_b = u.current) == null ? void 0 : _b.toDataURL("image/png");
    r && o(r);
  }, g = () => {
    var _a, _b;
    const t = (_a = u.current) == null ? void 0 : _a.getContext("2d");
    if (!t) return;
    B(), t.globalCompositeOperation = "source-over", t.fillStyle = "#ffffff", t.fillRect(0, 0, M, A);
    const n = (_b = u.current) == null ? void 0 : _b.toDataURL("image/png");
    n && o(n);
  }, w = (t, n, r) => e.jsx("button", { onClick: () => j(t), title: r, className: J("flex h-8 w-8 items-center justify-center rounded-[3px] transition-colors", k === t ? "bg-white text-black" : "text-base-fg/60 hover:bg-white/10 hover:text-base-fg"), children: e.jsx(se, { icon: n, className: "text-sm" }) });
  return e.jsxs("div", { className: "flex flex-1 flex-col overflow-hidden", children: [e.jsxs("div", { className: "flex items-center gap-2 border-b border-ui-panel-border bg-ui-panel px-3 py-1.5", children: [w("pencil", te, "Pencil"), w("eraser", Re, "Eraser"), e.jsx("div", { className: "mx-1 h-5 w-px bg-ui-panel-border" }), e.jsxs("label", { className: "relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] border border-white/15 hover:border-white/30", title: "Stroke color", children: [e.jsx("span", { className: "sr-only", children: "Stroke color" }), e.jsx("span", { className: "h-4 w-4 rounded-sm border border-white/20", style: { background: p } }), e.jsx("input", { type: "color", value: p, onChange: (t) => f(t.target.value), className: "absolute inset-0 h-full w-full cursor-pointer opacity-0" })] }), e.jsxs("div", { className: "flex items-center gap-1.5", children: [e.jsx("span", { className: "font-mono text-[10px] uppercase tracking-[0.12em] text-base-fg/40", children: "Size" }), e.jsx("input", { type: "range", min: 1, max: 32, value: N, onChange: (t) => C(Number(t.target.value)), className: "w-20 accent-white" }), e.jsx("span", { className: "w-5 text-center font-mono text-[10px] tabular-nums text-base-fg/50", children: N })] }), e.jsx("div", { className: "mx-1 h-5 w-px bg-ui-panel-border" }), e.jsx("button", { onClick: c, disabled: m.length === 0, title: "Undo", className: "flex h-8 w-8 items-center justify-center rounded-[3px] text-base-fg/60 transition-colors hover:bg-white/10 hover:text-base-fg disabled:opacity-30", children: e.jsx(we, { className: "text-sm" }) }), e.jsx("button", { onClick: g, title: "Clear canvas", className: "flex h-8 w-8 items-center justify-center rounded-[3px] text-base-fg/60 transition-colors hover:bg-white/10 hover:text-red-400", children: e.jsx(je, { className: "text-sm" }) }), e.jsxs("button", { onClick: v, title: "Done sketching", className: "ml-auto flex h-8 items-center gap-1.5 rounded-[3px] bg-white px-3 text-xs font-medium text-black transition-colors hover:bg-white/85", children: [e.jsx(Ne, { className: "text-xs" }), "Done"] })] }), e.jsx("div", { className: "flex flex-1 items-center justify-center overflow-hidden bg-[#2a2a2a] p-3", children: e.jsx("canvas", { ref: u, width: M, height: A, style: { maxWidth: "100%", maxHeight: "100%", cursor: k === "eraser" ? "cell" : "crosshair", touchAction: "none", display: "block" }, className: "border border-white/15", onPointerDown: y, onPointerMove: L, onPointerUp: D }) })] });
}, Oe = ({ board: a, index: o, isSelected: v, isDragOver: u, onSelect: x, onDragStart: i, onDragOver: k, onDrop: j, onDragEnd: p }) => e.jsxs("div", { role: "button", tabIndex: 0, onKeyDown: De, draggable: true, onDragStart: (f) => i(f, o), onDragOver: (f) => {
  f.preventDefault(), k(f, o);
}, onDrop: (f) => j(f, o), onDragEnd: p, onClick: x, className: J("relative flex h-[60px] w-[100px] shrink-0 cursor-pointer overflow-hidden rounded-[3px] border transition-all select-none", v ? "border-white" : "border-white/15 hover:border-white/30", u && "border-white/60 opacity-60"), children: [a.imageDataUrl ? e.jsx("img", { src: a.imageDataUrl, alt: "", className: "h-full w-full object-cover" }) : e.jsx("div", { className: "flex h-full w-full items-center justify-center bg-white/5", children: e.jsx(Z, { className: "text-lg text-base-fg/20" }) }), e.jsx("div", { className: "absolute bottom-0 left-0 right-0 bg-black/60 px-1.5 py-0.5", children: e.jsx("span", { className: "font-mono text-[10px] tabular-nums text-white/85", children: a.shotNumber }) })] }), Xe = ({ boards: a, selectedBoardId: o, dragOverIndex: v, onAdd: u, onSelect: x, onDragStart: i, onDragOver: k, onDrop: j, onDragEnd: p }) => e.jsxs("div", { className: "flex h-[80px] shrink-0 items-center gap-2 overflow-x-auto border-t border-ui-panel-border bg-ui-panel px-3", children: [e.jsx("button", { onClick: u, className: "flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[3px] border border-dashed border-white/20 bg-white/[0.015] text-base-fg/40 transition-colors hover:border-white/40 hover:bg-white/5 hover:text-base-fg", title: "Add shot", children: e.jsx(ee, {}) }), a.map((f, N) => e.jsx(Oe, { board: f, index: N, isSelected: f.id === o, isDragOver: v === N, onSelect: () => x(f.id), onDragStart: i, onDragOver: k, onDrop: j, onDragEnd: p }, f.id))] }), ze = ({ boards: a, selectedBoardId: o, currentTimeSeconds: v, onSelectBoard: u, onUpdateDuration: x, onSeek: i, onReorder: k }) => {
  const j = s.useRef(null), p = s.useRef(null), f = s.useRef(null), [N, C] = s.useState(null), m = s.useMemo(() => _(a), [a]), R = m.reduce((c, { board: g }) => c + g.duration, 0), E = Math.max(R * P, 300), T = s.useCallback((c, g, w) => {
    c.stopPropagation(), c.preventDefault(), p.current = { id: g, startX: c.clientX, startDuration: w };
    const t = (r) => {
      if (!p.current) return;
      const h = r.clientX - p.current.startX, S = Math.max(Ue, Number.parseFloat((p.current.startDuration + h / P).toFixed(1)));
      x(p.current.id, S);
    }, n = () => {
      p.current = null, window.removeEventListener("pointermove", t), window.removeEventListener("pointerup", n);
    };
    window.addEventListener("pointermove", t), window.addEventListener("pointerup", n);
  }, [x]), B = s.useCallback((c, g) => {
    let w = m.length, t = E;
    for (let n = 0; n < m.length; n++) {
      if (n === g) continue;
      const { startTime: r, board: h } = m[n], S = (r + h.duration / 2) * P;
      if (c < S) {
        w = n, t = r * P;
        break;
      } else w = n + 1, t = (r + h.duration) * P;
    }
    return { caretX: t, insertionIndex: w };
  }, [m, E]), y = s.useCallback((c, g, w) => {
    if (c.target.dataset.resize) return;
    c.stopPropagation(), c.preventDefault(), f.current = { boardId: g, boardIndex: w, insertionIndex: w, caretX: 0 };
    const t = (r) => {
      if (!f.current || !j.current) return;
      const h = j.current.getBoundingClientRect(), S = j.current.scrollLeft, X = r.clientX - h.left + S, { caretX: W, insertionIndex: $ } = B(X, f.current.boardIndex);
      f.current = { ...f.current, caretX: W, insertionIndex: $ }, C({ boardId: g, boardIndex: w, caretX: W, insertionIndex: $ });
    }, n = () => {
      if (f.current) {
        const { boardIndex: r, insertionIndex: h } = f.current, S = h > r ? h - 1 : h;
        S !== r && k(r, S), f.current = null;
      }
      C(null), window.removeEventListener("pointermove", t), window.removeEventListener("pointerup", n);
    };
    window.addEventListener("pointermove", t), window.addEventListener("pointerup", n);
  }, [B, k]), L = s.useCallback((c) => {
    if (!j.current) return;
    const g = j.current.getBoundingClientRect(), w = j.current.scrollLeft, t = c.clientX - g.left + w, n = Math.min(Math.max(0, t / P), R);
    i(n);
    const r = m.find(({ board: h, startTime: S }) => t >= S * P && t < (S + h.duration) * P);
    r && u(r.board.id, r.startTime);
  }, [m, R, i, u]), D = v * P;
  return e.jsxs("div", { className: "shrink-0 border-t border-ui-panel-border bg-ui-panel", children: [e.jsxs("div", { className: "flex items-center justify-between border-b border-ui-panel-border/40 px-3 py-1", children: [e.jsx("span", { className: "font-mono text-xs tabular-nums text-base-fg/50", children: K(v) }), e.jsx("span", { className: "hud-label text-base-fg/25", children: "Timeline" }), e.jsx("span", { className: "font-mono text-xs tabular-nums text-base-fg/50", children: K(R) })] }), e.jsx("div", { ref: j, className: "relative h-[90px] overflow-x-auto overflow-y-hidden", style: { cursor: N ? "grabbing" : "crosshair" }, onPointerDown: L, children: e.jsxs("div", { className: "relative h-full", style: { width: E + 40 }, children: [Array.from({ length: Math.ceil(R) + 1 }, (c, g) => e.jsxs("div", { className: "pointer-events-none absolute top-0 flex flex-col items-center", style: { left: g * P }, children: [e.jsx("div", { className: "h-2 w-px bg-white/10" }), e.jsxs("span", { className: "font-mono text-[9px] tabular-nums text-base-fg/25", children: [g, "s"] })] }, g)), m.map(({ board: c, startTime: g }, w) => {
    const t = Math.max(Te, c.duration * P), n = c.id === o, r = (N == null ? void 0 : N.boardId) === c.id;
    return e.jsxs("div", { className: J("absolute top-6 bottom-1 flex items-stretch overflow-hidden border transition-colors", n ? "border-white bg-white/15" : "border-white/15 bg-white/5 hover:bg-white/10"), style: { left: g * P + 1, width: t - 2, opacity: r ? 0.5 : 1, filter: r ? "saturate(1.4)" : void 0, cursor: "grab", userSelect: "none" }, onPointerDown: (h) => y(h, c.id, w), children: [c.imageDataUrl && e.jsx("img", { src: c.imageDataUrl, className: "h-full w-8 shrink-0 object-cover opacity-50", alt: "", style: { pointerEvents: "none" } }), e.jsxs("div", { className: "flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-1.5", children: [e.jsxs("span", { className: "truncate text-[10px] font-semibold text-base-fg/80", children: [c.shotNumber, c.title ? ` \xB7 ${c.title}` : ""] }), c.dialogue && e.jsxs("span", { className: "truncate text-[9px] italic text-base-fg/40", children: ['"', c.dialogue, '"'] }), e.jsxs("span", { className: "font-mono text-[9px] tabular-nums text-base-fg/30", children: [c.duration.toFixed(1), "s"] })] }), e.jsx("div", { "data-resize": "true", className: "absolute right-0 top-0 bottom-0 w-2 opacity-0 transition-opacity hover:bg-white/30 hover:opacity-100", style: { cursor: "ew-resize" }, onPointerDown: (h) => T(h, c.id, c.duration), title: "Drag to resize duration" })] }, c.id);
  }), N && e.jsx("div", { className: "pointer-events-none absolute top-5 bottom-0 z-30 w-0.5 bg-yellow-400", style: { left: N.caretX }, children: e.jsx("div", { className: "absolute -left-[5px] -top-[6px] h-0 w-0 border-x-[5px] border-t-[6px] border-x-transparent border-t-yellow-400" }) }), e.jsx("div", { className: "pointer-events-none absolute top-0 bottom-0 z-20 w-px bg-white", style: { left: D }, children: e.jsx("div", { className: "absolute -left-[4px] top-0 h-0 w-0 border-x-[4px] border-t-[7px] border-x-transparent border-t-white" }) })] }) })] });
}, _e = ({ isPlaying: a, currentTimeSeconds: o, totalDuration: v, currentBoardNumber: u, totalBoards: x, onPlay: i, onPause: k, onPrevBoard: j, onNextBoard: p, onPrevScene: f, onNextScene: N }) => {
  const C = "flex h-9 w-9 items-center justify-center rounded-[3px] text-base-fg/70 transition-colors hover:bg-white/10 hover:text-base-fg active:scale-95";
  return e.jsxs("div", { className: "flex h-[52px] shrink-0 items-center border-t border-ui-panel-border bg-ui-background px-4", children: [e.jsxs("div", { className: "flex w-32 flex-col", children: [e.jsx("span", { className: "font-mono text-xs tabular-nums text-base-fg/60", children: K(o) }), e.jsx("span", { className: "font-mono text-[10px] uppercase tracking-[0.12em] text-base-fg/30", children: u !== null ? `Shot ${u}` : "\u2014" })] }), e.jsxs("div", { className: "flex flex-1 items-center justify-center gap-1", children: [e.jsx("button", { className: C, onClick: f, title: "Go to start (Ctrl+\u2190)", children: e.jsx(Be, {}) }), e.jsx("button", { className: C, onClick: j, title: "Previous shot (\u2190)", children: e.jsx(ye, {}) }), e.jsx("button", { className: "mx-1 flex h-10 w-10 items-center justify-center rounded-[3px] bg-white text-black transition-all hover:bg-white/85 active:scale-95", onClick: a ? k : i, title: a ? "Pause" : "Play", children: e.jsx(se, { icon: a ? ke : Ce, className: "text-sm" }) }), e.jsx("button", { className: C, onClick: p, title: "Next shot (\u2192)", children: e.jsx(Se, {}) }), e.jsx("button", { className: C, onClick: N, title: "Go to end (Ctrl+\u2192)", children: e.jsx(Ie, {}) })] }), e.jsxs("div", { className: "flex w-32 flex-col items-end", children: [e.jsx("span", { className: "font-mono text-xs tabular-nums text-base-fg/60", children: K(v) }), e.jsxs("span", { className: "font-mono text-[10px] uppercase tracking-[0.12em] text-base-fg/30", children: [x, " shot", x !== 1 ? "s" : ""] })] })] });
}, $e = () => {
  const a = F((l) => l.boards), o = F((l) => l.selectedBoardId), v = F((l) => l.addBoard), u = F((l) => l.deleteBoard), x = F((l) => l.selectBoard), i = F((l) => l.updateBoard), k = F((l) => l.reorderBoards), j = s.useRef(null), p = s.useRef(null), [f, N] = s.useState(null), [C, m] = s.useState(0), [R, E] = s.useState(false), [T, B] = s.useState(false), y = s.useRef(0), L = s.useRef([]), D = s.useRef(null), c = s.useRef(null);
  s.useEffect(() => {
    L.current = a;
  }, [a]);
  const g = s.useRef(o);
  s.useEffect(() => {
    g.current = o;
  }, [o]);
  const w = s.useMemo(() => _(a), [a]), t = w.reduce((l, { board: d }) => l + d.duration, 0), n = a.find((l) => l.id === o) ?? null, r = s.useCallback(() => {
    E(false), D.current !== null && (cancelAnimationFrame(D.current), D.current = null), c.current = null;
  }, []);
  s.useEffect(() => {
    if (!R) {
      D.current !== null && (cancelAnimationFrame(D.current), D.current = null), c.current = null;
      return;
    }
    const l = (d) => {
      const b = c.current;
      if (b !== null) {
        const O = (d - b) / 1e3, I = y.current + O, U = _(L.current), z = U.reduce((V, { board: H }) => V + H.duration, 0);
        if (I >= z) {
          m(z), y.current = z, r();
          return;
        }
        m(I), y.current = I;
        const q = U.find(({ board: V, startTime: H }) => I >= H && I < H + V.duration);
        q && q.board.id !== g.current && (x(q.board.id), g.current = q.board.id);
      }
      c.current = d, D.current = requestAnimationFrame(l);
    };
    return D.current = requestAnimationFrame(l), () => {
      D.current !== null && cancelAnimationFrame(D.current);
    };
  }, [R]);
  const h = s.useCallback(() => {
    y.current >= t && t > 0 && (m(0), y.current = 0), E(true);
  }, [t]), S = s.useCallback(() => r(), [r]), X = s.useCallback(() => {
    const l = _(a), d = y.current, b = l.find(({ startTime: U, board: z }) => d >= U && d < U + z.duration);
    if (b && d - b.startTime > 0.3) {
      m(b.startTime), y.current = b.startTime, x(b.board.id);
      return;
    }
    const O = l.findIndex(({ board: U }) => U.id === o), I = O > 0 ? l[O - 1] : l[0];
    I && (m(I.startTime), y.current = I.startTime, x(I.board.id));
  }, [a, o, x]), W = s.useCallback(() => {
    const l = _(a), d = l.findIndex(({ board: O }) => O.id === o), b = d >= 0 && d < l.length - 1 ? l[d + 1] : null;
    b && (m(b.startTime), y.current = b.startTime, x(b.board.id));
  }, [a, o, x]), $ = s.useCallback(() => {
    m(0), y.current = 0, a.length > 0 && x(a[0].id);
  }, [a, x]), re = s.useCallback(() => {
    m(t), y.current = t, r();
  }, [t, r]), Q = s.useCallback(() => {
    var _a;
    (_a = j.current) == null ? void 0 : _a.click();
  }, []), ae = s.useCallback((l) => {
    var _a;
    const d = (_a = l.target.files) == null ? void 0 : _a[0];
    if (!d || !o || !d.type.startsWith("image/")) return;
    const b = new FileReader();
    b.onloadend = () => {
      typeof b.result == "string" && i(o, { imageDataUrl: b.result });
    }, b.readAsDataURL(d), l.target.value = "";
  }, [o, i]), oe = s.useCallback((l, d) => {
    p.current = d, l.dataTransfer.effectAllowed = "move", l.dataTransfer.setData("text/plain", String(d));
  }, []), le = s.useCallback((l, d) => {
    N(d);
  }, []), ie = s.useCallback((l, d) => {
    const b = p.current;
    b !== null && b !== d && k(b, d), N(null), p.current = null;
  }, [k]), ce = s.useCallback(() => {
    N(null), p.current = null;
  }, []), de = s.useCallback((l) => {
    o && i(o, l);
  }, [o, i]), ue = s.useCallback(() => {
    o && u(o);
  }, [o, u]), xe = s.useCallback((l, d) => {
    x(l), m(d), y.current = d;
  }, [x]), he = s.useCallback((l) => {
    m(l), y.current = l;
  }, []), fe = s.useCallback((l, d) => i(l, { duration: d }), [i]), me = s.useCallback(() => B(true), []), be = s.useCallback(() => B(false), []), pe = s.useCallback((l) => {
    o && i(o, { imageDataUrl: l });
  }, [o, i]);
  s.useEffect(() => {
    T && B(false);
  }, [o]);
  const ge = s.useMemo(() => {
    var _a;
    return ((_a = w.find(({ startTime: d, board: b }) => C >= d && C < d + b.duration)) == null ? void 0 : _a.board.shotNumber) ?? null;
  }, [w, C]);
  return a.length === 0 ? e.jsx(Fe, { onAdd: v }) : e.jsxs("div", { className: "flex h-[calc(100vh-56px)] w-full flex-col bg-ui-background text-base-fg", children: [e.jsx("input", { ref: j, type: "file", accept: "image/*", className: "hidden", onChange: ae }), e.jsxs("div", { className: "flex flex-1 overflow-hidden", children: [n ? e.jsx(Me, { board: n, onUpdate: de, onDelete: ue, onUpload: Q, onSketch: me }) : e.jsx("div", { className: "w-[280px] shrink-0 border-r border-ui-panel-border bg-ui-panel" }), T && n ? e.jsx(Le, { initialImageDataUrl: n.imageDataUrl, onSave: pe, onExit: be }, n.id) : e.jsx(Ae, { board: n, onUploadClick: Q })] }), e.jsx(Xe, { boards: a, selectedBoardId: o, dragOverIndex: f, onAdd: v, onSelect: x, onDragStart: oe, onDragOver: le, onDrop: ie, onDragEnd: ce }), e.jsx(ze, { boards: a, selectedBoardId: o, currentTimeSeconds: C, onSelectBoard: xe, onUpdateDuration: fe, onSeek: he, onReorder: k }), e.jsx(_e, { isPlaying: R, currentTimeSeconds: C, totalDuration: t, currentBoardNumber: ge, totalBoards: a.length, onPlay: h, onPause: S, onPrevBoard: X, onNextBoard: W, onPrevScene: $, onNextScene: re })] });
};
export {
  $e as Storyboard,
  F as useStoryboardStore
};
