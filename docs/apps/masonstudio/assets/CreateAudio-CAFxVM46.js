import { ao as Q, ap as at, r as u, aa as Nt, aq as Pt, af as Ft, ar as rt, aj as it, ai as oe, ak as lt, as as xe, am as Ot, an as Ut, j as o, P as ve, at as ct, au as Bt, t as dt, av as h, e as Ht, d as Gt, aw as Ze, ax as $t, ay as qt, g as zt, T as Y, h as Vt, l as We, m as Kt, D as Jt, n as Yt, o as Xt, az as Zt, p as Wt, q as Qt, aA as es, aB as _e, aC as Qe, x as O, y as ts, v as ss, O as et, U as ns, V as os, W as as, X as rs, Y as is, $ as ls, a0 as cs, a7 as ds, a2 as us, aD as ms, aE as ps } from "./index-DgTWmIJJ.js";
import { u as hs } from "./useAutoGrowEditorHeight-B0wdbG8E.js";
import { u as gs, a as fs, D as _s, b as ys } from "./DesktopGenerationGallery-eaA_rOV-.js";
import "./CreateEmptyState-C3Uc_VBc.js";
/**
* @license lucide-react v0.512.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const bs = [["path", { d: "m2 2 8 8", key: "1v6059" }], ["path", { d: "m22 2-8 8", key: "173r8a" }], ["ellipse", { cx: "12", cy: "9", rx: "10", ry: "5", key: "liohsx" }], ["path", { d: "M7 13.4v7.9", key: "1yi6u9" }], ["path", { d: "M12 14v8", key: "1tn2tj" }], ["path", { d: "M17 13.4v7.9", key: "eqz2v3" }], ["path", { d: "M2 9v8a10 5 0 0 0 20 0V9", key: "1750ul" }]], xs = Q("drum", bs);
/**
* @license lucide-react v0.512.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const vs = [["line", { x1: "2", x2: "22", y1: "2", y2: "22", key: "a6p6uj" }], ["path", { d: "M18.89 13.23A7.12 7.12 0 0 0 19 12v-2", key: "80xlxr" }], ["path", { d: "M5 10v2a7 7 0 0 0 12 5", key: "p2k8kg" }], ["path", { d: "M15 9.34V5a3 3 0 0 0-5.68-1.33", key: "1gzdoj" }], ["path", { d: "M9 9v3a3 3 0 0 0 5.12 2.12", key: "r2i35w" }], ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "x3vr5v" }]], tt = Q("mic-off", vs);
/**
* @license lucide-react v0.512.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const As = [["path", { d: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z", key: "131961" }], ["path", { d: "M19 10v2a7 7 0 0 1-14 0v-2", key: "1vc78b" }], ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "x3vr5v" }]], st = Q("mic", As);
/**
* @license lucide-react v0.512.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ks = [["line", { x1: "21", x2: "14", y1: "4", y2: "4", key: "obuewd" }], ["line", { x1: "10", x2: "3", y1: "4", y2: "4", key: "1q6298" }], ["line", { x1: "21", x2: "12", y1: "12", y2: "12", key: "1iu8h1" }], ["line", { x1: "8", x2: "3", y1: "12", y2: "12", key: "ntss68" }], ["line", { x1: "21", x2: "16", y1: "20", y2: "20", key: "14d8ph" }], ["line", { x1: "12", x2: "3", y1: "20", y2: "20", key: "m0wm8r" }], ["line", { x1: "14", x2: "14", y1: "2", y2: "6", key: "14e1ph" }], ["line", { x1: "8", x2: "8", y1: "10", y2: "14", key: "1i6ji0" }], ["line", { x1: "16", x2: "16", y1: "18", y2: "22", key: "1lctlv" }]], Ms = Q("sliders-horizontal", ks);
/**
* @license lucide-react v0.512.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ws = [["path", { d: "m15 5 6.3 6.3a2.4 2.4 0 0 1 0 3.4L17 19", key: "1cbfv1" }], ["path", { d: "M9.586 5.586A2 2 0 0 0 8.172 5H3a1 1 0 0 0-1 1v5.172a2 2 0 0 0 .586 1.414L8.29 18.29a2.426 2.426 0 0 0 3.42 0l3.58-3.58a2.426 2.426 0 0 0 0-3.42z", key: "135mg7" }], ["circle", { cx: "6.5", cy: "9.5", r: ".5", fill: "currentColor", key: "5pm5xn" }]], Is = Q("tags", ws);
var P = ((t) => (t.PENDING = "pending", t.STARTED = "started", t.ATTEMPT_FAILED = "attempt_failed", t.COMPLETE_SUCCESS = "complete_success", t.COMPLETE_FAILURE = "complete_failure", t.DEAD = "dead", t.CANCELLED_BY_USER = "cancelled_by_user", t.CANCELLED_BY_SYSTEM = "cancelled_by_system", t))(P || {});
class Ss extends at {
  GetPreviewStatusByJobToken({ token: e }) {
    const n = `${this.getApiSchemeAndHost()}/v1/workflows/preview_status/${e}`;
    return this.get({ endpoint: n }).then((a) => ({ success: a.success, data: a.data })).catch((a) => ({ success: false, errorMessage: a.message }));
  }
  GetJobByToken({ token: e }) {
    const n = `${this.getApiSchemeAndHost()}/v1/jobs/job/${e}`;
    return this.get({ endpoint: n }).then((a) => ({ success: a.success, data: a.state })).catch((a) => ({ success: false, errorMessage: a.message }));
  }
  ListJobs() {
    const e = `${this.getApiSchemeAndHost()}/v1/jobs/batch`;
    return this.get({ endpoint: e }).then((n) => ({ success: n.success, data: n.job_states })).catch((n) => ({ success: false, errorMessage: n.message }));
  }
  ListRecentJobs() {
    const e = `${this.getApiSchemeAndHost()}/v1/jobs/session`;
    return this.get({ endpoint: e }).then((n) => ({ success: n.success, data: n.jobs })).catch((n) => ({ success: false, errorMessage: n.message }));
  }
  DeleteJobByToken(e) {
    const n = `${this.getApiSchemeAndHost()}/v1/jobs/job/${e}`;
    return this.delete({ endpoint: n }).then((a) => ({ success: a.success })).catch((a) => ({ success: false, errorMessage: a.message }));
  }
}
function T(t) {
  return Object.fromEntries(Object.entries(t).filter(([, e]) => e != null));
}
function X(t) {
  return Object.fromEntries(Object.entries(t).map(([e, n]) => e.endsWith("_media_tokens") && Array.isArray(n) ? [e, [...new Set(n)]] : [e, n]));
}
class Ae extends at {
  async getImageModels(e) {
    const n = e ? { provider: e, catalog_version: "3" } : { catalog_version: "3" };
    return this.get({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/models/image`, query: n });
  }
  async getVideoModels(e) {
    const n = e ? { provider: e, catalog_version: "3" } : { catalog_version: "3" };
    return this.get({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/models/video`, query: n });
  }
  async getAudioModels(e) {
    const n = e ? { provider: e } : void 0;
    return this.get({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/models/audio`, query: n });
  }
  async getMeshModels(e) {
    const n = e ? { provider: e } : void 0;
    return this.get({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/models/mesh`, query: n });
  }
  async getSplatModels(e) {
    const n = e ? { provider: e } : void 0;
    return this.get({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/models/splat`, query: n });
  }
  async estimateImageCost(e) {
    return this.post({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/cost/image`, body: T(e) });
  }
  async estimateVideoCost(e) {
    return this.post({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/cost/video`, body: T(e) });
  }
  async estimateAudioCost(e) {
    return this.post({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/cost/audio`, body: T(e) });
  }
  async estimateMeshCost(e) {
    return this.post({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/cost/mesh`, body: T(e) });
  }
  async estimateSplatCost(e) {
    return this.post({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/cost/splat`, body: T(e) });
  }
  async generateImage(e) {
    return this.post({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/generate/image`, body: T(X(e)) });
  }
  async generateVideo(e) {
    return this.post({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/generate/video`, body: T(X(e)) });
  }
  async generateAudio(e) {
    return this.post({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/generate/audio`, body: T(X(e)) });
  }
  async generateMesh(e) {
    return this.post({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/generate/mesh`, body: T(X(e)) });
  }
  async generateSplat(e) {
    return this.post({ endpoint: `${this.getApiSchemeAndHost()}/v1/omni_gen/generate/splat`, body: T(X(e)) });
  }
}
const Cs = /* @__PURE__ */ new Set([P.PENDING, P.STARTED]), Ls = /* @__PURE__ */ new Set([P.COMPLETE_SUCCESS]), js = /* @__PURE__ */ new Set([P.ATTEMPT_FAILED, P.COMPLETE_FAILURE, P.DEAD, P.CANCELLED_BY_USER, P.CANCELLED_BY_SYSTEM]), Ts = { rule_bans_user_image: "Image violates content policy", rule_bans_user_image_with_faces: "Images with faces are not allowed", rule_bans_user_text_prompt: "Text prompt violates content policy", rule_bans_user_content: "Content violates content policy", rule_bans_generated_video: "Generated video flagged by content policy", rule_bans_generated_audio: "Generated audio flagged by content policy", rule_bans_generated_content: "Generated content flagged by content policy", generation_failed: "Generation failed", unknown: "An unknown error occurred" }, Es = { image: 3e4, video: 9e5, audio: 12e4, dimensional: 12e4, mesh: 12e4, splat: 12e4 }, ae = /* @__PURE__ */ new Map();
function ut(t) {
  var _a;
  const e = ((_a = t.request.inference_category) == null ? void 0 : _a.toLowerCase()) ?? "";
  return e.includes("video") ? "video" : e.includes("object") ? "object" : e.includes("splat") || e.includes("gaussian") ? "splat" : e.includes("image") ? "image" : e.includes("audio") ? "audio" : "other";
}
function ke(t) {
  const e = ut(t);
  return e === "object" || e === "splat" ? "dimensional" : e === "other" ? "image" : e;
}
function mt(t) {
  var _a, _b, _c;
  const e = t == null ? void 0 : t.cover_image;
  return e ? ((_b = (_a = e.maybe_links) == null ? void 0 : _a.maybe_thumbnail_template) == null ? void 0 : _b.replace("{WIDTH}", "512")) ?? ((_c = e.maybe_links) == null ? void 0 : _c.cdn_url) ?? e.maybe_cover_image_public_bucket_url ?? null : null;
}
function pt(t, e) {
  const n = t.request.maybe_prompt_token, a = n ? (e == null ? void 0 : e.get(n)) ?? xe(n) : void 0, r = (a == null ? void 0 : a.maybe_model_type) ?? t.request.maybe_model_type ?? "", l = (a == null ? void 0 : a.maybe_generation_provider) ?? r, c = r ? Ot(r) : void 0, p = l ? Ut(l.toLowerCase()) : void 0;
  return c && p ? `${c} \xB7 ${p}` : c || p || "Unknown model";
}
function Me(t, e) {
  var _a;
  const n = t.request.maybe_prompt_token;
  return ((_a = n ? (e == null ? void 0 : e.get(n)) ?? xe(n) : void 0) == null ? void 0 : _a.maybe_positive_prompt) || t.request.maybe_raw_inference_text || "";
}
function ht(t, e) {
  var _a;
  const n = t.request.maybe_prompt_token;
  return ((_a = n ? (e == null ? void 0 : e.get(n)) ?? xe(n) : void 0) == null ? void 0 : _a.maybe_model_type) ?? t.request.maybe_model_type ?? "";
}
function Rs(t, e) {
  var _a;
  const n = Date.now(), a = new Date(t.created_at).getTime(), r = t.request.maybe_model_type, l = ke(t);
  let c = ae.get(t.job_token);
  c || (c = ((_a = r ? Ft.find((x) => x.tauriId === r || x.id === r) : void 0) == null ? void 0 : _a.progressBarTime) ?? Es[l], ae.set(t.job_token, c));
  const p = n - a, g = Math.min(95, p / c * 100), w = Math.max(0, c - p);
  return { id: t.job_token, prompt: Me(t, e), modelId: ht(t, e), modelLabel: pt(t, e), progress: g, estimatedTimeLeftMs: w, createdAt: t.created_at, promptToken: t.request.maybe_prompt_token ?? void 0, mediaClass: l };
}
function Ds(t, e) {
  const n = t.status.maybe_failure_category_updated || t.status.maybe_failure_category, a = t.status.maybe_failure_message || t.status.maybe_extra_status_description, r = n ? Ts[n] || a || void 0 : a || void 0, l = a && n !== "unknown" ? a : void 0, c = t.request.maybe_prompt_token ?? void 0, p = c ? e.get(c) : void 0, g = Ps(p);
  return { id: t.job_token, prompt: Me(t, e), modelId: ht(t, e), modelLabel: pt(t, e), failureReason: r, failureMessage: l, status: t.status.status, createdAt: t.created_at, promptToken: c, refImageUrl: g, mediaClass: ke(t) };
}
const Ns = /* @__PURE__ */ new Set(["vid_ref", "audioref"]);
function Ps(t) {
  var _a;
  const e = t == null ? void 0 : t.maybe_context_images;
  if (e == null ? void 0 : e.length) for (const n of e) {
    if (Ns.has(n.semantic)) continue;
    const a = (_a = n.media_links) == null ? void 0 : _a.cdn_url;
    if (a) return a;
  }
}
function Fs(t, e) {
  var _a;
  const n = t.maybe_result;
  if (!(n == null ? void 0 : n.entity_token)) return null;
  const a = ke(t), r = a === "audio" ? null : rt(a) ? mt(n) : it(n.media_links, a, { size: oe.LARGE });
  return { id: n.entity_token, label: Me(t, e) || "Generation", thumbnail: r, stillThumbnail: a === "video" ? lt(n.media_links, { size: oe.LARGE }) : null, fullImage: ((_a = n.media_links) == null ? void 0 : _a.cdn_url) || null, createdAt: t.created_at, mediaClass: a, modelId: t.request.maybe_model_type ?? void 0 };
}
async function Os(t, e) {
  var _a, _b;
  try {
    const a = (_a = (await e.GetMediaFileByToken({ mediaFileToken: t.id })).data) == null ? void 0 : _a.maybe_batch_token;
    if (!a) return [t];
    const r = await e.GetMediaFilesByBatchToken({ batchToken: a });
    return !r.success || !((_b = r.data) == null ? void 0 : _b.length) ? [t] : r.data.map((l) => {
      var _a2;
      const c = (_a2 = l.media_links) == null ? void 0 : _a2.cdn_url;
      if (!c) return null;
      const p = t.mediaClass === "audio" ? null : rt(t.mediaClass) ? mt(l) : it(l.media_links, t.mediaClass, { size: oe.LARGE }) || c;
      return { id: l.token, label: t.label, thumbnail: p, stillThumbnail: t.mediaClass === "video" ? lt(l.media_links, { size: oe.LARGE }) : null, fullImage: c, createdAt: t.createdAt, mediaClass: t.mediaClass, modelId: t.modelId, batchImageToken: a, durationMillis: l.maybe_duration_millis ?? void 0 };
    }).filter((l) => l !== null);
  } catch {
    return [t];
  }
}
function Us(t) {
  const { mediaType: e, enabled: n = true } = t, a = u.useRef(new Ss()), r = u.useRef(new Nt()), [l, c] = u.useState([]), [p, g] = u.useState([]), [w, f] = u.useState([]), x = u.useRef(/* @__PURE__ */ new Set()), I = u.useRef(/* @__PURE__ */ new Set()), v = u.useRef(false), E = u.useMemo(() => {
    const i = [];
    for (const b of l) b.request.maybe_prompt_token && i.push(b.request.maybe_prompt_token);
    for (const b of p) b.request.maybe_prompt_token && i.push(b.request.maybe_prompt_token);
    return i;
  }, [l, p]), R = Pt(E), F = u.useMemo(() => l.slice().sort((i, b) => new Date(b.created_at).getTime() - new Date(i.created_at).getTime()).map((i) => Rs(i, R)), [l, R]), B = u.useMemo(() => p.slice().sort((i, b) => new Date(b.updated_at).getTime() - new Date(i.updated_at).getTime()).map((i) => Ds(i, R)), [p, R]), d = u.useCallback(async () => {
    try {
      const i = await a.current.ListRecentJobs();
      if (!i.success || !i.data) return;
      const D = i.data.filter((m) => ut(m) === e), ee = D.filter((m) => Cs.has(m.status.status)), G = D.filter((m) => js.has(m.status.status)), re = new Set(G.map((m) => m.job_token));
      v.current && G.some((m) => !I.current.has(m.job_token)) && (window.dispatchEvent(new Event("credits-change")), setTimeout(() => {
        window.dispatchEvent(new Event("credits-change"));
      }, 2500)), I.current = re;
      const z = D.filter((m) => Ls.has(m.status.status)), ie = new Set(z.map((m) => m.job_token));
      let $ = [];
      if (v.current) {
        const m = z.filter((L) => !x.current.has(L.job_token));
        if (m.length > 0) {
          const L = m.map((j) => Fs(j)).filter((j) => j !== null);
          L.length > 0 && ($ = (await Promise.all(L.map((N) => Os(N, r.current)))).flat());
        }
      }
      v.current = true, x.current = ie;
      const le = new Set(ee.map((m) => m.job_token));
      for (const m of ae.keys()) le.has(m) || ae.delete(m);
      $.length > 0 && f((m) => {
        const L = new Set(m.map((N) => N.id));
        return [...$.filter((N) => !L.has(N.id)), ...m];
      }), c(ee), g(G);
    } catch {
    }
  }, [e]);
  u.useEffect(() => {
    if (!n) return;
    d();
    const i = setInterval(d, 5e3), b = () => d();
    return window.addEventListener("task-queue-update", b), () => {
      clearInterval(i), window.removeEventListener("task-queue-update", b);
    };
  }, [d, n]);
  const A = u.useCallback(async (i) => {
    try {
      await a.current.DeleteJobByToken(i), g((b) => b.filter((D) => D.job_token !== i));
    } catch {
    }
  }, []);
  return { inProgress: F, failed: B, newlyCompleted: w, dismissFailed: A, refresh: d };
}
const Bs = "Couldn't start generation - the service is temporarily unavailable. Try again shortly.";
let U = null, ne = false, Z = null, W = [];
function nt() {
  W.forEach((t) => t()), W = [];
}
function Hs() {
  if (U || ne) return;
  ne = true, Z = null, new Ae().getAudioModels().then((e) => {
    var _a;
    ne = false, e.success && ((_a = e.models) == null ? void 0 : _a.length) ? U = e.models.filter((n) => n.is_disabled !== true) : (Z = "No audio models returned from API", console.warn("[OmniGen] Audio models response:", e)), nt();
  }, (e) => {
    ne = false, Z = (e == null ? void 0 : e.message) ?? "Failed to fetch audio models", console.error("[OmniGen] Failed to fetch audio models:", e), nt();
  });
}
function Gs() {
  const [t, e] = u.useState(U ?? []), [n, a] = u.useState(!U), [r, l] = u.useState(Z);
  return u.useEffect(() => {
    if (U) {
      e(U), a(false), l(null);
      return;
    }
    const c = () => {
      a(false), U ? (e(U), l(null)) : l(Z);
    };
    return W.push(c), Hs(), () => {
      W = W.filter((p) => p !== c);
    };
  }, []), { models: t, isLoading: n, error: r };
}
const $s = /* @__PURE__ */ new Set(["suno_remix", "suno_sample"]), S = (t) => t === true;
function qs(t, e) {
  var _a;
  return { model: t.model, idempotency_token: crypto.randomUUID(), prompt: e.prompt.trim() || null, style_prompt: S(t.style_prompt_supported) && e.stylePrompt.trim() ? e.stylePrompt.trim() : null, audio_media_tokens: S(t.audio_references_supported) && e.audioMediaTokens.length ? e.audioMediaTokens : null, image_media_tokens: S(t.image_references_supported) && e.imageMediaTokens.length ? e.imageMediaTokens : null, keep_lyrics: S(t.keep_lyrics_supported) ? e.keepLyrics : null, is_instrumental: S(t.instrumental_toggle_supported) ? e.isInstrumental : null, is_loopable: S(t.loopable_toggle_supported) ? e.isLoopable : null, bpm: S(t.bpm_supported) && e.bpm !== null ? e.bpm : null, musical_key: S(t.musical_key_supported) ? e.musicalKey : null, sample_rate_hz: ((_a = t.sample_rate_hz_options) == null ? void 0 : _a.length) ? e.sampleRateHz : null, speed: S(t.speed_supported) ? e.speed : null, volume: S(t.volume_supported) ? e.volume : null, pitch: S(t.pitch_supported) ? e.pitch : null };
}
async function zs(t, e, n = Ks) {
  var _a;
  const a = qs(t, e);
  try {
    const r = await n(a);
    return r.success && r.inference_job_token ? { success: true, jobTokens: ((_a = r.all_job_tokens) == null ? void 0 : _a.length) ? r.all_job_tokens : [r.inference_job_token] } : { success: false, jobTokens: [], error: "Generation failed" };
  } catch (r) {
    return { success: false, jobTokens: [], error: r.error_message ?? r.message ?? "Request failed", errorCode: Vs(r) };
  }
}
function Vs(t) {
  const e = t instanceof Error ? t.message : String(t), n = /status:\s*(\d+)/.exec(e);
  return n ? Number(n[1]) : void 0;
}
const Ks = (t) => new Ae().generateAudio(t), Js = (t) => new Ae().estimateAudioCost(t);
function Ys(t, e = Js) {
  const [n, a] = u.useState(null), r = u.useRef(0);
  return u.useEffect(() => {
    const l = ++r.current;
    if (!t.model) {
      a(null);
      return;
    }
    const c = { model: t.model, audio_media_tokens: t.audioReferenceCount ? new Array(t.audioReferenceCount).fill("placeholder") : null, image_media_tokens: t.hasImageReference ? ["placeholder"] : null, sample_rate_hz: t.sampleRateHz ?? null };
    return e(c).then((p) => {
      l === r.current && (p.success && p.cost_in_credits != null ? a(p.cost_in_credits) : a(null));
    }, () => {
      l === r.current && a(null);
    }), () => {
      r.current++;
    };
  }, [e, t.model, t.audioReferenceCount, t.hasImageReference, t.sampleRateHz]), n;
}
const Xs = 0.5, Zs = 2, Ws = 0.5, Qs = 2, en = -12, tn = 12;
function sn({ sampleRateOptions: t, sampleRateHz: e, onSampleRateChange: n, showSpeed: a = false, speed: r = 1, onSpeedChange: l, showVolume: c = false, volume: p = 1, onVolumeChange: g, showPitch: w = false, pitch: f = 0, onPitchChange: x }) {
  const I = !!(t == null ? void 0 : t.length) && n !== void 0;
  return o.jsx(ve, { mode: "default", panelTitle: "Tuning", triggerIcon: o.jsx(Ms, { className: "h-3.5 w-3.5" }), triggerLabel: "Tuning", children: o.jsxs("div", { className: "w-60 space-y-3.5 pb-0.5", children: [I && o.jsxs("div", { children: [o.jsx("div", { className: "mb-1.5 text-xs font-medium text-base-fg/60", children: "Sample rate" }), o.jsx("div", { className: "flex flex-wrap gap-1", children: t.map((v) => o.jsx("button", { type: "button", onClick: () => n == null ? void 0 : n(v), className: `rounded-[3px] border px-2 py-1 text-xs font-medium transition-colors ${v === e ? "border-white/30 bg-white/15 text-base-fg" : "border-transparent bg-white/5 text-base-fg/60 hover:bg-white/10 hover:text-base-fg"}`, children: nn(v) }, v)) })] }), a && o.jsx(ye, { label: "Speed", valueLabel: `${r.toFixed(2)}\xD7`, min: Xs, max: Zs, step: 0.05, value: r, onChange: (v) => l == null ? void 0 : l(v) }), c && o.jsx(ye, { label: "Volume", valueLabel: `${p.toFixed(2)}\xD7`, min: Ws, max: Qs, step: 0.05, value: p, onChange: (v) => g == null ? void 0 : g(v) }), w && o.jsx(ye, { label: "Pitch", valueLabel: `${f > 0 ? "+" : ""}${f} st`, min: en, max: tn, step: 1, value: f, onChange: (v) => x == null ? void 0 : x(v) })] }) });
}
function ye({ label: t, valueLabel: e, min: n, max: a, step: r, value: l, onChange: c }) {
  return o.jsxs("div", { children: [o.jsxs("div", { className: "mb-1 flex items-center justify-between", children: [o.jsx("span", { className: "text-xs font-medium text-base-fg/60", children: t }), o.jsx("span", { className: "text-xs font-medium tabular-nums text-base-fg", children: e })] }), o.jsx(ct, { min: n, max: a, step: r, value: l, onChange: c, variant: "filled" })] });
}
function nn(t) {
  const e = t / 1e3;
  return `${Number.isInteger(e) ? e.toString() : e.toFixed(1)} kHz`;
}
const on = 40, an = 240, rn = 120, ot = [{ value: "auto", label: "Auto", shortLabel: "Auto" }, { value: "c_major", label: "C Major", shortLabel: "C" }, { value: "c_minor", label: "C Minor", shortLabel: "Cm" }, { value: "d_major", label: "D Major", shortLabel: "D" }, { value: "d_minor", label: "D Minor", shortLabel: "Dm" }, { value: "f_major", label: "F Major", shortLabel: "F" }, { value: "f_minor", label: "F Minor", shortLabel: "Fm" }, { value: "g_major", label: "G Major", shortLabel: "G" }, { value: "g_minor", label: "G Minor", shortLabel: "Gm" }, { value: "a_major", label: "A Major", shortLabel: "A" }, { value: "a_minor", label: "A Minor", shortLabel: "Am" }, { value: "b_major", label: "B Major", shortLabel: "B" }, { value: "b_minor", label: "B Minor", shortLabel: "Bm" }];
function ln({ showBpm: t = false, bpm: e = null, onBpmChange: n, showMusicalKey: a = false, musicalKey: r = "auto", onMusicalKeyChange: l }) {
  var _a;
  const c = ((_a = ot.find((g) => g.value === r)) == null ? void 0 : _a.shortLabel) ?? "Auto", p = [t ? e === null ? "Auto BPM" : `${e} BPM` : null, a ? c : null].filter(Boolean).join(" \xB7 ");
  return o.jsx(ve, { mode: "default", panelTitle: "Beat & Key", triggerIcon: o.jsx(xs, { className: "h-3.5 w-3.5" }), triggerLabel: p || "Beat", children: o.jsxs("div", { className: "w-60 space-y-3.5 pb-0.5", children: [t && o.jsxs("div", { children: [o.jsxs("div", { className: "mb-1 flex items-center justify-between", children: [o.jsx("span", { className: "text-xs font-medium text-base-fg/60", children: "BPM" }), o.jsxs("div", { className: "flex items-center gap-1.5", children: [o.jsx("span", { className: "text-xs font-medium tabular-nums text-base-fg", children: e === null ? "Auto" : e }), e !== null && o.jsx("button", { type: "button", onClick: () => n == null ? void 0 : n(null), className: "rounded-[3px] bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-base-fg/60 transition-colors hover:bg-white/10 hover:text-base-fg", children: "Auto" })] })] }), o.jsx(ct, { min: on, max: an, step: 1, value: e ?? rn, onChange: (g) => n == null ? void 0 : n(g), variant: "filled" })] }), a && o.jsxs("div", { children: [o.jsx("div", { className: "mb-1.5 text-xs font-medium text-base-fg/60", children: "Musical key" }), o.jsx("div", { className: "grid grid-cols-4 gap-1", children: ot.map((g) => o.jsx("button", { type: "button", title: g.label, onClick: () => l == null ? void 0 : l(g.value), className: `rounded-[3px] border px-1.5 py-1 text-xs font-medium transition-colors ${g.value === r ? "border-white/30 bg-white/15 text-base-fg" : "border-transparent bg-white/5 text-base-fg/60 hover:bg-white/10 hover:text-base-fg"} ${g.value === "auto" ? "col-span-4" : ""}`, children: g.shortLabel }, g.value)) })] })] }) });
}
function cn({ value: t, onChange: e, placeholder: n = "Style: e.g. dreamy synth-pop, female vocals", className: a = "" }) {
  const r = (l) => {
    e(l.target.value);
  };
  return o.jsxs("div", { className: dt("flex items-center gap-2 border-t border-white/10 px-1 pt-2", a), children: [o.jsx(Is, { className: "h-3.5 w-3.5 shrink-0 text-base-fg/40" }), o.jsx("input", { type: "text", value: t, onChange: r, placeholder: n, className: "min-w-0 flex-1 bg-transparent text-sm text-base-fg placeholder:text-base-fg/35 focus:outline-none" }), t.length > 0 && o.jsx("button", { type: "button", "aria-label": "Clear style", onClick: () => e(""), className: "flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] text-base-fg/40 transition-colors hover:bg-white/10 hover:text-base-fg", children: o.jsx(Bt, { className: "h-3 w-3" }) })] });
}
const dn = "suno_music", be = 600, C = (t) => t === true, un = (t) => new Promise((e) => {
  const n = document.createElement("audio");
  n.preload = "metadata", n.onloadedmetadata = () => e(Math.round(n.duration)), n.onerror = () => e(0), n.src = t;
}), mn = ({ generateAudio: t, models: e, uploadAudio: n, uploadImage: a, onEnqueuePressed: r, credits: l }) => {
  const c = h((s) => s.prompt), p = h((s) => s.setPrompt), g = h((s) => s.stylePrompt), w = h((s) => s.setStylePrompt), f = h((s) => s.selectedModelId), x = h((s) => s.setSelectedModelId), I = h((s) => s.isInstrumental), v = h((s) => s.setIsInstrumental), E = h((s) => s.keepLyrics), R = h((s) => s.setKeepLyrics), F = h((s) => s.isLoopable), B = h((s) => s.setIsLoopable), d = h((s) => s.bpm), A = h((s) => s.setBpm), i = h((s) => s.musicalKey), b = h((s) => s.setMusicalKey), D = h((s) => s.sampleRateHz), ee = h((s) => s.setSampleRateHz), G = h((s) => s.speed), re = h((s) => s.setSpeed), z = h((s) => s.volume), ie = h((s) => s.setVolume), $ = h((s) => s.pitch), le = h((s) => s.setPitch), m = h((s) => s.referenceAudios), L = h((s) => s.setReferenceAudios), j = h((s) => s.referenceImages), N = h((s) => s.setReferenceImages), [we, Ie] = u.useState(false), [gt, Se] = u.useState(false), ft = Ht((s) => s.enabled), [_t, Ce] = u.useState(false), [yt, Le] = u.useState([]), [bt, je] = u.useState(false), ce = u.useRef(null), { isExpanded: Te, toggleExpand: xt } = hs(ce, c), { isFullscreen: vt, openFullscreen: At, closeFullscreen: kt } = Gt(), _ = u.useMemo(() => {
    if (e.length) {
      if (f) {
        const s = e.find((y) => y.model === f);
        if (s) return s;
      }
      return e.find((s) => s.model === dn) ?? e[0];
    }
  }, [e, f]), Mt = C(_ == null ? void 0 : _.style_prompt_supported), wt = C(_ == null ? void 0 : _.instrumental_toggle_supported), It = C(_ == null ? void 0 : _.keep_lyrics_supported), St = C(_ == null ? void 0 : _.loopable_toggle_supported), Ee = C(_ == null ? void 0 : _.bpm_supported), Re = C(_ == null ? void 0 : _.musical_key_supported), te = (_ == null ? void 0 : _.sample_rate_hz_options) ?? null, De = C(_ == null ? void 0 : _.speed_supported), Ne = C(_ == null ? void 0 : _.volume_supported), Pe = C(_ == null ? void 0 : _.pitch_supported), Ct = !!(te == null ? void 0 : te.length) || De || Ne || Pe, V = C(_ == null ? void 0 : _.audio_references_supported), de = (_ == null ? void 0 : _.audio_references_max) ?? 1, se = C(_ == null ? void 0 : _.image_references_supported), Fe = $s.has((_ == null ? void 0 : _.model) ?? ""), ue = Fe && m.length !== 1, Oe = D != null && (te == null ? void 0 : te.includes(D)) ? D : (_ == null ? void 0 : _.sample_rate_hz_default) ?? (te == null ? void 0 : te[0]) ?? null, Lt = u.useMemo(() => e.map((s) => ({ label: s.full_name || s.model, selected: s.model === (_ == null ? void 0 : _.model), description: qt(s.model, s.extra_info_short), info: $t(s.model, s.extra_info) || void 0, icon: o.jsx("img", { src: Ze(s.model), alt: `${s.model} logo`, className: "h-4 w-4 icon-auto-contrast" }), action: s.model })), [e, _ == null ? void 0 : _.model]), Ue = (s) => {
    s.length > 0 && j.length > 0 && (N([]), O.error("Removed image reference \u2014 it can't be combined with audio")), L(s);
  }, me = Math.max(1, de - m.length), jt = u.useMemo(() => m.map((s) => s.mediaToken).filter((s) => !!s), [m]), Tt = (s) => {
    Le((y) => y.includes(s) ? y.filter((k) => k !== s) : y.length >= me ? me === 1 ? [s] : y : [...y, s]);
  }, Be = () => {
    Ce(false), Le([]);
  }, Et = async (s) => {
    const y = Math.max(0, de - m.length), k = s.slice(0, y).filter((q) => !!q.fullImage);
    je(true);
    try {
      const q = await Promise.all(k.map((M) => M.durationMillis != null ? Promise.resolve(Math.round(M.durationMillis / 1e3)) : un(M.fullImage))), K = [];
      let J = m.reduce((M, H) => M + H.duration, 0);
      for (let M = 0; M < k.length; M++) {
        const H = k[M], fe = q[M];
        if (J + fe > be) {
          O.error(`Total audio duration cannot exceed ${be}s`);
          break;
        }
        J += fe, K.push({ id: ss(), url: H.fullImage, file: new File([], "library-audio"), mediaToken: H.id, duration: fe });
      }
      K.length > 0 && Ue([...m, ...K]);
    } finally {
      je(false);
    }
    Be();
  }, Rt = (s) => {
    s.length > 0 && m.length > 0 && (L([]), O.error("Removed audio reference \u2014 it can't be combined with an image")), N(s);
  }, pe = u.useRef(null), he = zt({ acceptsImages: se, acceptsVideos: false, acceptsAudio: V, onDropFiles: ({ images: s, audios: y }) => {
    var _a, _b;
    y.length > 0 ? (_a = pe.current) == null ? void 0 : _a.addAudioFiles(y) : s.length > 0 && ((_b = pe.current) == null ? void 0 : _b.addImageFile(s[0]));
  } }), He = o.jsx(Qt, { dragState: he.dragState, acceptsImages: se, acceptsVideos: false, acceptsAudio: V }), Ge = (s) => {
    p(s.target.value);
  }, $e = (s) => {
    s.preventDefault();
    const y = s.clipboardData.getData("text"), k = s.currentTarget, { selectionStart: q, selectionEnd: K, value: J } = k, M = J.slice(0, q) + y + J.slice(K);
    p(M), requestAnimationFrame(() => {
      var _a;
      const H = Math.min(q + y.length, M.length);
      (_a = ce.current) == null ? void 0 : _a.setSelectionRange(H, H);
    });
  }, qe = (s) => {
    s.key === "Enter" && ft && !s.shiftKey && (s.preventDefault(), Ke());
  }, ge = m.length > 0 || j.length > 0, ze = c.length > 0 || g.length > 0 || ge, Ve = () => {
    p(""), w(""), L([]), N([]);
  }, Ke = async () => {
    if (!(!c.trim() || !_ || we)) {
      if (ue) {
        O.error(`${_.full_name ?? "This model"} needs an audio track to work from \u2014 add one first`);
        return;
      }
      Ie(true), ts("enqueue_audio");
      try {
        const s = { prompt: c, stylePrompt: g, audioMediaTokens: m.map((k) => k.mediaToken).filter((k) => k.length > 0), imageMediaTokens: j.map((k) => k.mediaToken).filter((k) => k.length > 0), isInstrumental: I, keepLyrics: E, isLoopable: F, bpm: d, musicalKey: i, sampleRateHz: Oe, speed: G, volume: z, pitch: $ }, y = await zs(_, s, t);
        if (!y.success) {
          y.errorCode === 402 ? O.error("Not enough credits for this generation") : y.errorCode != null && y.errorCode >= 500 ? O.error(Bs) : O.error(y.error ?? "Failed to start audio generation");
          return;
        }
        await (r == null ? void 0 : r(y.jobTokens));
      } catch (s) {
        console.error("PromptBoxAudio - enqueue failed", s), O.error("Failed to start audio generation. Please try again.");
      } finally {
        Ie(false);
      }
    }
  }, Je = o.jsx(Y, { content: "Model", position: "top", className: "z-50", closeOnClick: true, children: o.jsx(ve, { items: Lt, onSelect: (s) => {
    s.action && x(s.action);
  }, mode: "toggle", panelTitle: "Select Model", panelClassName: "w-[360px]", richList: true, triggerIcon: o.jsx("img", { src: Ze((_ == null ? void 0 : _.model) ?? ""), alt: "", className: "h-4 w-4 icon-auto-contrast" }), triggerLabel: (_ == null ? void 0 : _.full_name) ?? "Model" }) }), Ye = o.jsxs(o.Fragment, { children: [wt && o.jsx(Y, { content: I ? "Instrumental: ON" : "Instrumental: OFF", position: "top", className: "z-50", delay: 200, children: o.jsx(_e, { isActive: I, icon: tt, activeIcon: tt, label: "Instrumental", onClick: () => v(!I) }) }), It && o.jsx(Y, { content: E ? "Keep lyrics: ON" : "Keep lyrics: OFF", position: "top", className: "z-50", delay: 200, children: o.jsx(_e, { isActive: E, icon: st, activeIcon: st, label: "Keep lyrics", onClick: () => R(!E) }) }), St && o.jsx(Y, { content: F ? "Loop: ON" : "Loop: OFF", position: "top", className: "z-50", delay: 200, children: o.jsx(_e, { isActive: F, icon: Qe, activeIcon: Qe, label: "Loop", onClick: () => B(!F) }) })] }), Xe = o.jsxs(o.Fragment, { children: [(Ee || Re) && o.jsx(ln, { showBpm: Ee, bpm: d, onBpmChange: A, showMusicalKey: Re, musicalKey: i, onMusicalKeyChange: b }), Ct && o.jsx(sn, { sampleRateOptions: te, sampleRateHz: Oe, onSampleRateChange: ee, showSpeed: De, speed: G, onSpeedChange: re, showVolume: Ne, volume: z, onVolumeChange: ie, showPitch: Pe, pitch: $, onPitchChange: le })] }), Dt = V || se ? o.jsx(es, { ref: pe, referenceAudios: m, onReferenceAudiosChange: Ue, maxAudioCount: V ? de : 0, maxAudioRefDuration: be, uploadAudio: n, onPickAudioFromLibrary: V ? () => Ce(true) : void 0, audioRequired: Fe, imageSupported: se, referenceImages: j, onReferenceImagesChange: Rt, uploadImage: a }) : null;
  return o.jsxs(o.Fragment, { children: [o.jsx("div", { className: "relative z-20 flex flex-col", children: o.jsxs("div", { className: dt("glass relative w-full p-4 !transition-all duration-200", gt && "border-primary"), ...he.dropZoneProps, children: [He, Dt, o.jsx("div", { className: "flex gap-3", children: o.jsxs("div", { className: "promptbox-resize-wrap relative flex-1", children: [o.jsx("textarea", { ref: ce, rows: 1, placeholder: "Describe the music or sound you want...", className: "promptbox-scrollbar text-md min-h-[2.5em] w-full resize-y overflow-y-auto bg-transparent pr-8 text-base-fg placeholder-base-fg/60 transition-[height] duration-200 ease-out focus:outline-none", value: c, onChange: Ge, onPaste: $e, onKeyDown: qe, onFocus: () => Se(true), onBlur: () => Se(false) }), o.jsx(Vt, { onClick: At })] }) }), Mt && o.jsx(cn, { value: g, onChange: w }), o.jsxs("div", { className: "mt-3.5 flex items-center justify-between gap-2", children: [o.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [Je, Ye, Xe] }), o.jsxs("div", { className: "flex items-center gap-1.5", children: [ue && o.jsx("span", { className: "flex animate-pulse items-center gap-1.5 text-xs font-medium text-red-500", children: "Audio track required" }), o.jsx(We, { onClick: Ve, disabled: !ze, confirmClear: ge }), o.jsx(Kt, { onClick: Ke, disabled: !c.trim() || ue, loading: we, credits: l })] })] }), o.jsx("div", { className: "absolute -bottom-1 left-1/2 -translate-x-1/2", children: o.jsx(Y, { content: Te ? "Collapse" : "Expand", position: "top", className: "-mb-2", children: o.jsx("button", { type: "button", onClick: xt, className: "text-base-fg/30 hover:text-base-fg/90 transition-colors px-3 py-0.5", children: o.jsx(Jt, { icon: Te ? Yt : Xt, className: "text-xs" }) }) }) })] }) }), o.jsx(Zt, { mode: "select", isOpen: _t, onClose: Be, selectedItemIds: yt, disabledItemIds: jt, onSelectItem: Tt, maxSelections: me, onUseSelected: Et, useSelectedLoading: bt, forceFilter: "audio", hideFilter: true }), o.jsx(Wt, { isOpen: vt, onClose: kt, promptLength: c.length, maxLength: 1 / 0, dropZoneProps: he.fullscreenDropZoneProps, dropOverlay: He, clearAllButton: o.jsx(We, { onClick: Ve, disabled: !ze, confirmClear: ge }), footerControls: o.jsxs(o.Fragment, { children: [Je, Ye, Xe] }), children: o.jsx("textarea", { placeholder: "Describe the music or sound you want...", className: "promptbox-scrollbar text-md h-full min-h-0 w-full resize-none overflow-y-auto rounded-[3px] bg-transparent text-base-fg placeholder-base-fg/60 focus:outline-none", value: c, onChange: Ge, onPaste: $e, onKeyDown: qe }) })] });
}, pn = async (t) => (await ms(t)).payload, hn = async (t) => (await ps(t)).payload, gn = [us.AUDIO], vn = () => {
  var _a;
  const { models: t } = Gs(), e = u.useRef(null), [n, a] = u.useState(138), r = h((d) => d.selectedModelId), l = h((d) => d.referenceAudios), c = h((d) => d.referenceImages), p = u.useMemo(() => t.find((d) => d.model === r) ?? t.find((d) => d.model === "suno_music") ?? t[0], [t, r]), g = Ys({ model: (p == null ? void 0 : p.model) ?? "", audioReferenceCount: l.length, hasImageReference: c.length > 0, sampleRateHz: ((_a = p == null ? void 0 : p.sample_rate_hz_options) == null ? void 0 : _a.length) ? p.sample_rate_hz_default ?? void 0 : void 0 }, hn);
  u.useEffect(() => {
    const d = e.current;
    if (!d || typeof ResizeObserver > "u") return;
    const A = () => a(d.offsetHeight);
    A();
    const i = new ResizeObserver(() => A());
    return i.observe(d), () => i.disconnect();
  }, []);
  const w = gs(), f = Us({ mediaType: "audio", enabled: !!w }), x = fs({ username: w, filterMediaClasses: gn, excludeUploads: true }), I = f.inProgress.length > 0 || f.failed.length > 0 || f.newlyCompleted.length > 0 || x.items.length > 0, v = u.useMemo(() => new Set(f.newlyCompleted.map((d) => d.id)), [f.newlyCompleted]), E = u.useMemo(() => {
    const d = /* @__PURE__ */ new Set(), A = [];
    for (const i of f.newlyCompleted) d.has(i.id) || (d.add(i.id), A.push(i));
    for (const i of x.items) d.has(i.id) || (d.add(i.id), A.push(i));
    return A.sort((i, b) => new Date(b.createdAt).getTime() - new Date(i.createdAt).getTime()), A;
  }, [f.newlyCompleted, x.items]), R = u.useRef(E);
  R.current = E;
  const F = et((d) => d.id), B = u.useCallback((d) => {
    et.getState().setId(d.id);
    const A = R.current, i = A.findIndex((b) => b.id === d.id);
    ns.value = i > 0 ? () => B(A[i - 1]) : null, os.value = i >= 0 && i < A.length - 1 ? () => B(A[i + 1]) : null, as.value = d.id, rs.value = { id: d.id, label: d.label, thumbnail: d.thumbnail, fullImage: d.fullImage, createdAt: d.createdAt, mediaClass: d.mediaClass }, is.value = true;
  }, []);
  return o.jsx(_s, { hasContent: I, emptyStateTitle: "Create Audio", emptyStateSubtitle: "Describe a song, a sound, or a sample", bottomOffset: n + 40, listContent: o.jsx(ys, { inProgressJobs: f.inProgress, failedJobs: f.failed, onDismissFailed: f.dismissFailed, newlyCompletedItems: f.newlyCompleted, galleryItems: x.items, newlyCompletedTokens: v, hasMore: x.hasMore, isLoading: x.isLoading, isInitialLoading: x.isInitialLoading, onLoadMore: x.loadMore, onGalleryItemClick: B, lastViewedId: F }), promptBox: o.jsx("div", { className: "fixed bottom-4 left-1/2 z-20 w-full max-w-5xl -translate-x-1/2 px-2 sm:px-4", children: o.jsx("div", { ref: e, children: o.jsx(mn, { generateAudio: pn, models: t, uploadAudio: ds, uploadImage: cs, credits: g, onEnqueuePressed: async () => {
    window.dispatchEvent(new Event("task-queue-update")), window.dispatchEvent(new Event("credits-change"));
  } }) }) }), bottomRight: o.jsx(ls, {}) });
};
export {
  vn as default
};
