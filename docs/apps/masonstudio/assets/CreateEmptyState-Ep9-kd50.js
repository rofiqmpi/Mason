import { j as t, t as x } from "./index-C4T1erXk.js";
const i = ["top-0 left-0", "top-0 right-0", "bottom-0 left-0", "bottom-0 right-0"];
function p({ title: l, subtitle: m, children: e, compact: a = false, className: r }) {
  return t.jsxs("section", { className: x("create-empty-section relative w-full max-w-3xl px-6 text-left sm:px-10", a ? "py-8" : "py-10 sm:py-14", r), children: [t.jsx("h1", { className: x("text-balance font-display leading-[1.05] tracking-[-0.035em] text-ui-ink", a ? "text-2xl" : "text-3xl md:text-5xl"), children: l }), t.jsx("p", { className: "mt-4 max-w-xl text-pretty text-sm leading-relaxed text-white/60 sm:text-base", children: m }), e && t.jsx("div", { className: "mt-6", children: e }), i.map((s) => t.jsx("span", { "aria-hidden": "true", className: `frame-corner-mark ${s}` }, s))] });
}
export {
  p as C
};
