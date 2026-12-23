/* Mason orbital hero: six spiral arms (hairline pale gray, no tick marks,
   no dots) on a warm off-white field. Mason app icons travel
   clockwise exactly along a spiral arm, the SAME direction the
   thick stretches travel — at the top they move left-to-right,
   on the right side they move down. Each icon pops in
   big ("ফুশ" scale overshoot), rides the arm for a set distance,
   slowly fades transparent and hides, then pops in again on the next
   arm — a repeating cycle; the arm switch happens while hidden, so
   the radius reset is never seen. Lines stay thin — a thicker,
   darker stretch flows along each arm. Icons near the cursor tilt
   and repel away; hovering one stops ONLY that one in place,
   fully visible, showing its name, with a thick light
   translucent border ring around it — every other icon keeps
   travelling, none gets stuck because of the hovered one. */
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
    ["masonanything", "MasonAnything"], ["masonstudio", "Mason Studio"], ["penfight", "PenFight"],
  ];
  /* Six spiral arms, one end of each meeting at the centre point,
     centred behind the hero text like the reference screenshot.
     Neighbouring lines sit ~80px apart at a 1280px-wide viewport
     (pixel-measured on the reference screenshot: line crossings at
     x=18, 96, 174, 252, 329 on one row). Each arm is an Archimedean
     spiral r = k*theta whose radial pitch per full turn is
     ARMS*gap, so the six interleaved arms cross any direction every
     ~80px, like the near-concentric arcs in the screenshot. */
  var ARMS = 6;
  var ARM_BASE = 0.35; /* arm a starts at angle a*PI/3 + rot + ARM_BASE */
  function lineGap() { return Math.min(110, Math.max(52, vw / 16)); }
  function spiralK() { return (ARMS * lineGap()) / (Math.PI * 2); }
  /* Icons ride one arm near this radius, drifting inward along it. */
  function orbitRadius() {
    if (vw <= 640) return Math.max(320, vw * 0.88);
    return Math.min(vw * 0.40, vh * 0.62);
  }
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Icon cycle, in radians of travel along the arm (~470px visible
     at desktop radius): pop in big, ride, slowly fade out, hide,
     pop in again on the next arm. */
  var CYCLE = 1.42, POP_END = 0.14, FADE_START = 0.72, HIDE_AT = 1.10;
  /* Icons are spread over ALL orbits, not one: four orbit bands
     (fractions of orbitRadius), each icon rides its own band. */
  var BANDS = [0.58, 0.78, 0.98, 1.18];
  var ORBIT_SPEED = 0.00009; /* rad/ms, clockwise — same way as the thick effect */
  var logos = window.MASON_LOGOS || {};
  var icons = APPS.filter(function (a) { return logos[a[0]]; }).map(function (a, idx, arr) {
    var el = document.createElement("button");
    el.type = "button";
    el.className = "orbit-icon";
    el.setAttribute("aria-label", a[1]);
    el.innerHTML = '<img alt="" draggable="false" decoding="async"><video muted loop playsinline preload="none" aria-hidden="true"></video><span class="orbit-tag"></span>';
    el.querySelector("img").src = logos[a[0]];
    el.querySelector(".orbit-tag").textContent = a[1];
    layer.appendChild(el);
    var item = {
      el: el, label: a[1], appId: a[0], idx: idx,
      band: idx % BANDS.length,
      angle: -Math.PI / 2 + (idx / arr.length) * Math.PI * 2 +
        (idx % BANDS.length) * 0.55,
      /* stagger the pop/fade cycle per icon (golden-ratio offset) */
      cycle: reduced ? 0.4 : ((idx * 0.618) % 1) * CYCLE,
      armM: null, /* which spiral arm this icon is riding */
      hovered: false, repelX: 0, repelY: 0, tiltX: 0, tiltY: 0, yaw: 0,
    };
    function playTile() {
      var v = el.querySelector("video");
      if (v && v.getAttribute("src")) {
        var pr = v.play();
        if (pr && pr.then) pr.then(function () { el.classList.add("is-playing"); }).catch(function () {});
        else el.classList.add("is-playing");
      }
    }
    function stopTile() {
      el.classList.remove("is-playing");
      var v = el.querySelector("video");
      if (v) { v.pause(); try { v.currentTime = 0; } catch (e) {} }
    }
    el.addEventListener("mouseenter", function () { item.hovered = true; el.classList.add("is-hovered"); playTile(); });
    el.addEventListener("mouseleave", function () { item.hovered = false; el.classList.remove("is-hovered"); stopTile(); });
    el.addEventListener("focus", function () { item.hovered = true; el.classList.add("is-hovered"); playTile(); });
    el.addEventListener("blur", function () { item.hovered = false; el.classList.remove("is-hovered"); stopTile(); });
    el.addEventListener("click", function () {
      var tab = document.getElementById("tab-apps");
      if (tab) tab.click();
    });
    return item;
  });


  /* Studio mode: real cartoon video tiles ride the orbit (hover plays,
     leave stops);
     instead of app icons; Home mode keeps the app icons. */
  var orbitalMode = "home";
  window.MASON_ORBITAL_MODE = function (mode) {
    if (mode === orbitalMode) return;
    orbitalMode = mode; if (typeof measureKeepOut === "function") measureKeepOut();
    var tiles = window.MASON_STUDIO_TILES || [];
    icons.forEach(function (item) {
      var img = item.el.querySelector("img");
      var tag = item.el.querySelector(".orbit-tag");
      if (mode === "studio" && tiles.length) {
        var t = tiles[item.idx % tiles.length];
        img.src = t.src; tag.textContent = t.label;
        var v = item.el.querySelector("video");
        if (v) { v.poster = t.src; if (t.videoSrc) v.src = t.videoSrc; }
        item.el.classList.add("is-tile");
        item.el.classList.toggle("is-video", !!t.video);
        item.el.setAttribute("aria-label", "Mason Studio " + t.label.toLowerCase());
      } else {
        img.src = logos[item.appId]; tag.textContent = item.label;
        var v2 = item.el.querySelector("video");
        if (v2) { v2.pause(); v2.removeAttribute("src"); v2.load(); }
        item.el.classList.remove("is-playing");
        item.el.classList.remove("is-tile", "is-video");
        item.el.setAttribute("aria-label", item.label);
      }
    });
  };

  var vw = 0, vh = 0, dpr = 1;
  function resize() {
    /* Hero height is exactly 100dvh (CSS); pull it up behind the
       header by the header's exact measured height so the effect
       spans the full first window, top to bottom, at any width. */
    var bar = document.querySelector(".topbar");
    if (bar) {
      var bh = bar.getBoundingClientRect().height;
      hero.style.marginTop = (-bh) + "px";
      hero.style.paddingTop = bh + "px";
    }
    var r = hero.getBoundingClientRect();
    vw = Math.max(r.width, 1); vh = Math.max(r.height, 1);
    /* DPR cap: phones render at most 1.5x (was 2x) — far fewer
       canvas pixels to fill while scrolling; desktop keeps 2x. */
    dpr = Math.min(window.devicePixelRatio || 1, vw <= 640 ? 1.25 : vw <= 900 ? 1.5 : 2);
    baseCanvas = null; /* static lines re-render at the new size */
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    measureKeepOut();
  }

  /* Centre-text keep-out: icons never enter the text block
     (title -> headline -> buttons -> platform links), never pass
     behind it; they fade out at its edge and back in outside.
     The block is measured (union of its children) on resize and
     re-measured every 2s in case language/text changed — no
     per-frame layout reads, so performance is untouched. */
  var keepOut = null, keepOutAt = 0;
  function measureKeepOut() {
    var box = hero.querySelector(".orbital-center");
    if (!box) { keepOut = null; return; }
    var hr = hero.getBoundingClientRect();
    var x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9, found = false;
    for (var i = 0; i < box.children.length; i++) {
      var r = box.children[i].getBoundingClientRect();
      if (!r.width && !r.height) continue;
      found = true;
      x1 = Math.min(x1, r.left - hr.left); y1 = Math.min(y1, r.top - hr.top);
      x2 = Math.max(x2, r.right - hr.left); y2 = Math.max(y2, r.bottom - hr.top);
    }
    if (!found) { keepOut = null; return; }
    var half = orbitalMode === "studio" ? (vw <= 640 ? 46 : 56) : (vw <= 640 ? 31 : 38); /* icon half-size: edge stays out */
    keepOut = {
      cx: (x1 + x2) / 2, cy: (y1 + y2) / 2,
      rx: (x2 - x1) / 2 + half + 18,
      ry: (y2 - y1) / 2 + half + 14
    };
  }
  var pointer = { x: -9999, y: -9999, active: false, strength: 0 };
  var heroRect = null; /* cached: reading layout on every touchmove
     during scroll was a main-thread hang source on phones */
  function cacheRect() { heroRect = hero.getBoundingClientRect(); }
  hero.addEventListener("mousemove", function (e) {
    if (!heroRect) cacheRect();
    pointer.x = e.clientX - heroRect.left; pointer.y = e.clientY - heroRect.top;
    pointer.active = true;
  }, { passive: true });
  hero.addEventListener("mouseleave", function () { pointer.active = false; });
  /* Scroll only invalidates the cached rect — zero layout reads.
     The orbital keeps turning while scrolling (user direction);
     the 30fps phone cap in frame() keeps it cheap. */
  addEventListener("scroll", function () { heroRect = null; }, { passive: true });
  hero.addEventListener("touchend", function () { pointer.active = false; });

  function dark() { return document.documentElement.dataset.theme === "dark"; }

  /* Arc length of the spiral from the centre to angle theta. */
  function spiralArc(k, theta) {
    return 0.5 * k * (theta * Math.sqrt(theta * theta + 1) +
      Math.log(theta + Math.sqrt(theta * theta + 1)));
  }

  /* Dense thick-effect scheduler: EVERY arm carries the effect
     all the time, and each arm carries SEVERAL thick stretches
     at once. On one arm a new stretch only starts after the
     previous one has travelled some distance along the line
     (random gap, ~2.0-3.2s of slow travel), so a train of thick
     stretches flows along every line. Arms run on independent
     random phases — one starts earlier, another later, never
     all together. */
  var pulses = null; /* [{arm, start}] — several per arm */
  var nextSpawnArm = null; /* per-arm next spawn time */
  function spawnGap() { return (vw <= 640 ? 2600 : 2000) + Math.random() * 1200; }
  function updatePulses(time, period) {
    if (!pulses) {
      /* First frame: every arm already has a train mid-flight,
         each arm at its own random phase, stretches on one arm
         spaced by random travel gaps — dense from load, and no
         two arms began together. */
      pulses = [];
      nextSpawnArm = [];
      for (var a = 0; a < ARMS; a++) {
        var age = Math.random() * 2400; /* this arm's random phase */
        var youngest = age;
        while (age < period) {
          pulses.push({ arm: a, start: time - age });
          age += spawnGap();
        }
        /* Next one starts once the youngest has travelled a
           random stretch further. */
        nextSpawnArm[a] = time - youngest + spawnGap();
      }
      return;
    }
    pulses = pulses.filter(function (p) { return time - p.start < period; });
    for (var b = 0; b < ARMS; b++) {
      if (time >= nextSpawnArm[b]) {
        pulses.push({ arm: b, start: time });
        /* The next stretch on this same line starts only after
           this one has travelled some distance. */
        nextSpawnArm[b] = time + spawnGap();
      }
    }
  }

  /* Static spiral lines are pre-rendered once to an offscreen
     canvas (oversized square so the very slow rotation never
     exposes a corner); each frame only blits that image rotated
     and draws the travelling thick stretches on top, batched
     into a few strokes. Same look, a fraction of the work. */
  var baseCanvas = null, baseDark = null, baseSize = 0;
  function prerenderBase() {
    var gap = lineGap(), k = spiralK();
    var size = Math.ceil(Math.hypot(vw, vh)) + 8;
    baseSize = size;
    baseCanvas = document.createElement("canvas");
    baseCanvas.width = Math.floor(size * dpr);
    baseCanvas.height = Math.floor(size * dpr);
    var c = baseCanvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, size * dpr / 2, size * dpr / 2); /* centre in device px: translation must scale with dpr, else static lines shift off the effect centre */
    var ink = dark() ? "226,231,240" : "105,102,96";
    baseDark = dark();
    var maxR = size / 2 + gap;
    var thetaMax = maxR / k;
    var SEG = Math.max(220, Math.ceil(thetaMax / 0.014));
    var segScale = gap / 80;
    c.lineWidth = 1; c.lineCap = "round";
    for (var a = 0; a < ARMS; a++) {
      var base = (a / ARMS) * Math.PI * 2 + ARM_BASE;
      var px = 0, py = 0;
      for (var i = 1; i <= SEG; i++) {
        var theta = (i / SEG) * thetaMax;
        var r = k * theta, ang = base + theta;
        var x = Math.cos(ang) * r, y = Math.sin(ang) * r;
        var cf = Math.min(r / (220 * segScale), 1);
        var centreFade = cf * cf * (3 - 2 * cf);
        var alpha = (0.13 + Math.min(r / maxR, 1) * 0.07) * centreFade;
        c.strokeStyle = "rgba(" + ink + "," + alpha.toFixed(3) + ")";
        c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke();
        px = x; py = y;
      }
    }
  }

  function drawRings(cx, cy, time) {
    ctx.clearRect(0, 0, vw, vh);
    if (!baseCanvas || baseDark !== dark()) prerenderBase();
    var rot = time * 0.000012; /* very slow clockwise drift, same way as icons + thick effect */
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.drawImage(baseCanvas, -baseSize / 2, -baseSize / 2, baseSize, baseSize);
    ctx.restore();
    /* Travelling thick stretches only: thin -> gradually thick +
       dark -> stays thick -> gradually thin + light, 220px total
       (2-2.5 inch), dense on all six arms, random phases. */
    var ink = dark() ? "226,231,240" : "105,102,96";
    var gap = lineGap(), k = spiralK();
    var maxR = Math.hypot(vw, vh) / 2 + gap;
    var segScale = gap / 80;
    var RISE = 80, PLATEAU = 60, FALL = 80;
    var SEG_LEN = RISE + PLATEAU + FALL;
    var PERIOD = 14000;
    updatePulses(time, PERIOD);
    var sStart = spiralArc(k, 110 / k);
    var rEnd = Math.min(maxR, Math.max(vw, vh) * 0.46);
    var sEnd = spiralArc(k, rEnd / k);
    var step = vw <= 640 ? 22 : 12; /* coarser steps on phones */
    var LEVELS = vw <= 640 ? 6 : 8, buckets = [];
    for (var q = 0; q < LEVELS; q++) buckets.push([]);
    for (var p = 0; p < pulses.length; p++) {
      var pulse = pulses[p];
      var prog = (time - pulse.start) / PERIOD;
      var fade = 1;
      if (prog > 0.85) {
        var fv = Math.max(0, 1 - (prog - 0.85) / 0.15);
        fade = fv * fv * (3 - 2 * fv);
      }
      if (fade <= 0.01) continue;
      var front = sStart + prog * (sEnd - sStart + SEG_LEN);
      var base = (pulse.arm / ARMS) * Math.PI * 2 + rot + ARM_BASE;
      var prevX = null, prevY = null;
      for (var behind = 0; behind <= SEG_LEN; behind += step) {
        var sHere = front - behind;
        if (sHere < 0) { prevX = null; continue; }
        var theta = Math.sqrt(2 * sHere / k);
        var r = k * theta, ang = base + theta;
        var x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r;
        var c;
        if (behind < RISE) { var u = behind / RISE; c = u * u * (3 - 2 * u); }
        else if (behind < RISE + PLATEAU) c = 1;
        else { var v = 1 - (behind - RISE - PLATEAU) / FALL; c = v * v * (3 - 2 * v); }
        c *= fade;
        var cf2 = Math.min(r / (220 * segScale), 1);
        c *= cf2 * cf2 * (3 - 2 * cf2);
        if (prevX !== null && c > 0.02 &&
            !(x < -60 && prevX < -60) && !(x > vw + 60 && prevX > vw + 60) &&
            !(y < -60 && prevY < -60) && !(y > vh + 60 && prevY > vh + 60)) {
          var lvl = Math.min(LEVELS - 1, Math.floor(c * LEVELS));
          buckets[lvl].push(prevX, prevY, x, y);
        }
        prevX = x; prevY = y;
      }
    }
    ctx.lineCap = "round";
    for (var b = 0; b < LEVELS; b++) {
      var segs = buckets[b];
      if (!segs.length) continue;
      var mid = (b + 0.5) / LEVELS;
      ctx.strokeStyle = "rgba(" + ink + "," + (mid * 0.5).toFixed(3) + ")";
      ctx.lineWidth = 1 + mid * 3.2;
      ctx.beginPath();
      for (var j = 0; j < segs.length; j += 4) {
        ctx.moveTo(segs[j], segs[j + 1]);
        ctx.lineTo(segs[j + 2], segs[j + 3]);
      }
      ctx.stroke();
    }
  }

  function easeOutBack(t) {
    var s = 2.4, u = t - 1;
    return 1 + (s + 1) * u * u * u + s * u * u;
  }

  function updateIcons(cx, cy, time, dt) {
    var half = orbitalMode === "studio" ? (vw <= 640 ? 46 : 56) : (vw <= 640 ? 31 : 38);
    var gap = lineGap(), k = spiralK();
    var rot = time * 0.000012;
    var R = orbitRadius();
    icons.forEach(function (item) {
      /* Hover stops ONLY the hovered icon itself; every other
         icon — same orbit, neighbouring lines, near or far —
         keeps travelling and never gets stuck for it. */
      var blocked = item.hovered;
      if (!blocked && dt > 0) {
        /* Clockwise along the orbit — the same direction the thick
           stretches travel: angle increases, so at the top icons
           travel left-to-right, on the right side down. */
        /* inner orbits turn a little faster, outer a little slower */
        var speedScale = Math.min(1.45, Math.max(0.82, 1 / BANDS[item.band]));
        var dAng = ORBIT_SPEED * dt * speedScale;
        item.angle += dAng;
        item.cycle += dAng;
        if (item.cycle >= CYCLE) { item.cycle -= CYCLE; item.armM = null; }
      }
      var p = item.cycle;
      /* Snap onto a spiral arm: arm lines satisfy
         r = k*(angle - rot - ARM_BASE + m*PI/3). Pick m so the icon
         starts its cycle near R - gap/2 and drifts outward along
         that exact arm as it travels; m is re-picked only while
         hidden (cycle wrap), so the radius reset is never seen. */
      /* While hovered, freeze the spiral rotation too, so the
         icon truly stops instead of drifting slowly inward. */
      if (item.hovered) {
        if (item.hoverRot === undefined || item.hoverRot === null) item.hoverRot = rot;
      } else {
        item.hoverRot = null;
      }
      var effRot = item.hovered ? item.hoverRot : rot;
      var targetR = R * BANDS[item.band] - gap * 0.45 + k * p; /* drifts outward along the arm as it travels clockwise */
      var r = item.armM === null ? null
        : k * (item.angle - effRot - ARM_BASE + item.armM * Math.PI / 3);
      if (r === null || Math.abs(r - targetR) > gap * 0.8) {
        item.armM = Math.round(
          (targetR / k - item.angle + effRot + ARM_BASE) / (Math.PI / 3));
        r = k * (item.angle - effRot - ARM_BASE + item.armM * Math.PI / 3);
      }
      var pos = { x: cx + Math.cos(item.angle) * r,
                  y: cy + Math.sin(item.angle) * r };
      item.pos = pos;
      /* Cycle effect: pop in big, ride a set distance, slowly fade
         transparent, hide, pop in again. */
      var scale, opacity;
      if (p < POP_END) {
        var t = p / POP_END;
        scale = 0.45 + 0.55 * easeOutBack(t); /* ফুশ: overshoot > 1 */
        opacity = Math.min(1, t * 1.7);
      } else if (p < FADE_START) {
        scale = 1; opacity = 1;
      } else if (p < HIDE_AT) {
        var f = (p - FADE_START) / (HIDE_AT - FADE_START);
        opacity = 1 - f * f * (3 - 2 * f); /* slow transparent */
        scale = 1 - f * 0.1;
      } else {
        scale = 0.45; opacity = 0; /* hidden, arm switch happens here */
      }
      var sinA = Math.sin(item.angle);
      var bottomness = Math.max(0, (sinA - 0.25) / 0.75);
      opacity *= 1 - bottomness * 0.35;
      scale *= 1 - bottomness * 0.12;
      if (keepOut && !item.hovered) {
        var kx = (pos.x - keepOut.cx) / keepOut.rx;
        var ky = (pos.y - keepOut.cy) / keepOut.ry;
        var q = Math.sqrt(kx * kx + ky * ky);
        if (q < 1.30) { /* fade band at the text-block edge */
          var kf = Math.max(0, (q - 1) / 0.30);
          opacity *= kf * kf * (3 - 2 * kf);
        }
      }
      if (item.hovered) { opacity = 1; scale = 1.08; }
      var hidden = opacity <= 0.02;
      if (hidden !== item._hidden) {
        item._hidden = hidden;
        item.el.style.visibility = hidden ? "hidden" : "visible";
        item.el.style.pointerEvents = hidden ? "none" : "auto";
        item.el.tabIndex = hidden ? -1 : 0;
        item.el.setAttribute("aria-hidden", hidden ? "true" : "false");
      }
      if (hidden) return;
      var op = opacity.toFixed(3);
      if (op !== item._op) { item._op = op; item.el.style.opacity = op; }
      /* behind the centre text, above it only while hovered */
      var zi = item.hovered ? "20" : "1";
      if (zi !== item._zi) { item._zi = zi; item.el.style.zIndex = zi; }
      /* Near the cursor an icon bends/tilts away (repel); the hovered
         icon itself stays put, paused, showing its name. */
      var tRX = 0, tRY = 0, tTX = 0, tTY = 0, tYaw = 0;
      if (pointer.active && !item.hovered && !hidden) {
        var dx = pos.x - pointer.x, dy = pos.y - pointer.y;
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
      var tr = "translate3d(" + (pos.x + item.repelX - half).toFixed(1) + "px," +
        (pos.y + item.repelY - half).toFixed(1) + "px,0) rotateX(" + item.tiltX.toFixed(1) +
        "deg) rotateY(" + item.tiltY.toFixed(1) + "deg) rotateZ(" + item.yaw.toFixed(1) +
        "deg) scale(" + scale.toFixed(3) + ")";
      if (tr !== item._tr) { item._tr = tr; item.el.style.transform = tr; }
    });
  }

  var running = false, raf = 0, startTime = 0, lastNow = 0, animTime = 0;
  var lastDraw = 0;
  function frame(now) {
    if (!running) return;
    /* Phones: cap the (very slow) orbital at 30fps — half the
       canvas/icon work — but NEVER pause it for scrolling: the
       rings and icons keep turning while the page scrolls.
       Motion is slow enough that 30fps is indistinguishable. */
    if (vw <= 640 && !reduced) {
      if (now - lastDraw < 33) {
        lastNow = now; /* no time jump when drawing resumes */
        raf = requestAnimationFrame(frame);
        return;
      }
      lastDraw = now;
    }
    try {
      if (!startTime) { startTime = now || 0; lastNow = now || 0; }
      var time = (now || 0) - startTime;
      var dt = Math.min(Math.max((now || 0) - lastNow, 0), 50);
      lastNow = now || 0;
      pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * 0.08;
      /* Hover stops only the hovered icon (see updateIcons);
         the rings and all other icons keep moving. */
      if (!reduced) animTime += dt;
      if (time - keepOutAt > (vw <= 640 ? 5000 : 2000)) { keepOutAt = time; measureKeepOut(); }
      drawRings(vw * 0.5, vh * 0.54, reduced ? 0 : animTime);
      updateIcons(vw * 0.5, vh * 0.54, reduced ? 0 : animTime,
        reduced ? 0 : dt);
    } catch (e) { /* keep the hero usable even if a frame fails */ }
    if (!reduced) raf = requestAnimationFrame(frame);
  }
  /* Pause whenever the hero is offscreen (scrolled past), the
     tab/app is hidden, or the hero section itself is hidden —
     scrolling the rest of the page then costs no animation. */
  var wanted = false, inView = true;
  function syncRun() {
    var should = wanted && inView && !document.hidden && !hero.hidden;
    if (should && !running) {
      resize();
      running = true;
      startTime = 0;
      raf = requestAnimationFrame(frame);
    } else if (!should && running) {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }
  }
  function start() { wanted = true; syncRun(); }
  function stop() { wanted = false; syncRun(); }
  window.MasonOrbital = { start: start, stop: stop, resize: resize };
  var resizeQueued = false;
  window.addEventListener("resize", function () {
    if (!running || resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(function () { resizeQueued = false; if (running) resize(); });
  }, { passive: true });
  document.addEventListener("visibilitychange", syncRun);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      syncRun();
    }, { threshold: 0.02 }).observe(hero);
  }
  if (!hero.hidden) start();
})();
