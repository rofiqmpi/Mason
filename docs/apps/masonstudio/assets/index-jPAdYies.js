import { r as n, j as t, b2 as z, b3 as X, bc as I, b4 as U, a_ as A, a$ as H, az as _, b6 as q, b7 as u } from "./index-DG-KWF1K.js";
import { V as J } from "./VideoTransportControls-DvsA9MZV.js";
const Y = () => {
  const [a, v] = n.useState(""), [j, i] = n.useState(false), [h, w] = n.useState(false), [k, c] = n.useState(0), [l, b] = n.useState(0), [p, S] = n.useState(1), [T, x] = n.useState(false), [M, g] = n.useState([]), [m, L] = n.useState(false), [N, E] = n.useState(false), r = n.useRef(null), y = n.useRef(null);
  n.useEffect(() => {
    const e = r.current;
    if (!e) return;
    const s = () => {
      c(e.currentTime);
    }, o = () => {
      b(e.duration), c(0);
    }, d = () => i(false), f = () => i(true), P = () => i(false), V = () => {
      S(e.volume), w(e.muted);
    };
    return e.addEventListener("timeupdate", s), e.addEventListener("loadedmetadata", o), e.addEventListener("ended", d), e.addEventListener("play", f), e.addEventListener("pause", P), e.addEventListener("volumechange", V), () => {
      e.removeEventListener("timeupdate", s), e.removeEventListener("loadedmetadata", o), e.removeEventListener("ended", d), e.removeEventListener("play", f), e.removeEventListener("pause", P), e.removeEventListener("volumechange", V);
    };
  }, [a]), n.useEffect(() => {
    r.current && (r.current.volume = p);
  }, [p]), n.useEffect(() => {
    r.current && a && r.current.load();
  }, [a]), n.useEffect(() => () => {
    a && a.startsWith("blob:") && URL.revokeObjectURL(a);
  }, [a]);
  const W = (e) => {
    const s = e[0];
    if (s && s.type.startsWith("video/")) {
      i(false), c(0), b(0), a && a.startsWith("blob:") && URL.revokeObjectURL(a);
      const o = URL.createObjectURL(s);
      v(o);
    }
  }, F = (e) => {
    g((s) => s.includes(e) ? s.filter((d) => d !== e) : s.length >= 1 ? [e] : [...s, e]);
  }, G = async (e) => {
    const s = e[0];
    if (!s || !s.fullImage) {
      u.error("No video selected");
      return;
    }
    N || (E(true), a && a.startsWith("blob:") && URL.revokeObjectURL(a), i(false), c(0), b(0), v(s.fullImage), x(false), g([]), E(false));
  }, R = () => {
    r.current && (j ? r.current.pause() : r.current.play().catch((e) => {
      console.error("Play failed:", e);
    }));
  }, O = () => {
    r.current && (r.current.muted = !h, w(!h));
  }, B = (e) => {
    if (e.stopPropagation(), !r.current || !y.current || !l) return;
    const s = y.current.getBoundingClientRect(), o = e.clientX - s.left, f = Math.max(0, Math.min(1, o / s.width)) * l;
    r.current.currentTime = f;
  }, D = (e) => {
    !r.current || !l || (e === "first" ? r.current.currentTime = 0 : r.current.currentTime = l);
  }, C = (e) => {
    const s = Math.floor(e / 60), o = Math.floor(e % 60);
    return `${s.toString().padStart(2, "0")}:${o.toString().padStart(2, "0")}`;
  }, $ = async () => {
    if (!r.current || !a) {
      u.error("Please select a video first");
      return;
    }
    L(true), u.loading("Processing watermark removal...", { id: "watermark-removal" });
    try {
      await new Promise((e) => setTimeout(e, 2e3)), u.success("Watermark removal completed!", { id: "watermark-removal" });
    } catch (e) {
      u.error("Failed to remove watermark", { id: "watermark-removal" }), console.error("Error removing watermark:", e);
    } finally {
      L(false);
    }
  };
  return t.jsxs(t.Fragment, { children: [t.jsx("div", { className: "flex h-[calc(100vh-56px)] w-full overflow-hidden bg-ui-background text-base-fg", children: t.jsx("div", { className: "flex-1 overflow-y-auto", children: t.jsx("main", { className: a ? "flex w-full justify-center px-8 py-6" : "flex min-h-full w-full items-center justify-center p-8", children: a ? t.jsxs("div", { className: "flex w-full max-w-5xl flex-col gap-5", children: [t.jsx("div", { className: "w-full overflow-hidden border border-ui-panel-border bg-ui-panel", children: t.jsxs("div", { className: "relative aspect-video w-full bg-black", children: [t.jsx(U, { icon: A, variant: "action", onClick: () => {
    v(""), c(0);
  }, className: "absolute right-3 top-3 z-10 border border-red/50 px-3 py-1.5 text-sm hover:border-red/80 hover:bg-red/80", children: "Switch Video" }), t.jsx("video", { ref: r, src: a, className: "h-full w-full", onClick: R, preload: "metadata", playsInline: true }), t.jsxs("div", { className: "absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4", children: [t.jsx("div", { role: "presentation", ref: y, className: "group relative mb-3 h-3 cursor-pointer bg-white/15", onClick: B, children: t.jsx("div", { className: "absolute h-full overflow-hidden bg-white", style: { width: `${l ? k / l * 100 : 0}%` } }) }), t.jsx(J, { isPlaying: j, isMuted: h, volume: p, currentTime: k, duration: l, onSeek: D, onTogglePlay: R, onToggleMute: O, onVolumeChange: S, formatTime: C })] })] }) }), t.jsx("div", { className: "flex justify-center", children: t.jsx(U, { variant: "primary", icon: m ? void 0 : I, loading: m, onClick: $, className: "px-12 py-3 text-lg font-semibold", disabled: m, children: m ? "Processing..." : "Remove Watermark" }) }), t.jsx("div", { className: "border border-ui-panel-border bg-ui-panel p-6", children: t.jsxs("div", { children: [t.jsxs("div", { className: "mb-4 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: [t.jsx(H, { className: "text-ui-accent-ink" }), "Video Information"] }), t.jsxs("div", { className: "space-y-3 text-sm", children: [t.jsxs("div", { className: "flex items-center justify-between border-b border-ui-divider py-2", children: [t.jsx("span", { className: "font-medium text-base-fg/70", children: "Duration" }), t.jsx("span", { className: "font-mono text-lg font-semibold tabular-nums text-base-fg", children: C(l) })] }), r.current && t.jsxs("div", { className: "flex items-center justify-between py-2", children: [t.jsx("span", { className: "font-medium text-base-fg/70", children: "Resolution" }), t.jsxs("span", { className: "font-mono font-semibold tabular-nums text-base-fg", children: [r.current.videoWidth, " \xD7", " ", r.current.videoHeight] })] })] })] }) })] }) : t.jsx("div", { className: "w-full max-w-5xl", children: t.jsx("div", { className: "aspect-video overflow-hidden border border-ui-panel-border bg-ui-panel", children: t.jsx(z, { icon: I, title: "Remove Video Watermark", description: "Clean up your videos by removing unwanted watermarks. Upload your video and let AI do the magic.", accentBackgroundClass: "bg-cyan-500/40", accentBorderClass: "border-cyan-400/30", accept: "video/*", onFilesSelected: W, primaryLabel: "Select Video", secondaryLabel: "Pick from Library", secondaryIcon: X, onSecondaryClick: () => x(true) }) }) }) }) }) }), t.jsx(_, { isOpen: !!T, onClose: () => {
    N || (x(false), g([]));
  }, mode: "select", selectedItemIds: M, onSelectItem: F, maxSelections: 1, onUseSelected: G, onDownloadClicked: q, forceFilter: "video" })] });
};
export {
  Y as VideoWatermarkRemover
};
