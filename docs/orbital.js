/* Mason orbital hero: large elliptical orbital rings (hairline pale
   gray, tick marks and dots) on a warm off-white field, Mason app
   icons travelling counter-clockwise along the rings (at the top they
   move right-to-left) in a spaced train — small, faint and blurred at
   the far edge, large and sharp as they pass the centre/front.
   Ring lines stay thin — some stretches a little thicker, some paler,
   some darker. Icons near the cursor tilt and repel away; hovering one
   pauses it in place and shows its name. */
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
  /* Three elliptical rings; icons are shared across them like a train. */
  var RINGS = [
    { rx: 0.46, ry: 0.40, tilt: -0.10, speed: 0.00062 },
    { rx: 0.38, ry: 0.325, tilt: -0.10, speed: 0.00076 },
    { rx: 0.535, ry: 0.465, tilt: -0.10, speed: 0.00052 },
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
    var ring = idx % RINGS.length;
    var perRing = Math.ceil(arr.length / RINGS.length);
    var slot = Math.floor(idx / RINGS.length);
    var item = {
      el: el, label: a[1], ring: ring,
      angle: (slot / perRing) * Math.PI * 2 + ring * 0.55,
      hovered: false, repelX: 0, repelY: 0, tiltX: 0, tiltY: 0, yaw: 0,
    };
    el.addEventListener("mouseenter", function () { item.hovered = true; el.classList.add("is-hovered"); });
    el.addEventListener("mouseleave", function () { item.hovered = false; el.classList.remove("is-hovered"); });
    el.addEventListener("focus", function () { item.hovered = true; el.classList.add("is-hovered"); });
    el.addEventListener("blur", function () { item.hovered = false; el.classList.remove("is-hovered"); });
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

  var pointer = { x: -9999, y: -9999, active: false, strength: 0 };
  hero.addEventListener("mousemove", function (e) {
    var r = hero.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    pointer.active = true;
  });
  hero.addEventListener("mouseleave", function () { pointer.active = false; });
  hero.addEventListener("touchmove", function (e) {
    if (!e.touches.length) return;
    var r = hero.getBoundingClientRect();
    pointer.x = e.touches[0].clientX - r.left;
    pointer.y = e.touches[0].clientY - r.top;
    pointer.active = true;
  }, { passive: true });
  hero.addEventListener("touchend", function () { pointer.active = false; });

  function dark() { return document.documentElement.dataset.theme === "dark"; }
  function ringPoint(ring, angle, cx, cy) {
    var rx = ring.rx * vw, ry = ring.ry * vh;
    var x = Math.cos(angle) * rx, y = Math.sin(angle) * ry;
    var c = Math.cos(ring.tilt), s = Math.sin(ring.tilt);
    return { x: cx + x * c - y * s, y: cy + x * s + y * c };
  }
  /* Soft falloff: 1 at the cursor, fading out over ~260px. */
  function cursorGlow(x, y) {
    if (pointer.strength <= 0.01) return 0;
    var dx = x - pointer.x, dy = y - pointer.y;
    var d2 = dx * dx + dy * dy, radius = 260;
    return pointer.strength * Math.exp(-d2 / (radius * radius * 0.5));
  }

  function drawRings(cx, cy, time) {
    ctx.clearRect(0, 0, vw, vh);
    var ink = dark() ? "226,231,240" : "90,88,82";
    var SEG = 220;
    RINGS.forEach(function (ring, ri) {
      /* Hairline ring, drawn in small segments so the part near the
         cursor can darken + thicken while the rest stays pale/thin.
         Front (bottom) of the ellipse is a touch stronger than back. */
      ctx.lineCap = "round";
      var prev = ringPoint(ring, 0, cx, cy);
      for (var i = 1; i <= SEG; i++) {
        var a = (i / SEG) * Math.PI * 2;
        var p = ringPoint(ring, a, cx, cy);
        var depth = (Math.sin(a - 0.5 / SEG * Math.PI * 2) + 1) / 2;
        var wave = 0.5 + 0.5 * Math.sin(a * 3 + ri * 2.1 - time * 0.00012);
        var wave2 = 0.5 + 0.5 * Math.cos(a * 7 - ri * 1.3 + time * 0.00007);
        var patch = wave * 0.65 + wave2 * 0.35;
        var alpha = 0.05 + depth * 0.07 + patch * 0.16;
        ctx.strokeStyle = "rgba(" + ink + "," + Math.min(alpha, 0.4).toFixed(3) + ")";
        ctx.lineWidth = 0.55 + patch * 0.85;
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        prev = p;
      }
      /* Tick marks around the ring, slowly counter-rotating. */
      var ticks = 72;
      for (var t = 0; t < ticks; t++) {
        var ta = (t / ticks) * Math.PI * 2 - time * ring.speed * 0.35;
        var tp = ringPoint(ring, ta, cx, cy);
        var dx = tp.x - cx, dy = tp.y - cy;
        var len = Math.hypot(dx, dy) || 1;
        var long = t % 6 === 0;
        var tickLen = long ? 9 : 4.5;
        var depthT = (Math.sin(ta) + 1) / 2;
        var patchT = 0.5 + 0.5 * Math.sin(ta * 3 + ri * 2.1 - time * 0.00012);
        ctx.strokeStyle = "rgba(" + ink + "," +
          Math.min(0.05 + depthT * 0.07 + patchT * 0.14, 0.35).toFixed(3) + ")";
        ctx.lineWidth = 0.55 + patchT * 0.6;
        ctx.beginPath();
        ctx.moveTo(tp.x - (dx / len) * tickLen * 0.5, tp.y - (dy / len) * tickLen * 0.5);
        ctx.lineTo(tp.x + (dx / len) * tickLen * 0.5, tp.y + (dy / len) * tickLen * 0.5);
        ctx.stroke();
      }
      /* Dots travelling the ring between the icons. */
      var dots = 26;
      for (var d = 0; d < dots; d++) {
        var da = (d / dots) * Math.PI * 2 - time * ring.speed + ri * 0.3;
        var dp = ringPoint(ring, da, cx, cy);
        var depthD = (Math.sin(da) + 1) / 2;
        var patchD = 0.5 + 0.5 * Math.sin(da * 3 + ri * 2.1 - time * 0.00012);
        ctx.fillStyle = "rgba(" + ink + "," +
          Math.min(0.07 + depthD * 0.09 + patchD * 0.14, 0.4).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, d % 5 === 0 ? 2.2 : 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  function updateIcons(cx, cy) {
    var half = vw <= 640 ? 31 : 40;
    icons.forEach(function (item) {
      var ring = RINGS[item.ring];
      /* Counter-clockwise: angle decreases, so at the top of the ring
         icons travel right-to-left. Hover pauses that icon. */
      if (!item.hovered) item.angle -= ring.speed * 16.7;
      var p = ringPoint(ring, item.angle, cx, cy);
      /* Journey: icons enter small, faint and blurred from the
         right / top-right edge, grow large and sharp at top-centre,
         then shrink, fade and blur out through the left edge —
         smooth fade/scale, never a sudden pop. The return along the
         bottom stays barely visible. */
      var topness = Math.max(0, -Math.sin(item.angle)); /* 1 at top-centre */
      var presence = Math.pow(topness, 1.35);
      var scale = (0.34 + presence * 0.86) * (item.hovered ? 1.18 : 1);
      var opacity = Math.min(1, presence * 1.15) * 0.97;
      var blur = item.hovered ? 0 : (1 - presence) * 4.2;
      item.el.style.opacity = opacity.toFixed(2);
      item.el.style.filter = blur > 0.15 ? "blur(" + blur.toFixed(1) + "px)" : "";
      item.el.style.zIndex = String(2 + Math.round(presence * 10) + (item.hovered ? 20 : 0));
      /* Near the cursor an icon bends/tilts away (repel); the hovered
         icon itself stays put, paused, showing its name. */
      var tRX = 0, tRY = 0, tTX = 0, tTY = 0, tYaw = 0;
      if (pointer.active && !item.hovered) {
        var dx = p.x - pointer.x, dy = p.y - pointer.y;
        var dist = Math.hypot(dx, dy), radius = 200;
        if (dist < radius && dist > 1) {
          var strength = 1 - dist / radius;
          tRX = (dx / dist) * strength * 52;
          tRY = (dy / dist) * strength * 52;
          tTY = -(dx / radius) * 30;
          tTX = (dy / radius) * 30;
          tYaw = (dx / radius) * 20;
        }
      }
      var lerp = item.hovered ? 0.18 : 0.11;
      item.repelX += (tRX - item.repelX) * lerp;
      item.repelY += (tRY - item.repelY) * lerp;
      item.tiltX += (tTX - item.tiltX) * lerp;
      item.tiltY += (tTY - item.tiltY) * lerp;
      item.yaw += (tYaw - item.yaw) * lerp;
      item.el.style.transform =
        "translate3d(" + (p.x + item.repelX - half).toFixed(1) + "px," +
        (p.y + item.repelY - half).toFixed(1) + "px,0) rotateX(" + item.tiltX.toFixed(1) +
        "deg) rotateY(" + item.tiltY.toFixed(1) + "deg) rotateZ(" + item.yaw.toFixed(1) +
        "deg) scale(" + scale.toFixed(3) + ")";
    });
  }

  var running = false, raf = 0, startTime = 0;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function frame(now) {
    if (!running) return;
    try {
      if (!startTime) startTime = now || 0;
      var time = (now || 0) - startTime;
      pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * 0.08;
      drawRings(vw * 0.5, vh * 0.52, reduced ? 0 : time);
      updateIcons(vw * 0.5, vh * 0.52);
    } catch (e) { /* keep the hero usable even if a frame fails */ }
    if (!reduced) raf = requestAnimationFrame(frame);
  }
  function start() {
    if (running) return;
    resize();
    running = true;
    startTime = 0;
    raf = requestAnimationFrame(frame);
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
