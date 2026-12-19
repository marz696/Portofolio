(function () {
  /* DATA SERTIFIKAT (sesuai CV):
     c = kategori (AI, Design, Web, Lainnya — filter dibuat otomatis)
     img (opsional) = gambar sertifikat, mis. "assets/img/cert/gemini.webp"
     url (opsional) = tautan kredensial, kosongkan jika tidak ada */
  var C = [
    { t: "Sertifikasi Mandiri Gemini Academy Untuk Mahasiswa", i: "Google for Education & Paideia Educational Solutions", y: 2026, c: "AI", img: "", url: "", a: "#e10600", b: "#0a0a0a" },
    { t: "UI/UX Design Introduction", i: "MySkill", y: 2026, c: "Design", img: "", url: "", a: "#0a0a0a", b: "#e10600" }
  ];

  var $ = function (s) { return document.querySelector(s); };
  var grid = $("#ct-grid"), bar = $("#ct-filter"), lb = $("#lb"), box = $("#lbox");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cards, cur = "Semua", list = [], idx = 0, lastFocus = null, timer = 0;
  var cats = ["Semua"].concat(C.map(function (c) { return c.c; }).filter(function (x, i, a) { return a.indexOf(x) === i; }));
  var cover = function (c) { return c.img ? '<img src="' + c.img + '" alt="Sertifikat ' + c.t + '" loading="lazy" />' : '<span class="paper"><i></i><i></i><i></i><em></em></span>'; };

  grid.innerHTML = C.map(function (c, i) {
    return '<button type="button" class="ct" data-c="' + c.c + '" style="--a:' + c.a + ";--b:" + c.b + '"><span class="ct-cv">' + cover(c) + '</span><span class="ct-t">' + c.t + '</span><span class="ct-m">' + c.i + ", " + c.y + "</span></button>";
  }).join("");
  cards = [].slice.call(grid.children);
  bar.innerHTML = cats.map(function (k) {
    var n = k === "Semua" ? C.length : C.filter(function (c) { return c.c === k; }).length;
    return '<button type="button" class="ct-f" data-k="' + k + '" aria-pressed="false">' + k + " <span>" + n + "</span></button>";
  }).join("");

  function filter(k) {
    cur = k; var n = 0;
    cards.forEach(function (el) {
      var show = k === "Semua" || el.dataset.c === k;
      el.hidden = !show;
      if (show) { el.style.setProperty("--n", n++); el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
    });
    list = cards.map(function (el, i) { return i; }).filter(function (i) { return !cards[i].hidden; });
    [].forEach.call(bar.children, function (b) { b.setAttribute("aria-pressed", String(b.dataset.k === k)); });
  }
  bar.addEventListener("click", function (e) { var b = e.target.closest(".ct-f"); if (b) filter(b.dataset.k); });

  /* tilt dan kilau saat hover */
  grid.addEventListener("pointermove", function (e) {
    var el = e.target.closest(".ct");
    if (!el || reduce || e.pointerType === "touch") return;
    var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", ((px - 0.5) * 10).toFixed(2) + "deg");
    el.style.setProperty("--rx", (-(py - 0.5) * 10).toFixed(2) + "deg");
    el.style.setProperty("--sx", (px * 100).toFixed(1) + "%");
    el.style.setProperty("--sy", (py * 100).toFixed(1) + "%");
  });
  grid.addEventListener("pointerout", function (e) {
    var el = e.target.closest(".ct");
    if (!el || el.contains(e.relatedTarget)) return;
    el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg");
  });
  grid.addEventListener("click", function (e) { var el = e.target.closest(".ct"); if (el) show(cards.indexOf(el), true); });

  /* lightbox */
  function fill(i) {
    var c = C[i], cv = $("#lb-cv"), u = $("#lb-u");
    idx = i;
    cv.style.cssText = "--a:" + c.a + ";--b:" + c.b; cv.innerHTML = cover(c);
    cv.classList.remove("sw"); void cv.offsetWidth; cv.classList.add("sw");
    $("#lb-t").textContent = c.t; $("#lb-m").textContent = c.i + ", " + c.y;
    u.hidden = !c.url; if (c.url) u.href = c.url;
    $("#lb-p").hidden = $("#lb-nx").hidden = list.length < 2;
  }
  function show(i, first) {
    if (first) {
      var r = cards[i].getBoundingClientRect();
      lastFocus = document.activeElement; clearTimeout(timer); fill(i);
      lb.hidden = false;
      var w = box.offsetWidth, h = box.offsetHeight;
      box.style.transformOrigin = r.left + r.width / 2 - (innerWidth - w) / 2 + "px " + (r.top + r.height / 2 - (innerHeight - h) / 2) + "px";
      void lb.offsetWidth;
      lb.classList.add("show"); document.documentElement.classList.add("lock");
      $("#lb-x").focus();
    } else fill(i);
  }
  function step(d) { var p = list.indexOf(idx); fill(list[(p + d + list.length) % list.length]); }
  function hide() {
    if (lb.hidden) return;
    lb.classList.remove("show"); document.documentElement.classList.remove("lock");
    timer = setTimeout(function () { lb.hidden = true; }, reduce ? 10 : 450);
    if (lastFocus) lastFocus.focus();
  }
  $("#lb-x").addEventListener("click", hide);
  $("#lb-p").addEventListener("click", function () { step(-1); });
  $("#lb-nx").addEventListener("click", function () { step(1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) hide(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") hide();
    else if (e.key === "ArrowRight" && list.length > 1) step(1);
    else if (e.key === "ArrowLeft" && list.length > 1) step(-1);
    else if (e.key === "Tab") {
      var f = [].filter.call(box.querySelectorAll("a[href],button"), function (n) { return !n.hidden; }), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  filter("Semua");
})();
