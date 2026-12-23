import { ao as $e, a3 as Me, bV as Pe, v as T, bW as Oe, j as e, t as v, r as c, D as G, bO as Fe, bP as Le, aU as pe, bX as Ae, au as Y, bI as Ee, b0 as Be, bY as Ve, bZ as U, a$ as De, b_ as Ge, T as D, P as ae, b5 as Xe, bz as me, l as ze, bu as He, az as We, b4 as J, b3 as Je, x as B, a0 as qe, a8 as Ye } from "./index-C4T1erXk.js";
import { C as Ke } from "./CreateEmptyState-Ep9-kd50.js";
/**
* @license lucide-react v0.512.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const Ze = [["path", { d: "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7", key: "1m0v6g" }], ["path", { d: "M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z", key: "ohrbg2" }]], Qe = $e("square-pen", Ze), le = ["480p", "720p", "1080p"], ne = "720p", ie = 15, V = [{ id: "beeble_switchx", label: "Beeble SwitchX", description: "Relight, change location, swap objects." }], ce = "beeble_switchx", p = Me()(Pe((t, i) => ({ subTab: "showcase", selectedShowcaseId: null, selectedModelId: ce, prompt: "", resolution: ne, history: [], setSubTab: (s) => t({ subTab: s }), setSelectedShowcaseId: (s) => t({ selectedShowcaseId: s }), setSelectedModelId: (s) => t({ selectedModelId: s }), setSource: (s) => t({ source: s }), setMask: (s) => t({ mask: s }), setReference: (s) => t({ reference: s }), setPrompt: (s) => t({ prompt: s }), setResolution: (s) => t({ resolution: s }), loadFromShowcase: (s) => {
  t({ prompt: s.prompt, resolution: s.resolution, source: s.source, mask: s.mask, reference: s.reference });
}, startResult: () => {
  const { prompt: s, resolution: a, source: l, mask: n, reference: d } = i(), f = T(), b = { id: f, status: "pending", prompt: s, resolution: a, source: l, mask: n, reference: d, createdAt: Date.now() };
  return t((h) => ({ history: [b, ...h.history], subTab: "history" })), f;
}, attachJobToken: (s, a) => {
  t((l) => ({ history: l.history.map((n) => n.id === s ? { ...n, inferenceJobToken: a } : n) }));
}, completeResult: (s, a) => {
  t((l) => ({ history: l.history.map((n) => n.id === s ? { ...n, status: "complete", outputUrl: a } : n) }));
}, failResult: (s, a) => {
  t((l) => ({ history: l.history.map((n) => n.id === s ? { ...n, status: "failed", failureReason: a } : n) }));
}, dismissResult: (s) => {
  t((a) => ({ history: a.history.filter((l) => l.id !== s) }));
}, seedFromSession: (s) => {
  t((a) => s.inferenceJobToken && a.history.some((l) => l.inferenceJobToken === s.inferenceJobToken) ? a : { history: [s, ...a.history] });
}, updateMediaForResult: (s, a) => {
  t((l) => ({ history: l.history.map((n) => {
    if (n.id !== s) return n;
    const d = { ...n }, f = (b) => !!b && b.startsWith("blob:");
    return a.source && (!n.source || f(n.source.url)) && (d.source = a.source), a.reference && (!n.reference || f(n.reference.url)) && (d.reference = a.reference), typeof a.prompt == "string" && a.prompt.length > 0 && (!n.prompt || n.prompt.length === 0) && (d.prompt = a.prompt), d;
  }) }));
}, reset: () => t({ source: void 0, mask: void 0, reference: void 0, prompt: "", resolution: ne, history: [], subTab: "showcase", selectedShowcaseId: null, selectedModelId: ce }) }), { name: "artcraft-vfx-store", partialize: (t) => ({ history: t.history, prompt: t.prompt, resolution: t.resolution, selectedModelId: t.selectedModelId }) })), he = "vfx_not_yet_available", es = "/v1/generate/video/edit/beeble_switchx";
async function ss(t) {
  try {
    const i = Oe.getInstance().pathToFullUrl(es), s = await fetch(i, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(t) });
    if (s.status === 404 || s.status === 501) return { success: false, error_code: s.status, error_code_str: he, error_message: "Background change backend is not yet available." };
    const a = await s.json().catch(() => null);
    return a || { success: false, error_code: s.status, error_code_str: "unknown_response", error_message: "Server returned an unparseable response." };
  } catch (i) {
    return { success: false, error_code_str: "network_error", error_message: i instanceof Error ? i.message : String(i) };
  }
}
function ts() {
  return T();
}
const R = [{ id: "showcase-change-location", title: "Change Location", description: "Transport your subject to any location imaginable.", prompt: "A man with curly hair wearing a grey leather jacket sitting in a luxurious private jet cabin, warm afternoon light streaming through the window.", resolution: "720p", source: { url: "/resources/vfx/showcase/change-location-source.mp4", mediaToken: "showcase_src_change_location" }, mask: { url: "/resources/vfx/showcase/change-location-mask.png", mediaToken: "showcase_mask_change_location" }, reference: { url: "/resources/vfx/showcase/change-location-reference.jpg", mediaToken: "showcase_ref_change_location" }, outputUrl: "/resources/vfx/showcase/change-location-output.mp4", thumbnailUrl: "/resources/vfx/showcase/change-location-thumb.jpg" }, { id: "showcase-relight", title: "Relight", description: "Match your subject's lighting to any reference.", prompt: "Cinematic golden-hour rim light, soft warm fill, shallow depth of field.", resolution: "720p", source: { url: "/resources/vfx/showcase/relight-source.mp4", mediaToken: "showcase_src_relight" }, reference: { url: "/resources/vfx/showcase/relight-reference.jpg", mediaToken: "showcase_ref_relight" }, outputUrl: "/resources/vfx/showcase/relight-output.mp4", thumbnailUrl: "/resources/vfx/showcase/relight-thumb.jpg" }, { id: "showcase-time-shift", title: "Time Shift", description: "Move the same shot from day to night, or season to season.", prompt: "Same composition, shifted to twilight blue hour with city lights coming on in the background.", resolution: "720p", source: { url: "/resources/vfx/showcase/time-shift-source.mp4", mediaToken: "showcase_src_time_shift" }, reference: { url: "/resources/vfx/showcase/time-shift-reference.jpg", mediaToken: "showcase_ref_time_shift" }, outputUrl: "/resources/vfx/showcase/time-shift-output.mp4", thumbnailUrl: "/resources/vfx/showcase/time-shift-thumb.jpg" }, { id: "showcase-object-swap", title: "Object Swap", description: "Swap props and wardrobe while preserving motion.", prompt: "Replace the coffee cup with a glass of red wine, keep the hand pose and motion identical.", resolution: "720p", source: { url: "/resources/vfx/showcase/object-swap-source.mp4", mediaToken: "showcase_src_object_swap" }, reference: { url: "/resources/vfx/showcase/object-swap-reference.jpg", mediaToken: "showcase_ref_object_swap" }, outputUrl: "/resources/vfx/showcase/object-swap-output.mp4", thumbnailUrl: "/resources/vfx/showcase/object-swap-thumb.jpg" }], os = [{ id: "history", label: "History" }, { id: "showcase", label: "Showcase" }], rs = ({ activeTab: t, onChange: i, className: s }) => e.jsx("div", { className: v("flex shrink-0 items-center justify-center gap-1 border-b border-white/10 bg-white/[0.04] px-6 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]", s), children: os.map((a) => e.jsx("button", { onClick: () => i(a.id), className: v("rounded-md px-3 py-1.5 text-sm font-medium uppercase tracking-wider transition-colors", t === a.id ? "bg-white/10 text-white" : "text-white/50 hover:bg-white/5 hover:text-white/80"), children: a.label }, a.id)) }), as = ({ entries: t, activeId: i, onSelect: s, className: a }) => {
  const l = Math.max(0, t.findIndex((h) => h.id === i)), n = l > 0, d = l < t.length - 1, f = c.useCallback(() => {
    n && s(t[l - 1].id);
  }, [n, t, l, s]), b = c.useCallback(() => {
    d && s(t[l + 1].id);
  }, [d, t, l, s]);
  return e.jsxs("div", { className: v("mx-auto flex w-fit max-w-full items-center gap-2 rounded-full backdrop-blur mb-2", a), children: [e.jsx(de, { direction: "prev", disabled: !n, onClick: f }), e.jsx("div", { className: "flex items-center gap-2", children: t.map((h) => {
    const u = h.id === i;
    return e.jsxs("button", { type: "button", onClick: () => s(h.id), title: h.title, "aria-label": h.title, "aria-pressed": u, className: v("relative h-10 overflow-hidden border-2 transition-all duration-200 ease-out", u ? "w-20 rounded-full border-white/80" : "w-10 rounded-full border-white/15 opacity-70 hover:opacity-100"), children: [e.jsx("img", { src: h.thumbnailUrl, alt: "", className: "h-full w-full object-cover" }), !u && e.jsx("span", { className: "absolute inset-0 bg-black/20 transition-opacity hover:bg-black/0" })] }, h.id);
  }) }), e.jsx(de, { direction: "next", disabled: !d, onClick: b })] });
}, de = ({ direction: t, disabled: i, onClick: s }) => e.jsx("button", { type: "button", onClick: s, disabled: i, "aria-label": t === "prev" ? "Previous showcase" : "Next showcase", className: v("flex h-7 w-7 items-center justify-center rounded-full text-white/60 transition-colors", i ? "cursor-not-allowed opacity-30" : "hover:bg-white/10 hover:text-white"), children: e.jsx(G, { icon: t === "prev" ? Fe : Le, className: "h-3 w-3" }) }), fe = ({ data: t, onTryThis: i, onDismiss: s, className: a, panelGlassClassName: l = "bg-white/5 ring-1 ring-white/10 backdrop-blur-sm", promptTextClassName: n = "text-white/85 line-clamp-2", promptLabelClassName: d = "text-white/50", tryButtonClassName: f = "border-primary/40 bg-primary/15 text-white hover:bg-primary/25" }) => e.jsxs("div", { className: v("mx-auto grid w-[min(1000px,calc(100vw-48px))] grid-cols-[1fr_18%] items-start gap-3", a), children: [e.jsxs("div", { className: "relative aspect-video w-full overflow-hidden rounded-xl bg-black ring-1 ring-white/10", children: [t.status === "complete" && t.outputUrl ? e.jsx("video", { src: t.outputUrl, controls: true, playsInline: true, className: "h-full w-full object-contain" }) : t.status === "pending" ? e.jsxs("div", { className: "flex h-full w-full flex-col items-center justify-center gap-3 text-white/70", children: [e.jsx(pe, { className: "h-8 w-8 animate-spin" }), e.jsx("span", { className: "text-sm", children: "Generating background change..." })] }) : t.status === "failed" ? e.jsxs("div", { className: "flex h-full w-full flex-col items-center justify-center gap-3 px-4 text-center text-red-300", children: [e.jsx(Ae, { className: "h-8 w-8" }), e.jsx("span", { className: "text-sm", children: t.failureReason || "Generation failed" }), s && e.jsxs("button", { onClick: s, className: "mt-1 flex items-center gap-1.5 rounded-md bg-white/5 px-3 py-1.5 text-xs text-white/60 transition-colors hover:bg-white/10 hover:text-white/80", children: [e.jsx(Y, {}), "Dismiss"] })] }) : null, t.title && t.status === "complete" && e.jsx("div", { className: "absolute left-3 top-3 rounded-md bg-black/60 px-2 py-1 text-xs font-medium uppercase tracking-wider text-white/80 backdrop-blur-sm", children: "Output" })] }), e.jsxs("aside", { className: "flex min-w-0 flex-col gap-2", children: [t.source && e.jsx(q, { label: "Source", url: t.source.url, isVideo: true }), t.mask && e.jsx(q, { label: "Alpha", url: t.mask.url }), t.reference && e.jsx(q, { label: "Reference", url: t.reference.url }), t.prompt && t.prompt.trim().length > 0 && e.jsxs("div", { className: v("group relative max-h-44 min-h-0 overflow-y-auto rounded-lg px-3 py-2 text-xs", l, n), children: [e.jsxs("div", { className: v("mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider", d), children: [e.jsx("span", { children: "Prompt" }), e.jsx(ls, { text: t.prompt })] }), e.jsx("div", { className: "leading-relaxed", children: t.prompt })] }), i && e.jsxs("button", { onClick: i, className: v("flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors", f), children: [e.jsx(Ee, { className: "h-3 w-3" }), "Try this"] })] })] }), ls = ({ text: t }) => {
  const [i, s] = c.useState(false), a = async () => {
    try {
      await navigator.clipboard.writeText(t), s(true), setTimeout(() => s(false), 1500);
    } catch {
    }
  };
  return e.jsxs("button", { type: "button", onClick: a, className: "flex items-center gap-1 text-[10px] font-medium normal-case tracking-normal text-white/60 transition-colors hover:text-white", children: [e.jsx(G, { icon: i ? Be : Ve, className: "h-2.5 w-2.5" }), e.jsx("span", { children: i ? "Copied!" : "Copy" })] });
}, q = ({ label: t, url: i, isVideo: s }) => e.jsxs("div", { className: "relative aspect-video w-full overflow-hidden rounded-lg bg-black/40 ring-1 ring-white/10", children: [s ? e.jsx("video", { src: i, muted: true, loop: true, autoPlay: true, playsInline: true, className: "h-full w-full object-cover" }) : e.jsx("img", { src: i, alt: t, className: "h-full w-full object-cover" }), e.jsx("span", { className: "absolute left-2 top-2 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/80 backdrop-blur-sm", children: t })] }), ns = [["/", "\\", "/", "/", "\\", "/"], ["\\", "/", "/", "\\", "\\", "/"], ["/", "/", "\\", "/", "/", "\\"], ["\\", "/", "/", "\\", "/", "/"]], is = ({ className: t, intensity: i = 1 }) => {
  const s = `rgba(255,255,255,${0.036 * i})`, a = `rgba(255,255,255,${95e-4 * i})`, l = `rgba(255,255,255,${0.16 * i})`, n = `rgba(255,255,255,${0.065 * i})`;
  return e.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 1200 800", preserveAspectRatio: "xMidYMid slice", className: t, children: [ns.flatMap((d, f) => d.map((b, h) => {
    const u = h * 200, m = f * 200, w = b === "/", y = w ? `${u},${m} ${u + 200},${m} ${u},${m + 200}` : `${u},${m} ${u + 200},${m} ${u + 200},${m + 200}`, j = w ? `${u + 200},${m} ${u + 200},${m + 200} ${u},${m + 200}` : `${u},${m} ${u + 200},${m + 200} ${u},${m + 200}`, k = w ? `M${u},${m + 200}L${u + 200},${m}` : `M${u},${m}L${u + 200},${m + 200}`;
    return e.jsxs("g", { children: [e.jsx("polygon", { points: y, fill: s }), e.jsx("polygon", { points: j, fill: a }), e.jsx("path", { d: k, stroke: l, strokeWidth: "0.6", fill: "none" })] }, `${f}-${h}`);
  })), [1, 2, 3].map((d) => e.jsx("line", { x1: "0", y1: d * 200, x2: "1200", y2: d * 200, stroke: n, strokeWidth: "0.5" }, `h${d}`)), [1, 2, 3, 4, 5].map((d) => e.jsx("line", { x1: d * 200, y1: "0", x2: d * 200, y2: "800", stroke: n, strokeWidth: "0.5" }, `v${d}`))] });
}, cs = ({ onTryThis: t }) => {
  var _a;
  const i = p((n) => n.selectedShowcaseId), s = p((n) => n.setSelectedShowcaseId);
  c.useEffect(() => {
    !i && R.length > 0 && s(R[0].id);
  }, [i, s]);
  const a = i ?? ((_a = R[0]) == null ? void 0 : _a.id) ?? "", l = R.find((n) => n.id === a) ?? R[0];
  return l ? e.jsxs("div", { className: "relative flex h-full min-h-0 flex-col overflow-y-auto px-3 sm:px-6", children: [e.jsx("div", { "aria-hidden": true, className: "pointer-events-none absolute inset-0 z-0", style: { maskImage: "radial-gradient(ellipse 60% 60% at 50% 45%, black 30%, transparent 85%)", WebkitMaskImage: "radial-gradient(ellipse 60% 60% at 50% 45%, black 30%, transparent 85%)" }, children: e.jsx(is, { intensity: 0.2, className: "absolute inset-0 h-full w-full" }) }), e.jsxs("div", { className: "relative z-10 flex min-h-full flex-col items-center [justify-content:safe_center] gap-6 py-4 pb-6", children: [e.jsx(as, { entries: R, activeId: a, onSelect: s }), e.jsxs("div", { className: "flex flex-col items-center gap-1 text-center", children: [e.jsx("h2", { className: "text-2xl font-bold text-white", children: l.title }), e.jsx("p", { className: "text-sm text-white/60", children: l.description })] }), e.jsx(fe, { data: { prompt: l.prompt, resolution: l.resolution, source: l.source, mask: l.mask, reference: l.reference, outputUrl: l.outputUrl, status: "complete", title: l.title }, onTryThis: t, className: "w-[min(960px,calc(100vw-32px),calc((100vh-440px)*1.7))] min-w-[min(320px,calc(100vw-32px))]" })] })] }) : null;
}, ds = ({ onSubmit: t, isSubmitting: i, uploadVideo: s, uploadImage: a, onError: l, containerClassName: n, hideResolution: d = false }) => {
  const f = p((o) => o.source), b = p((o) => o.mask), h = p((o) => o.reference), u = p((o) => o.prompt), m = p((o) => o.resolution), w = p((o) => o.selectedModelId), y = p((o) => o.setSource), j = p((o) => o.setMask), k = p((o) => o.setReference), $ = p((o) => o.setPrompt), O = p((o) => o.setResolution), r = p((o) => o.setSelectedModelId), S = V.find((o) => o.id === w) ?? V[0], N = c.useRef(null), I = c.useRef(null), C = c.useRef(null), K = c.useRef(null), [Z, X] = c.useState(false), [xe, be] = c.useState(false), [Q, ge] = c.useState(false), [F, z] = c.useState(false);
  c.useEffect(() => {
    F && requestAnimationFrame(() => {
      var _a;
      return (_a = K.current) == null ? void 0 : _a.focus();
    });
  }, [F]);
  const [we, L] = c.useState(false), [M, ve] = c.useState("source"), [je, A] = c.useState([]), ke = c.useCallback(async (o) => {
    var _a;
    const x = (_a = o.target.files) == null ? void 0 : _a[0];
    if (N.current && (N.current.value = ""), !x) return;
    const g = URL.createObjectURL(x);
    if (await us(g) > ie) {
      l(`Source video must be ${ie}s or shorter`), URL.revokeObjectURL(g);
      return;
    }
    X(true), await s({ title: `vfx-source-${T()}`, assetFile: x, progressCallback: (_) => {
      _.status === U.success && _.data ? (y({ id: T(), url: g, mediaToken: _.data }), X(false)) : (_.status === U.assetError || _.status === U.imageCreateError) && (l("Failed to upload source video. Use an MP4 file."), X(false), URL.revokeObjectURL(g));
    } });
  }, [y, s, l]), ee = c.useCallback(async (o, x) => {
    var _a;
    const g = (_a = o.target.files) == null ? void 0 : _a[0], H = x === "mask" ? I : C;
    if (H.current && (H.current.value = ""), !g) return;
    const _ = URL.createObjectURL(g), W = x === "mask" ? be : ge, Ue = x === "mask" ? j : k;
    W(true), await a({ title: `vfx-${x}-${T()}`, assetFile: g, progressCallback: (P) => {
      P.status === U.success && P.data ? (Ue({ id: T(), url: _, mediaToken: P.data }), W(false)) : (P.status === U.assetError || P.status === U.imageCreateError) && (l(x === "mask" ? "Failed to upload mask image." : "Failed to upload reference image."), W(false), URL.revokeObjectURL(_));
    } });
  }, [j, k, a, l]), se = c.useCallback((o) => {
    ve(o), A([]), L(true);
  }, []), ye = c.useCallback((o) => {
    A([o]);
  }, []), Ne = c.useCallback((o) => {
    const x = o[0];
    if (!x) {
      L(false);
      return;
    }
    const g = { id: T(), url: x.fullImage || x.thumbnail || "", mediaToken: x.id };
    M === "source" ? y(g) : M === "mask" ? j(g) : k(g), L(false), A([]);
  }, [M, y, j, k]), te = c.useCallback((o) => {
    var _a, _b, _c;
    o === "source" ? (_a = N.current) == null ? void 0 : _a.click() : o === "mask" ? (_b = I.current) == null ? void 0 : _b.click() : (_c = C.current) == null ? void 0 : _c.click();
  }, []), Se = le.map((o) => ({ label: o, selected: o === m, action: o })), _e = c.useCallback((o) => {
    const x = o.action ?? o.label;
    le.includes(x) && O(x);
  }, [O]), Ce = V.map((o) => ({ label: o.label, description: o.description, selected: o.id === w, action: o.id })), Re = c.useCallback((o) => {
    const x = o.action ?? "";
    V.some((g) => g.id === x) && r(x);
  }, [r]), oe = !!f && !!h && !i && !Z && !xe && !Q, E = u.trim().length > 0, re = !!f || !!b || !!h, Te = re || u.length > 0, Ie = c.useCallback(() => {
    y(void 0), j(void 0), k(void 0), $("");
  }, [y, j, k, $]);
  return e.jsxs("div", { className: "relative w-full", children: [F && e.jsx("div", { className: "absolute bottom-full left-1/2 mb-2 w-full -translate-x-1/2", children: e.jsxs("div", { className: "glass flex flex-col gap-1.5 rounded-2xl px-3 py-2 shadow-2xl sm:px-4 sm:py-3", children: [e.jsxs("div", { className: "flex items-center justify-between", children: [e.jsx("span", { className: "text-[10px] font-semibold uppercase tracking-wider text-base-fg/60", children: "Prompt (optional)" }), e.jsx("button", { type: "button", onClick: () => z(false), className: "flex h-5 w-5 items-center justify-center rounded-full text-base-fg/50 hover:bg-base-fg/10 hover:text-base-fg", "aria-label": "Close prompt", children: e.jsx(Y, { className: "h-3 w-3" }) })] }), e.jsx("textarea", { ref: K, value: u, onChange: (o) => $(o.target.value), placeholder: "Describe the new scene, lighting, or change...", rows: 3, className: "max-h-40 min-h-[3.5rem] w-full resize-none bg-transparent text-sm text-base-fg placeholder-base-fg/50 focus:outline-none", onKeyDown: (o) => {
    o.key === "Escape" ? (o.preventDefault(), z(false)) : o.key === "Enter" && !o.shiftKey && oe && (o.preventDefault(), t());
  } })] }) }), e.jsxs("div", { className: v("glass flex w-full flex-col gap-3 sm:gap-4 rounded-2xl p-3 sm:p-4 shadow-2xl", n), children: [e.jsx("input", { ref: N, type: "file", className: "hidden", accept: "video/mp4,.mp4", onChange: ke }), e.jsx("input", { ref: I, type: "file", className: "hidden", accept: "image/*", onChange: (o) => ee(o, "mask") }), e.jsx("input", { ref: C, type: "file", className: "hidden", accept: "image/*", onChange: (o) => ee(o, "reference") }), e.jsxs("div", { className: "flex items-end justify-center gap-3", children: [e.jsx(ue, { label: "Source Video", icon: De, previewUrl: f == null ? void 0 : f.url, isVideo: true, uploading: Z, onUpload: () => te("source"), onPickFromLibrary: () => se("source"), onClear: () => y(void 0), tileClassName: "h-20 aspect-video sm:h-24", required: true }), e.jsx(ue, { label: "Reference Image", icon: Ge, previewUrl: h == null ? void 0 : h.url, uploading: Q, onUpload: () => te("reference"), onPickFromLibrary: () => se("reference"), onClear: () => k(void 0), tileClassName: "h-20 aspect-video sm:h-24", required: true })] }), e.jsxs("div", { className: "flex flex-wrap items-center gap-x-2 gap-y-2", children: [e.jsx(D, { content: "Model", position: "top", closeOnClick: true, children: e.jsx(ae, { items: Ce, onSelect: Re, mode: "toggle", panelTitle: "Model", triggerIcon: e.jsx(Xe, { className: "h-3 w-3" }), triggerLabel: S.label }) }), !d && e.jsx(D, { content: "Resolution", position: "top", closeOnClick: true, children: e.jsx(ae, { items: Se, onSelect: _e, mode: "toggle", panelTitle: "Resolution", triggerLabel: m }) }), e.jsx(D, { content: E ? "Edit prompt" : "Add an optional prompt", position: "top", children: e.jsxs("button", { type: "button", onClick: () => z((o) => !o), className: v("flex items-center gap-2 rounded-lg border border-ui-controls-border bg-ui-controls px-3 py-1.5 text-sm font-medium text-base-fg shadow-sm outline-none transition-all duration-150 hover:bg-ui-controls/80 active:scale-95", F && "bg-base-fg/15", E && "border-primary/30 bg-primary/15 text-primary-300 hover:bg-primary/20"), children: [e.jsx(G, { icon: E ? Qe : me, className: "hidden h-3 w-3 sm:inline-block" }), e.jsxs("span", { className: "truncate", children: [e.jsx("span", { className: "sm:hidden", children: "Prompt" }), e.jsx("span", { className: "hidden sm:inline", children: E ? "Prompt" : "Add prompt" })] })] }) }), e.jsxs("div", { className: "ml-auto flex items-center gap-2", children: [e.jsx(ze, { onClick: Ie, disabled: !Te, confirmClear: re }), e.jsx(He, { onClick: t, disabled: !oe, loading: i, className: "border-none bg-primary px-4 text-sm text-white disabled:cursor-not-allowed disabled:opacity-50", children: "Generate" })] })] }), e.jsx(We, { isOpen: we, onClose: () => {
    L(false), A([]);
  }, mode: "select", selectedItemIds: je, onSelectItem: ye, maxSelections: 1, onUseSelected: Ne, forceFilter: M === "source" ? "video" : "image", hideFilter: true }, M)] })] });
}, ue = ({ label: t, icon: i, previewUrl: s, isVideo: a, uploading: l, optional: n, required: d, tileClassName: f, onUpload: b, onPickFromLibrary: h, onClear: u }) => {
  const m = !s && !l, w = f ?? "h-12 w-12";
  return e.jsxs("div", { className: "flex shrink-0 flex-col items-center gap-1", children: [e.jsxs("div", { className: "flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider leading-none text-base-fg/70", children: [e.jsx("span", { children: t }), d && e.jsx("span", { className: "text-primary-400", children: "*" }), n && e.jsx("span", { className: "rounded bg-base-fg/10 px-1 py-px text-[9px] font-medium normal-case tracking-normal text-base-fg/40", children: "optional" })] }), m ? e.jsx(D, { interactive: true, position: "top", delay: 100, closeOnClick: true, className: "bg-ui-controls text-base-fg border border-ui-controls-border p-2 -mb-0.5", content: e.jsxs("div", { className: "flex flex-col gap-1.5", children: [e.jsx(J, { variant: "primary", onClick: b, icon: me, className: "w-full", children: "Upload" }), e.jsx(J, { variant: "action", onClick: h, icon: Je, className: "w-full bg-base-fg/10 hover:bg-base-fg/20", children: "Pick from library" })] }), children: e.jsx(J, { variant: "action", className: v("bg-ui-controls/40 hover:bg-ui-controls/60 overflow-hidden rounded-lg border-dashed border-2 border-black/10 dark:border-white/25 transition-all", w), onClick: b, children: e.jsx(G, { icon: i, className: "text-2xl opacity-80 text-base-fg" }) }) }) : e.jsx("div", { className: v("glass group relative flex items-center justify-center overflow-hidden rounded-lg border-2 transition-all", "border-white/30 hover:border-white/80", w), children: l ? e.jsx(pe, { className: "h-6 w-6 animate-spin text-base-fg" }) : e.jsxs(e.Fragment, { children: [a ? e.jsx("video", { src: s, muted: true, preload: "metadata", className: "h-full w-full object-contain" }) : e.jsx("img", { src: s, alt: t, className: "h-full w-full object-contain" }), e.jsx("button", { type: "button", onClick: u, className: "absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity hover:bg-red-500/70 group-hover:opacity-100", children: e.jsx(Y, { className: "h-2.5 w-2.5" }) })] }) })] });
}, us = (t) => new Promise((i) => {
  const s = document.createElement("video");
  s.preload = "metadata", s.onloadedmetadata = () => i(s.duration), s.onerror = () => i(0), s.src = t;
}), hs = () => {
  const t = p((r) => r.subTab), i = p((r) => r.setSubTab), s = p((r) => r.history), a = p((r) => r.startResult), l = p((r) => r.failResult), n = p((r) => r.dismissResult), d = p((r) => r.loadFromShowcase), f = p((r) => r.selectedShowcaseId), b = p((r) => r.source);
  p((r) => r.mask);
  const h = p((r) => r.reference), u = p((r) => r.prompt);
  p((r) => r.resolution);
  const m = c.useRef(null), [w, y] = c.useState(96), [j, k] = c.useState(false);
  c.useEffect(() => {
    const r = m.current;
    if (!r || typeof ResizeObserver > "u") return;
    const S = () => y(r.offsetHeight);
    S();
    const N = new ResizeObserver(S);
    return N.observe(r), () => N.disconnect();
  }, []);
  const $ = c.useCallback(async () => {
    if (!b || !h || j) return;
    k(true);
    const r = a(), S = u.trim(), N = await ss({ source_video_media_token: b.mediaToken, reference_image_media_token: h.mediaToken, prompt: S.length > 0 ? S : null, uuid_idempotency_token: ts() });
    if (k(false), !N.success) {
      const I = N.error_code_str === he, C = I ? "Background change backend coming soon. Your inputs are saved." : N.error_message || "Failed to submit background change job.";
      l(r, C), I ? B(C) : B.error(C);
    }
  }, [b, h, u, j, a, l]), O = c.useCallback(() => {
    const r = R.find((S) => S.id === f);
    r && (d({ prompt: r.prompt, resolution: r.resolution, source: { id: r.source.mediaToken, url: r.source.url, mediaToken: r.source.mediaToken }, mask: r.mask ? { id: r.mask.mediaToken, url: r.mask.url, mediaToken: r.mask.mediaToken } : void 0, reference: r.reference ? { id: r.reference.mediaToken, url: r.reference.url, mediaToken: r.reference.mediaToken } : void 0 }), B("Loaded showcase. Edit and Generate."));
  }, [f, d]);
  return e.jsxs("div", { className: "relative flex h-[calc(100vh-56px)] w-full flex-col bg-ui-background", children: [e.jsx(rs, { activeTab: t, onChange: i }), t === "showcase" ? e.jsx("div", { className: "min-h-0 flex-1 overflow-hidden", style: { paddingBottom: Math.max(w + 36, 240) }, children: e.jsx(cs, { onTryThis: O }) }) : s.length === 0 ? e.jsx("div", { className: "relative flex flex-1 items-center justify-center px-6", style: { paddingBottom: Math.max(w + 36, 240) }, children: e.jsx(Ke, { title: "No background changes yet", subtitle: "Upload a source video and a reference image, then optionally add a prompt." }) }) : e.jsx("div", { className: "flex-1 overflow-y-auto", style: { paddingBottom: Math.max(w + 36, 240) }, children: e.jsx("div", { className: "flex flex-col items-center gap-10 px-6 pt-6", children: s.map((r) => e.jsx(fe, { data: { prompt: r.prompt, resolution: r.resolution, source: r.source, mask: r.mask, reference: r.reference, outputUrl: r.outputUrl, status: r.status, failureReason: r.failureReason }, onDismiss: () => n(r.id), className: "w-[min(960px,calc(100vw-32px))]" }, r.id)) }) }), e.jsx("div", { "aria-hidden": true, className: "pointer-events-none fixed bottom-0 left-0 right-0 z-20 h-72 bg-gradient-to-t from-ui-background via-ui-background/85 to-transparent" }), e.jsx("div", { ref: m, className: "pointer-events-none fixed bottom-4 left-1/2 z-30 -translate-x-1/2", children: e.jsx("div", { className: "pointer-events-auto", children: e.jsx(ds, { onSubmit: $, isSubmitting: j, uploadVideo: Ye, uploadImage: qe, onError: (r) => B.error(r) }) }) })] });
};
export {
  hs as PageBackgroundChange
};
