import { r as t, bF as ve, j as e, bA as Ie, b3 as re, bG as je, v as z, bH as J, b7 as y, b6 as te, b2 as ke, bI as ae, aJ as Ce, b4 as ne, bJ as Ne, t as U, bK as Ee, P as Re, bz as Se, az as Fe } from "./index-DgTWmIJJ.js";
const T = (B) => new Promise((C, P) => {
  const f = new FileReader();
  f.onloadend = () => {
    f.result ? C(f.result) : P(new Error("Failed to convert file to base64."));
  }, f.onerror = () => P(new Error("Error reading file.")), f.readAsDataURL(B);
}), _e = () => {
  const [B, C] = t.useState(false), [P, f] = t.useState([]), [_, se] = t.useState({ width: window.innerWidth, height: window.innerHeight }), [L, D] = t.useState(false), [K, A] = t.useState(true), [X, b] = t.useState(false), Q = t.useRef(null), p = t.useRef(null), m = t.useRef(null), w = t.useRef(100), g = t.useRef(null), W = t.useRef(null), le = ve(), { images: V, activeImageId: oe, isProcessing: v, currentOriginalUrl: E, pendingJobId: O, imageDimensions: M, pendingExternalUrl: R, setIsProcessing: d, setCurrentOriginalUrl: N, setPendingJobId: u, setImageDimensions: x, setPendingExternalUrl: Y, addImage: Z, setActiveImage: I, getActiveImage: G } = le, j = G(), ee = t.useRef(O), $ = t.useRef(E);
  t.useEffect(() => {
    ee.current = O;
  }, [O]), t.useEffect(() => {
    $.current = E;
  }, [E]), t.useEffect(() => {
    const r = () => {
      se({ width: window.innerWidth, height: window.innerHeight });
    };
    return window.addEventListener("resize", r), () => window.removeEventListener("resize", r);
  }, []), t.useEffect(() => {
    (async () => {
      if (!R || W.current === R) return;
      W.current = R;
      const a = R;
      Y(null), b(true);
      try {
        const l = await (await fetch(a)).blob(), i = new File([l], "external-image.png", { type: l.type }), c = await T(i);
        await new Promise((n, h) => {
          const k = new Image();
          k.onload = () => {
            x({ width: k.naturalWidth, height: k.naturalHeight }), n();
          }, k.onerror = () => h(new Error("Failed to load image")), k.src = a;
        }), I(null), N(a), b(false), d(true);
        const o = z();
        u(o), await J({ base64_image: c, frontend_caller: "mini_app", frontend_subscriber_id: o });
      } catch (s) {
        console.error("Error processing external image:", s), y.error("Failed to process image"), b(false), d(false), u(null);
      } finally {
        W.current = null;
      }
    })();
  }, [R, Y, I, N, d, u, x]);
  const ie = t.useMemo(() => [{ label: "Upload Image", selected: false, icon: e.jsx(Ie, { className: "h-4 w-4" }), action: "upload" }, { label: "Choose from Library", selected: false, icon: e.jsx(re, { className: "h-4 w-4" }), action: "library" }], []), ce = t.useCallback((r) => {
    var _a;
    r.action === "upload" ? (_a = Q.current) == null ? void 0 : _a.click() : r.action === "library" && C(true);
  }, []), de = t.useCallback(() => {
    g.current && cancelAnimationFrame(g.current), w.current = 0, A(false);
    const r = 800, a = performance.now(), s = (l) => {
      const i = l - a, c = Math.min(i / r, 1), n = (1 - Math.pow(1 - c, 3)) * 100;
      w.current = n, p.current && (p.current.style.clipPath = `inset(0 0 0 ${n}%)`), m.current && (m.current.style.left = `${n}%`, m.current.style.display = n < 100 ? "block" : "none"), c < 1 ? g.current = requestAnimationFrame(s) : (A(true), g.current = null);
    };
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setTimeout(() => {
          g.current = requestAnimationFrame(s);
        }, 50);
      });
    });
  }, []);
  t.useEffect(() => () => {
    g.current && cancelAnimationFrame(g.current);
  }, []), je(async (r) => {
    if (r.maybe_frontend_subscriber_id !== ee.current) return;
    const a = { id: z(), originalUrl: $.current, processedUrl: r.image_cdn_url, timestamp: Date.now() }, s = (l) => new Promise((i, c) => {
      const o = new Image();
      o.onload = () => i(o), o.onerror = () => c(new Error(`Failed to load: ${l}`)), o.src = l;
    });
    try {
      const [l] = await Promise.all([s($.current), s(r.image_cdn_url)]);
      Z(a), d(false), u(null), y.success("Saved to Library"), x({ width: l.naturalWidth, height: l.naturalHeight }), de();
    } catch (l) {
      console.error("Error loading images:", l), Z(a), d(false), u(null), y.success("Saved to Library");
    }
  });
  const H = t.useCallback(() => {
    g.current && (cancelAnimationFrame(g.current), g.current = null), w.current = 0, A(true), D(false);
  }, []), q = t.useCallback(async (r) => {
    const a = r[0];
    if (!(!a || !a.type.startsWith("image/"))) {
      b(true);
      try {
        const s = await T(a), l = URL.createObjectURL(a);
        await new Promise((c, o) => {
          const n = new Image();
          n.onload = () => {
            x({ width: n.naturalWidth, height: n.naturalHeight }), c();
          }, n.onerror = () => o(new Error("Failed to load image")), n.src = l;
        }), I(null), H(), N(l), b(false), d(true);
        const i = z();
        u(i), await J({ base64_image: s, frontend_caller: "mini_app", frontend_subscriber_id: i });
      } catch (s) {
        console.error("Error processing image:", s), y.error("Failed to process image"), b(false), d(false), u(null);
      }
    }
  }, [I, H, N, d, u, x]), ue = t.useCallback((r) => {
    f((a) => a.includes(r) ? a.filter((s) => s !== r) : [r]);
  }, []), me = t.useCallback(async (r) => {
    const a = r[0];
    if (!a || !a.fullImage) {
      y.error("No image selected");
      return;
    }
    const s = a.fullImage;
    C(false), f([]), b(true);
    try {
      const i = await (await fetch(s)).blob(), c = new File([i], "library-image.png", { type: i.type }), o = await T(c);
      await new Promise((h, k) => {
        const F = new Image();
        F.onload = () => {
          x({ width: F.naturalWidth, height: F.naturalHeight }), h();
        }, F.onerror = () => k(new Error("Failed to load image")), F.src = s;
      }), I(null), H(), N(s), b(false), d(true);
      const n = z();
      u(n), await J({ base64_image: o, frontend_caller: "mini_app", frontend_subscriber_id: n });
    } catch (l) {
      console.error("Error processing gallery image:", l), y.error("Failed to process image"), b(false), d(false), u(null);
    }
  }, [I, H, N, d, u, x]), ge = t.useCallback(async () => {
    const r = G();
    if (!r) {
      y.error("No image to download");
      return;
    }
    try {
      await te(r.processedUrl), y.success("Image saved to Downloads folder");
    } catch (a) {
      console.error("Download failed:", a), y.error("Failed to download image");
    }
  }, [G]), he = t.useCallback(() => {
    D(true), p.current && (p.current.style.clipPath = "inset(0 0 0 0)"), m.current && (m.current.style.display = "none");
  }, []), S = t.useCallback(() => {
    D(false), p.current && (p.current.style.clipPath = `inset(0 0 0 ${w.current}%)`), m.current && w.current < 100 && (m.current.style.display = "block");
  }, []);
  t.useEffect(() => (L && (document.addEventListener("mouseup", S), document.addEventListener("mouseleave", S)), () => {
    document.removeEventListener("mouseup", S), document.removeEventListener("mouseleave", S);
  }), [L, S]);
  const fe = t.useCallback((r) => {
    I(r.id), w.current = 100, A(true), p.current && (p.current.style.clipPath = "inset(0 0 0 100%)"), m.current && (m.current.style.display = "none");
    const a = new Image();
    a.onload = () => {
      x({ width: a.naturalWidth, height: a.naturalHeight });
    }, a.src = r.originalUrl;
  }, [I, x]), be = !(V.length > 0) && !v, pe = t.useMemo(() => {
    if (!M) return { width: "600px", height: "450px" };
    const r = 160, a = 278, s = _.width - r, l = _.height - 56 - a, i = Math.min(s, 1400), c = Math.max(l, 200), o = M.width / M.height;
    let n = i, h = n / o;
    return h > c && (h = c, n = h * o), n = Math.max(n, 200), h = Math.max(h, 150), { width: `${n}px`, height: `${h}px` };
  }, [M, _.width, _.height]), we = t.useCallback((r) => {
    r.target.files && (q(r.target.files), r.target.value = "");
  }, [q]), xe = t.useCallback(() => {
    C(true);
  }, []), ye = t.useCallback(() => {
    C(false), f([]);
  }, []);
  return e.jsxs(e.Fragment, { children: [e.jsx("div", { className: "flex h-[calc(100vh-56px)] w-full overflow-hidden bg-ui-panel text-base-fg", children: e.jsx("div", { className: "flex flex-1 items-center justify-center overflow-y-auto p-16", children: e.jsx("main", { className: "flex h-full w-full flex-col items-center justify-center", children: be ? e.jsx("div", { className: "w-full max-w-5xl", children: e.jsxs("div", { className: "relative aspect-video overflow-hidden border border-ui-panel-border bg-ui-background", children: [e.jsx(ke, { icon: ae, title: "Remove Background", description: "Instantly remove backgrounds from your images with AI-powered precision.", accentBackgroundClass: "bg-violet-500/40", accentBorderClass: "border-violet-400/30", accept: "image/*", onFilesSelected: q, primaryLabel: "Select Image", secondaryLabel: "Pick from Library", secondaryIcon: re, onSecondaryClick: xe, disabled: X }), X && e.jsx("div", { className: "bg-ui-panel/80 absolute inset-0 flex items-center justify-center", children: e.jsx(Ce, { className: "h-12 w-12" }) })] }) }) : e.jsxs("div", { className: "flex h-full w-full max-w-[1400px] flex-col items-center", children: [(j || v) && e.jsxs("div", { className: "flex shrink-0 gap-3 pb-4", children: [e.jsx(ne, { variant: "action", icon: Ne, onMouseDown: he, disabled: !j || v, className: U("border-ui-controls-border select-none border px-6 py-2.5 text-sm font-semibold transition-all", L ? "border-white bg-white/10" : "border-ui-controls-border", (!j || v) && "cursor-not-allowed opacity-50"), children: L ? "Showing Original" : "Hold to Compare" }), e.jsx(ne, { variant: "primary", icon: Ee, onClick: ge, disabled: !j || v, className: U("select-none px-6 py-2.5 text-sm font-semibold transition-all", (!j || v) && "cursor-not-allowed opacity-50"), children: "Download" })] }), e.jsx("div", { className: "flex flex-1 items-center justify-center", children: e.jsxs("div", { className: "relative overflow-hidden border border-ui-panel-border", style: pe, children: [v && e.jsxs("div", { className: "absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70", children: [E && e.jsx("img", { src: E, alt: "Processing", className: "absolute inset-0 h-full w-full object-contain opacity-30" }), e.jsxs("div", { className: "relative z-10 flex flex-col items-center gap-4", children: [e.jsxs("div", { className: "relative", children: [e.jsx("div", { className: "h-16 w-16 animate-spin rounded-full border-2 border-white/20 border-t-white" }), e.jsx(ae, { className: "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl text-white" })] }), e.jsx("span", { className: "font-mono text-sm font-semibold uppercase tracking-[0.12em] text-white", children: "Removing Background..." })] })] }), j && e.jsxs(e.Fragment, { children: [e.jsx("div", { className: "absolute inset-0", style: { backgroundImage: `
                            linear-gradient(45deg, #1a1a1a 25%, transparent 25%),
                            linear-gradient(-45deg, #1a1a1a 25%, transparent 25%),
                            linear-gradient(45deg, transparent 75%, #1a1a1a 75%),
                            linear-gradient(-45deg, transparent 75%, #1a1a1a 75%)
                          `, backgroundSize: "16px 16px", backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px", backgroundColor: "#2a2a2a" } }), e.jsx("img", { src: j.processedUrl, alt: "Background Removed", className: "absolute inset-0 h-full w-full object-contain" }), e.jsx("div", { ref: p, className: U("absolute inset-0", K && "transition-[clip-path] duration-300"), style: { clipPath: `inset(0 0 0 ${w.current}%)` }, children: e.jsx("img", { src: j.originalUrl, alt: "Original", className: "absolute inset-0 h-full w-full object-contain" }) }), e.jsx("div", { ref: m, className: "absolute bottom-0 top-0 w-1 bg-white", style: { left: `${w.current}%`, transform: "translateX(-50%)", display: K || w.current >= 100 ? "none" : "block" } })] })] }) }), e.jsxs("div", { className: "mt-auto flex shrink-0 items-center gap-3 border border-ui-panel-border bg-ui-background p-2", children: [e.jsx("input", { type: "file", ref: Q, className: "hidden", accept: "image/*", onChange: we }), e.jsx(Re, { items: ie, onSelect: ce, mode: "button", position: "top", showIconsInList: true, buttonClassName: U("h-14 w-14 rounded-[3px] border border-dashed border-white/20 bg-white/[0.015] hover:border-white/40 hover:bg-white/5", v && "cursor-not-allowed opacity-50"), triggerIcon: e.jsx(Se, { className: "text-xl" }) }), V.map((r) => e.jsx("button", { onClick: () => fe(r), className: U("relative h-14 w-14 overflow-hidden rounded-[3px] border transition-all", r.id === oe ? "border-white" : "border-white/15 hover:border-white/30"), children: e.jsx("img", { src: r.processedUrl, alt: "Processed", className: "h-full w-full object-cover" }) }, r.id))] })] }) }) }) }), e.jsx(Fe, { isOpen: B, onClose: ye, mode: "select", selectedItemIds: P, onSelectItem: ue, maxSelections: 1, onUseSelected: me, onDownloadClicked: te, forceFilter: "image" })] });
};
export {
  _e as RemoveBackground,
  ve as useRemoveBackgroundStore
};
