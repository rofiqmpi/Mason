/* Mason orbital hero: two large flat concentric rings (hairline pale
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
  /* Flat concentric circles (not 3D ellipses), centred behind the
     hero text like the reference screenshot. Radius is a fraction of
     the larger hero dimension so rings stay perfectly circular. */
  /* Measured from the reference screenshot (1920px wide): only TWO
     large rings, ~195px apart, 1px pale lines. */
  var RING_GAP = 195;
  function ringRadii() {
    if (vw <= 640) { var m = Math.max(300, vw * 0.78); return [m, m + 140]; }
    var inner = Math.max(300, Math.min(vw * 0.42, vh * 0.62));
    return [inner, inner + RING_GAP];
  }
  var RINGS = [{ speed: 0.00038 }, { speed: 0.00038 }];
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
    var ring = 1; /* icons ride the outer ring */
    var perRing = arr.length;
    var slot = idx;
    var item = {
      el: el, label: a[1], ring: ring,
      angle: -Math.PI/2 + (slot / perRing) * Math.PI * 2,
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
    var radius = ring.r * Math.max(vw, vh);
    return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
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
    var ink = dark() ? "226,231,240" : "105,102,96";
    /* Measured from the desktop screenshot: SIX spiral arms only,
       one end of each meeting at the centre point, large gaps
       between arms, thin pale lines. Along each arm a thicker,
       darker stretch (comet) flows slowly outward — that flowing
       stretch is what makes the spiral look like it is rotating. */
    var ARMS = 6;
    var maxR = Math.max(vw, vh) * 0.78;
    var rot = -time * 0.000012; /* very slow counter-clockwise drift */
    var armLen = maxR * 1.35;
    for (var a = 0; a < ARMS; a++) {
      var base = (a / ARMS) * Math.PI * 2 + rot + 0.35;
      var SEG = 140, prev = { x: cx, y: cy };
      /* comet centre travels outward along the arm, offset per arm */
      var cometT = ((time * 0.000028) + a / ARMS) % 1;
      for (var i = 1; i <= SEG; i++) {
        var t = i / SEG;
        var r = Math.pow(t, 1.18) * maxR;
        var ang = base + t * 2.15;
        var pt = { x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r };
        /* distance along arm from comet centre, in px */
        var dPx = Math.abs(t - cometT) * armLen;
        var comet = Math.exp(-(dPx * dPx) / (2 * 95 * 95)); /* ~200px fade */
        var alpha = 0.16 + t * 0.14 + comet * 0.5;
        ctx.strokeStyle = "rgba(" + ink + "," + alpha.toFixed(3) + ")";
        ctx.lineWidth = 1 + comet * 4.2; /* 1px line, ~5px comet head */
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(pt.x, pt.y); ctx.stroke();
        /* tick mark every ~60px of arm, perpendicular to the arm */
        if (i % 9 === 0 && t > 0.18) {
          var dx = pt.x - prev.x, dy = pt.y - prev.y;
          var dl = Math.hypot(dx, dy) || 1;
          var nx = -dy / dl, ny = dx / dl;
          ctx.strokeStyle = "rgba(" + ink + ",0.30)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pt.x - nx * 5, pt.y - ny * 5);
          ctx.lineTo(pt.x + nx * 5, pt.y + ny * 5);
          ctx.stroke();
        }
        prev = pt;
      }
    }
  }

  function updateIcons(cx, cy) {
    var half = vw <= 640 ? 36 : 44;
    icons.forEach(function (item) {
      var ring = RINGS[item.ring];
      /* Counter-clockwise: angle decreases, so at the top of the ring
         icons travel right-to-left. Hover pauses that icon. */
      if (!item.hovered) item.angle -= ring.speed * 16.7;
      var iconR = ringRadii()[1]; var p = {x: cx + Math.cos(item.angle) * iconR, y: cy + Math.sin(item.angle) * iconR};
      /* Journey: icons enter small, faint and blurred from the
         right / top-right edge, grow large and sharp at top-centre,
         then shrink, fade and blur out through the left edge —
         smooth fade/scale, never a sudden pop. The return along the
         bottom stays barely visible. */
      var sinA = Math.sin(item.angle);
      var bottomness = Math.max(0, (sinA - 0.25) / 0.75);
      var presence = 1 - bottomness;
      var scale = (1 - bottomness * 0.22) * (item.hovered ? 1.08 : 1);
      var opacity = 1 - bottomness * 0.55;
      var blur = bottomness * 2.5;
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
      drawRings(vw * 0.5, vh * 0.54, reduced ? 0 : time);
      updateIcons(vw * 0.5, vh * 0.54);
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
