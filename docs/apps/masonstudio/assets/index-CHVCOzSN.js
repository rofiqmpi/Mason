import { a3 as Ve, a9 as $e, r as c, j as n, bL as Je, bl as Ke, L as Qe, N as et, b8 as tt, v as Ee, aa as st, b7 as he, B as nt, b6 as We, b2 as at, b3 as ot, bM as lt, aJ as Oe, b4 as He, bK as rt, t as it, bN as ct, n as dt, o as gt, bO as mt, bP as ut, at as Fe, a1 as pt, _ as ft, bu as xt, Z as ht, $ as bt, az as yt } from "./index-Ba2zo_9B.js";
const Ae = [0, 45, 90, 135, 180, 225, 270, 315], Ne = [-30, 0, 30, 60], vt = [0, 5, 10], Ze = (d) => d > 180 ? d - 360 : d, St = (d) => d < 0 ? d + 360 : d, Ct = [-180, -135, -90, -45, 0, 45, 90, 135, 180], ze = { rotation: 0, tilt: 0, zoom: 0 }, f = Ve((d, T) => ({ sourceImageUrl: null, sourceMediaToken: null, sourceThumbnailUrlTemplate: null, imageDimensions: null, angleConfig: { ...ze }, generateFromBestAngles: false, generatedAngles: [], activeAngleId: null, isProcessing: false, pendingSubscriberIds: [], isLoadingImage: false, setSourceImage: (l, m, u) => {
  d({ sourceImageUrl: l, sourceMediaToken: m, sourceThumbnailUrlTemplate: u ?? null });
}, setImageDimensions: (l) => {
  d({ imageDimensions: l });
}, setRotation: (l) => {
  d((m) => ({ angleConfig: { ...m.angleConfig, rotation: l } }));
}, setTilt: (l) => {
  d((m) => ({ angleConfig: { ...m.angleConfig, tilt: l } }));
}, setZoom: (l) => {
  d((m) => ({ angleConfig: { ...m.angleConfig, zoom: l } }));
}, setGenerateFromBestAngles: (l) => {
  d({ generateFromBestAngles: l });
}, addGeneratedAngle: (l) => {
  d((m) => ({ generatedAngles: [...m.generatedAngles, l], activeAngleId: l.id }));
}, setActiveAngle: (l) => {
  d({ activeAngleId: l });
}, getActiveAngle: () => {
  const l = T();
  return l.generatedAngles.find((m) => m.id === l.activeAngleId) ?? null;
}, removeGeneratedAngle: (l) => {
  d((m) => ({ generatedAngles: m.generatedAngles.filter((h) => h.id !== l), activeAngleId: m.activeAngleId === l ? null : m.activeAngleId }));
}, clearGeneratedAngles: () => {
  d({ generatedAngles: [], activeAngleId: null, isProcessing: false, pendingSubscriberIds: [] });
}, removePendingSubscriber: (l) => {
  d((m) => {
    const u = m.pendingSubscriberIds.filter((h) => h !== l);
    return { pendingSubscriberIds: u, isProcessing: u.length > 0 };
  });
}, setIsLoadingImage: (l) => {
  d({ isLoadingImage: l });
}, startGeneration: (l) => {
  d((m) => ({ isProcessing: true, pendingSubscriberIds: [...m.pendingSubscriberIds, l] }));
}, completeGeneration: (l, m) => {
  const u = T();
  if (!u.pendingSubscriberIds.includes(l)) return;
  const h = m.map((k) => ({ id: k.media_token, imageUrl: k.cdn_url, thumbnailUrlTemplate: k.maybe_thumbnail_template, rotation: u.angleConfig.rotation, tilt: u.angleConfig.tilt, zoom: u.angleConfig.zoom, timestamp: Date.now() })), R = u.pendingSubscriberIds.filter((k) => k !== l);
  d((k) => {
    var _a;
    return { generatedAngles: [...k.generatedAngles, ...h], activeAngleId: ((_a = h[0]) == null ? void 0 : _a.id) ?? k.activeAngleId, isProcessing: R.length > 0, pendingSubscriberIds: R };
  });
}, resetSource: () => {
  d({ sourceImageUrl: null, sourceMediaToken: null, sourceThumbnailUrlTemplate: null, imageDimensions: null, angleConfig: { ...ze }, generateFromBestAngles: false, isProcessing: false, pendingSubscriberIds: [], isLoadingImage: false });
}, clearAll: () => {
  d({ sourceImageUrl: null, sourceMediaToken: null, sourceThumbnailUrlTemplate: null, imageDimensions: null, angleConfig: { ...ze }, generateFromBestAngles: false, generatedAngles: [], activeAngleId: null, isProcessing: false, pendingSubscriberIds: [], isLoadingImage: false });
} }));
$e("text_to_image_generation_complete_event", (d) => {
  const T = d.payload.data, l = f.getState();
  if (l.pendingSubscriberIds.length === 0) return;
  const m = T.maybe_frontend_subscriber_id;
  if (m && !l.pendingSubscriberIds.includes(m)) return;
  const u = m ?? l.pendingSubscriberIds[0], h = T.generated_images.map((R) => ({ cdn_url: R.cdn_url, media_token: R.media_token, maybe_thumbnail_template: R.maybe_thumbnail_template }));
  l.completeGeneration(u, h);
});
const Pe = (d, T) => {
  let l = T[0], m = Math.abs(d - l);
  for (const u of T) {
    const h = Math.abs(d - u);
    h < m && (m = h, l = u);
  }
  return l;
}, Xe = c.memo(({ rotation: d, tilt: T, onDragEnd: l }) => {
  const m = c.useRef(null), u = c.useRef(false), h = c.useRef({ x: 0, y: 0 }), R = c.useRef(d), k = c.useRef(T), ee = c.useRef(null);
  c.useEffect(() => {
    u.current || (R.current = d, k.current = T);
  }, [d, T]);
  const ge = c.useCallback((X, te, x = false) => {
    const w = m.current;
    if (!w) return;
    const e = w.getContext("2d");
    if (!e) return;
    const ke = w.clientWidth, be = w.clientHeight, se = window.devicePixelRatio || 1;
    w.width = ke * se, w.height = be * se, e.setTransform(se, 0, 0, se, 0, 0);
    const ne = ke, O = be, Y = ne / 2, ye = O / 2, re = Math.min(ne, O) * 0.4;
    e.clearRect(0, 0, ne, O);
    const F = e.createRadialGradient(Y, ye, re * 0.8, Y, ye, re * 1.3);
    F.addColorStop(0, "rgba(255, 255, 255, 0.02)"), F.addColorStop(1, "rgba(255, 255, 255, 0)"), e.fillStyle = F, e.fillRect(0, 0, ne, O);
    const ue = X * Math.PI / 180, q = te * Math.PI / 180, G = (s, i, r) => {
      const o = 6 / (6 - r);
      return { x: Y + s * re * o, y: ye + i * re * o, depth: r };
    }, we = x ? 0.12 : 0.06;
    e.strokeStyle = `rgba(255, 255, 255, ${we})`, e.lineWidth = 0.7;
    for (let s = 0; s < 12; s++) {
      const i = s * Math.PI / 6 + ue;
      e.beginPath();
      for (let r = 0; r <= 40; r++) {
        const a = r / 40 * Math.PI * 2, o = G(Math.cos(i) * Math.sin(a), Math.cos(a), Math.sin(i) * Math.sin(a));
        r === 0 ? e.moveTo(o.x, o.y) : e.lineTo(o.x, o.y);
      }
      e.stroke();
    }
    for (let s = 1; s < 6; s++) {
      const i = s * Math.PI / 6;
      e.beginPath();
      for (let r = 0; r <= 40; r++) {
        const a = r / 40 * Math.PI * 2 + ue, o = G(Math.cos(a) * Math.sin(i), Math.cos(i), Math.sin(a) * Math.sin(i));
        r === 0 ? e.moveTo(o.x, o.y) : e.lineTo(o.x, o.y);
      }
      e.stroke();
    }
    const ae = Math.sin(ue) * Math.cos(q), ie = -Math.sin(q), V = Math.cos(ue) * Math.cos(q), z = G(0, 0, 0), j = -ae, _ = -ie, A = -V;
    let b = A;
    const M = 0;
    let y = -j;
    const _e = Math.sqrt(b * b + y * y) || 1;
    b /= _e, y /= _e;
    let S = M * A - y * _, C = y * j - b * A, I = b * _ - M * j;
    const Me = Math.sqrt(S * S + C * C + I * I) || 1;
    S /= Me, C /= Me, I /= Me;
    const oe = 0.28, $ = 0.19, H = 0.22, ve = (s, i, r, a, o, p) => [{ x: s + b * a + S * o, y: i + M * a + C * o, z: r + y * a + I * o }, { x: s - b * a + S * o, y: i - M * a + C * o, z: r - y * a + I * o }, { x: s - b * a - S * o, y: i - M * a - C * o, z: r - y * a - I * o }, { x: s + b * a - S * o, y: i + M * a - C * o, z: r + y * a - I * o }, { x: s + j * p + b * a + S * o, y: i + _ * p + M * a + C * o, z: r + A * p + y * a + I * o }, { x: s + j * p - b * a + S * o, y: i + _ * p - M * a + C * o, z: r + A * p - y * a + I * o }, { x: s + j * p - b * a - S * o, y: i + _ * p - M * a - C * o, z: r + A * p - y * a - I * o }, { x: s + j * p + b * a - S * o, y: i + _ * p + M * a - C * o, z: r + A * p + y * a - I * o }], Ge = ve(ae, ie, V, oe, $, H), B = 0.14, Te = 0.1, Se = ae + j * H, t = ie + _ * H, g = V + A * H, v = ve(ae + j * -0.03 + S * ($ + 0.05), ie + _ * -0.03 + C * ($ + 0.05), V + A * -0.03 + I * ($ + 0.05), 0.09, 0.05, 0.1), pe = ve(ae + b * (oe + 0.03), ie + M * (oe + 0.03), V + y * (oe + 0.03), 0.04, $ * 0.85, H * 0.7), Z = Ge.map((s) => G(s.x, s.y, s.z)), le = v.map((s) => G(s.x, s.y, s.z)), L = pe.map((s) => G(s.x, s.y, s.z)), J = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [1, 2, 6, 5], [0, 3, 7, 4]], D = "rgba(180, 200, 255, 0.35)", ce = "rgba(180, 200, 255, 0.55)", N = [], Le = (s, i, r, a, o = false, p = false) => {
      for (let P = 0; P < 6; P++) {
        const K = J[P].map((de) => s[de]);
        N.push({ pts: K, fillColor: i, edgeColor: r, edgeWidth: a, isFront: false, isBack: o && P === 0, isBodyFront: p && P === 1, avgDepth: K.reduce((de, Ce) => de + Ce.depth, 0) / K.length });
      }
    }, Ye = (s, i, r, a, o, p, P, K, de) => {
      const fe = [], Re = [];
      for (let U = 0; U < 20; U++) {
        const xe = U / 20 * Math.PI * 2, Q = Math.cos(xe) * a, E = Math.sin(xe) * a;
        fe.push({ x: s + b * Q + S * E, y: i + M * Q + C * E, z: r + y * Q + I * E }), Re.push({ x: s + j * o + b * Q + S * E, y: i + _ * o + M * Q + C * E, z: r + A * o + y * Q + I * E });
      }
      for (let U = 0; U < 20; U++) {
        const xe = (U + 1) % 20, Q = [fe[U], fe[xe], Re[xe], Re[U]].map((E) => G(E.x, E.y, E.z));
        N.push({ pts: Q, fillColor: p, edgeColor: P, edgeWidth: K, isFront: false, isBack: false, isBodyFront: false, avgDepth: Q.reduce((E, qe) => E + qe.depth, 0) / Q.length });
      }
      const De = Re.map((U) => G(U.x, U.y, U.z));
      N.push({ pts: De, fillColor: p, edgeColor: P, edgeWidth: K, isFront: de, isBack: false, isBodyFront: false, avgDepth: De.reduce((U, xe) => U + xe.depth, 0) / De.length });
    };
    Le(Z, "rgba(35, 38, 45, 0.92)", D, 1, true, true), Le(L, "rgba(30, 33, 40, 0.9)", D, 0.7, false, false), Ye(Se, t, g, Te, B, "rgba(28, 30, 38, 0.95)", ce, 0.8, true), Le(le, "rgba(40, 43, 50, 0.9)", D, 0.8, false, false);
    const Be = G(Se + j * B, t + _ * B, g + A * B);
    N.push({ pts: [Be, z], fillColor: "", edgeColor: "", edgeWidth: 0, isFront: false, isBack: false, isBodyFront: false, avgDepth: (Be.depth + z.depth) / 2, isLine: true }), N.sort((s, i) => s.avgDepth - i.avgDepth), e.lineJoin = "round";
    for (const s of N) {
      if (s.isLine) {
        e.save(), e.strokeStyle = "rgba(180, 210, 255, 0.7)", e.lineWidth = 1.5, e.shadowColor = "rgba(160, 200, 255, 0.9)", e.shadowBlur = 4, e.beginPath(), e.moveTo(s.pts[0].x, s.pts[0].y), e.lineTo(s.pts[1].x, s.pts[1].y), e.stroke(), e.restore();
        continue;
      }
      e.beginPath(), e.moveTo(s.pts[0].x, s.pts[0].y);
      for (let i = 1; i < s.pts.length; i++) e.lineTo(s.pts[i].x, s.pts[i].y);
      if (e.closePath(), e.fillStyle = s.fillColor, e.fill(), e.save(), e.shadowColor = "rgba(160, 190, 255, 0.4)", e.shadowBlur = 3, e.strokeStyle = s.edgeColor, e.lineWidth = s.edgeWidth, e.stroke(), e.restore(), e.strokeStyle = s.edgeColor, e.lineWidth = s.edgeWidth * 0.5, e.stroke(), s.isBack) {
        const i = (s.pts[0].x + s.pts[1].x + s.pts[2].x + s.pts[3].x) / 4, r = (s.pts[0].y + s.pts[1].y + s.pts[2].y + s.pts[3].y) / 4, a = s.pts.map((o) => ({ x: i + (o.x - i) * 0.82, y: r + (o.y - r) * 0.75 }));
        e.beginPath(), e.moveTo(a[0].x, a[0].y);
        for (let o = 1; o < a.length; o++) e.lineTo(a[o].x, a[o].y);
        e.closePath(), e.fillStyle = "rgba(18, 20, 26, 0.98)", e.fill(), e.strokeStyle = "rgba(255, 255, 255, 0.06)", e.lineWidth = 1, e.stroke(), e.beginPath(), e.moveTo(a[0].x, a[0].y), e.lineTo(a[1].x, a[1].y), e.lineTo(a[2].x, a[2].y), e.closePath(), e.fillStyle = "rgba(255, 255, 255, 0.02)", e.fill();
      }
      if (s.isFront) {
        const i = (p) => {
          const P = [];
          for (let K = 0; K < 20; K++) {
            const de = K / 20 * Math.PI * 2, Ce = Math.cos(de) * Te * p, fe = Math.sin(de) * Te * p;
            P.push(G(Se + j * B + b * Ce + S * fe, t + _ * B + M * Ce + C * fe, g + A * B + y * Ce + I * fe));
          }
          return P;
        }, r = (p) => {
          e.beginPath(), e.moveTo(p[0].x, p[0].y);
          for (let P = 1; P < p.length; P++) e.lineTo(p[P].x, p[P].y);
          e.closePath();
        };
        e.strokeStyle = "rgba(180, 200, 255, 0.45)", e.lineWidth = 1, r(i(0.7)), e.stroke(), e.strokeStyle = "rgba(160, 190, 255, 0.3)", e.lineWidth = 0.6, r(i(0.4)), e.stroke();
        const a = G(Se + j * B, t + _ * B, g + A * B), o = e.createRadialGradient(a.x, a.y, 0, a.x, a.y, 8);
        o.addColorStop(0, "rgba(100, 160, 255, 0.4)"), o.addColorStop(0.6, "rgba(60,  100, 200, 0.2)"), o.addColorStop(1, "rgba(40,   70, 150, 0.05)"), e.fillStyle = o, r(i(0.85)), e.fill(), e.save(), e.shadowColor = "rgba(160, 190, 255, 0.6)", e.shadowBlur = 6, e.strokeStyle = "rgba(180, 200, 255, 0.4)", e.lineWidth = 1.2, r(i(0.95)), e.stroke(), e.restore();
      }
      if (s.isBodyFront) {
        const i = { x: ae + j * H + b * oe * 0.6 + S * $ * 0.6, y: ie + _ * H + M * oe * 0.6 + C * $ * 0.6, z: V + A * H + y * oe * 0.6 + I * $ * 0.6 }, r = G(i.x, i.y, i.z), a = e.createRadialGradient(r.x, r.y, 0, r.x, r.y, 5);
        a.addColorStop(0, "rgba(255, 40, 40, 0.8)"), a.addColorStop(0.5, "rgba(255, 40, 40, 0.2)"), a.addColorStop(1, "rgba(255, 40, 40, 0)"), e.fillStyle = a, e.beginPath(), e.arc(r.x, r.y, 5, 0, Math.PI * 2), e.fill(), e.fillStyle = "rgba(255, 60, 60, 1)", e.beginPath(), e.arc(r.x, r.y, 1.8, 0, Math.PI * 2), e.fill();
      }
    }
    e.lineJoin = "miter", e.strokeStyle = "rgba(255, 255, 255, 0.12)", e.lineWidth = 0.8;
    const Ue = 5;
    e.beginPath(), e.moveTo(z.x - Ue, z.y), e.lineTo(z.x + Ue, z.y), e.moveTo(z.x, z.y - Ue), e.lineTo(z.x, z.y + Ue), e.stroke();
  }, []);
  c.useEffect(() => {
    u.current || ge(d, T);
  }, [d, T, ge]);
  const Ie = c.useRef(ge);
  Ie.current = ge;
  const W = c.useRef(l);
  W.current = l, c.useEffect(() => {
    const X = (x) => {
      if (!u.current) return;
      const w = x.clientX - h.current.x, e = x.clientY - h.current.y;
      h.current = { x: x.clientX, y: x.clientY }, R.current += w * 0.8, k.current = Math.max(-30, Math.min(60, k.current - e * 0.8)), ee.current !== null && cancelAnimationFrame(ee.current), ee.current = requestAnimationFrame(() => {
        Ie.current(R.current, k.current, true), ee.current = null;
      });
    }, te = () => {
      if (!u.current) return;
      u.current = false;
      let x = R.current % 360;
      x < 0 && (x += 360);
      const w = Pe(x, Ae), e = Pe(k.current, Ne);
      R.current = w, k.current = e, Ie.current(w, e), W.current(w, e);
    };
    return window.addEventListener("mousemove", X), window.addEventListener("mouseup", te), () => {
      window.removeEventListener("mousemove", X), window.removeEventListener("mouseup", te);
    };
  }, []);
  const me = (X) => {
    u.current = true, h.current = { x: X.clientX, y: X.clientY };
  };
  return n.jsx("canvas", { ref: m, className: "h-[160px] w-[160px] cursor-grab active:cursor-grabbing", style: { width: "160px", height: "160px" }, onMouseDown: me });
});
Xe.displayName = "OrbitSphere";
const je = ft.Angles, kt = () => {
  const d = Je(), [T, l] = c.useState(false), [m, u] = c.useState([]), [h, R] = c.useState({ width: window.innerWidth, height: window.innerHeight }), k = c.useRef(null), ee = Ke(je), ge = Qe(je, ee == null ? void 0 : ee.id), Ie = et((t) => t.estimatedCreditsByPage[je]), W = f((t) => t.sourceImageUrl), me = f((t) => t.sourceMediaToken), X = f((t) => t.sourceThumbnailUrlTemplate), te = f((t) => t.imageDimensions), x = f((t) => t.angleConfig), w = f((t) => t.generatedAngles), e = f((t) => t.activeAngleId), ke = f((t) => t.isProcessing), be = f((t) => t.isLoadingImage), se = f((t) => t.setSourceImage), ne = f((t) => t.setImageDimensions), O = f((t) => t.setRotation), Y = f((t) => t.setTilt), ye = f((t) => t.setZoom), re = f((t) => t.setActiveAngle), F = f((t) => t.setIsLoadingImage), ue = f((t) => t.resetSource), q = c.useMemo(() => w.find((t) => t.id === e) ?? null, [w, e]), G = e ?? me ?? void 0, we = c.useMemo(() => w.map((t) => ({ images: [{ url: t.imageUrl, mediaToken: t.id, thumbnailUrlTemplate: t.thumbnailUrlTemplate, fullImageUrl: t.imageUrl }] })), [w]), ae = f((t) => t.pendingSubscriberIds), ie = c.useMemo(() => ae.map((t) => ({ id: t, count: 1 })), [ae]);
  c.useEffect(() => {
    let t;
    const g = () => {
      clearTimeout(t), t = setTimeout(() => {
        R({ width: window.innerWidth, height: window.innerHeight });
      }, 150);
    };
    return window.addEventListener("resize", g), () => {
      window.removeEventListener("resize", g), clearTimeout(t);
    };
  }, []);
  const V = c.useCallback(async (t) => {
    const g = t[0];
    if (!(!g || !g.type.startsWith("image/"))) {
      F(true);
      try {
        const v = URL.createObjectURL(g);
        await new Promise((D, ce) => {
          const N = new Image();
          N.onload = () => {
            ne({ width: N.naturalWidth, height: N.naturalHeight }), D();
          }, N.onerror = () => ce(new Error("Failed to load image")), N.src = v;
        });
        const Z = await new tt().UploadImage({ blob: g, fileName: g.name, uuid: Ee() });
        if (!(Z == null ? void 0 : Z.success) || !Z.data) throw new Error("Upload failed \u2014 no media token returned");
        const le = Z.data;
        let L = v, J;
        try {
          const ce = await new st().GetMediaFileByToken({ mediaFileToken: le });
          if (ce.success && ce.data) {
            const N = ce.data.media_links;
            L = (N == null ? void 0 : N.cdn_url) || ce.data.public_bucket_url || v, J = (N == null ? void 0 : N.thumbnail_template) || (N == null ? void 0 : N.maybe_thumbnail_template);
          }
        } catch {
        }
        se(L, le, J), F(false);
      } catch (v) {
        console.error("Error processing image:", v), he.error("Failed to process image"), F(false);
      }
    }
  }, [se, ne, F]), z = c.useCallback((t) => {
    u((g) => g.includes(t) ? g.filter((v) => v !== t) : [t]);
  }, []), j = c.useCallback(async (t) => {
    const g = t[0];
    if (!g || !g.fullImage) {
      he.error("No image selected");
      return;
    }
    const v = g.id, pe = g.fullImage;
    l(false), u([]), F(true);
    try {
      await new Promise((Z, le) => {
        const L = new Image();
        L.onload = () => {
          ne({ width: L.naturalWidth, height: L.naturalHeight }), Z();
        }, L.onerror = () => le(new Error("Failed to load image")), L.src = pe;
      }), se(pe, v), F(false);
    } catch (Z) {
      console.error("Error processing gallery image:", Z), he.error("Failed to process image"), F(false);
    }
  }, [se, ne, F]), _ = c.useCallback(async () => {
    var _a;
    const t = f.getState();
    if (!t.sourceMediaToken) return;
    const g = Ee();
    t.startGeneration(g), (_a = window.__storeTaskEnqueueMeta) == null ? void 0 : _a.call(window, { prompt: "", modelType: (ee == null ? void 0 : ee.tauriId) || "flux_2_lora_angles", timestamp: Date.now() });
    try {
      await nt({ model: ee ?? "flux_2_lora_angles", provider: ge ?? void 0, image_media_tokens: [t.sourceMediaToken], prompt: "", adjust_horizontal_angle: t.angleConfig.rotation, adjust_vertical_angle: t.angleConfig.tilt, adjust_zoom: t.angleConfig.zoom, frontend_subscriber_id: g });
    } catch (v) {
      console.error("Error generating angle:", v), he.error("Failed to generate angle"), f.getState().removePendingSubscriber(g);
    }
  }, [ee, ge]), A = c.useCallback(async () => {
    if (!q) {
      he.error("No image to download");
      return;
    }
    try {
      await We(q.imageUrl), he.success("Image saved to Downloads folder");
    } catch (t) {
      console.error("Download failed:", t), he.error("Failed to download image");
    }
  }, [q]), b = c.useCallback((t, g) => {
    O(t), Y(g);
  }, [O, Y]), M = !W && !be, y = c.useMemo(() => {
    if (!te) return { width: "600px", height: "450px" };
    const t = 208, g = 280, v = h.width - t, pe = h.height - g, Z = Math.min(v, 1200), le = Math.max(pe, 200), L = te.width / te.height;
    let J = Z, D = J / L;
    return D > le && (D = le, J = D * L), J = Math.max(J, 200), D = Math.max(D, 150), { width: `${J}px`, height: `${D}px` };
  }, [te, h.width, h.height]), _e = c.useCallback((t) => {
    t.target.files && (V(t.target.files), t.target.value = "");
  }, [V]), S = c.useCallback(() => {
    l(true);
  }, []), C = c.useCallback(() => {
    l(false), u([]);
  }, []), I = c.useCallback(() => {
    ue(), f.getState().clearGeneratedAngles();
  }, [ue]), Me = c.useCallback((t) => {
    const g = Pe(t, Ct);
    O(St(g));
  }, [O]), oe = c.useCallback((t) => {
    Y(Pe(t, Ne));
  }, [Y]), $ = c.useCallback((t) => {
    ye(Pe(t, vt));
  }, [ye]), H = c.useCallback((t) => {
    const v = (Ae.indexOf(x.rotation) + t + Ae.length) % Ae.length;
    O(Ae[v]);
  }, [x.rotation, O]), ve = c.useCallback((t) => {
    const g = Ne.indexOf(x.tilt), v = Math.max(0, Math.min(Ne.length - 1, g + t));
    Y(Ne[v]);
  }, [x.tilt, Y]), Ge = c.useMemo(() => !W || !me ? we : [{ images: [{ url: W, mediaToken: me, thumbnailUrlTemplate: X ?? void 0, fullImageUrl: W }] }, ...we], [W, me, X, we]), B = c.useCallback((t) => {
    t.mediaToken === f.getState().sourceMediaToken ? re(null) : re(t.mediaToken);
  }, [re]), Te = c.useCallback((t) => {
    f.getState().removeGeneratedAngle(t.mediaToken);
  }, []), Se = c.useCallback(() => {
    f.getState().clearGeneratedAngles();
  }, []);
  return n.jsxs(n.Fragment, { children: [n.jsx("div", { className: "flex h-[calc(100vh-56px)] w-full flex-col overflow-hidden bg-ui-background text-base-fg", children: M ? n.jsx("div", { className: "flex flex-1 items-center justify-center p-8 lg:p-16", children: n.jsx("div", { className: "w-full max-w-5xl", children: n.jsxs("div", { className: "relative aspect-video overflow-hidden border border-ui-panel-border bg-ui-panel", children: [n.jsx(at, { icon: lt, title: "Angles", description: "Generate new camera angles from a single photo. Upload an image to get started.", accentBackgroundClass: "bg-lime-500/20", accentBorderClass: "border-lime-500/40", accept: "image/*", onFilesSelected: V, primaryLabel: "Upload media", secondaryLabel: "Pick from Library", secondaryIcon: ot, onSecondaryClick: S, disabled: be }), be && n.jsx("div", { className: "bg-ui-panel/80 absolute inset-0 flex items-center justify-center", children: n.jsx(Oe, { className: "h-12 w-12" }) })] }) }) }) : n.jsxs("div", { className: "relative h-full w-full", children: [n.jsx("input", { type: "file", ref: k, className: "hidden", accept: "image/*", onChange: _e }), n.jsx("div", { className: "flex h-full w-full items-center justify-center px-16 pb-56 pt-16", children: n.jsx("div", { className: "relative overflow-hidden", style: y, children: q ? n.jsx("img", { src: q.imageUrl, alt: "Generated Angle", className: "absolute inset-0 h-full w-full object-contain" }) : W ? n.jsx("img", { src: W, alt: "Source", className: "absolute inset-0 h-full w-full object-contain" }) : n.jsx("div", { className: "absolute inset-0 flex items-center justify-center bg-ui-background", children: n.jsx(Oe, { className: "h-12 w-12" }) }) }) }), n.jsx("div", { className: "absolute left-1/2 top-4 z-10 -translate-x-1/2", children: n.jsxs("div", { className: "flex items-center gap-2", children: [n.jsx(He, { variant: "action", onClick: I, className: "select-none px-4 py-1.5 text-sm font-medium transition-all", children: "Change Image" }), q && n.jsx(He, { variant: "primary", icon: rt, onClick: A, disabled: ke, className: it("select-none px-4 py-1.5 text-sm font-medium transition-all", ke && "cursor-not-allowed opacity-50"), children: "Download" })] }) }), n.jsx("div", { className: "absolute right-4 top-1/2 z-10 -translate-y-1/2", children: n.jsx(ct, { onClear: Se, imageBundles: Ge, pendingPlaceholders: ie, blurredBackgroundUrl: W ?? void 0, selectedImageToken: G, onImageSelect: B, onImageRemove: Te }) }), n.jsx("div", { className: "absolute bottom-4 left-1/2 z-10 w-[calc(100%-32px)] max-w-[860px] -translate-x-1/2", children: n.jsxs("div", { className: "glass flex items-center gap-4 rounded-none px-4 lg:gap-5 lg:px-5", children: [n.jsxs("div", { className: "relative shrink-0 px-5 py-5", children: [n.jsx("button", { onClick: () => ve(1), className: "absolute left-1/2 top-0 z-10 -translate-x-1/2 rounded-[3px] p-1 text-base-fg/40 transition-colors hover:text-base-fg/80", children: n.jsx(dt, { className: "text-[10px]" }) }), n.jsx("button", { onClick: () => ve(-1), className: "absolute bottom-0 left-1/2 z-10 -translate-x-1/2 rounded-[3px] p-1 text-base-fg/40 transition-colors hover:text-base-fg/80", children: n.jsx(gt, { className: "text-[10px]" }) }), n.jsx("button", { onClick: () => H(-1), className: "absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-[3px] p-1 text-base-fg/40 transition-colors hover:text-base-fg/80", children: n.jsx(mt, { className: "text-[10px]" }) }), n.jsx("button", { onClick: () => H(1), className: "absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-[3px] p-1 text-base-fg/40 transition-colors hover:text-base-fg/80", children: n.jsx(ut, { className: "text-[10px]" }) }), n.jsx(Xe, { rotation: x.rotation, tilt: x.tilt, zoom: x.zoom, onDragEnd: b })] }), n.jsx("div", { className: "h-20 w-px shrink-0 bg-base-fg/10" }), n.jsxs("div", { className: "flex min-w-0 flex-1 flex-col gap-2", children: [n.jsxs("div", { className: "flex items-center gap-3", children: [n.jsx("span", { className: "w-16 shrink-0 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: "Rotation" }), n.jsx("div", { className: "min-w-0 flex-1", children: n.jsx(Fe, { min: -180, max: 180, step: 45, value: Ze(x.rotation), onChange: Me, suffix: "\xB0" }) }), n.jsxs("span", { className: "w-10 shrink-0 text-left font-mono text-xs tabular-nums text-base-fg/70", children: [Ze(x.rotation), "\xB0"] })] }), n.jsxs("div", { className: "flex items-center gap-3", children: [n.jsx("span", { className: "w-16 shrink-0 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: "Tilt" }), n.jsx("div", { className: "min-w-0 flex-1", children: n.jsx(Fe, { min: -60, max: 60, step: 30, value: x.tilt, onChange: oe, suffix: "\xB0" }) }), n.jsxs("span", { className: "w-9 shrink-0 text-left font-mono text-xs tabular-nums text-base-fg/70", children: [x.tilt, "\xB0"] })] }), n.jsxs("div", { className: "flex items-center gap-3", children: [n.jsx("span", { className: "w-16 shrink-0 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: "Zoom" }), n.jsx("div", { className: "min-w-0 flex-1", children: n.jsx(Fe, { min: 0, max: 10, step: 5, value: x.zoom, onChange: $ }) }), n.jsx("span", { className: "w-9 shrink-0 text-left font-mono text-xs tabular-nums text-base-fg/70", children: x.zoom })] })] }), n.jsx("div", { className: "h-20 w-px shrink-0 bg-base-fg/10" }), n.jsxs("div", { className: "flex shrink-0 flex-col items-end gap-2.5", children: [n.jsx(pt, { variant: "embedded", items: d, page: je }), n.jsx(xt, { variant: "primary", onClick: _, disabled: !me, credits: Ie, className: "whitespace-nowrap px-5 py-1.5 text-sm", children: "Generate" })] })] }) }), n.jsxs("div", { className: "absolute bottom-4 right-4 z-20 flex items-center gap-2", children: [n.jsx(ht, { modelPage: je }), n.jsx(bt, {})] })] }) }), n.jsx(yt, { isOpen: T, onClose: C, mode: "select", selectedItemIds: m, onSelectItem: z, maxSelections: 1, onUseSelected: j, onDownloadClicked: We, forceFilter: "image" })] });
};
export {
  kt as Angles,
  f as useAnglesStore
};
