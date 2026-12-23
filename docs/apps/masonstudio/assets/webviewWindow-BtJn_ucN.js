import { g as k, P as o, a as E, S as b, b as p, W as g } from "./window-DBNwR02i.js";
import { c0 as n, a9 as v, gw as _, gx as W, gy as m, gz as u } from "./index-DG-KWF1K.js";
function d() {
  return new c(k(), window.__TAURI_INTERNALS__.metadata.currentWebview.label, { skip: true });
}
async function y() {
  return n("plugin:webview|get_all_webviews").then((a) => a.map((e) => new c(new g(e.windowLabel, { skip: true }), e.label, { skip: true })));
}
const w = ["tauri://created", "tauri://error"];
class c {
  constructor(e, t, i) {
    this.window = e, this.label = t, this.listeners = /* @__PURE__ */ Object.create(null), (i == null ? void 0 : i.skip) || n("plugin:webview|create_webview", { windowLabel: e.label, options: { ...i, label: t } }).then(async () => this.emit("tauri://created")).catch(async (r) => this.emit("tauri://error", r));
  }
  static async getByLabel(e) {
    var t;
    return (t = (await y()).find((i) => i.label === e)) !== null && t !== void 0 ? t : null;
  }
  static getCurrent() {
    return d();
  }
  static async getAll() {
    return y();
  }
  async listen(e, t) {
    return this._handleTauriEvent(e, t) ? () => {
      const i = this.listeners[e];
      i.splice(i.indexOf(t), 1);
    } : v(e, t, { target: { kind: "Webview", label: this.label } });
  }
  async once(e, t) {
    return this._handleTauriEvent(e, t) ? () => {
      const i = this.listeners[e];
      i.splice(i.indexOf(t), 1);
    } : _(e, t, { target: { kind: "Webview", label: this.label } });
  }
  async emit(e, t) {
    if (w.includes(e)) {
      for (const i of this.listeners[e] || []) i({ event: e, id: -1, payload: t });
      return;
    }
    return W(e, t);
  }
  async emitTo(e, t, i) {
    if (w.includes(t)) {
      for (const r of this.listeners[t] || []) r({ event: t, id: -1, payload: i });
      return;
    }
    return m(e, t, i);
  }
  _handleTauriEvent(e, t) {
    return w.includes(e) ? (e in this.listeners ? this.listeners[e].push(t) : this.listeners[e] = [t], true) : false;
  }
  async position() {
    return n("plugin:webview|webview_position", { label: this.label }).then((e) => new o(e));
  }
  async size() {
    return n("plugin:webview|webview_size", { label: this.label }).then((e) => new E(e));
  }
  async close() {
    return n("plugin:webview|webview_close", { label: this.label });
  }
  async setSize(e) {
    return n("plugin:webview|set_webview_size", { label: this.label, value: e instanceof b ? e : new b(e) });
  }
  async setPosition(e) {
    return n("plugin:webview|set_webview_position", { label: this.label, value: e instanceof p ? e : new p(e) });
  }
  async setFocus() {
    return n("plugin:webview|set_webview_focus", { label: this.label });
  }
  async setAutoResize(e) {
    return n("plugin:webview|set_webview_auto_resize", { label: this.label, value: e });
  }
  async hide() {
    return n("plugin:webview|webview_hide", { label: this.label });
  }
  async show() {
    return n("plugin:webview|webview_show", { label: this.label });
  }
  async setZoom(e) {
    return n("plugin:webview|set_webview_zoom", { label: this.label, value: e });
  }
  async reparent(e) {
    return n("plugin:webview|reparent", { label: this.label, window: typeof e == "string" ? e : e.label });
  }
  async clearAllBrowsingData() {
    return n("plugin:webview|clear_all_browsing_data");
  }
  async setBackgroundColor(e) {
    return n("plugin:webview|set_webview_background_color", { color: e });
  }
  async onDragDropEvent(e) {
    const t = await this.listen(u.DRAG_ENTER, (s) => {
      e({ ...s, payload: { type: "enter", paths: s.payload.paths, position: new o(s.payload.position) } });
    }), i = await this.listen(u.DRAG_OVER, (s) => {
      e({ ...s, payload: { type: "over", position: new o(s.payload.position) } });
    }), r = await this.listen(u.DRAG_DROP, (s) => {
      e({ ...s, payload: { type: "drop", paths: s.payload.paths, position: new o(s.payload.position) } });
    }), f = await this.listen(u.DRAG_LEAVE, (s) => {
      e({ ...s, payload: { type: "leave" } });
    });
    return () => {
      t(), r(), i(), f();
    };
  }
}
function A() {
  const a = d();
  return new l(a.label, { skip: true });
}
async function h() {
  return n("plugin:window|get_all_windows").then((a) => a.map((e) => new l(e, { skip: true })));
}
class l {
  constructor(e, t = {}) {
    var i;
    this.label = e, this.listeners = /* @__PURE__ */ Object.create(null), (t == null ? void 0 : t.skip) || n("plugin:webview|create_webview_window", { options: { ...t, parent: typeof t.parent == "string" ? t.parent : (i = t.parent) === null || i === void 0 ? void 0 : i.label, label: e } }).then(async () => this.emit("tauri://created")).catch(async (r) => this.emit("tauri://error", r));
  }
  static async getByLabel(e) {
    var t;
    const i = (t = (await h()).find((r) => r.label === e)) !== null && t !== void 0 ? t : null;
    return i ? new l(i.label, { skip: true }) : null;
  }
  static getCurrent() {
    return A();
  }
  static async getAll() {
    return h();
  }
  async listen(e, t) {
    return this._handleTauriEvent(e, t) ? () => {
      const i = this.listeners[e];
      i.splice(i.indexOf(t), 1);
    } : v(e, t, { target: { kind: "WebviewWindow", label: this.label } });
  }
  async once(e, t) {
    return this._handleTauriEvent(e, t) ? () => {
      const i = this.listeners[e];
      i.splice(i.indexOf(t), 1);
    } : _(e, t, { target: { kind: "WebviewWindow", label: this.label } });
  }
  async setBackgroundColor(e) {
    return n("plugin:window|set_background_color", { color: e }).then(() => n("plugin:webview|set_webview_background_color", { color: e }));
  }
}
O(l, [g, c]);
function O(a, e) {
  (Array.isArray(e) ? e : [e]).forEach((t) => {
    Object.getOwnPropertyNames(t.prototype).forEach((i) => {
      var r;
      typeof a.prototype == "object" && a.prototype && i in a.prototype || Object.defineProperty(a.prototype, i, (r = Object.getOwnPropertyDescriptor(t.prototype, i)) !== null && r !== void 0 ? r : /* @__PURE__ */ Object.create(null));
    });
  });
}
export {
  l as WebviewWindow,
  h as getAllWebviewWindows,
  A as getCurrentWebviewWindow
};
