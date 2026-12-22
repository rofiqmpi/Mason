/* Mason orbital hero: six spiral arms (hairline pale gray, no tick marks,
   no dots) on a warm off-white field. Mason app icons travel
   counter-clockwise exactly along a spiral arm — at the top they move
   right-to-left, on the right side they move up. Each icon pops in
   big ("ফুশ" scale overshoot), rides the arm for a set distance,
   slowly fades transparent and hides, then pops in again on the next
   arm — a repeating cycle; the arm switch happens while hidden, so
   the radius reset is never seen. Lines stay thin — a thicker,
   darker stretch flows along each arm. Icons near the cursor tilt
   and repel away; hovering one stops it in place, fully visible,
   showing its name — and the whole icon train stops with it: icons
   on the same orbit cannot catch up, icons on neighbouring lines
   also stay stuck, none can pass by. */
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
  var ORBIT_SPEED = 0.00009; /* rad/ms, counter-clockwise */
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
      el: el, label: a[1],
      band: idx % BANDS.length,
      angle: -Math.PI / 2 + (idx / arr.length) * Math.PI * 2 +
        (idx % BANDS.length) * 0.55,
      /* stagger the pop/fade cycle per icon (golden-ratio offset) */
      cycle: reduced ? 0.4 : ((idx * 0.618) % 1) * CYCLE,
      armM: null, /* which spiral arm this icon is riding */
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
  var exclude = { x: 340, y: 250, cx: 0, cy: 0 }; /* centre text keep-out ellipse */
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
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    /* Measure the centre text block: icons must orbit OUTSIDE it,
       never enter the text area. */
    var centre = hero.querySelector(".orbital-center");
    if (centre && centre.children.length) {
      var hr = hero.getBoundingClientRect(), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (var ci = 0; ci < centre.children.length; ci++) {
        var cr = centre.children[ci].getBoundingClientRect();
        if (!cr.width) continue;
        x0 = Math.min(x0, cr.left - hr.left); x1 = Math.max(x1, cr.right - hr.left);
        y0 = Math.min(y0, cr.top - hr.top); y1 = Math.max(y1, cr.bottom - hr.top);
      }
      if (x1 > x0) {
        var ih = vw <= 640 ? 31 : 38;
        exclude.x = Math.min((x1 - x0) / 2 + ih + 22, vw / 2 - ih - 2);
        exclude.y = (y1 - y0) / 2 + ih + 22;
        exclude.cx = (x0 + x1) / 2; exclude.cy = (y0 + y1) / 2;
      }
    }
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
  function spawnGap() { return 2000 + Math.random() * 1200; }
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

  function drawRings(cx, cy, time) {
    ctx.clearRect(0, 0, vw, vh);
    var ink = dark() ? "226,231,240" : "105,102,96";
    var gap = lineGap();
    var k = spiralK(); /* px of radius per radian */
    var maxR = Math.hypot(vw, vh) / 2 + gap;
    var thetaMax = maxR / k;
    var rot = -time * 0.000012; /* very slow counter-clockwise drift */
    var SEG = Math.max(220, Math.ceil(thetaMax / 0.014));
    /* Thick segment: the line goes thin -> gradually thick + dark
       -> stays thick for a stretch -> gradually thin + light again,
       travelling from the centre to the outer end of its arm.
       The effect runs densely on ALL six arms at the same time,
       several stretches per arm, but arms start at random phases
       (one earlier, one later) and on one arm a new stretch only
       begins after the previous has travelled some distance.
       No tick marks, no dots. */
    var segScale = gap / 80;
    /* Whole thick stretch is only 2-2.5 inch long (220px at
       96px/inch), not a huge sweep: rise 80 + plateau 60 + fall 80. */
    var RISE = 80, PLATEAU = 60, FALL = 80;
    var SEG_LEN = RISE + PLATEAU + FALL;
    var PERIOD = 14000; /* ms, slow: one effect centre to outer end */
    updatePulses(time, PERIOD);
    for (var a = 0; a < ARMS; a++) {
      var base = (a / ARMS) * Math.PI * 2 + rot + ARM_BASE;
      var prev = { x: cx, y: cy };
      /* Travel stays in the visible band (centre out to just
         past the screen edge) so the running effects are
         actually seen on the display, not lost outside it;
         each segment fades away gently at the end of its run. */
      var sStart = spiralArc(k, 110 / k);
      var rEnd = Math.min(maxR, Math.max(vw, vh) * 0.46);
      var sEnd = spiralArc(k, rEnd / k);
      /* Several thick stretches ride this arm at once. */
      var fronts = [];
      for (var p = 0; p < pulses.length; p++) {
        if (pulses[p].arm !== a) continue;
        var prog = (time - pulses[p].start) / PERIOD;
        var fade = 1;
        if (prog > 0.85) {
          var fv = Math.max(0, 1 - (prog - 0.85) / 0.15);
          fade = fv * fv * (3 - 2 * fv);
        }
        fronts.push({
          s: sStart + prog * (sEnd - sStart + SEG_LEN), fade: fade,
        });
      }
      for (var i = 1; i <= SEG; i++) {
        var theta = (i / SEG) * thetaMax;
        var r = k * theta;
        var ang = base + theta;
        var pt = { x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r };
        var sHere = spiralArc(k, theta);
        var comet = 0;
        for (var f = 0; f < fronts.length; f++) {
          var behind = fronts[f].s - sHere;
          if (behind <= 0 || behind >= SEG_LEN) continue;
          var c;
          if (behind < RISE) { /* চিকন -> ধীরে মোটা+গাঢ় */
            var u = behind / RISE; c = u * u * (3 - 2 * u);
          } else if (behind < RISE + PLATEAU) {
            c = 1; /* কিছু পথ মোটা+গাঢ় */
          } else { /* আবার সরু+হালকা */
            var v = 1 - (behind - RISE - PLATEAU) / FALL;
            c = v * v * (3 - 2 * v);
          }
          c *= fronts[f].fade;
          if (c > comet) comet = c;
        }
        /* Centre point stays invisible: lines fade in gradually
           from fully transparent at the centre, no hard white cut. */
        var cf = Math.min(r / (220 * segScale), 1);
        var centreFade = cf * cf * (3 - 2 * cf);
        var alpha = (0.13 + Math.min(r / maxR, 1) * 0.07 + comet * 0.5) * centreFade;
        ctx.strokeStyle = "rgba(" + ink + "," + alpha.toFixed(3) + ")";
        ctx.lineWidth = 1 + comet * 3.2; /* 1px thin, ~4.2px thick */
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(pt.x, pt.y); ctx.stroke();
        prev = pt;
      }
    }
  }

  function easeOutBack(t) {
    var s = 2.4, u = t - 1;
    return 1 + (s + 1) * u * u * u + s * u * u;
  }

  function updateIcons(cx, cy, time, dt) {
    var half = vw <= 640 ? 31 : 38;
    var gap = lineGap(), k = spiralK();
    var rot = -time * 0.000012;
    var R = orbitRadius();
    var hov = null;
    icons.forEach(function (i) { if (i.hovered) hov = i; });
    icons.forEach(function (item) {
      /* Hover blocks only the hovered icon and the ones near it
         (same orbit / neighbouring lines within ~280px); every
         other icon keeps travelling. */
      var blocked = item.hovered || (hov && item.pos && hov.pos &&
        Math.hypot(item.pos.x - hov.pos.x, item.pos.y - hov.pos.y) < 280);
      if (!blocked && dt > 0) {
        /* Counter-clockwise along the orbit: angle decreases, so at
           the top icons travel right-to-left, on the right side up. */
        /* inner orbits turn a little faster, outer a little slower */
        var speedScale = Math.min(1.45, Math.max(0.82, 1 / BANDS[item.band]));
        var dAng = ORBIT_SPEED * dt * speedScale;
        item.angle -= dAng;
        item.cycle += dAng;
        if (item.cycle >= CYCLE) { item.cycle -= CYCLE; item.armM = null; }
      }
      var p = item.cycle;
      /* Snap onto a spiral arm: arm lines satisfy
         r = k*(angle - rot - ARM_BASE + m*PI/3). Pick m so the icon
         starts its cycle near R + gap/2 and drifts inward along
         that exact arm as it travels; m is re-picked only while
         hidden (cycle wrap), so the radius reset is never seen. */
      var targetR = R * BANDS[item.band] + gap * 0.45 - k * p;
      var r = item.armM === null ? null
        : k * (item.angle - rot - ARM_BASE + item.armM * Math.PI / 3);
      if (r === null || Math.abs(r - targetR) > gap * 0.8) {
        item.armM = Math.round(
          (targetR / k - item.angle + rot + ARM_BASE) / (Math.PI / 3));
        r = k * (item.angle - rot - ARM_BASE + item.armM * Math.PI / 3);
      }
      var pos = { x: cx + Math.cos(item.angle) * r,
                  y: cy + Math.sin(item.angle) * r };
      item.pos = pos;
      /* Cycle effect: pop in big, ride a set distance, slowly fade
         transparent, hide, pop in again. */
      var scale, opacity, blur = 0;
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
        blur = f * 2;
      } else {
        scale = 0.45; opacity = 0; /* hidden, arm switch happens here */
      }
      var sinA = Math.sin(item.angle);
      var bottomness = Math.max(0, (sinA - 0.25) / 0.75);
      opacity *= 1 - bottomness * 0.35;
      scale *= 1 - bottomness * 0.12;
      blur += bottomness * 1.5;
      if (item.hovered) { opacity = 1; scale = 1.08; blur = 0; }
      var hidden = opacity <= 0.02;
      item.el.style.opacity = opacity.toFixed(3);
      item.el.style.filter = blur > 0.15 ? "blur(" + blur.toFixed(1) + "px)" : "";
      item.el.style.visibility = hidden ? "hidden" : "visible";
      item.el.style.pointerEvents = hidden ? "none" : "auto";
      item.el.tabIndex = hidden ? -1 : 0;
      item.el.setAttribute("aria-hidden", hidden ? "true" : "false");
      /* behind the centre text, above it only while hovered */
      item.el.style.zIndex = item.hovered ? "20" : "1";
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
      /* Centre text: icons travel around the outside; when their
         path takes them behind the text block they hide (fade out
         at the edge, fully hidden inside), then reappear outside. */
      var fx = pos.x + item.repelX, fy = pos.y + item.repelY;
      var ecx = exclude.cx || cx, ecy = exclude.cy || cy;
      var nx = (fx - ecx) / exclude.x, ny = (fy - ecy) / exclude.y;
      var nd = Math.sqrt(nx * nx + ny * ny);
      if (!item.hovered && nd < 1.12) {
        var hf = Math.max(0, Math.min(1, (nd - 0.92) / 0.2));
        opacity *= hf * hf * (3 - 2 * hf);
        item.el.style.opacity = opacity.toFixed(3);
        item.el.style.visibility = opacity <= 0.02 ? "hidden" : "visible";
        item.el.style.pointerEvents = opacity <= 0.02 ? "none" : "auto";
      }
      item.pos = { x: fx, y: fy };
      item.el.style.transform =
        "translate3d(" + (fx - half).toFixed(1) + "px," +
        (fy - half).toFixed(1) + "px,0) rotateX(" + item.tiltX.toFixed(1) +
        "deg) rotateY(" + item.tiltY.toFixed(1) + "deg) rotateZ(" + item.yaw.toFixed(1) +
        "deg) scale(" + scale.toFixed(3) + ")";
    });
  }

  var running = false, raf = 0, startTime = 0, lastNow = 0, animTime = 0;
  function frame(now) {
    if (!running) return;
    try {
      if (!startTime) { startTime = now || 0; lastNow = now || 0; }
      var time = (now || 0) - startTime;
      var dt = Math.min(Math.max((now || 0) - lastNow, 0), 50);
      lastNow = now || 0;
      pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * 0.08;
      /* Hover blocks only nearby icons (see updateIcons); the
         rings and all other icons keep moving. */
      if (!reduced) animTime += dt;
      drawRings(vw * 0.5, vh * 0.54, reduced ? 0 : animTime);
      updateIcons(vw * 0.5, vh * 0.54, reduced ? 0 : animTime,
        reduced ? 0 : dt);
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
