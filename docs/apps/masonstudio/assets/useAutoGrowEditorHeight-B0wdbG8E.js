import { r as n } from "./index-DgTWmIJJ.js";
const h = 160, a = 88, u = 500, w = "clamp(120px, calc(100vh - 700px), 500px)";
function g(o, l) {
  const [s, p] = n.useState(false), d = () => Math.max(120, Math.min(window.innerHeight - 700, u)), x = (t) => {
    const e = t.getBoundingClientRect().top;
    return Math.max(a, Math.min(u, Math.floor(window.innerHeight - e - h)));
  }, i = n.useCallback(() => {
    const t = o.current;
    if (!t) return;
    const e = s ? d() : x(t);
    if (t.style.maxHeight = `${e}px`, t.style.minHeight = "0", !s) {
      const c = Math.min(t.scrollHeight, a);
      t.style.minHeight = `${c}px`;
    }
  }, [o, s]), m = n.useCallback(() => {
    p((t) => {
      const e = !t, c = o.current;
      return c && (c.style.height = e ? w : "auto"), e;
    });
  }, [o]);
  n.useEffect(() => {
    i();
  }, [i, l]);
  const r = n.useRef(i);
  return r.current = i, n.useEffect(() => {
    let t;
    const e = () => {
      r.current(), t !== void 0 && window.clearTimeout(t), t = window.setTimeout(() => r.current(), 100);
    };
    return window.addEventListener("resize", e), () => {
      window.removeEventListener("resize", e), t !== void 0 && window.clearTimeout(t);
    };
  }, []), { isExpanded: s, toggleExpand: m };
}
export {
  g as u
};
