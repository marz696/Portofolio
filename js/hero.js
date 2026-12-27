/* ---------- HERO 3D CHARACTER: 5x5 (25 Frame) + Natural Eye Blink + Spring 3D Physics ---------- */
(function () {
  var home = document.getElementById("home");
  var stage = document.getElementById("hero-stage");
  var tilt = document.getElementById("hero-tilt");
  var gaze = document.getElementById("hero-gaze");
  if (!home || !stage || !tilt || !gaze) return;

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hoverMQ = matchMedia("(hover: hover) and (pointer: fine)");
  var canHover = hoverMQ.matches;

  /* 25 frame grid 5x5 (row 0..4, col 0..4; center = 2_2) + frame kedip (blink) */
  var imgs = {};
  var ready = { "2_2": true };
  imgs["2_2"] = gaze.querySelector('img[data-k="2_2"]');

  function markReady(k, im) {
    if (im.decode) {
      im.decode().then(function () { ready[k] = true; }, function () { ready[k] = true; });
    } else {
      ready[k] = true;
    }
  }

  function preloadKey(key) {
    var im = document.createElement("img");
    im.alt = "";
    im.setAttribute("aria-hidden", "true");
    im.width = 720;
    im.height = 720;
    im.decoding = "async";
    im.dataset.k = key;
    im.addEventListener("load", function () { markReady(key, im); });
    im.src = "assets/img/hero/g5_" + key + ".webp";
    if (im.complete && im.naturalWidth > 0) markReady(key, im);
    gaze.appendChild(im);
    imgs[key] = im;
  }

  /* prioritaskan blink & sudut inti terlebih dahulu, lalu sudut antara */
  preloadKey("blink");
  for (var r = 0; r < 5; r++) {
    for (var c = 0; c < 5; c++) {
      var k = r + "_" + c;
      if (k !== "2_2") preloadKey(k);
    }
  }

  var curRow = 2, curCol = 2, activeKey = "2_2", blinking = false;
  /* spring physics halus seperti Framer Motion (k=0.062, damp=0.79) */
  var tx = 0, ty = 0, cx = 0, cy = 0, vx = 0, vy = 0, raf = 0, lastT = 0;
  var inView = true, touchTimer = 0, idleTimer = 0, blinkTimer = 0, blinkEnd = 0;

  function showKey(k) {
    if (k === activeKey || !imgs[k] || !ready[k]) return;
    imgs[activeKey].classList.remove("on");
    imgs[k].classList.add("on");
    activeKey = k;
  }

  /* petakan nilai kontinu [-1..1] ke 5 indeks (0..4) dengan hysteresis agar bebas goyang */
  var BOUNDS = [-0.62, -0.20, 0.20, 0.62];
  var HYST = 0.045;
  function mapAxis(val, cur) {
    var idx = cur;
    while (idx > 0 && val < BOUNDS[idx - 1] - HYST) idx--;
    while (idx < 4 && val > BOUNDS[idx] + HYST) idx++;
    return idx;
  }

  function updateGazeFromSpring() {
    curCol = mapAxis(cx, curCol);
    curRow = mapAxis(cy, curRow);
    if (!blinking) showKey(curRow + "_" + curCol);
  }

  function stepSpring(now) {
    raf = 0;
    var dt = lastT ? Math.min((now - lastT) / 16.667, 2.5) : 1;
    lastT = now;

    if (reduce) {
      cx = tx; cy = ty; vx = 0; vy = 0;
    } else {
      var k = 0.062, damp = Math.pow(0.79, dt);
      vx = (vx + (tx - cx) * k * dt) * damp;
      vy = (vy + (ty - cy) * k * dt) * damp;
      cx += vx * dt;
      cy += vy * dt;
    }

    updateGazeFromSpring();

    /* rotasi 3D organik: yaw (rotateY), pitch (rotateX), diagonal roll (rotateZ), & parallax */
    var rx = (-cy * 9.5).toFixed(2);
    var ry = (cx * 13.5).toFixed(2);
    var rz = (cx * cy * 2.2).toFixed(2);
    var mx = (cx * 16).toFixed(2);
    var my = (cy * 11).toFixed(2);
    var sc = (1 + Math.min(1, Math.hypot(cx, cy)) * 0.018).toFixed(4);

    tilt.style.transform =
      "translate3d(" + mx + "px," + my + "px,0) rotateX(" + rx + "deg) rotateY(" + ry + "deg) rotateZ(" + rz + "deg) scale(" + sc + ")";

    if (!reduce && (Math.abs(tx - cx) > 0.0018 || Math.abs(ty - cy) > 0.0018 || Math.abs(vx) > 0.0018 || Math.abs(vy) > 0.0018)) {
      raf = requestAnimationFrame(stepSpring);
    } else {
      lastT = 0;
    }
  }

  function kickSpring() {
    if (!raf) {
      lastT = 0;
      raf = requestAnimationFrame(stepSpring);
    }
  }

  /* ---------- animasi kedip mata alami (single & double blink) ---------- */
  function doBlink(doubleLeft) {
    if (reduce || !inView || document.hidden || !ready.blink) {
      scheduleBlink();
      return;
    }
    /* hanya kedip saat kepala di area tengah-dekat agar sudut wajah tetap serasi */
    if (curCol < 1 || curCol > 3 || curRow < 1 || curRow > 3) {
      blinkTimer = setTimeout(function () { doBlink(false); }, 1400);
      return;
    }
    blinking = true;
    showKey("blink");
    blinkEnd = setTimeout(function () {
      blinking = false;
      showKey(curRow + "_" + curCol);
      if (doubleLeft) {
        blinkTimer = setTimeout(function () { doBlink(false); }, 170);
      } else {
        scheduleBlink();
      }
    }, 130);
  }

  function scheduleBlink() {
    clearTimeout(blinkTimer);
    if (reduce || !inView) return;
    var delay = 3000 + Math.random() * 3400;
    blinkTimer = setTimeout(function () {
      doBlink(Math.random() < 0.22);
    }, delay);
  }

  function stopBlink() {
    clearTimeout(blinkTimer);
    clearTimeout(blinkEnd);
    if (blinking) {
      blinking = false;
      showKey(curRow + "_" + curCol);
    }
  }

  /* hitung target (tx, ty) dari titik mata karakter ke posisi kursor/sentuhan */
  function lookAt(clientX, clientY) {
    if (!inView) return;
    var rect = stage.getBoundingClientRect();
    var eyeX = rect.left + rect.width * 0.5;
    var eyeY = rect.top + rect.height * 0.43;
    var rxSpan = Math.max(innerWidth * 0.38, 220);
    var rySpan = Math.max(innerHeight * 0.38, 200);
    tx = Math.max(-1, Math.min(1, (clientX - eyeX) / rxSpan));
    ty = Math.max(-1, Math.min(1, (clientY - eyeY) / rySpan));
    kickSpring();
  }

  function resetCenter() {
    tx = 0; ty = 0;
    kickSpring();
  }

  window.addEventListener("pointermove", function (e) {
    if (reduce || !inView) return;
    if (e.pointerType === "touch") {
      clearTimeout(touchTimer);
      lookAt(e.clientX, e.clientY);
      touchTimer = setTimeout(resetCenter, 2200);
      return;
    }
    lookAt(e.clientX, e.clientY);
  }, { passive: true });

  document.addEventListener("pointerleave", function () {
    if (canHover) resetCenter();
  });

  home.addEventListener("pointerdown", function (e) {
    if (reduce || e.pointerType !== "touch") return;
    clearTimeout(touchTimer);
    lookAt(e.clientX, e.clientY);
    touchTimer = setTimeout(resetCenter, 2400);
  }, { passive: true });

  /* idle glance lembut khusus perangkat sentuh (HP) */
  var idleSeq = [[0, 0], [0.42, -0.1], [0.78, -0.12], [0.35, 0], [0, 0], [-0.42, -0.08], [-0.75, -0.1], [0, 0]];
  var idleIdx = 0;
  function startIdle() {
    if (canHover || reduce || idleTimer) return;
    idleTimer = setInterval(function () {
      if (!inView || document.hidden) return;
      idleIdx = (idleIdx + 1) % idleSeq.length;
      tx = idleSeq[idleIdx][0];
      ty = idleSeq[idleIdx][1];
      kickSpring();
    }, 2600);
  }
  function stopIdle() {
    clearInterval(idleTimer);
    idleTimer = 0;
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      inView = es[0].isIntersecting;
      home.classList.toggle("offscreen", !inView);
      if (!inView) { stopIdle(); stopBlink(); hideCur(); }
      else { startIdle(); scheduleBlink(); }
    }, { threshold: 0.05 }).observe(home);
  } else {
    startIdle();
    scheduleBlink();
  }

  /* ---------- kursor multiplayer Figma khusus area kosong #home (desktop) ---------- */
  var fcur = null, curVis = false;
  function ensureCur() {
    if (fcur || reduce || !canHover) return fcur;
    fcur = document.createElement("div");
    fcur.className = "fcur";
    fcur.setAttribute("aria-hidden", "true");
    fcur.innerHTML =
      '<div class="fcur-in">' +
      '<svg class="fcur-svg" width="22" height="22" viewBox="0 0 24 24"><path d="M4 3l7.2 17.5 2.5-6.6 6.8-2.3z" fill="#e10600" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round"/></svg>' +
      '<span class="fcur-tag">Visitor</span>' +
      '</div>';
    document.body.appendChild(fcur);
    return fcur;
  }
  function setCur(show) {
    if (!fcur || show === curVis) return;
    curVis = show;
    fcur.classList.toggle("vis", show);
    home.classList.toggle("fcur-on", show);
  }
  function hideCur() {
    setCur(false);
  }

  function syncPointerMode(e) {
    canHover = e.matches;
    if (!canHover) {
      hideCur();
      if (inView) startIdle();
    } else {
      stopIdle();
    }
  }
  if (hoverMQ.addEventListener) hoverMQ.addEventListener("change", syncPointerMode);
  else if (hoverMQ.addListener) hoverMQ.addListener(syncPointerMode);

  if (!reduce) {
    var lastY = -1;
    window.addEventListener("pointermove", function (e) {
      if (!canHover || e.pointerType !== "mouse" || !inView) { hideCur(); return; }
      if (!ensureCur()) return;
      lastY = e.clientY;
      fcur.style.transform = "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
      var overHome = !!e.target.closest("#home");
      var overUI = !!e.target.closest("a,button,input,textarea,select,label,[role='button'],.nav,.pager");
      setCur(overHome && !overUI);
    }, { passive: true });
    window.addEventListener("scroll", function () {
      if (curVis && lastY > home.getBoundingClientRect().bottom) hideCur();
    }, { passive: true });

    window.addEventListener("pointerdown", function (e) {
      if (curVis && fcur && e.pointerType === "mouse") fcur.classList.add("down");
    }, { passive: true });
    window.addEventListener("pointerup", function () {
      if (fcur) fcur.classList.remove("down");
    }, { passive: true });
    document.addEventListener("pointerleave", hideCur);
    window.addEventListener("blur", hideCur);
  }
})();
