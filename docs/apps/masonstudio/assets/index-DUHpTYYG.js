import { r, j as e, b2 as R, b3 as b, bc as h, b4 as p, a_ as L, az as U, b6 as W, b7 as i } from "./index-C4T1erXk.js";
const F = () => {
  const [s, c] = r.useState(""), [j, m] = r.useState(false), [v, d] = r.useState([]), [n, f] = r.useState(false), [u, x] = r.useState(false), [l, o] = r.useState(null), y = r.useRef(null);
  r.useEffect(() => () => {
    s && s.startsWith("blob:") && URL.revokeObjectURL(s);
  }, [s]);
  const w = (t) => {
    const a = t[0];
    if (a && a.type.startsWith("image/")) {
      s && s.startsWith("blob:") && URL.revokeObjectURL(s);
      const g = URL.createObjectURL(a);
      c(g), o(null);
    }
  }, k = (t) => {
    d((a) => a.includes(t) ? a.filter((S) => S !== t) : a.length >= 1 ? [t] : [...a, t]);
  }, N = async (t) => {
    const a = t[0];
    if (!a || !a.fullImage) {
      i.error("No image selected");
      return;
    }
    u || (x(true), s && s.startsWith("blob:") && URL.revokeObjectURL(s), c(a.fullImage), o(null), m(false), d([]), x(false));
  }, I = async () => {
    if (!s) {
      i.error("Please select an image first");
      return;
    }
    f(true), i.loading("Processing watermark removal...", { id: "watermark-removal" });
    try {
      await new Promise((t) => setTimeout(t, 2e3)), i.success("Watermark removal completed!", { id: "watermark-removal" });
    } catch (t) {
      i.error("Failed to remove watermark", { id: "watermark-removal" }), console.error("Error removing watermark:", t);
    } finally {
      f(false);
    }
  };
  return e.jsxs(e.Fragment, { children: [e.jsx("div", { className: "flex h-[calc(100vh-56px)] w-full overflow-hidden bg-ui-background text-base-fg", children: e.jsx("div", { className: "flex-1 overflow-y-auto", children: e.jsx("main", { className: s ? "flex w-full justify-center px-8 py-6" : "flex min-h-full w-full items-center justify-center p-8", children: s ? e.jsxs("div", { className: "flex w-full max-w-5xl flex-col gap-5", children: [e.jsx("div", { className: "w-full overflow-hidden border border-ui-panel-border bg-ui-panel", children: e.jsxs("div", { className: "relative w-full bg-black", children: [e.jsx(p, { icon: L, variant: "action", onClick: () => {
    c(""), o(null);
  }, className: "absolute right-3 top-3 z-10 border border-red/50 px-3 py-1.5 text-sm hover:border-red/80 hover:bg-red/80", children: "Switch Image" }), e.jsx("div", { className: "flex min-h-[400px] items-center justify-center p-6", children: e.jsx("img", { ref: y, src: s, alt: "Selected pic", className: "max-h-[70vh] max-w-full object-contain", onLoad: (t) => {
    const a = t.currentTarget;
    o({ width: a.naturalWidth, height: a.naturalHeight });
  } }) })] }) }), e.jsx("div", { className: "flex justify-center", children: e.jsx(p, { variant: "primary", icon: n ? void 0 : h, loading: n, onClick: I, className: "px-12 py-3 text-lg font-semibold", disabled: n, children: n ? "Processing..." : "Remove Watermark" }) }), e.jsx("div", { className: "border border-ui-panel-border bg-ui-panel p-6", children: e.jsxs("div", { children: [e.jsxs("div", { className: "mb-4 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: [e.jsx(b, { className: "text-ui-accent-ink" }), "Image Information"] }), l ? e.jsxs("div", { className: "space-y-3 text-sm", children: [e.jsxs("div", { className: "flex items-center justify-between border-b border-ui-divider py-2", children: [e.jsx("span", { className: "font-medium text-base-fg/70", children: "Resolution" }), e.jsxs("span", { className: "font-mono text-lg font-semibold tabular-nums text-base-fg", children: [l.width, " \xD7 ", l.height] })] }), e.jsxs("div", { className: "flex items-center justify-between py-2", children: [e.jsx("span", { className: "font-medium text-base-fg/70", children: "Aspect Ratio" }), e.jsxs("span", { className: "font-mono text-lg font-semibold tabular-nums text-base-fg", children: [(l.width / l.height).toFixed(2), ":1"] })] })] }) : e.jsx("div", { className: "text-sm text-base-fg/50", children: "Loading..." })] }) })] }) : e.jsx("div", { className: "w-full max-w-5xl", children: e.jsx("div", { className: "aspect-video overflow-hidden border border-ui-panel-border bg-ui-panel", children: e.jsx(R, { icon: h, title: "Remove Image Watermark", description: "Erase watermarks from your images seamlessly. Upload your image and get a clean, watermark-free result.", accentBackgroundClass: "bg-indigo-500/40", accentBorderClass: "border-indigo-400/30", accept: "image/*", onFilesSelected: w, primaryLabel: "Select Image", secondaryLabel: "Pick from Library", secondaryIcon: b, onSecondaryClick: () => m(true) }) }) }) }) }) }), e.jsx(U, { isOpen: !!j, onClose: () => {
    u || (m(false), d([]));
  }, mode: "select", selectedItemIds: v, onSelectItem: k, maxSelections: 1, onUseSelected: N, onDownloadClicked: W, forceFilter: "image" })] });
};
export {
  F as ImageWatermarkRemover
};
