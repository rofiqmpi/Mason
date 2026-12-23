var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { r as n, j as s, a3 as E, v as j, a4 as P, a5 as D, L as T, N as _, O as L, U as A, V as F, W as R, X as G, Y as N, Z as O, _ as J, $ as U, a6 as H, a7 as K, a8 as z, a0 as q, a1 as W, a2 as X } from "./index-Ba2zo_9B.js";
import { a as Y, u as Z } from "./useDesktopGenerationFeed-UGs4jFvY.js";
import { u as $, a as Q, D as ee, b as te } from "./DesktopGenerationGallery-B8QyEw9N.js";
import "./CreateEmptyState-BxS252q_.js";
class se extends n.Component {
  constructor() {
    super(...arguments);
    __publicField(this, "state", { hasError: false, resetKey: 0 });
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(l, i) {
    console.error("PromptBox crashed:", l, i.componentStack);
  }
  render() {
    return this.state.hasError ? s.jsxs("div", { className: "flex items-center justify-center rounded-[3px] border border-red-500/30 bg-red-500/10 px-6 py-4 text-sm text-red-300", children: [s.jsx("span", { children: "Something went wrong with the prompt box.\xA0" }), s.jsx("button", { className: "underline hover:text-red-200", onClick: () => this.setState((l) => ({ hasError: false, resetKey: l.resetKey + 1 })), children: "Try again" })] }) : s.jsx(n.Fragment, { children: this.props.children }, this.state.resetKey);
  }
}
const S = E((m, l) => ({ batches: [], startBatch: (i, u, g) => {
  const a = g || j(), p = { id: a, prompt: i, status: "pending", video: void 0, createdAt: Date.now(), modelLabel: u, subscriberId: a };
  return m((b) => ({ batches: [...b.batches, p] })), a;
}, completeBatch: (i, u, g) => {
  const a = u ? l().batches.find((r) => r.subscriberId === u) : l().batches.find((r) => r.status === "pending"), p = (a == null ? void 0 : a.prompt) ?? g ?? "", b = (a == null ? void 0 : a.modelLabel) ?? "";
  m((r) => {
    const f = a ? r.batches.findIndex((h) => h.id === a.id) : -1;
    if (f === -1) {
      const h = j(), v = { id: h, prompt: p, status: "complete", video: i, createdAt: Date.now(), modelLabel: b, subscriberId: h };
      return { batches: [...r.batches, v] };
    }
    const x = [...r.batches];
    return x[f] = { ...x[f], status: "complete", video: i }, { batches: x };
  });
}, reset: () => m({ batches: [] }) })), C = J.ImageToVideo, oe = [X.VIDEO], le = ({ imageMediaId: m, imageUrl: l }) => {
  const i = P(), u = S((e) => e.startBatch), g = S((e) => e.completeBatch), a = n.useRef(null), [p, b] = n.useState(138), r = D(C), f = T(C, r == null ? void 0 : r.id), x = _((e) => e.estimatedCreditsByPage[C]), h = { jobTokens: [], addJobToken: () => {
  }, removeJobToken: () => {
  }, clearJobTokens: () => {
  } };
  Y(async (e) => {
    e.generated_video && g({ cdn_url: e.generated_video.cdn_url, media_token: e.generated_video.media_token }, e.maybe_frontend_subscriber_id);
  }), n.useEffect(() => {
    const e = a.current;
    if (!e || typeof ResizeObserver > "u") return;
    const o = () => b(e.offsetHeight);
    o();
    const t = new ResizeObserver(() => o());
    return t.observe(e), () => t.disconnect();
  }, []);
  const v = $(), d = Z({ mediaType: "video" }), c = Q({ username: v, filterMediaClasses: oe, excludeUploads: true }), V = d.inProgress.length > 0 || d.failed.length > 0 || d.newlyCompleted.length > 0 || c.items.length > 0, k = n.useMemo(() => new Set(d.newlyCompleted.map((e) => e.id)), [d.newlyCompleted]), M = n.useMemo(() => {
    const e = /* @__PURE__ */ new Set(), o = [];
    for (const t of d.newlyCompleted) e.has(t.id) || (e.add(t.id), o.push(t));
    for (const t of c.items) e.has(t.id) || (e.add(t.id), o.push(t));
    return o.sort((t, y) => new Date(y.createdAt).getTime() - new Date(t.createdAt).getTime()), o;
  }, [d.newlyCompleted, c.items]), w = n.useRef(M);
  w.current = M;
  const B = L((e) => e.id), I = n.useCallback((e) => {
    L.getState().setId(e.id);
    const o = w.current, t = o.findIndex((y) => y.id === e.id);
    A.value = t > 0 ? () => I(o[t - 1]) : null, F.value = t >= 0 && t < o.length - 1 ? () => I(o[t + 1]) : null, R.value = e.id, G.value = { id: e.id, label: e.label, thumbnail: e.thumbnail, fullImage: e.fullImage, createdAt: e.createdAt, mediaClass: e.mediaClass }, N.value = true;
  }, []);
  return s.jsx(ee, { hasContent: V, emptyStateTitle: "Create Video", emptyStateSubtitle: "Choose an image, add a prompt, then generate", bottomOffset: p + 40, listContent: s.jsx(te, { inProgressJobs: d.inProgress, failedJobs: d.failed, onDismissFailed: d.dismissFailed, newlyCompletedItems: d.newlyCompleted, galleryItems: c.items, newlyCompletedTokens: k, hasMore: c.hasMore, isLoading: c.isLoading, isInitialLoading: c.isInitialLoading, onLoadMore: c.loadMore, onGalleryItemClick: I, lastViewedId: B, selectable: true, selectionBarBottomOffset: p + 32 }), promptBox: s.jsx("div", { className: "fixed bottom-4 left-1/2 z-20 w-full max-w-5xl -translate-x-1/2 px-2 sm:px-4", children: s.jsx("div", { ref: a, children: s.jsx(se, { children: s.jsx(H, { useJobContext: () => h, selectedModel: r, selectedProvider: f, imageMediaId: m, url: l ?? void 0, uploadImage: q, uploadVideo: z, uploadAudio: K, credits: x, modelSelector: s.jsx(W, { variant: "embedded", items: i, page: C }), onEnqueuePressed: async (e, o) => {
    const t = (r == null ? void 0 : r.fullName) ?? "";
    for (const y of o) u(e, t, y);
    window.dispatchEvent(new Event("task-queue-update"));
  } }) }) }) }), bottomRight: s.jsxs(s.Fragment, { children: [s.jsx(O, { modelPage: C }), s.jsx(U, {})] }) });
};
export {
  le as default
};
