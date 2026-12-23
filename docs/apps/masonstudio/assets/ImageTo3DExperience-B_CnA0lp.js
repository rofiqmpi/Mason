import { r as n, bl as ye, L as ft, N as je, bm as y, bj as j, bn as gt, j as t, bo as ht, b4 as g, bb as xt, bp as N, bq as Ne, b6 as ke, t as u, br as bt, a1 as wt, _ as Te, bs as vt, bt as yt, bu as jt, bv as Nt, Z as kt, $ as It, az as Dt, au as Z, v as re, bw as Q, bx as _t, by as Tt, E as Ct, b8 as Ie, T as Y, bz as ee, bA as te, b3 as ae, bB as De, bC as St, bD as Pt, bE as Et } from "./index-C4T1erXk.js";
import { C as Ut } from "./CreateEmptyState-Ep9-kd50.js";
var Ce = ((f) => (f.Hunyuan3d2 = "hunyuan_3d_2", f.Hunyuan3d2_0 = "hunyuan_3d_2_0", f.Hunyuan3d2_1 = "hunyuan_3d_2_1", f.Hunyuan3d3 = "hunyuan_3d_3", f))(Ce || {});
const k = 10, _e = [{ id: "image", label: "Image to 3D" }], Mt = (f) => new Date(f).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), B = () => re(), G = Te.ImageTo3DWorld, F = Te.ImageTo3DObject, At = Ce.Hunyuan3d3, Lt = ({ title: f, subtitle: se, variant: l, backgroundImage: oe }) => {
  const [m, Se] = n.useState("image"), R = ye(G), Pe = ft(G, R == null ? void 0 : R.id), W = ye(F), ne = (W == null ? void 0 : W.id) ?? At, Ee = je((e) => e.estimatedCreditsByPage[G]), Ue = je((e) => e.estimatedCreditsByPage[F]), [H, T] = n.useState(null), [Me, C] = n.useState(null), [S, le] = n.useState(""), [O, ie] = n.useState(false), [h, ce] = n.useState(false), [de, I] = n.useState(false), P = n.useRef(null), E = n.useRef(null), D = n.useRef(null), w = n.useRef(null), [c, v] = n.useState([]), [_, $] = n.useState(""), [ue, q] = n.useState(null), [me, J] = n.useState(null), pe = n.useRef(null), [fe, Ae] = n.useState(400), [ge, Ge] = n.useState(typeof window < "u" ? window.innerHeight : 800), Re = y((e) => e.results), Oe = y((e) => e.startGeneration), Le = y((e) => e.failGeneration), ze = y((e) => e.reset), Be = j((e) => e.results), Fe = j((e) => e.startGeneration), We = j((e) => e.failGeneration), He = j((e) => e.reset), $e = j((e) => e.pendingExternalImage), he = j((e) => e.clearPendingExternalImage), qe = y((e) => e.pendingExternalImage), xe = y((e) => e.clearPendingExternalImage), U = l === "object" ? Re : Be, Je = l === "object" ? ze : He, [M, A] = n.useState(null), [Ke, L] = n.useState(false), [Ve, z] = n.useState([]);
  n.useEffect(() => {
    if (l === "world") {
      const e = j.getState().pendingExternalImage;
      e && (v((a) => a.length >= k ? a : [...a, { id: B(), preview: e.url, mediaToken: e.mediaToken, name: "Library Image", isUploading: false }]), he());
    } else if (l === "object") {
      const e = y.getState().pendingExternalImage;
      e && (T(e.url), A(e.mediaToken), C("Library Image"), xe());
    }
  }, [l, $e, he, qe, xe]), n.useEffect(() => {
    const e = () => Ge(window.innerHeight);
    return window.addEventListener("resize", e), () => window.removeEventListener("resize", e);
  }, []), n.useEffect(() => {
    const e = pe.current;
    if (!e || typeof ResizeObserver > "u") return;
    const a = () => Ae(e.offsetHeight);
    a();
    const s = new ResizeObserver(() => a());
    return s.observe(e), () => s.disconnect();
  }, []), n.useEffect(() => {
    E.current && (E.current.style.height = "auto", E.current.style.height = `${E.current.scrollHeight}px`), w.current && (w.current.style.height = "auto", w.current.style.height = `${w.current.scrollHeight}px`);
  });
  const be = async (e) => {
    if (!e || e.length === 0) return;
    const a = e[0];
    if (!a.type.startsWith("image/")) return;
    C(a.name), A(null), ce(true);
    const s = new FileReader();
    s.onload = (i) => {
      var _a;
      const o = (_a = i.target) == null ? void 0 : _a.result;
      T(o);
    }, s.readAsDataURL(a);
    try {
      const i = new Ie(), o = re(), r = await i.UploadImage({ blob: a, fileName: a.name, uuid: o });
      if (!r.success || !r.data) throw new Error("Failed to upload image");
      A(r.data);
    } catch {
      N.error("Failed to upload image"), T(null), C(null);
    } finally {
      ce(false);
    }
  }, Xe = (e) => {
    be(e.target.files), e.target.value = "";
  }, Ze = (e) => {
    var _a;
    e.preventDefault(), e.stopPropagation(), I(false), be((_a = e.dataTransfer) == null ? void 0 : _a.files);
  }, K = () => {
    L(true);
  }, we = async (e) => {
    const a = k - c.length, s = e.filter((i) => i.type.startsWith("image/")).slice(0, a);
    await Promise.all(s.map(async (i) => {
      const o = B(), r = await new Promise((p) => {
        const b = new FileReader();
        b.onload = (V) => {
          var _a;
          return p((_a = V.target) == null ? void 0 : _a.result);
        }, b.readAsDataURL(i);
      });
      v((p) => [...p, { id: o, preview: r, mediaToken: null, name: i.name, isUploading: true }]);
      try {
        const b = await new Ie().UploadImage({ blob: i, fileName: i.name, uuid: re() });
        if (!b.success || !b.data) throw new Error("Upload failed");
        v((V) => V.map((X) => X.id === o ? { ...X, mediaToken: b.data, isUploading: false } : X));
      } catch {
        N.error(`Failed to upload ${i.name}`), v((p) => p.filter((b) => b.id !== o));
      }
    }));
  }, Qe = (e) => {
    v((a) => a.filter((s) => s.id !== e));
  }, Ye = (e) => {
    z((a) => {
      if (a.includes(e)) return a.filter((s) => s !== e);
      if (l === "world") {
        const s = k - c.length;
        return a.length >= s ? a : [...a, e];
      }
      return [e];
    });
  }, et = async (e) => {
    if (l === "world") {
      const s = k - c.length, i = e.slice(0, s).filter((o) => o.fullImage).map((o) => ({ id: B(), preview: o.fullImage, mediaToken: o.id, name: o.label || "Library Image", isUploading: false }));
      v((o) => [...o, ...i]), L(false), z([]);
      return;
    }
    const a = e[0];
    if (!a || !a.fullImage) {
      N.error("No image selected");
      return;
    }
    h || (L(false), z([]), C(a.label || "Library Image"), T(a.fullImage), A(a.id));
  }, tt = async () => {
    var _a, _b, _c, _d;
    if (O) return;
    if (l === "world") {
      if (c.filter((s) => s.mediaToken && !s.isUploading).map((s) => s.mediaToken).length === 0) return;
    } else if (h || m === "image" && !M || m === "text" && S.trim().length <= 3) return;
    ie(true);
    const e = B();
    try {
      if (l === "world") {
        const a = c.filter((o) => o.mediaToken && !o.isUploading).map((o) => o.mediaToken), s = _.trim() || `${c.length} image${c.length !== 1 ? "s" : ""}`, i = (_a = c[0]) == null ? void 0 : _a.preview;
        Fe("image", s, i, e), J(e), (_c = window.__storeTaskEnqueueMeta) == null ? void 0 : _c.call(window, { prompt: _.trim() || void 0, refImageUrls: c.map((o) => o.preview).filter(Boolean), modelType: (R == null ? void 0 : R.tauriId) || ((_b = Q[0]) == null ? void 0 : _b.tauriId) || String(R ?? Q[0]), timestamp: Date.now() }), await _t({ reference_image_media_tokens: a, prompt: _.trim() || void 0, model: (R ?? Q[0]).tauriId, provider: Pe, frontend_caller: "mini_app", frontend_subscriber_id: e });
      } else {
        const a = S.trim(), s = H || void 0;
        Oe(m, m === "text" ? a : Me || "Generated Model", s, false, e), J(e), (_d = window.__storeTaskEnqueueMeta) == null ? void 0 : _d.call(window, { prompt: a || void 0, refImageUrls: s ? [s] : void 0, modelType: (W == null ? void 0 : W.tauriId) || ne, timestamp: Date.now() }), await Tt({ prompt: a || void 0, reference_image_media_tokens: m === "image" && M ? [M] : void 0, model: (W == null ? void 0 : W.tauriId) ?? ne, frontend_caller: "mini_app", frontend_subscriber_id: e }), m === "text" && le("");
      }
    } catch (a) {
      const s = Ct(a, "An unexpected error occurred");
      N.error(`Failed to generate 3D model: ${s}`), l === "world" ? We(e) : Le(e);
    } finally {
      ie(false);
    }
  }, at = n.useMemo(() => O ? false : l === "world" ? c.some((e) => e.mediaToken && !e.isUploading) : h ? false : m === "image" ? !!M : m === "text" ? S.trim().length > 3 : true, [l, m, M, S, O, h, c]), d = U.length > 0, rt = d, ve = fe + 24, st = ge / 2 - fe / 2 + 80, ot = ge - ve, nt = rt ? Math.max(0, ot) : Math.max(0, st), lt = gt({ top: nt, config: { tension: 200, friction: 28, mass: 1.1 } }), it = () => t.jsx(Y, { interactive: true, position: "top", delay: 100, zIndex: 50, content: t.jsxs("div", { className: "flex flex-col gap-1.5 text-left", children: [t.jsx(g, { variant: "primary", icon: te, onClick: () => {
    var _a;
    return (_a = P.current) == null ? void 0 : _a.click();
  }, className: "w-full", children: "Upload image" }), t.jsx(g, { variant: "action", icon: ae, onClick: K, className: "w-full", children: "Pick from library" })] }), children: t.jsxs("div", { role: "button", tabIndex: 0, className: u("flex flex-col items-center justify-center border border-dashed border-white/20 bg-white/[0.015] text-center text-xs transition-all hover:border-white/40 hover:bg-white/5 focus:border-white/60 focus:outline-none", d ? "aspect-square w-24" : "aspect-square w-48", de && "border-white/60 bg-white/5"), onDragEnter: (e) => {
    e.preventDefault(), e.stopPropagation(), I(true);
  }, onDragOver: (e) => {
    e.preventDefault(), e.stopPropagation();
  }, onDragLeave: (e) => {
    e.preventDefault(), e.stopPropagation(), e.currentTarget.contains(e.relatedTarget) || I(false);
  }, onDrop: Ze, onClick: () => {
    var _a;
    return (_a = P.current) == null ? void 0 : _a.click();
  }, onKeyDown: (e) => {
    var _a;
    (e.key === "Enter" || e.key === " ") && (e.preventDefault(), (_a = P.current) == null ? void 0 : _a.click());
  }, children: [t.jsx(ee, { className: u("text-base-fg opacity-80", d ? "text-2xl" : "text-4xl") }), !d && t.jsx("span", { className: "mt-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: "Add Image" })] }) }), ct = () => t.jsx("div", { className: "flex justify-center", children: H ? t.jsxs("div", { role: "button", tabIndex: 0, onKeyDown: De, className: u("group relative cursor-pointer overflow-hidden border border-white/30 bg-black/30 transition-all hover:border-white/60", d ? "aspect-square w-24" : "aspect-square w-48"), onClick: () => {
    var _a;
    return !h && ((_a = P.current) == null ? void 0 : _a.click());
  }, children: [t.jsx("img", { src: H, alt: "Reference", className: u("h-full w-full object-cover transition-opacity", h && "opacity-50") }), h && t.jsx("div", { className: "absolute inset-0 flex items-center justify-center", children: t.jsx("div", { className: "h-8 w-8 animate-spin rounded-full border-[3px] border-white/30 border-t-white" }) }), !h && t.jsx("button", { type: "button", className: "absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-[3px] bg-black/60 text-white opacity-0 transition-all hover:bg-black group-hover:opacity-100", onClick: (e) => {
    e.stopPropagation(), T(null), C(null), A(null);
  }, children: t.jsx(Z, { className: "text-xs" }) })] }) : it() }), dt = `image-to-3d-${l}-prompt`, ut = () => t.jsx("div", { children: t.jsx("textarea", { ref: E, id: dt, rows: 1, className: "text-md max-h-[5.5em] w-full resize-none overflow-y-auto rounded-[3px] bg-transparent pr-2 pt-1 text-base-fg placeholder-base-fg/60 focus:outline-none", value: S, placeholder: "Describe any object you want to generate from scratch...", onChange: (e) => le(e.target.value) }) }), mt = () => {
    const e = c.length < k;
    if (!(c.length > 0)) return t.jsxs("div", { className: "space-y-5", children: [t.jsx("div", { className: "flex justify-center", children: t.jsx(Y, { interactive: true, position: "top", delay: 100, zIndex: 50, content: t.jsxs("div", { className: "flex flex-col gap-1.5 text-left", children: [t.jsx(g, { variant: "primary", icon: te, onClick: () => {
      var _a;
      return (_a = D.current) == null ? void 0 : _a.click();
    }, className: "w-full", children: "Upload images" }), t.jsx(g, { variant: "action", icon: ae, onClick: K, className: "w-full", children: "Pick from library" })] }), children: t.jsxs("div", { role: "button", tabIndex: 0, className: u("flex h-32 w-32 flex-col items-center justify-center border border-dashed border-white/20 bg-white/[0.015] transition-all hover:border-white/40 hover:bg-white/5 focus:border-white/60 focus:outline-none", de && "border-white/60 bg-white/5"), onDragEnter: (r) => {
      r.preventDefault(), r.stopPropagation(), I(true);
    }, onDragOver: (r) => {
      r.preventDefault(), r.stopPropagation();
    }, onDragLeave: (r) => {
      r.preventDefault(), r.stopPropagation(), r.currentTarget.contains(r.relatedTarget) || I(false);
    }, onDrop: (r) => {
      var _a;
      r.preventDefault(), r.stopPropagation(), I(false), ((_a = r.dataTransfer) == null ? void 0 : _a.files) && we(Array.from(r.dataTransfer.files).filter((p) => p.type.startsWith("image/")));
    }, onClick: () => {
      var _a;
      return (_a = D.current) == null ? void 0 : _a.click();
    }, onKeyDown: (r) => {
      var _a;
      (r.key === "Enter" || r.key === " ") && (r.preventDefault(), (_a = D.current) == null ? void 0 : _a.click());
    }, children: [t.jsx(ee, { className: "text-3xl text-base-fg opacity-80" }), t.jsx("span", { className: "mt-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: "Add Images" })] }) }) }), t.jsx("textarea", { ref: w, rows: 2, className: "w-full resize-none overflow-y-auto rounded-[3px] border border-white/15 bg-ui-controls px-3 py-2.5 text-base text-base-fg placeholder-base-fg/60 transition-colors focus:border-white/60 focus:outline-none", style: { maxHeight: "5em" }, value: _, placeholder: "Describe your 3D world (optional)...", onChange: (r) => $(r.target.value) })] });
    const s = (r) => t.jsxs("div", { role: "button", tabIndex: 0, onKeyDown: De, className: u("group relative aspect-square overflow-hidden rounded-[3px] border border-white/30 bg-black/30 transition-all", d ? "w-10" : "w-auto", r.isUploading ? "cursor-default" : "cursor-pointer hover:cursor-zoom-in hover:border-white/80"), onClick: () => !r.isUploading && q(r.preview), children: [t.jsx("img", { src: r.preview, alt: r.name, className: u("h-full w-full object-cover", r.isUploading && "opacity-50 blur-sm") }), r.isUploading && t.jsx("div", { className: "absolute inset-0 flex items-center justify-center bg-black/20", children: t.jsx("div", { className: "h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" }) }), !r.isUploading && t.jsx("button", { type: "button", className: "absolute right-[2px] top-[2px] flex h-4 w-4 cursor-pointer items-center justify-center rounded-[3px] bg-black/60 text-white opacity-0 transition-colors hover:bg-red/70 group-hover:opacity-100", onClick: (p) => {
      p.stopPropagation(), Qe(r.id);
    }, children: t.jsx(Z, { className: "h-2 w-2" }) })] }, r.id), i = e && t.jsx(Y, { interactive: true, position: "top", delay: 100, zIndex: 50, content: t.jsxs("div", { className: "flex flex-col gap-1.5 text-left", children: [t.jsx(g, { variant: "primary", icon: te, onClick: () => {
      var _a;
      return (_a = D.current) == null ? void 0 : _a.click();
    }, className: "w-full", children: "Upload images" }), t.jsx(g, { variant: "action", icon: ae, onClick: K, className: "w-full", children: "Pick from library" })] }), children: t.jsx(g, { variant: "action", className: u("aspect-square overflow-hidden rounded-[3px] border border-dashed border-black/15 bg-white/5 transition-all hover:border-white/40 hover:bg-white/10 dark:border-white/25", d ? "w-10" : "w-14"), onClick: () => {
      var _a;
      return (_a = D.current) == null ? void 0 : _a.click();
    }, children: t.jsx(ee, { className: u("text-base-fg opacity-80", d ? "text-lg" : "text-2xl") }) }) }), o = t.jsxs("div", { className: "flex items-center justify-center gap-2 font-mono text-[11px] tabular-nums text-base-fg/40", children: [t.jsxs("span", { children: [c.length, "/", k, " images"] }), t.jsx("button", { type: "button", className: "text-base-fg/40 underline transition-colors hover:text-base-fg/70", onClick: () => v([]), children: "Clear all" })] });
    return d ? t.jsxs("div", { className: "space-y-2", children: [t.jsxs("div", { className: "flex items-stretch gap-3", children: [t.jsxs("div", { className: "flex shrink-0 flex-wrap items-center gap-1.5", style: { maxWidth: "234px" }, children: [c.map(s), i] }), t.jsx("textarea", { ref: w, rows: 1, className: "flex-1 resize-none overflow-y-auto rounded-[3px] border border-white/15 bg-ui-controls px-3 py-2 text-sm text-base-fg placeholder-base-fg/60 transition-colors focus:border-white/60 focus:outline-none", value: _, placeholder: "Describe world (optional)...", onChange: (r) => $(r.target.value) })] }), o] }) : t.jsxs("div", { className: "space-y-3", children: [t.jsxs("div", { className: "mx-auto grid max-w-[350px] grid-cols-5 place-items-center gap-2", children: [c.map(s), i] }), o, t.jsx("textarea", { ref: w, rows: 2, className: "w-full resize-none overflow-y-auto rounded-[3px] border border-white/15 bg-ui-controls px-3 py-2.5 text-base text-base-fg placeholder-base-fg/60 transition-colors focus:border-white/60 focus:outline-none", style: { maxHeight: "5em" }, value: _, placeholder: "Describe your 3D world (optional)...", onChange: (r) => $(r.target.value) })] });
  }, pt = () => l === "world" ? mt() : m === "text" ? ut() : ct(), x = U.find((e) => e.id === me) || U[0];
  return t.jsxs("div", { className: "flex h-[calc(100vh-56px)] w-full bg-ui-background text-base-fg", children: [oe && !d && t.jsxs(t.Fragment, { children: [t.jsx("div", { className: "pointer-events-none fixed inset-0 z-[1] overflow-hidden bg-[radial-gradient(50%_50%_at_50%_50%,_transparent_49%,_rgb(var(--st-controls-rgb)_/_var(--st-gallery-vignette-alpha))_100%)]" }), t.jsx("div", { className: "fixed inset-0 z-0 overflow-hidden", children: t.jsx("div", { className: "h-full w-full opacity-30 transition-opacity duration-1000", style: { backgroundImage: `linear-gradient(0deg, rgb(var(--st-photo-tint-rgb) / var(--st-photo-tint-alpha)), rgb(var(--st-photo-tint-rgb) / var(--st-photo-tint-alpha))), url(${oe})`, backgroundRepeat: "no-repeat", backgroundSize: "cover", backgroundPosition: "center", filter: "grayscale(var(--st-photo-grayscale))" } }) })] }), t.jsxs("div", { className: "relative z-10 h-full w-full p-8", children: [!d && t.jsx("div", { className: "pointer-events-none absolute left-0 top-[calc(50%-280px)] flex w-full justify-center", children: t.jsx(Ut, { title: f, subtitle: se, className: "py-8 sm:py-8" }) }), d && t.jsxs("div", { className: u("mx-auto grid h-full w-full grid-cols-[1fr_300px] gap-4 overflow-hidden pb-10", "max-w-[1600px]"), style: { height: `calc(100vh - ${ve + 80}px)` }, children: [t.jsxs("div", { className: "relative h-full overflow-hidden border border-ui-panel-border bg-ui-panel", children: [t.jsx(ht, { modelUrl: x == null ? void 0 : x.modelUrl, previewUrl: x == null ? void 0 : x.previewUrl, isActive: true, className: "h-full" }, x == null ? void 0 : x.id), (x == null ? void 0 : x.modelUrl) && (x == null ? void 0 : x.mediaToken) && t.jsxs("div", { className: "absolute right-4 top-4 z-10 flex gap-2", children: [t.jsx(g, { variant: "primary", className: "min-w-[120px]", onClick: () => {
    xt.getState().setActiveTab("3D"), setTimeout(() => {
      const e = { type: St.OBJECT, media_id: x.mediaToken, name: x.note || "3D Object" }, a = Et();
      a ? (Pt(a, e), N.success("Added to 3D scene")) : N.error("3D editor isn't ready yet");
    }, 500);
  }, children: "Open in 3D Editor" }), t.jsx(g, { variant: "action", icon: Ne, onClick: () => {
    N.promise(ke(x.modelUrl), { loading: "Downloading GLB...", success: "Downloaded GLB file", error: "Failed to download file" });
  }, children: "GLB" })] })] }), t.jsxs("div", { className: "flex h-full flex-col overflow-hidden border border-ui-panel-border bg-ui-panel", children: [t.jsxs("div", { className: "flex items-center justify-between border-b border-ui-panel-border px-4 py-3", children: [t.jsx("h3", { className: "font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: "History" }), U.length > 0 && t.jsx("button", { onClick: Je, className: "rounded-[3px] border border-red/40 bg-red/10 px-3 py-1 text-xs text-white/70 transition-colors hover:bg-red/20", children: "Clear Session" })] }), t.jsx("div", { className: "flex-1 overflow-y-auto p-3", children: t.jsx("div", { className: "space-y-3", children: U.map((e) => {
    const a = e.status === "pending", s = me === e.id;
    return t.jsxs("button", { onClick: () => J(e.id), className: u("group flex w-full items-center gap-3 rounded-none border p-2 text-left transition-all hover:bg-white/5", s ? "border-white bg-white/10" : "border-white/10 bg-transparent hover:border-white/30"), children: [t.jsxs("div", { className: "relative aspect-square h-14 w-14 shrink-0 overflow-hidden border border-white/10 bg-black/30", children: [e.previewUrl ? t.jsx("img", { src: e.previewUrl, alt: "thumb", className: u("h-full w-full object-cover transition-opacity", a && "opacity-40") }) : t.jsx("div", { className: "flex h-full w-full items-center justify-center text-base-fg/25", children: t.jsx(Ne, { className: "text-lg" }) }), a && t.jsx("div", { className: "absolute inset-0 flex items-center justify-center bg-black/30", children: t.jsx("div", { className: "h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" }) })] }), t.jsxs("div", { className: "min-w-0 flex-1 py-0.5", children: [t.jsx("div", { className: "truncate text-sm font-medium text-base-fg/90", children: e.note || "Generated Model" }), t.jsx("div", { className: "mt-1 flex items-center gap-1.5 text-xs", children: a ? t.jsx("span", { className: "text-base-fg/55", children: "Generating\u2026" }) : t.jsx("span", { className: "font-mono tabular-nums text-base-fg/45", children: Mt(e.timestamp) }) })] })] }, e.id);
  }) }) })] })] }), t.jsx(bt.div, { className: u("fixed left-1/2 z-20 w-full -translate-x-1/2", l === "world" ? d ? "max-w-2xl" : "max-w-lg" : "max-w-md"), style: lt, children: t.jsxs("div", { ref: pe, children: [t.jsxs("div", { className: u("glass w-full", d ? "p-3" : "p-5"), children: [t.jsx("div", { className: d ? "space-y-3" : "space-y-5", children: pt() }), t.jsxs("div", { className: u("flex items-center justify-between gap-2.5", "mt-3"), children: [t.jsx(wt, { variant: "embedded", items: l === "world" ? vt : yt, page: l === "world" ? G : F }), t.jsx(jt, { variant: "primary", icon: void 0, disabled: !at, onClick: tt, loading: O, credits: l === "world" ? Ee : Ue, children: `Generate ${l === "object" ? "Object" : "World"}` })] })] }), _e.length > 1 && t.jsx("div", { className: "mt-6 flex justify-center", children: t.jsx(Nt, { tabs: _e, activeTab: m, onTabChange: (e) => Se(e), className: "w-fit", indicatorClassName: "bg-white/15" }) })] }) }), t.jsxs("div", { className: "absolute bottom-4 right-4 z-20 flex items-center gap-2", children: [t.jsx(kt, { modelPage: l === "world" ? G : F }), t.jsx(It, {})] })] }), t.jsx("input", { ref: P, type: "file", accept: "image/*", className: "hidden", onChange: Xe }), t.jsx("input", { ref: D, type: "file", accept: "image/*", multiple: true, className: "hidden", onChange: (e) => {
    e.target.files && we(Array.from(e.target.files)), e.target.value = "";
  } }), t.jsx(Dt, { isOpen: Ke, onClose: () => {
    L(false), z([]);
  }, mode: "select", selectedItemIds: Ve, onSelectItem: Ye, maxSelections: l === "world" ? k - c.length : 1, onUseSelected: et, onDownloadClicked: ke, forceFilter: "image" }), ue && t.jsxs("div", { role: "presentation", className: "fixed inset-0 z-50 flex items-center justify-center bg-black/90", onClick: () => q(null), children: [t.jsx("button", { type: "button", className: "absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-[3px] border border-white/15 bg-black/60 text-white transition-colors hover:border-white/30 hover:bg-black", onClick: () => q(null), children: t.jsx(Z, { className: "h-4 w-4" }) }), t.jsx("img", { src: ue, alt: "Preview", className: "max-h-[80vh] max-w-[80vw] border border-white/15 object-contain", onClick: (e) => e.stopPropagation() })] })] });
};
export {
  Lt as I
};
