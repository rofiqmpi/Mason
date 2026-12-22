/* Mason orbital hero: 8-arm spiral vortex canvas + Mason app icons
   orbiting along the arms, behind the centred Download Launcher.
   Adapted from the spiral effect the user supplied; Mason branding
   and Mason app icons only. */
(function () {
  "use strict";
  var hero = document.getElementById("orbital-hero");
  if (!hero) return;
  var canvas = document.getElementById("orbital-canvas");
  var layer = document.getElementById("orbital-icons");
  var ctx = canvas.getContext("2d");

  var APPS = [
    ["vectormason", "VectorMason"], ["photomason", "PhotoMason"],
    ["filmmason", "FilmMason"], ["lightmason", "LightMason"],
    ["pdfmason", "PdfMason"], ["effectmason", "EffectMason"],
    ["animason", "AniMason"], ["designmason", "DesignMason"],
    ["uimason", "UiMason"], ["texturemason", "TextureMason"],
    ["materialmason", "MaterialMason"], ["soundmason", "SoundMason"],
    ["wordmason", "WordMason"], ["deckmason", "DeckMason"],
    ["cadmason", "CadMason"], ["gridmason", "GridMason"],
    ["masonanything", "MasonAnything"], ["penfight", "PenFight"],
  ];
  var logos = window.MASON_LOGOS || {};
  var icons = APPS.filter(function (a) { return logos[a[0]]; }).map(function (a, idx, arr) {
    var el = document.createElement("button");
    el.type = "button";
    el.className = "orbit-icon";
    el.setAttribute("aria-label", a[1]);
    el.innerHTML = '<img alt="" draggable="false"><span class="orbit-tag"></span>';
    el.querySelector("img").src = logos[a[0]];
    el.querySelector(".orbit-tag").textContent = a[1];
    layer.appendChild(el);
    var item = {
      el: el, label: a[1], arm: idx % 8,
      t: (idx / arr.length + (idx % 8) * 0.031) % 1,
      speed: 0.00042, hovered: false,
      repelX: 0, repelY: 0, tiltX: 0, tiltY: 0, yaw: 0,
    };
    el.addEventListener("mouseenter", function () { item.hovered = true; el.classList.add("is-hovered"); });
    el.addEventListener("mouseleave", function () { item.hovered = false; el.classList.remove("is-hovered"); });
    el.addEventListener("click", function () {
      var tab = document.getElementById("tab-apps");
      if (tab) tab.click();
    });
    return item;
  });

  var vw = 0, vh = 0, dpr = 1;
  function resize() {
    var r = hero.getBoundingClientRect();
    vw = Math.max(r.width, 1); vh = Math.max(r.height, 1);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  var pointer = { x: -9999, y: -9999, active: false };
  hero.addEventListener("mousemove", function (e) {
    var r = hero.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    pointer.active = true;
  });
  hero.addEventListener("mouseleave", function () { pointer.active = false; });

  var ARMS = 8, TWIST = 9.4, KNOTS = 56, rotation = 0;
  function spiralPoint(arm, t, cx, cy, maxR, rot) {
    var r = Math.pow(t, 1.06) * maxR;
    var theta = rot + (arm * Math.PI * 2) / ARMS + t * TWIST;
    return { x: cx + Math.cos(theta) * r, y: cy + Math.sin(theta) * r };
  }
  function sampleArm(arm, cx, cy, maxR, rot) {
    var pts = new Array(KNOTS + 1);
    for (var i = 0; i <= KNOTS; i++) pts[i] = spiralPoint(arm, i / KNOTS, cx, cy, maxR, rot);
    return pts;
  }
  function ink() {
    return document.documentElement.dataset.theme === "dark" ? "238,241,246" : "17,17,17";
  }
  function bg() {
    return document.documentElement.dataset.theme === "dark" ? "20,23,29" : "243,245,249";
  }
  function strokeBand(pts, arm, baseWidth, alphaScale, freq, phaseShift) {
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    var passCount = 4;
    for (var p = 0; p < passCount; p++) {
      var start = Math.floor((p / passCount) * (pts.length - 1));
      var end = Math.min(pts.length - 1, Math.floor(((p + 1) / passCount) * (pts.length - 1)) + 2);
      if (end <= start) continue;
      var midNorm = (start + end) * 0.5 / (pts.length - 1);
      var waveA = 0.5 + 0.5 * Math.sin(midNorm * Math.PI * freq + arm * 1.15 + phaseShift);
      var waveB = 0.5 + 0.5 * Math.cos(midNorm * Math.PI * (freq * 0.55) - rotation * 4.2 + arm * 0.7);
      var mod = 0.35 + 0.65 * (waveA * 0.65 + waveB * 0.35);
      var centerPulse = 0.72 + 0.28 * Math.sin(rotation * 2.8 + arm * 0.4);
      var width = Math.max(0.55, baseWidth * (0.45 + mod * 1.35) * (0.65 + 0.35 * midNorm));
      var alpha = Math.min(0.48, Math.max(0.05, alphaScale * mod * centerPulse));
      ctx.beginPath();
      ctx.moveTo(pts[start].x, pts[start].y);
      for (var i = start + 1; i < end; i++) {
        var prev = pts[i - 1], curr = pts[i];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
      }
      ctx.lineTo(pts[end].x, pts[end].y);
      ctx.strokeStyle = "rgba(" + ink() + "," + alpha.toFixed(3) + ")";
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function renderVortex(cx, cy, maxR) {
    ctx.clearRect(0, 0, vw, vh);
    for (var a = 0; a < ARMS; a++) {
      var pts = sampleArm(a, cx, cy, maxR, rotation);
      strokeBand(pts, a, 5.4, 0.11, 3.2, rotation * 2.2);
      strokeBand(pts, a, 2.5, 0.22, 4.6, -rotation * 1.6);
      ctx.save();
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(" + ink() + ",0.16)";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (var i = 1; i < KNOTS - 1; i++) {
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) * 0.5, (pts[i].y + pts[i + 1].y) * 0.5);
      }
      ctx.lineTo(pts[KNOTS].x, pts[KNOTS].y);
      ctx.stroke();
      ctx.restore();
    }
    /* soft fade pockets so sections blend into the background */
    ctx.save();
    var diag = Math.hypot(vw, vh);
    var centerFade = 0.12 + 0.14 * (0.5 + 0.5 * Math.sin(rotation * 2.6));
    var cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.24);
    cg.addColorStop(0, "rgba(" + bg() + "," + centerFade.toFixed(3) + ")");
    cg.addColorStop(0.6, "rgba(" + bg() + "," + (centerFade * 0.35).toFixed(3) + ")");
    cg.addColorStop(1, "rgba(" + bg() + ",0)");
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, vw, vh);
    for (var p = 0; p < 5; p++) {
      var angle = rotation * 1.2 + (p * Math.PI * 2) / 5;
      var dist = maxR * (0.28 + ((p * 0.15 + Math.sin(rotation * 1.5 + p) * 0.05) % 0.52));
      var px = cx + Math.cos(angle) * dist, py = cy + Math.sin(angle) * dist;
      var pr = diag * (0.14 + (p % 3) * 0.045);
      var pa = 0.22 + 0.22 * (0.5 + 0.5 * Math.cos(rotation * 1.9 + p * 1.6));
      var pg = ctx.createRadialGradient(px, py, pr * 0.05, px, py, pr);
      pg.addColorStop(0, "rgba(" + bg() + "," + pa.toFixed(3) + ")");
      pg.addColorStop(0.65, "rgba(" + bg() + "," + (pa * 0.45).toFixed(3) + ")");
      pg.addColorStop(1, "rgba(" + bg() + ",0)");
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function updateIcons(cx, cy, maxR) {
    var half = vw <= 640 ? 31 : 40;
    icons.forEach(function (item) {
      if (!item.hovered) {
        item.t += item.speed;
        if (item.t > 1) item.t = 0.01;
      }
      var base = spiralPoint(item.arm, item.t, cx, cy, maxR, rotation);
      var popScale = 0.22 + Math.pow(item.t, 0.5) * 0.9;
      var opacity = Math.min(1, item.t * 3.6) * (item.t > 0.9 ? (1 - item.t) * 10 : 1);
      var tRX = 0, tRY = 0, tTX = 0, tTY = 0, tYaw = 0;
      if (pointer.active && !item.hovered) {
        var dx = base.x - pointer.x, dy = base.y - pointer.y;
        var dist = Math.hypot(dx, dy), radius = 190;
        if (dist < radius && dist > 1) {
          var strength = 1 - dist / radius;
          tRX = (dx / dist) * strength * 46;
          tRY = (dy / dist) * strength * 46;
          tTY = -(dx / radius) * 28;
          tTX = (dy / radius) * 28;
          tYaw = (dx / radius) * 18;
        }
      }
      var lerp = item.hovered ? 0.16 : 0.11;
      item.repelX += (tRX - item.repelX) * lerp;
      item.repelY += (tRY - item.repelY) * lerp;
      item.tiltX += (tTX - item.tiltX) * lerp;
      item.tiltY += (tTY - item.tiltY) * lerp;
      item.yaw += (tYaw - item.yaw) * lerp;
      var scale = item.hovered ? popScale * 1.2 : popScale;
      item.el.style.opacity = Math.max(0.08, Math.min(1, opacity)).toFixed(2);
      item.el.style.transform =
        "translate3d(" + (base.x + item.repelX - half).toFixed(1) + "px," +
        (base.y + item.repelY - half).toFixed(1) + "px,0) rotateX(" + item.tiltX.toFixed(1) +
        "deg) rotateY(" + item.tiltY.toFixed(1) + "deg) rotateZ(" + item.yaw.toFixed(1) +
        "deg) scale(" + scale.toFixed(3) + ")";
    });
  }

  var running = false, raf = 0;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function frame() {
    if (!running) return;
    try {
      rotation += 0.0017;
      var cx = vw * 0.5, cy = vh * 0.5;
      var maxR = Math.hypot(vw, vh) * 0.62;
      renderVortex(cx, cy, maxR);
      updateIcons(cx, cy, maxR);
    } catch (e) { /* keep the hero usable even if a frame fails */ }
    if (!reduced) raf = requestAnimationFrame(frame);
  }
  function start() {
    if (running) return;
    resize();
    running = true;
    frame();
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  window.MasonOrbital = { start: start, stop: stop, resize: resize };
  window.addEventListener("resize", function () { if (running) resize(); });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (!hero.hidden) start();
  });
  if (!hero.hidden) start();
})();
