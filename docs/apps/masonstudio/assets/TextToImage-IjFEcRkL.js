import { G as be, I as Ne, r as c, C as r, j as t, A as pe, a as v, T as E, P as _, D as Q, S as ge, b as g, H as Ee, c as De, z as Be, v as W, u as p, d as Ge, e as Ke, f as qe, g as _e, M as q, h as Oe, i as Ue, Q as ze, k as We, l as fe, m as He, n as Qe, o as Je, t as Ve, p as $e, q as Ze, R as Xe, s as Ye, w as et, x as H, y as tt, B as ot, E as st, F as nt, J as at, K as rt, L as lt, N as it, O as xe, U as ct, V as ut, W as dt, X as mt, Y as pt, Z as gt, _ as ft, $ as xt, a0 as ht, a1 as bt, a2 as yt } from "./index-Dt3cfLbG.js";
import { u as Ct } from "./useAutoGrowEditorHeight-5dS7JVtq.js";
import { u as wt, a as It, D as Rt, b as jt } from "./DesktopGenerationGallery-D5YdASEc.js";
import { u as At } from "./useDesktopGenerationFeed-BQ1h3som.js";
import "./CreateEmptyState-BApKEjyx.js";
function vt(a, y) {
  return !a || y !== be.Midjourney || !["midjourney", "midjourney_7", "midjourney_7_niji", "midjourney_8"].includes(a.tauriId) ? a : new Ne({ ...a, providers: a.getProviders(), defaultGenerationCount: 4, maxGenerationCount: 4, predefinedGenerationCounts: [4], canUseImagePrompt: false, canEditImages: false, maxImagePromptCount: 0, canChangeResolution: false, resolutions: [], qualityOptions: [], defaultResolution: void 0, defaultQuality: void 0 });
}
const Tt = ({ model: a, currentAspectRatio: y, handleCommonAspectRatioSelect: j }) => {
  var _a;
  const d = y ?? a.defaultAspectRatio ?? void 0;
  c.useEffect(() => {
    var _a2;
    if (y === void 0 || ((_a2 = a.aspectRatios) == null ? void 0 : _a2.includes(y))) return;
    const l = a.defaultAspectRatio;
    l && j(l);
  }, [a, y, j]);
  const C = d === r.Auto || d === r.Auto2k || d === r.Auto3k || d === r.Auto4k, w = (l) => {
    const o = l.action ?? l.label;
    j(o);
  }, I = (l) => l === r.Auto || l === r.Auto2k || l === r.Auto3k || l === r.Auto4k;
  let m = [];
  return (_a = a.aspectRatios) == null ? void 0 : _a.forEach((l) => {
    m.push({ label: kt(l), action: l, selected: d === l, icon: I(l) ? t.jsx(pe, {}) : t.jsx(v, { commonAspectRatio: l }) });
  }), t.jsx(t.Fragment, { children: t.jsx(E, { content: "Aspect Ratio", position: "top", className: "z-50", closeOnClick: true, children: t.jsx(_, { items: m, onSelect: w, mode: "toggle", panelTitle: "Aspect Ratio", showIconsInList: true, triggerIcon: C || !d ? t.jsx(pe, {}) : t.jsx(v, { commonAspectRatio: d }) }) }) });
}, kt = (a) => {
  switch (a) {
    case r.Auto:
      return "Auto";
    case r.Square:
      return "Square";
    case r.WideFiveByFour:
      return "5:4 (Wide)";
    case r.WideFourByThree:
      return "4:3 (Wide)";
    case r.WideThreeByTwo:
      return "3:2 (Wide)";
    case r.WideSixteenByNine:
      return "16:9 (Wide)";
    case r.WideTwentyOneByNine:
      return "21:9 (Wide)";
    case r.TallFourByFive:
      return "4:5 (Tall)";
    case r.TallThreeByFour:
      return "3:4 (Tall)";
    case r.TallTwoByThree:
      return "2:3 (Tall)";
    case r.TallNineBySixteen:
      return "9:16 (Tall)";
    case r.TallNineByTwentyOne:
      return "9:21 (Tall)";
    case r.Auto2k:
      return "Auto (2K)";
    case r.Auto3k:
      return "Auto (3K)";
    case r.Auto4k:
      return "Auto (4K)";
    case r.SquareHd:
      return "Square (HD)";
    case r.Wide:
      return "Wide";
    case r.Tall:
      return "Tall";
    default:
      return a;
  }
}, Pt = ({ model: a, currentResolution: y, handleCommonResolutionSelect: j }) => {
  var _a;
  const d = y ?? a.defaultResolution ?? void 0;
  console.log("resolution - currentResolution:", y), console.log("resolution - useResolution:", d);
  const C = () => d ? he(d) : De, w = (m) => {
    const l = m.action ?? m.label;
    j(l);
  };
  let I = [];
  return (_a = a.resolutions) == null ? void 0 : _a.forEach((m) => {
    I.push({ label: St(m), action: m, selected: d === m, icon: t.jsx(Q, { icon: he(m), className: "h-4 w-4" }) });
  }), t.jsx(t.Fragment, { children: t.jsx(E, { content: "Resolution", position: "top", className: "z-50", closeOnClick: true, children: t.jsx(_, { items: I, onSelect: w, mode: "toggle", panelTitle: "Resolution", showIconsInList: true, triggerIcon: t.jsx(Q, { icon: C(), className: "h-4 w-4" }) }) }) });
}, he = (a) => {
  switch (a) {
    case g.HalfK:
    case g.FourEightyP:
    case g.SevenTwentyP:
    case g.OneK:
    case g.TenEightyP:
      return ge;
    case g.TwoK:
    case g.ThreeK:
    case g.FourK:
      return Ee;
    default:
      return console.error("Unknown resolution in icon mapping:", a), ge;
  }
}, St = (a) => {
  switch (a) {
    case g.HalfK:
      return "0.5K";
    case g.FourEightyP:
      return "480p";
    case g.SevenTwentyP:
      return "720p";
    case g.OneK:
      return "1K";
    case g.TenEightyP:
      return "1080p";
    case g.TwoK:
      return "2K";
    case g.ThreeK:
      return "3K";
    case g.FourK:
      return "4K";
    default:
      return a;
  }
}, Mt = ({ useJobContext: a, uploadImage: y, onEnqueuePressed: j, selectedModel: d, selectedProvider: C, imageMediaId: w, url: I, credits: m, modelSelector: l }) => {
  Be();
  const o = c.useMemo(() => vt(d, C), [d, C]), D = C === be.Midjourney;
  console.debug("Selected model and provider:", o, C), c.useEffect(() => {
    if (w && I) {
      const e = { id: W(), url: I, file: new File([], "library-image"), mediaToken: w };
      M([e]);
    }
  }, [w, I]);
  const f = p((e) => e.prompt), x = p((e) => e.setPrompt), h = p((e) => e.aspectRatio), O = p((e) => e.setAspectRatio), S = p((e) => e.resolution), B = p((e) => e.setResolution), G = p((e) => e.generationCount), T = D ? 4 : G, L = p((e) => e.setGenerationCount), [n, u] = c.useState(false), [i, k] = c.useState(false), U = c.useRef(null), { isExpanded: J, toggleExpand: ye } = Ct(U, f), { isFullscreen: Ce, openFullscreen: we, closeFullscreen: Ie } = Ge(), b = p((e) => e.referenceImages), M = p((e) => e.setReferenceImages), Re = Ke((e) => e.enabled), F = Math.max(1, (o == null ? void 0 : o.maxImagePromptCount) ?? 1), A = qe({ referenceImages: b, setReferenceImages: M, maxImages: F, uploadImage: y, ownGalleryModal: true }), V = !!(o == null ? void 0 : o.canUseImagePrompt), z = _e({ acceptsImages: V, acceptsVideos: false, acceptsAudio: false, onDropFiles: ({ images: e }) => {
    if (e.length !== 0) {
      if (A.availableImageSlots <= 0) {
        H.error(`Max ${F} image reference${F === 1 ? "" : "s"}`);
        return;
      }
      A.processImageFiles(e, "start");
    }
  } }), $ = t.jsx(Ze, { dragState: z.dragState, acceptsImages: V, acceptsVideos: false, acceptsAudio: false }), Z = c.useMemo(() => [...b.map((e, s) => ({ id: e.id, kind: "image", url: e.url, previewUrl: e.fullUrl ?? e.url, name: `Image ${s + 1}` })), ...A.uploadingImages.map((e, s) => ({ id: e.id, kind: "image", url: e.previewUrl, name: `Image ${b.length + s + 1}`, uploading: true }))], [b, A.uploadingImages]), je = [{ key: "upload-image", label: "Upload", group: "image", onSelect: A.openImageUpload }, { key: "library-image", label: "Pick from library", group: "image", onSelect: () => A.openGallery("start") }], X = (e) => (o == null ? void 0 : o.canUseImagePrompt) ? t.jsx(Xe, { items: Z, canAdd: Z.length < F, addActions: je, addMenuGroupHints: { image: `${b.length}/${F}` }, onAddClick: A.openAnyUpload, onRemove: (s) => M(b.filter((R) => R.id !== s)), onReorderImages: (s, R) => M(Ye(b, s, R)), onClearAll: () => M([]), alwaysExpanded: e }) : null, Y = p((e) => e.commonAspectRatio), Ae = p((e) => e.setCommonAspectRatio), ee = p((e) => e.commonResolution), ve = p((e) => e.setCommonResolution), te = p((e) => e.commonQuality), Te = p((e) => e.setCommonQuality), [oe, se] = c.useState([{ label: "Wide", selected: h === "wide", icon: t.jsx(v, { ratio: [16, 10] }) }, { label: "Tall", selected: h === "tall", icon: t.jsx(v, { ratio: [10, 16] }) }, { label: "Square", selected: h === "square", icon: t.jsx(v, { ratio: [1, 1] }) }]), [ke, Pe] = c.useState([{ label: "1K", selected: S === "1k", icon: t.jsx(q, { className: "h-4 w-4" }) }, { label: "2K", selected: S === "2k", icon: t.jsx(q, { className: "h-4 w-4" }) }, { label: "4K", selected: S === "4k", icon: t.jsx(q, { className: "h-4 w-4" }) }]);
  c.useEffect(() => {
    if (w && I) {
      const e = { id: W(), url: I, file: new File([], "library-image"), mediaToken: w };
      M([e]);
    }
  }, [w, I]), c.useEffect(() => {
    if (o == null ? void 0 : o.isValidGenerationCount(T)) return;
    const e = (o == null ? void 0 : o.defaultGenerationCount) || 4;
    L(e);
  }, [o, T]), c.useEffect(() => {
    se((e) => e.map((s) => ({ ...s, selected: s.label.toLowerCase() === h })));
  }, [h]), c.useEffect(() => {
    Pe((e) => e.map((s) => ({ ...s, selected: s.label.toLowerCase() === S })));
  }, [S]);
  const Se = (e) => {
    O(e.label.toLowerCase()), se((s) => s.map((R) => ({ ...R, selected: R.label === e.label })));
  }, Me = (e) => {
    B(e.label.toLowerCase());
  }, ne = (e) => {
    e.preventDefault();
    const s = e.clipboardData.getData("text"), R = e.currentTarget, { selectionStart: P, selectionEnd: Fe, value: ue } = R, de = ue.slice(0, P) + s + ue.slice(Fe);
    x(de), requestAnimationFrame(() => {
      var _a;
      const me = Math.min(P + s.length, de.length);
      (_a = U.current) == null ? void 0 : _a.setSelectionRange(me, me);
    });
  }, ae = (e) => {
    x(e.target.value);
  }, re = f.length > 0 || b.length > 0, le = () => {
    x(""), M([]);
  }, K = (o == null ? void 0 : o.maxPromptLength) ?? 1e3, ie = async () => {
    var _a;
    if (!f.trim()) {
      console.warn("Cannot generate image: prompt is empty");
      return;
    }
    if (et(f.length, K)) {
      H.error(`Prompt exceeds the ${K} character limit for this model`);
      return;
    }
    if (!o) {
      console.warn("Cannot generate image: no model selected");
      return;
    }
    console.debug("Selected model:", o), console.debug("Prompt:", f), u(true), tt("enqueue_image");
    const e = W();
    setTimeout(() => {
      console.debug("Turn off blocking of prompt box..."), u(false);
    }, 1e4);
    try {
      const s = { prompt: f, model: o, batch_size: T, frontend_caller: "text_to_image", frontend_subscriber_id: e };
      C && (s.provider = C), (o == null ? void 0 : o.supportsNewAspectRatio()) && (s.aspect_ratio = Y), (o == null ? void 0 : o.supportsNewResolution()) && (s.resolution = ee), (o == null ? void 0 : o.supportsQuality()) && (s.quality = o.resolveQuality(te)), (o == null ? void 0 : o.canUseImagePrompt) && b && b.length > 0 && (s.image_media_tokens = b.map((P) => P.mediaToken).filter((P) => P.length > 0)), (_a = window.__storeTaskEnqueueMeta) == null ? void 0 : _a.call(window, { prompt: f, refImageUrls: b == null ? void 0 : b.map((P) => P.url).filter(Boolean), modelType: (o == null ? void 0 : o.tauriId) || String(o), timestamp: Date.now(), batchCount: T }), console.debug("Image Generation Request", s);
      const R = await ot(s);
      console.debug("PromptBoxImage - generateResponse", R), await (j == null ? void 0 : j(f, T, e));
    } catch (s) {
      console.error("PromptBoxImage - enqueue failed", s), H.error(st(s, "Failed to start image generation. Please try again."));
    } finally {
      u(false);
    }
  }, Le = () => {
    var _a, _b;
    switch ((_b = (_a = oe.find((s) => s.selected)) == null ? void 0 : _a.label) == null ? void 0 : _b.toLowerCase()) {
      case "wide":
        return t.jsx(v, { ratio: [16, 10] });
      case "tall":
        return t.jsx(v, { ratio: [10, 16] });
      case "square":
        return t.jsx(v, { ratio: [1, 1] });
      default:
        return t.jsx(v, { ratio: [16, 10] });
    }
  }, ce = (e) => {
    if (e.key !== "Enter") return;
    Re && !e.shiftKey && (e.preventDefault(), ie());
  };
  return t.jsxs(t.Fragment, { children: [A.fileInputs, A.galleryModal, t.jsx("div", { className: "relative z-20 flex flex-col", children: t.jsxs("div", { className: Ve("glass relative w-full p-4 !transition-all duration-200", i && "border-primary"), ...z.dropZoneProps, children: [$, t.jsxs("div", { className: "flex gap-3", children: [X(), t.jsxs("div", { className: "promptbox-resize-wrap relative flex-1", children: [t.jsx("textarea", { ref: U, rows: 1, placeholder: "Describe what you want in the image...", className: "promptbox-scrollbar text-md min-h-[2.5em] w-full resize-y overflow-y-auto bg-transparent pr-8 text-base-fg placeholder-base-fg/60 transition-[height] duration-200 ease-out focus:outline-none", value: f, onChange: ae, onPaste: ne, onKeyDown: ce, onFocus: () => k(true), onBlur: () => k(false) }), t.jsx(Oe, { onClick: we }), t.jsx(Ue, { prompt: f, maxLen: K })] })] }), t.jsxs("div", { className: "mt-3.5 flex items-center justify-between gap-2", children: [t.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [l, (o == null ? void 0 : o.supportsNewAspectRatio()) && t.jsx(Tt, { model: o, currentAspectRatio: Y, handleCommonAspectRatioSelect: Ae }), (o == null ? void 0 : o.canChangeAspectRatio) && !(o == null ? void 0 : o.supportsNewAspectRatio()) && t.jsx(E, { content: "Aspect Ratio (Legacy)", position: "top", className: "z-50", closeOnClick: true, children: t.jsx(_, { items: oe, onSelect: Se, mode: "toggle", panelTitle: "Aspect Ratio (Legacy)", showIconsInList: true, triggerIcon: Le() }) }), (o == null ? void 0 : o.supportsNewResolution()) && t.jsx(Pt, { model: o, currentResolution: ee, handleCommonResolutionSelect: ve }), (o == null ? void 0 : o.canChangeResolution) && !(o == null ? void 0 : o.supportsNewResolution()) && t.jsx(E, { content: "Resolution", position: "top", className: "z-50", closeOnClick: true, children: t.jsx(_, { items: ke, onSelect: Me, mode: "toggle", panelTitle: "Resolution", showIconsInList: true, triggerIcon: t.jsx(q, { className: "h-4 w-4" }) }) }), (o == null ? void 0 : o.supportsQuality()) && t.jsx(ze, { model: o, currentQuality: te, handleCommonQualitySelect: Te })] }), t.jsxs("div", { className: "flex items-center gap-1.5", children: [t.jsx(We, { currentModel: o, currentCount: T, handleCountChange: (e) => {
    L(e);
  } }), t.jsx(fe, { onClick: le, disabled: !re, confirmClear: b.length > 0 }), t.jsx(He, { onClick: ie, disabled: !f.trim(), loading: n, credits: D ? 0 : m })] })] }), t.jsx("div", { className: "absolute -bottom-1 left-1/2 -translate-x-1/2", children: t.jsx(E, { content: J ? "Collapse" : "Expand", position: "top", className: "-mb-2", children: t.jsx("button", { type: "button", onClick: ye, className: "text-base-fg/30 hover:text-base-fg/90 transition-colors px-3 py-0.5", children: t.jsx(Q, { icon: J ? Qe : Je, className: "text-xs" }) }) }) })] }) }), t.jsx($e, { isOpen: Ce, onClose: Ie, promptLength: f.length, maxLength: K, dropZoneProps: z.fullscreenDropZoneProps, dropOverlay: $, footerControls: l, imagePromptRow: X(true) ?? void 0, clearAllButton: t.jsx(fe, { onClick: le, disabled: !re, confirmClear: b.length > 0 }), children: t.jsx("textarea", { placeholder: "Describe what you want in the image...", className: "promptbox-scrollbar text-md h-full min-h-0 w-full resize-none overflow-y-auto rounded-[3px] bg-transparent text-base-fg placeholder-base-fg/60 focus:outline-none", value: f, onChange: ae, onPaste: ne, onKeyDown: ce }) })] });
}, N = ft.TextToImage, Lt = [yt.IMAGE], Kt = ({ imageMediaId: a, imageUrl: y }) => {
  const j = nt(), d = at((n) => n.startBatch), C = c.useRef(null), [w, I] = c.useState(138), m = rt(N), l = lt(N, m == null ? void 0 : m.id), o = it((n) => n.estimatedCreditsByPage[N]), D = { jobTokens: [], addJobToken: () => {
  }, removeJobToken: () => {
  }, clearJobTokens: () => {
  } };
  c.useEffect(() => {
    const n = C.current;
    if (!n || typeof ResizeObserver > "u") return;
    const u = () => I(n.offsetHeight);
    u();
    const i = new ResizeObserver(() => u());
    return i.observe(n), () => i.disconnect();
  }, []);
  const f = wt(), x = At({ mediaType: "image" }), h = It({ username: f, filterMediaClasses: Lt, excludeUploads: true }), O = x.inProgress.length > 0 || x.failed.length > 0 || x.newlyCompleted.length > 0 || h.items.length > 0, S = c.useMemo(() => new Set(x.newlyCompleted.map((n) => n.id)), [x.newlyCompleted]), B = c.useMemo(() => {
    const n = /* @__PURE__ */ new Set(), u = [];
    for (const i of x.newlyCompleted) n.has(i.id) || (n.add(i.id), u.push(i));
    for (const i of h.items) n.has(i.id) || (n.add(i.id), u.push(i));
    return u.sort((i, k) => new Date(k.createdAt).getTime() - new Date(i.createdAt).getTime()), u;
  }, [x.newlyCompleted, h.items]), G = c.useRef(B);
  G.current = B;
  const T = xe((n) => n.id), L = c.useCallback((n) => {
    xe.getState().setId(n.id);
    const u = G.current, i = u.findIndex((k) => k.id === n.id);
    ct.value = i > 0 ? () => L(u[i - 1]) : null, ut.value = i >= 0 && i < u.length - 1 ? () => L(u[i + 1]) : null, dt.value = n.id, mt.value = { id: n.id, label: n.label, thumbnail: n.thumbnail, fullImage: n.fullImage, createdAt: n.createdAt, mediaClass: n.mediaClass }, pt.value = true;
  }, []);
  return t.jsx(Rt, { hasContent: O, emptyStateTitle: "Create Image", emptyStateSubtitle: "Add a prompt, then generate", bottomOffset: w + 40, listContent: t.jsx(jt, { inProgressJobs: x.inProgress, failedJobs: x.failed, onDismissFailed: x.dismissFailed, newlyCompletedItems: x.newlyCompleted, galleryItems: h.items, newlyCompletedTokens: S, hasMore: h.hasMore, isLoading: h.isLoading, isInitialLoading: h.isInitialLoading, onLoadMore: h.loadMore, onGalleryItemClick: L, lastViewedId: T, enableMakeVideo: true, selectable: true, selectionBarBottomOffset: w + 32 }), promptBox: t.jsx("div", { className: "fixed bottom-4 left-1/2 z-20 w-full max-w-5xl -translate-x-1/2 px-2 sm:px-4", children: t.jsx("div", { ref: C, children: t.jsx(Mt, { useJobContext: () => D, uploadImage: ht, selectedModel: m, selectedProvider: l, imageMediaId: a, url: y ?? void 0, credits: o, modelSelector: t.jsx(bt, { variant: "embedded", items: j, page: N }), onEnqueuePressed: async (n, u, i) => {
    const k = (m == null ? void 0 : m.fullName) ?? "";
    d(n, u, k, i, m == null ? void 0 : m.creator), window.dispatchEvent(new Event("task-queue-update"));
  } }) }) }), bottomRight: t.jsxs(t.Fragment, { children: [t.jsx(gt, { modelPage: N }), t.jsx(xt, {})] }) });
};
export {
  Kt as default
};
