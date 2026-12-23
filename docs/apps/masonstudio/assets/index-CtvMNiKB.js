import { ao as pe, r as n, j as t, b2 as be, b3 as G, b4 as V, a_ as ve, b5 as ee, b0 as ge, a$ as we, az as Se, b6 as je, b7 as g, b8 as te, b9 as se, v as A, ba as ye, bb as Ne } from "./index-DG-KWF1K.js";
import { V as Ee } from "./VideoTransportControls-DvsA9MZV.js";
/**
* @license lucide-react v0.512.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
const ke = [["path", { d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", key: "1c8476" }], ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", key: "1ydtos" }], ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7", key: "t51u73" }]], Fe = pe("save", ke), Me = () => {
  const [m, U] = n.useState(""), [B, y] = n.useState(false), [P, W] = n.useState(false), [z, S] = n.useState(0), [u, I] = n.useState(0), [$, H] = n.useState(1), [D, h] = n.useState(0), [X, ae] = n.useState(10), [q, re] = n.useState(100), [ne, _] = n.useState(false), [oe, O] = n.useState([]), [L, N] = n.useState([]), [T, j] = n.useState(false), [E, p] = n.useState(/* @__PURE__ */ new Set()), [M, k] = n.useState(/* @__PURE__ */ new Set()), [C, b] = n.useState(/* @__PURE__ */ new Set()), [J, K] = n.useState(false), i = n.useRef(null), F = n.useRef(null), Q = n.useRef(null);
  n.useEffect(() => {
    const e = i.current;
    if (!e) return;
    const s = () => {
      S(e.currentTime), e.paused || h(e.currentTime);
    }, r = () => {
      I(e.duration), S(0);
    }, a = () => y(false), l = () => y(true), c = () => y(false), x = () => {
      H(e.volume), W(e.muted);
    };
    return e.addEventListener("timeupdate", s), e.addEventListener("loadedmetadata", r), e.addEventListener("ended", a), e.addEventListener("play", l), e.addEventListener("pause", c), e.addEventListener("volumechange", x), () => {
      e.removeEventListener("timeupdate", s), e.removeEventListener("loadedmetadata", r), e.removeEventListener("ended", a), e.removeEventListener("play", l), e.removeEventListener("pause", c), e.removeEventListener("volumechange", x);
    };
  }, [m]), n.useEffect(() => {
    i.current && (i.current.volume = $);
  }, [$]), n.useEffect(() => () => {
    m && m.startsWith("blob:") && URL.revokeObjectURL(m);
  }, [m]);
  const ie = (e) => {
    const s = e[0];
    if (s && s.type.startsWith("video/")) {
      y(false), S(0), h(0), I(0), N([]), p(/* @__PURE__ */ new Set()), k(/* @__PURE__ */ new Set()), b(/* @__PURE__ */ new Set()), m && m.startsWith("blob:") && URL.revokeObjectURL(m);
      const r = URL.createObjectURL(s);
      U(r);
    }
  }, le = (e) => {
    O((s) => s.includes(e) ? s.filter((a) => a !== e) : s.length >= 1 ? [e] : [...s, e]);
  }, ce = async (e) => {
    const s = e[0];
    if (!s || !s.fullImage) {
      g.error("No video selected");
      return;
    }
    J || (K(true), m && m.startsWith("blob:") && URL.revokeObjectURL(m), y(false), S(0), h(0), I(0), N([]), p(/* @__PURE__ */ new Set()), k(/* @__PURE__ */ new Set()), b(/* @__PURE__ */ new Set()), U(s.fullImage), _(false), O([]), K(false));
  }, Y = () => {
    i.current && (B ? i.current.pause() : i.current.play().catch((e) => {
      console.error("Play failed:", e);
    }));
  }, de = () => {
    i.current && (i.current.muted = !P, W(!P));
  }, me = (e) => {
    if (e.stopPropagation(), !i.current || !F.current || !u) return;
    const s = F.current.getBoundingClientRect(), r = e.clientX - s.left, l = Math.max(0, Math.min(1, r / s.width)) * u;
    i.current.currentTime = l, h(l);
  }, ue = (e) => {
    !i.current || !u || (e === "first" ? (i.current.currentTime = 0, h(0)) : (i.current.currentTime = u, h(u)));
  }, Z = (e) => {
    const s = Math.floor(e / 60), r = Math.floor(e % 60);
    return `${s.toString().padStart(2, "0")}:${r.toString().padStart(2, "0")}`;
  }, R = (e) => {
    const s = Math.floor(e / 60), r = Math.floor(e % 60), a = Math.floor(e % 1 * 1e3);
    return `${s.toString().padStart(2, "0")}:${r.toString().padStart(2, "0")}.${a.toString().padStart(3, "0")}`;
  }, fe = async () => {
    if (!i.current) return;
    j(true), N([]), p(/* @__PURE__ */ new Set()), k(/* @__PURE__ */ new Set()), b(/* @__PURE__ */ new Set());
    const e = i.current;
    (e.readyState < 2 || !e.videoWidth || !e.videoHeight) && await new Promise((o, d) => {
      const f = setTimeout(() => {
        d(new Error("Video failed to load metadata"));
      }, 5e3), w = () => {
        clearTimeout(f), e.removeEventListener("loadeddata", w), o();
      };
      e.addEventListener("loadeddata", w);
    }).catch((o) => {
      console.error("Video loading error:", o), j(false);
    });
    const s = e.currentTime, r = !e.paused;
    r && e.pause();
    const a = document.createElement("canvas"), l = a.getContext("2d");
    if (!l) {
      j(false);
      return;
    }
    a.width = e.videoWidth, a.height = e.videoHeight;
    const c = [];
    let x = false;
    for (let o = 0; o < X; o++) {
      const d = D + o * q / 1e3;
      if (d > u || (e.currentTime = d, await new Promise((f) => {
        const w = () => {
          try {
            l.drawImage(e, 0, 0, a.width, a.height);
            const v = a.toDataURL("image/png");
            c.push({ id: `frame-${o + 1}`, url: v, timestamp: d });
          } catch (v) {
            console.error("Error extracting frame:", v), v instanceof Error && v.name === "SecurityError" && (x = true);
          }
          e.removeEventListener("seeked", w), f();
        };
        e.addEventListener("seeked", w, { once: true });
      }), x)) break;
    }
    if (e.currentTime = s, await new Promise((o) => {
      const d = () => {
        e.removeEventListener("seeked", d), o();
      };
      e.addEventListener("seeked", d, { once: true });
    }), r && e.play(), x) {
      g.error("CORS error: Cannot extract frames from this video. Try uploading the video file directly instead."), j(false);
      return;
    }
    if (c.length === 0) {
      g.error("Failed to extract any frames"), j(false);
      return;
    }
    N(c), j(false), setTimeout(() => {
      var _a;
      (_a = Q.current) == null ? void 0 : _a.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }, xe = async (e, s, r) => {
    if (!(M.has(e) || E.has(e))) {
      p((a) => new Set(a).add(e));
      try {
        const l = await (await fetch(s)).blob(), c = `frame-${R(r)}.png`, o = await new te().UploadImage({ uuid: A(), blob: l, fileName: c, maybe_title: `video-frame-${r}`, is_intermediate_system_file: se.false });
        o.success ? (k((d) => new Set(d).add(e)), p((d) => {
          const f = new Set(d);
          return f.delete(e), f;
        }), g.success("Frame saved to library!")) : (p((d) => {
          const f = new Set(d);
          return f.delete(e), f;
        }), g.error(o.errorMessage || "Failed to save frame"));
      } catch (a) {
        p((l) => {
          const c = new Set(l);
          return c.delete(e), c;
        }), g.error("Failed to save frame"), console.error("Error saving frame:", a);
      }
    }
  }, he = async (e, s, r) => {
    if (!C.has(e)) {
      b((a) => new Set(a).add(e));
      try {
        const l = await (await fetch(s)).blob(), c = `frame-${R(r)}.png`, o = await new te().UploadImage({ uuid: A(), blob: l, fileName: c, maybe_title: `video-frame-${r}`, is_intermediate_system_file: se.true });
        if (o.success && o.data) {
          const d = new File([l], c, { type: "image/png" }), f = { id: A(), url: s, file: d, mediaToken: o.data };
          ye.getState().setReferenceImages([f]), Ne.getState().setActiveTab("VIDEO"), b((w) => {
            const v = new Set(w);
            return v.delete(e), v;
          });
        } else b((d) => {
          const f = new Set(d);
          return f.delete(e), f;
        }), g.error(o.errorMessage || "Failed to convert to video");
      } catch (a) {
        b((l) => {
          const c = new Set(l);
          return c.delete(e), c;
        }), g.error("Failed to convert frame to video"), console.error("Error converting frame:", a);
      }
    }
  };
  return t.jsxs(t.Fragment, { children: [t.jsx("div", { className: "flex h-[calc(100vh-56px)] w-full overflow-hidden bg-ui-background text-base-fg", children: t.jsx("div", { className: "flex-1 overflow-y-auto", children: t.jsx("main", { className: m ? "flex w-full justify-center px-8 py-6" : "flex min-h-full w-full items-center justify-center p-8", children: m ? t.jsxs("div", { className: "flex w-full max-w-5xl flex-col gap-5", children: [t.jsx("div", { className: "w-full overflow-hidden border border-ui-panel-border bg-ui-panel", children: t.jsxs("div", { className: "relative aspect-video w-full bg-black", children: [t.jsx(V, { icon: ve, variant: "action", onClick: () => {
    U(""), h(0), S(0), N([]), p(/* @__PURE__ */ new Set()), k(/* @__PURE__ */ new Set()), b(/* @__PURE__ */ new Set());
  }, className: "absolute right-3 top-3 z-10 border border-red/50 px-3 py-1.5 text-sm hover:border-red/80 hover:bg-red/80", children: "Switch Video" }), t.jsx("video", { ref: i, src: m, className: "h-full w-full bg-black", onClick: Y, preload: "metadata", playsInline: true, crossOrigin: "anonymous" }), t.jsxs("div", { className: "absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4", children: [t.jsxs("div", { role: "presentation", ref: F, className: "group relative mb-3 h-3 cursor-pointer bg-white/15", onClick: me, children: [t.jsx("div", { className: "absolute h-full overflow-hidden bg-white", style: { width: `${u ? z / u * 100 : 0}%` } }), t.jsx("div", { role: "presentation", className: "absolute top-1/2 h-6 w-1.5 -translate-y-1/2 cursor-ew-resize bg-yellow-400", style: { left: `${u ? D / u * 100 : 0}%` }, onMouseDown: (e) => {
    e.stopPropagation();
    const s = (a) => {
      if (!F.current || !u) return;
      const l = F.current.getBoundingClientRect(), c = a.clientX - l.left, o = Math.max(0, Math.min(1, c / l.width)) * u;
      h(o), i.current && (i.current.currentTime = o, S(o));
    }, r = () => {
      document.removeEventListener("mousemove", s), document.removeEventListener("mouseup", r);
    };
    document.addEventListener("mousemove", s), document.addEventListener("mouseup", r);
  } })] }), t.jsx(Ee, { isPlaying: B, isMuted: P, volume: $, currentTime: z, duration: u, onSeek: ue, onTogglePlay: Y, onToggleMute: de, onVolumeChange: H, formatTime: Z })] })] }) }), t.jsx("div", { className: "flex justify-center", children: t.jsx(V, { variant: "primary", icon: T ? void 0 : ee, loading: T, onClick: fe, className: "px-12 py-3 text-lg font-semibold", disabled: T, children: T ? "Extracting..." : "Extract Frames" }) }), t.jsxs("div", { className: "grid w-full grid-cols-1 gap-5 md:grid-cols-2", children: [t.jsxs("div", { className: "flex flex-col gap-5", children: [t.jsx("div", { className: "group border border-ui-panel-border bg-ui-panel p-6", children: t.jsxs("div", { children: [t.jsx("div", { className: "mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: "Start Time" }), t.jsx("div", { className: "font-mono text-3xl font-semibold tabular-nums text-ui-accent-ink", children: R(D) }), t.jsxs("div", { className: "mt-3 flex items-center gap-2 text-xs text-base-fg/60", children: [t.jsx("div", { className: "h-2.5 w-2.5 animate-pulse rounded-full bg-yellow-400" }), t.jsx("span", { children: "Adjust via the yellow marker on the video" })] })] }) }), t.jsx("div", { className: "group border border-ui-panel-border bg-ui-panel p-6", children: t.jsxs("div", { children: [t.jsx("div", { className: "mb-4 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: "Video Information" }), t.jsxs("div", { className: "space-y-3 text-sm", children: [t.jsxs("div", { className: "flex items-center justify-between border-b border-ui-divider py-2", children: [t.jsx("span", { className: "font-medium text-base-fg/70", children: "Duration" }), t.jsx("span", { className: "font-mono text-lg font-semibold tabular-nums text-base-fg", children: Z(u) })] }), i.current && t.jsxs("div", { className: "flex items-center justify-between py-2", children: [t.jsx("span", { className: "font-medium text-base-fg/70", children: "Resolution" }), t.jsxs("span", { className: "font-mono font-semibold tabular-nums text-base-fg", children: [i.current.videoWidth, " \xD7", " ", i.current.videoHeight] })] })] })] }) })] }), t.jsx("div", { className: "border border-ui-panel-border bg-ui-panel p-6", children: t.jsxs("div", { children: [t.jsxs("h3", { className: "mb-5 flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-base-fg/60", children: [t.jsx(ee, { className: "text-ui-accent-ink" }), "Extraction Settings"] }), t.jsxs("div", { className: "space-y-5", children: [t.jsxs("div", { children: [t.jsx("label", { htmlFor: "numFrames", className: "mb-1.5 block text-xs font-medium text-base-fg/60", children: "Number of Frames" }), t.jsx("input", { id: "numFrames", type: "number", min: "1", max: "50", value: X, onChange: (e) => ae(Math.max(1, Math.min(50, Number.parseInt(e.target.value) || 1))), className: "w-full rounded-[3px] border border-white/15 bg-ui-controls px-3 py-2 text-sm tabular-nums text-base-fg focus:border-white/60 focus:outline-none" })] }), t.jsxs("div", { children: [t.jsx("label", { htmlFor: "frameDistance", className: "mb-1.5 block text-xs font-medium text-base-fg/60", children: "Distance (ms)" }), t.jsx("input", { id: "frameDistance", type: "number", min: "1", max: "10000", value: q, onChange: (e) => re(Math.max(1, Number.parseInt(e.target.value) || 1)), className: "w-full rounded-[3px] border border-white/15 bg-ui-controls px-3 py-2 text-sm tabular-nums text-base-fg focus:border-white/60 focus:outline-none" })] }), t.jsx("div", { className: "text-xs leading-relaxed text-base-fg/60", children: "Extracting multiple frames helps capture a sharp, non-blurred frame." })] })] }) })] }), L.length > 0 && t.jsx("div", { ref: Q, className: "border border-ui-panel-border bg-ui-panel p-6", children: t.jsxs("div", { children: [t.jsxs("div", { className: "mb-4 flex items-center justify-between", children: [t.jsxs("h3", { className: "flex items-center gap-2 text-sm font-semibold text-base-fg", children: [t.jsx(G, { className: "text-ui-accent-ink" }), "Extracted Frames"] }), t.jsxs("div", { className: "border border-white/20 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase leading-none tracking-[0.12em] text-base-fg/70", children: [L.length, " ", L.length === 1 ? "Frame" : "Frames"] })] }), t.jsx("div", { className: "grid grid-cols-2 gap-3", children: L.map((e, s) => t.jsxs("div", { className: "group relative overflow-hidden border border-ui-panel-border bg-ui-background transition-colors hover:border-white/30", children: [t.jsx("div", { className: "aspect-video overflow-hidden bg-black", children: t.jsx("img", { src: e.url, alt: `Frame ${s + 1}`, className: "h-full w-full object-contain" }) }), t.jsxs("div", { className: "space-y-2 border-t border-ui-panel-border/60 bg-ui-background p-3", children: [t.jsxs("div", { className: "flex items-center justify-between", children: [t.jsxs("span", { className: "border border-white/20 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase leading-none tracking-[0.12em] text-base-fg/70", children: ["#", s + 1] }), t.jsx("div", { className: "font-mono text-xs tabular-nums text-base-fg/70", children: R(e.timestamp) })] }), t.jsxs("div", { className: "flex gap-2", children: [t.jsx(V, { variant: "action", icon: E.has(e.id) ? void 0 : M.has(e.id) ? ge : Fe, loading: E.has(e.id), onClick: () => xe(e.id, e.url, e.timestamp), disabled: E.has(e.id) || M.has(e.id), className: "flex-1 px-3 py-1.5 text-xs font-semibold", children: E.has(e.id) ? "Saving..." : M.has(e.id) ? "Saved" : "Save" }), t.jsx(V, { variant: "primary", icon: C.has(e.id) ? void 0 : we, loading: C.has(e.id), onClick: () => he(e.id, e.url, e.timestamp), disabled: C.has(e.id), className: "flex-1 px-3 py-1.5 text-xs font-semibold", children: "Turn into Video" })] })] })] }, e.id)) })] }) })] }) : t.jsx("div", { className: "w-full max-w-5xl", children: t.jsx("div", { className: "aspect-video overflow-hidden border border-ui-panel-border bg-ui-panel", children: t.jsx(be, { icon: G, title: "Extract Video Frames", description: "Capture perfect moments from your videos. Select frames at precise timestamps and save them as images.", accentBackgroundClass: "bg-rose-500/40", accentBorderClass: "border-rose-400/30", accept: "video/*", onFilesSelected: ie, primaryLabel: "Select Video", secondaryLabel: "Pick from Library", secondaryIcon: G, onSecondaryClick: () => _(true) }) }) }) }) }) }), t.jsx(Se, { isOpen: !!ne, onClose: () => {
    J || (_(false), O([]));
  }, mode: "select", selectedItemIds: oe, onSelectItem: le, maxSelections: 1, onUseSelected: ce, onDownloadClicked: je, forceFilter: "video" })] });
};
export {
  Me as VideoFrameExtractor
};
