import { r as l, a9 as E, aa as B, ab as V, ac as z, ad as H, ae as j, af as q, ag as G, ah as R, ai as I, aj as N, ak as x, al as $, am as Q, an as Z } from "./index-DG-KWF1K.js";
const J = "video_generation_complete_event", K = (e) => {
  l.useEffect(() => {
    let n = false, a;
    return (async () => {
      a = E(J, async (d) => {
        await e(d.payload.data);
      }), n && a.then((d) => d());
    })(), () => {
      n = true, a.then((d) => d());
    };
  }, []);
}, W = 5e3, X = 15e3, Y = 10 * 6e4, ee = /* @__PURE__ */ new Set(["complete_failure", "attempt_failed", "dead", "cancelled_by_user", "cancelled_by_provider", "cancelled_by_us"]), te = { rule_bans_user_image: "Image violates content policy", rule_bans_user_image_with_faces: "Images with faces are not allowed", rule_bans_user_text_prompt: "Text prompt violates content policy", rule_bans_user_content: "Content violates content policy", rule_bans_generated_video: "Generated video flagged by content policy", rule_bans_generated_audio: "Generated audio flagged by content policy", rule_bans_generated_content: "Generated content flagged by content policy", generation_failed: "Generation failed", unknown: "An unknown error occurred" };
function re(e) {
  const { mediaType: n } = e, a = l.useRef(new B()), [o, d] = l.useState([]), [c, y] = l.useState([]), [h, _] = l.useState([]), b = l.useRef(/* @__PURE__ */ new Map()), p = l.useRef(/* @__PURE__ */ new Set()), g = l.useRef(false), w = l.useRef(/* @__PURE__ */ new Set()), m = l.useCallback(async () => {
    try {
      const { tasks: i } = await V(), s = i.filter((t) => ne(t) === n && !w.current.has(t.id)), r = s.filter((t) => t.task_status === "pending" || t.task_status === "started").sort((t, u) => u.created_at.getTime() - t.created_at.getTime()).map((t) => ae(t, n, b.current)), S = s.filter((t) => ee.has(String(t.task_status))).sort((t, u) => u.updated_at.getTime() - t.updated_at.getTime()).map((t) => se(t, n)), f = s.filter((t) => String(t.task_status) === "complete_success"), v = new Set(f.map((t) => t.id));
      let T = [];
      if (g.current) {
        const t = f.filter((u) => !p.current.has(u.id));
        t.length > 0 && (T = (await Promise.all(t.map((M) => ie(M, n, a.current)))).flat());
      }
      g.current = true, p.current = v;
      const k = new Set(r.map((t) => t.id));
      for (const t of Array.from(b.current.keys())) k.has(t) || b.current.delete(t);
      T.length > 0 && _((t) => {
        const u = new Set(t.map((L) => L.id));
        return [...T.filter((L) => !u.has(L.id)), ...t];
      }), d(r), y(S);
    } catch {
    }
  }, [n]), C = l.useCallback((i) => {
    i.length !== 0 && _((s) => {
      const r = new Set(s.map((f) => f.id)), S = i.filter((f) => !r.has(f.id));
      return S.length === 0 ? s : [...S, ...s];
    });
  }, []);
  z(async (i) => {
    var _a;
    if (n !== "image" || !((_a = i.generated_images) == null ? void 0 : _a.length)) return;
    const s = (/* @__PURE__ */ new Date()).toISOString();
    C(i.generated_images.map((r) => ({ id: r.media_token, label: "Image Generation", thumbnail: R(r.maybe_thumbnail_template, { width: I.LARGE }) ?? r.cdn_url, fullImage: r.cdn_url, createdAt: s, mediaClass: "image" }))), m();
  }), K(async (i) => {
    if (n !== "video" || !i.generated_video) return;
    const s = i.generated_video;
    C([{ id: s.media_token, label: "Video Generation", thumbnail: R(s.maybe_thumbnail_template, { width: I.LARGE }) ?? null, fullImage: s.cdn_url, createdAt: (/* @__PURE__ */ new Date()).toISOString(), mediaClass: "video" }]), m();
  });
  const D = l.useRef(h);
  D.current = h;
  const U = l.useRef(/* @__PURE__ */ new Map());
  l.useEffect(() => {
    if (n !== "video") return;
    let i = false, s = false;
    const r = async () => {
      if (!s) {
        s = true;
        try {
          await S();
        } finally {
          s = false;
        }
      }
    }, S = async () => {
      var _a, _b;
      const v = Date.now(), T = D.current.filter((k) => {
        if (k.thumbnail) return false;
        const t = U.current.get(k.id) ?? v;
        return U.current.set(k.id, t), v - t < Y;
      });
      for (const k of T) {
        const t = await a.current.GetMediaFileByToken({ mediaFileToken: k.id });
        if (i) return;
        const u = t.success ? (_a = t.data) == null ? void 0 : _a.media_links : void 0;
        if (!((_b = u == null ? void 0 : u.maybe_video_previews) == null ? void 0 : _b.animated) && !(u == null ? void 0 : u.maybe_thumbnail_template)) continue;
        const M = N(u, "video", { size: I.LARGE }), L = x(u, { size: I.LARGE });
        _((P) => P.map((A) => A.id === k.id ? { ...A, thumbnail: M, stillThumbnail: L } : A));
      }
    }, f = setInterval(r, X);
    return () => {
      i = true, clearInterval(f);
    };
  }, [n]), l.useEffect(() => {
    H(), m();
    const i = setInterval(m, W), s = () => m();
    window.addEventListener("task-queue-update", s);
    let r = false;
    const S = E("generation-complete-event", () => {
      r || m();
    }), f = E("generation-failed-event", () => {
      r || m();
    });
    return () => {
      r = true, clearInterval(i), window.removeEventListener("task-queue-update", s), S.then((v) => v()), f.then((v) => v());
    };
  }, [m]);
  const F = l.useCallback(async (i) => {
    w.current.add(i), y((s) => s.filter((r) => r.id !== i));
    try {
      await j(i);
    } catch {
    }
  }, []);
  return { inProgress: o, failed: c, newlyCompleted: h, dismissFailed: F, refresh: m };
}
function ne(e) {
  const n = e.task_type ? String(e.task_type).toLowerCase() : "", a = e.model_type ? String(e.model_type).toLowerCase() : "", o = n.includes("gaussian") || a.includes("marble") || a.includes("worldlabs");
  return n.includes("3d") || n.includes("object") || n.includes("dimensional") || o ? "other" : n.includes("video") ? "video" : n.includes("image") ? "image" : "other";
}
function O(e) {
  var _a;
  const n = e.model_type ? String(e.model_type) : "", a = n ? ((_a = $(n)) == null ? void 0 : _a.fullName) ?? Q(n) : void 0, o = e.provider ? Z(String(e.provider).toLowerCase()) : void 0;
  return a && o ? `${a} \xB7 ${o}` : a || o || "Unknown model";
}
function ae(e, n, a) {
  var _a;
  const o = Date.now(), d = e.created_at.getTime();
  let c = a.get(e.id);
  c || (c = ((_a = e.model_type ? q.find((p) => p.tauriId === String(e.model_type) || p.id === String(e.model_type)) : void 0) == null ? void 0 : _a.progressBarTime) ?? (n === "video" ? 9e5 : 3e4), a.set(e.id, c));
  const y = o - d, h = Math.min(95, Math.max(0, y / c * 100)), _ = G(e.id, e.model_type ? String(e.model_type) : void 0, d);
  return { id: e.id, prompt: (_ == null ? void 0 : _.prompt) ?? "", modelId: e.model_type ? String(e.model_type) : "", modelLabel: O(e), progress: h, estimatedTimeLeftMs: Math.max(0, c - y), createdAt: e.created_at.toISOString(), batchCount: _ == null ? void 0 : _.batchCount, mediaClass: n };
}
function se(e, n) {
  var _a;
  const a = e.failure_reason, o = a && (te[a.failure_type] || a.failure_message) || void 0, d = (a == null ? void 0 : a.failure_message) && a.failure_type !== "unknown" ? a.failure_message : void 0, c = G(e.id, e.model_type ? String(e.model_type) : void 0, e.created_at.getTime());
  return { id: e.id, prompt: (c == null ? void 0 : c.prompt) ?? "", modelId: e.model_type ? String(e.model_type) : "", modelLabel: O(e), failureReason: o, failureMessage: d, status: String(e.task_status), createdAt: e.created_at.toISOString(), refImageUrl: (_a = c == null ? void 0 : c.refImageUrls) == null ? void 0 : _a[0], mediaClass: n };
}
async function ie(e, n, a) {
  var _a, _b, _c, _d, _e;
  const o = (_a = e.completed_item) == null ? void 0 : _a.primary_media_file;
  if (!o) return [];
  const c = ((_b = G(e.id, e.model_type ? String(e.model_type) : void 0, e.created_at.getTime())) == null ? void 0 : _b.prompt) || (n === "video" ? "Video Generation" : "Image Generation"), y = e.model_type ? String(e.model_type) : void 0, h = e.created_at.toISOString(), _ = { id: o.token, label: c, thumbnail: R(o.maybe_thumbnail_url_template, { width: I.LARGE }) ?? null, fullImage: o.cdn_url || null, createdAt: h, mediaClass: n, modelId: y, batchImageToken: (_c = e.completed_item) == null ? void 0 : _c.maybe_batch_token }, b = (_d = e.completed_item) == null ? void 0 : _d.maybe_batch_token;
  if (!b) return [_];
  try {
    const p = await a.GetMediaFilesByBatchToken({ batchToken: b });
    return !p.success || !((_e = p.data) == null ? void 0 : _e.length) ? [_] : p.data.map((g) => {
      var _a2;
      const w = (_a2 = g.media_links) == null ? void 0 : _a2.cdn_url;
      if (!w) return null;
      const m = N(g.media_links, n, { size: I.LARGE });
      return { id: g.token, label: c, thumbnail: m || w, stillThumbnail: n === "video" ? x(g.media_links, { size: I.LARGE }) : null, fullImage: w, createdAt: h, mediaClass: n, modelId: y, batchImageToken: b };
    }).filter((g) => g !== null);
  } catch {
    return [_];
  }
}
export {
  K as a,
  re as u
};
