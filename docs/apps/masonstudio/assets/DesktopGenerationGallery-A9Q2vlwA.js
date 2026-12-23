import { aF as y, j as e, au as W, r as n, aG as Z, ar as P, aj as J, ai as F, ak as K, aH as X, aI as z, aq as B, aJ as G, aK as Y, aL as q, aM as Q, aN as ee, aO as se, aP as te, aQ as ae, aR as oe, t as ie, aS as ne, x as U, aT as le, D as L, aU as E, aV as O, aW as re, aX as ce, aY as de, aZ as ue, T as D, a_ as me, a$ as pe, b0 as fe, b1 as be } from "./index-DG-KWF1K.js";
import { C as ge } from "./CreateEmptyState-B6hZ53q9.js";
function xe({ children: a, className: i, style: u }) {
  const c = y((o) => o.active), l = y((o) => o.ids.size), m = y((o) => o.setActive);
  return c ? e.jsx("div", { className: `pointer-events-none fixed inset-x-0 z-40 flex justify-center ${i ?? "bottom-6"}`, style: u, children: e.jsxs("div", { className: "pointer-events-auto flex items-center gap-2 rounded-full border border-ui-panel-border bg-ui-panel/95 px-2.5 py-2 shadow-xl backdrop-blur", children: [e.jsxs("span", { className: "px-1 text-sm font-medium text-white/80", children: [l, " selected"] }), a, e.jsx("button", { type: "button", "aria-label": "Exit selection", onClick: () => m(false), className: "flex h-8 w-8 items-center justify-center rounded-full bg-ui-controls/60 text-white transition-colors hover:bg-ui-controls/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary", children: e.jsx(W, {}) })] }) }) : null;
}
const he = 40, ke = (a) => {
  if (a.maybe_title) return a.maybe_title;
  switch (a.media_class) {
    case "image":
      return "Image Generation";
    case "video":
      return "Video Generation";
    case "audio":
      return "Audio Generation";
    case "dimensional":
    case "mesh":
      return "3D Mesh";
    case "splat":
      return "3D World";
    default:
      return "Generation";
  }
};
function je(a) {
  var _a, _b, _c;
  const i = a == null ? void 0 : a.cover_image;
  return i ? ((_b = (_a = i.maybe_links) == null ? void 0 : _a.maybe_thumbnail_template) == null ? void 0 : _b.replace("{WIDTH}", "512")) ?? ((_c = i.maybe_links) == null ? void 0 : _c.cdn_url) ?? i.maybe_cover_image_public_bucket_url ?? null : null;
}
function Ae(a) {
  const { username: i, filterMediaClasses: u, excludeUploads: c, filterModelIds: l } = a, [m, o] = n.useState([]), [b, p] = n.useState(false), [f, r] = n.useState(true), [k, j] = n.useState(0), [v, T] = n.useState(true), w = n.useRef(false), C = n.useMemo(() => new Z(), []), S = n.useCallback((d) => {
    var _a;
    const s = d.media_class === "audio" ? null : P(d.media_class) ? je(d) : J(d.media_links, d.media_class, { size: F.LARGE });
    return { id: d.token, label: ke(d), thumbnail: s, stillThumbnail: d.media_class === "video" ? K(d.media_links, { size: F.LARGE }) : null, fullImage: ((_a = d.media_links) == null ? void 0 : _a.cdn_url) || null, createdAt: d.created_at, mediaClass: d.media_class || "image", modelId: d.maybe_model_type || void 0, batchImageToken: d.maybe_batch_token, promptToken: d.maybe_prompt_token || void 0, durationMillis: d.maybe_duration_millis ?? void 0 };
  }, []), h = n.useCallback(async (d = false) => {
    var _a, _b;
    if (i && !w.current) {
      w.current = true, p(true);
      try {
        const s = await C.listUserMediaFiles({ username: i, filter_media_classes: u, include_user_uploads: !c, page_index: d ? 0 : k, page_size: he });
        if (s.success && s.data) {
          const t = l && l.length ? new Set(l) : null, x = s.data.filter((N) => N.media_type !== X.SCENE_JSON && !(c && N.origin_category === "upload") && !(t && P(N.media_class) && N.maybe_model_type && !t.has(N.maybe_model_type))).map(S);
          o(d ? x : (N) => [...N, ...x]);
          const M = ((_a = s.pagination) == null ? void 0 : _a.current) ?? 0, A = ((_b = s.pagination) == null ? void 0 : _b.total_page_count) ?? 1;
          j(M + 1), T(M + 1 < A);
        }
      } catch {
      }
      p(false), r(false), w.current = false;
    }
  }, [i, u, k, C, S, c, l]);
  n.useEffect(() => {
    if (o([]), j(0), w.current = false, !i) {
      T(false), r(false);
      return;
    }
    T(true), r(true), h(true);
  }, [i, JSON.stringify(u), JSON.stringify(l)]);
  const _ = n.useCallback(() => {
    v && !w.current && h();
  }, [v, h]), I = n.useCallback(() => {
    o([]), j(0), T(true), w.current = false, h(true);
  }, [h]), g = n.useCallback((d) => {
    o((s) => s.filter((t) => t.id !== d));
  }, []);
  return { items: m, isLoading: b, isInitialLoading: f, hasMore: v, loadMore: _, refresh: I, removeItem: g };
}
function $({ inProgressJobs: a, failedJobs: i, newlyCompletedItems: u, galleryItems: c, newlyCompletedTokens: l }) {
  return n.useMemo(() => {
    const m = [];
    for (const o of a) m.push({ kind: "pending", key: o.id, createdAt: new Date(o.createdAt).getTime(), job: o });
    for (const o of i) m.push({ kind: "failed", key: o.id, createdAt: new Date(o.createdAt).getTime(), job: o });
    for (const o of u) m.push({ kind: "gallery", key: `new-${o.id}`, createdAt: new Date(o.createdAt).getTime(), item: o });
    for (const o of c) l.has(o.id) || m.push({ kind: "gallery", key: o.id, createdAt: new Date(o.createdAt).getTime(), item: o });
    return m.sort((o, b) => b.createdAt - o.createdAt), m;
  }, [a, i, u, c, l]);
}
function H(a, i) {
  const u = n.useRef(null);
  return n.useEffect(() => {
    const c = u.current;
    if (!c || !a) return;
    const l = new IntersectionObserver(([m]) => {
      m.isIntersecting && i();
    }, { rootMargin: "400px" });
    return l.observe(c), () => l.disconnect();
  }, [a, i]), u;
}
function ve({ inProgressJobs: a, failedJobs: i, onDismissFailed: u, newlyCompletedItems: c, galleryItems: l, newlyCompletedTokens: m, hasMore: o, isInitialLoading: b, onLoadMore: p, onGalleryItemClick: f, renderRecreate: r, renderGalleryActions: k, onCopyPromptResult: j, selectionMode: v = false, selectedIds: T, onToggleSelect: w, lastViewedId: C }) {
  const S = H(o, p), h = $({ inProgressJobs: a, failedJobs: i, newlyCompletedItems: c, galleryItems: l, newlyCompletedTokens: m }), _ = n.useMemo(() => h.flatMap((t) => t.kind === "gallery" && !t.item.promptToken ? [t.item.id] : []), [h]), I = z(_), g = n.useCallback((t) => {
    const x = t.promptToken, M = x != null || I.has(t.id);
    return { promptToken: x || I.get(t.id) || "", resolved: M };
  }, [I]), d = n.useMemo(() => {
    const t = [];
    for (const x of h) {
      if (x.kind !== "gallery") continue;
      const { promptToken: M } = g(x.item);
      M && t.push(M);
    }
    return t;
  }, [h, g]), s = B(d);
  return b ? e.jsx("div", { className: "flex justify-center py-20", children: e.jsx(G, { className: "h-6 w-6 text-white/60" }) }) : e.jsxs("div", { className: "mx-auto w-full max-w-5xl sm:px-4", children: [e.jsx("div", { className: "flex flex-col divide-y divide-white/[0.04]", children: h.map((t) => {
    var _a;
    if (t.kind === "pending") return e.jsx(Y, { id: t.job.id, prompt: t.job.prompt, modelId: t.job.modelId, modelLabel: t.job.modelLabel, progress: t.job.progress, estimatedTimeLeftMs: t.job.estimatedTimeLeftMs, batchCount: t.job.batchCount, mediaClass: t.job.mediaClass, recreateSlot: t.job.promptToken && r ? r({ promptToken: t.job.promptToken, mediaClass: t.job.mediaClass, kind: "pending" }) : void 0, onCopyPromptResult: j }, t.key);
    if (t.kind === "failed") return e.jsx(q, { id: t.job.id, prompt: t.job.prompt, modelId: t.job.modelId, modelLabel: t.job.modelLabel, failureReason: t.job.failureReason, failureMessage: t.job.failureMessage, refImageUrl: t.job.refImageUrl, recreateSlot: t.job.promptToken && r ? r({ promptToken: t.job.promptToken, mediaClass: t.job.mediaClass, kind: "failed" }) : void 0, onDismiss: u, onCopyPromptResult: j }, t.key);
    const { promptToken: x, resolved: M } = g(t.item), A = x ? s.get(x) : void 0, N = !M || !!x && !A, R = (A == null ? void 0 : A.maybe_model_type) || void 0;
    return e.jsx(Q, { item: t.item, onClick: f, title: ((_a = A == null ? void 0 : A.maybe_positive_prompt) == null ? void 0 : _a.trim()) || void 0, modelId: R, loading: N, actionsSlot: k == null ? void 0 : k(t.item, { modelId: R, promptToken: x || void 0 }), onCopyPromptResult: j, selectMode: v, selected: v && (T == null ? void 0 : T.has(t.item.id)), onToggleSelect: w, lastViewed: !!C && t.item.id === C }, t.key);
  }) }), o && e.jsx("div", { ref: S, className: "flex justify-center py-8", children: e.jsx(G, { className: "h-6 w-6 text-white/60" }) })] });
}
const we = { default: 4, 1280: 4, 900: 3, 640: 2 }, Ce = "flex w-auto ml-[-12px]", Se = "pl-[8px]";
function Te({ inProgressJobs: a, failedJobs: i, onDismissFailed: u, newlyCompletedItems: c, galleryItems: l, newlyCompletedTokens: m, hasMore: o, isInitialLoading: b, onLoadMore: p, onGalleryItemClick: f, renderRecreate: r, renderGalleryActions: k, selectionMode: j = false, selectedIds: v, onToggleSelect: T, lastViewedId: w }) {
  const C = H(o, p), S = $({ inProgressJobs: a, failedJobs: i, newlyCompletedItems: c, galleryItems: l, newlyCompletedTokens: m }), h = n.useMemo(() => S.flatMap((s) => s.kind === "gallery" && s.item.mediaClass === "audio" && !s.item.promptToken ? [s.item.id] : []), [S]), _ = z(h), I = n.useMemo(() => {
    const s = [];
    for (const t of S) {
      if (t.kind !== "gallery" || t.item.mediaClass !== "audio") continue;
      const x = t.item.promptToken || _.get(t.item.id);
      x && s.push(x);
    }
    return s;
  }, [S, _]), g = B(I), d = n.useCallback((s) => {
    var _a;
    if (s.mediaClass !== "audio") return;
    const t = s.promptToken || _.get(s.id);
    return (t ? (_a = g.get(t)) == null ? void 0 : _a.maybe_positive_prompt : void 0) || void 0;
  }, [_, g]);
  return b ? e.jsx("div", { className: "flex justify-center py-20", children: e.jsx(G, { className: "h-6 w-6 text-white/60" }) }) : e.jsxs(e.Fragment, { children: [e.jsx(ee, { breakpointCols: we, className: Ce, columnClassName: Se, children: S.map((s) => e.jsxs("div", { className: "mb-[8px]", children: [s.kind === "pending" && e.jsx(se, { id: s.job.id, prompt: s.job.prompt, modelId: s.job.modelId, modelLabel: s.job.modelLabel, progress: s.job.progress, estimatedTimeLeftMs: s.job.estimatedTimeLeftMs, batchCount: s.job.batchCount, mediaClass: s.job.mediaClass, recreateSlot: s.job.promptToken && r ? r({ promptToken: s.job.promptToken, mediaClass: s.job.mediaClass, kind: "pending" }) : void 0 }), s.kind === "failed" && e.jsx(te, { id: s.job.id, prompt: s.job.prompt, modelId: s.job.modelId, modelLabel: s.job.modelLabel, failureReason: s.job.failureReason, failureMessage: s.job.failureMessage, refImageUrl: s.job.refImageUrl, recreateSlot: s.job.promptToken && r ? r({ promptToken: s.job.promptToken, mediaClass: s.job.mediaClass, kind: "failed" }) : void 0, onDismiss: u }), s.kind === "gallery" && e.jsx(ae, { item: s.item, onClick: f, title: d(s.item), actionsSlot: k == null ? void 0 : k(s.item, { modelId: s.item.modelId, promptToken: s.item.promptToken }), selectMode: j, selected: j && (v == null ? void 0 : v.has(s.item.id)), onToggleSelect: T, lastViewed: !!w && s.item.id === w })] }, s.key)) }), o && e.jsx("div", { ref: C, className: "flex justify-center py-8", children: e.jsx(G, { className: "h-6 w-6 text-white/60" }) })] });
}
function De() {
  const [a, i] = n.useState(null);
  return n.useEffect(() => {
    let u = false;
    return (async () => {
      var _a;
      try {
        const c = await new oe().GetSession();
        !u && c.success && ((_a = c.data) == null ? void 0 : _a.user) && i(c.data.user.username);
      } catch {
      }
    })(), () => {
      u = true;
    };
  }, []), a;
}
const _e = 700;
function Le({ hasContent: a, emptyStateTitle: i, emptyStateSubtitle: u, background: c, bottomOffset: l, listContent: m, promptBox: o, bottomRight: b }) {
  const [p, f] = n.useState("visible");
  return n.useEffect(() => {
    if (a && p === "visible") {
      f("fading");
      const r = setTimeout(() => f("hidden"), _e);
      return () => clearTimeout(r);
    }
    !a && p === "hidden" && f("visible");
  }, [a, p]), e.jsx("div", { className: "flex h-[calc(100vh-56px)] w-full bg-ui-background text-white", children: e.jsxs("div", { className: "relative h-full w-full", children: [a && e.jsx("div", { className: "h-full w-full overflow-y-auto pt-0.5", style: { paddingBottom: l + 24 }, children: m }), p !== "hidden" && e.jsxs("div", { className: ie("pointer-events-none absolute inset-0 z-10 transition-opacity duration-700", p === "fading" ? "opacity-0" : "opacity-100"), children: [e.jsx("div", { className: "relative z-20 flex h-full w-full items-center justify-center px-6", style: { paddingBottom: l }, children: e.jsx(ge, { title: i, subtitle: u }) }), c] }), a && e.jsx("div", { "aria-hidden": true, className: "pointer-events-none absolute inset-x-0 bottom-0 z-10 h-48 bg-gradient-to-t from-ui-background to-transparent" }), o, b && e.jsx("div", { className: "absolute bottom-4 right-4 z-20 flex items-center gap-2", children: b })] }) });
}
function Ge({ enableMakeVideo: a, selectable: i, selectionBarBottomOffset: u, ...c }) {
  const l = ne((r) => r.viewMode), m = y((r) => r.active), o = y((r) => r.ids);
  n.useEffect(() => {
    if (i) return () => y.getState().setActive(false);
  }, [i]);
  const b = n.useCallback((r) => {
    r ? U.success("Prompt copied") : U.error("Unable to copy prompt");
  }, []), p = { selectionMode: !!i && m, selectedIds: o, onToggleSelect: Ie }, f = i && e.jsx(Me, { newlyCompletedItems: c.newlyCompletedItems, galleryItems: c.galleryItems, bottomOffset: u });
  return l === "list" ? e.jsxs(e.Fragment, { children: [e.jsx(ve, { ...c, ...p, renderGalleryActions: (r, k) => e.jsx(V, { item: r, promptToken: k.promptToken ?? r.promptToken, enableMakeVideo: a, variant: "row" }), onCopyPromptResult: b }), f] }) : e.jsxs("div", { className: "px-3", children: [e.jsx(Te, { ...c, ...p, renderGalleryActions: (r, k) => e.jsx(V, { item: r, promptToken: k.promptToken ?? r.promptToken, enableMakeVideo: a, variant: "card" }) }), f] });
}
function Ie(a) {
  y.getState().toggle(a.id);
}
function Me({ newlyCompletedItems: a, galleryItems: i, bottomOffset: u }) {
  const c = y((p) => p.ids), [l, m] = n.useState(false), o = n.useMemo(() => {
    const p = new Map([...a, ...i].map((f) => [f.id, f]));
    return Array.from(c).map((f) => p.get(f)).filter((f) => !!(f == null ? void 0 : f.fullImage));
  }, [a, i, c]), b = n.useCallback(async () => {
    if (!(l || o.length === 0)) {
      m(true);
      try {
        await le(o) && y.getState().setActive(false);
      } finally {
        m(false);
      }
    }
  }, [l, o]);
  return e.jsx(xe, { className: u != null ? "" : "bottom-24", style: u != null ? { bottom: u } : void 0, children: e.jsxs("button", { type: "button", onClick: b, disabled: l || o.length === 0, className: "flex items-center gap-2 border border-white/15 bg-ui-controls/60 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-ui-controls/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-60", children: [e.jsx(L, { icon: l ? E : O, className: `text-xs ${l ? "animate-spin" : ""}` }), "Download"] }) });
}
function V({ item: a, promptToken: i, enableMakeVideo: u, variant: c }) {
  const [l, m] = n.useState(false), [o, b] = n.useState(false), [p, f] = n.useState(false), r = a.mediaClass === "video", k = a.mediaClass === "dimensional", j = a.mediaClass === "audio", v = r ? "video" : k || j ? null : "image", T = !!i && !!v, w = !!u && !r && !k && !j, C = c === "card" ? "flex h-7 w-7 items-center justify-center text-white/85 transition-colors hover:bg-white/15 hover:text-white disabled:opacity-60" : "flex h-8 w-8 items-center justify-center text-white/70 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-60", S = n.useCallback(async (g) => {
    if (g.stopPropagation(), !(!i || !v || l)) {
      m(true);
      try {
        await re(i, v);
      } finally {
        m(false);
      }
    }
  }, [i, v, l]), h = n.useCallback((g) => {
    g.stopPropagation();
    const d = a.fullImage || a.thumbnail;
    d && ce(d, a.id);
  }, [a.fullImage, a.thumbnail, a.id]), _ = n.useCallback(async (g) => {
    g.stopPropagation(), await de(a.id) && (f(true), setTimeout(() => f(false), 1500));
  }, [a.id]), I = n.useCallback(async (g) => {
    if (g.stopPropagation(), !(!a.fullImage || o)) {
      b(true);
      try {
        await ue(a.fullImage, a.mediaClass, a.modelId);
      } finally {
        b(false);
      }
    }
  }, [a.fullImage, a.mediaClass, o]);
  return e.jsxs(e.Fragment, { children: [T && e.jsx(D, { content: "Recreate", position: "top", children: e.jsx("button", { type: "button", onClick: S, disabled: l, "aria-label": "Recreate", className: C, children: e.jsx(L, { icon: l ? E : me, className: `text-sm ${l ? "animate-spin" : ""}` }) }) }), w && e.jsx(D, { content: "Make Video", position: "top", children: e.jsx("button", { type: "button", onClick: h, "aria-label": "Make Video", className: C, children: e.jsx(pe, { className: "text-sm" }) }) }), e.jsx(D, { content: p ? "Copied" : "Share", position: "top", children: e.jsx("button", { type: "button", onClick: _, "aria-label": "Share", className: C, children: e.jsx(L, { icon: p ? fe : be, className: "text-sm" }) }) }), a.fullImage && e.jsx(D, { content: "Download", position: "top", children: e.jsx("button", { type: "button", onClick: I, disabled: o, "aria-label": "Download", className: C, children: e.jsx(L, { icon: o ? E : O, className: `text-sm ${o ? "animate-spin" : ""}` }) }) })] });
}
export {
  Le as D,
  Ae as a,
  Ge as b,
  De as u
};
