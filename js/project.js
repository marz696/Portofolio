(function () {
    /* DATA PROYEK: ganti atau tambah img (mis. "assets/img/projects/nama.webp") bila mockup sudah siap */
    var P = [
      { t: "SatuImun", c: "UI/UX · Lomba", y: 2026, d: "Karya lomba UXVidia ARKAVIDIA 10.0: aplikasi pendamping imunisasi anak berbasis edukasi, pengingat cerdas, dan asisten Tanya IBOT.", l: "Karya kompetisi UXVidia ARKAVIDIA 10.0 (tim 3 orang) yang dirancang dengan metode Design Thinking. Dimulai dari wawancara 5 orang tua, empathy map, persona, user journey, hingga design system dan prototype interaktif di Figma dengan fitur Jadwal & Reminder Imunisasi, Profil Anak, Edukasi, serta Tanya IBOT (Chat AI). Diuji lewat Usability Testing ke 5 responden (8 tugas selesai, kepuasan >3,5/4) disertai iterasi perbaikan antarmuka.", r: "UI/UX Designer (Tim 3 Orang · UXVidia ARKAVIDIA 10.0)", tl: ["Figma", "Design Thinking", "User Research", "Usability Testing", "Prototyping"], demo: "https://www.figma.com/proto/8D5Gn9QWVjIPQ2jzRXEytI/Satu-Imun-APP?node-id=0-1", demoLabel: "Prototype Figma", gh: "https://www.youtube.com/watch?v=KI8RAnbErRU", ghLabel: "Video Demo", a: "#30d5c8", b: "#008b8b", img: "assets/img/projects/satuimun.webp" },
      { t: "WanderGeo", c: "Mobile", y: 2026, d: "Aplikasi geografi bergamifikasi: jelajahi peta ASEAN dan UK, selesaikan misi, kumpulkan stempel paspor, dan tanya Pemandu AI.", l: "Proyek akhir mata kuliah Pemrograman Aplikasi Mobile. Pengguna menjelajah peta, mengerjakan misi trivia dan kuliner, memainkan mini game dengan sensor, dan menerjemahkan tulisan lewat kamera. Backend memakai Supabase dengan autentikasi sendiri, dan Pemandu AI berbasis Gemini.", r: "Fullstack Mobile Developer", tl: ["Flutter", "Dart", "Supabase", "Gemini AI", "ML Kit"], demo: "", gh: "https://github.com/marz696/wandergeo-v2", a: "#1b1f5e", b: "#0a0a2a", img: "assets/img/projects/wandergeo.webp" },
      { t: "PilahYuk", c: "UI/UX", y: 2026, d: "Desain UI/UX aplikasi pemilahan sampah untuk mahasiswa dan penghuni kos, dari riset kebutuhan sampai prototype interaktif >100 layar di Figma.", l: "Proyek akhir mata kuliah Desain Pengalaman Pengguna yang dirancang menggunakan kerangka 5 Planes of UX (Strategy hingga Surface). Mencakup user mapping, persona, HMW, AARRR, arsitektur informasi, wireframe, hingga UI Kit berbasis design token (WCAG 2.2) dan prototype interaktif untuk alur edukasi, setor sampah, reward, serta verifikasi petugas bank sampah.", r: "UI/UX Designer (tim 4 orang)", tl: ["Figma", "5 Planes UX", "Design System", "Prototyping", "Wireframing"], demo: "https://www.figma.com/proto/ymEHAiawBUzLAxXsqdN350/PilahYuk---UI-Kit---Prototype?node-id=44-264&t=sCcjXsqN2HRSQiqd-1&scaling=scale-down&content-scaling=fixed&page-id=2%3A97&starting-point-node-id=29%3A59&show-proto-sidebar=1", demoLabel: "Prototype Figma", gh: "", a: "#4ca771", b: "#013237", img: "assets/img/projects/pilahyuk.webp" },
      { t: "TursMovie", c: "Web & UI/UX", y: "Proyek Akademis", d: "Sistem manajemen tiket bioskop mini untuk mendigitalkan reservasi tiket otomatis dan penjadwalan tayang secara real-time.", l: "Proyek mata kuliah Rancang Bangun Perangkat Lunak. Mendigitalkan operasional yang sebelumnya dicatat manual di atas kertas menjadi sistem reservasi tiket otomatis dan penjadwalan tayang secara real-time. Mencakup perancangan UX dari wireframe low-fidelity hingga prototipe high-fidelity di Figma serta pengembangan front-end dan back-end dengan struktur basis data yang ternormalisasi.", r: "UI/UX Designer & Full-Stack Developer", tl: ["Figma", "PHP", "HTML", "CSS", "JavaScript", "SQL"], demo: "", gh: "", a: "#e10600", b: "#0a0a0a" },
      { t: "Sistem Informasi Bencana Tsunami", c: "Web", y: "Proyek Akademis", d: "Sistem informasi berbasis web untuk mendukung pengelolaan informasi dan penanganan bencana tsunami agar mudah diakses.", l: "Proyek mata kuliah Sistem Informasi Manajemen Bencana Tsunami. Merancang kebutuhan sistem, alur proses, struktur basis data, dan antarmuka berbasis web untuk mendukung pengelolaan informasi serta penanganan kebencanaan secara terstruktur.", r: "System Analyst & Web Developer", tl: ["Web", "SQL", "System Analysis", "Database Design"], demo: "", gh: "", a: "#0a0a0a", b: "#8a0000" }
    ];
    var $ = function (s) { return document.querySelector(s); };
    var N = P.length, stage = $("#pc-stage"), track = $("#pc-track"), info = $("#pc-info"), mdl = $("#mdl"), mbox = $("#mbox");
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, narrow = matchMedia("(max-width: 760px)");
    var pos = 0, target = 0, raf = 0, active = -1, sp = 300, lastFocus = null, ct = 0;
    var pad = function (n) { return ("0" + n).slice(-2); };

    /* mockup placeholder bergaya bingkai browser; kalau p.img ada, gambarnya dipakai */
    function mk(p) {
      var inner = p.img ? '<img src="' + p.img + '" alt="" />' : '<span class="mk-a"></span><span class="mk-b"></span><span class="mk-c"></span>';
      return '<div class="mk' + (p.img ? " has-img" : "") + '" style="--a:' + p.a + ";--b:" + p.b + '"><div class="mk-bar"><i></i><i></i><i></i></div><div class="mk-scr">' + inner + "<b>" + p.t + "</b></div></div>";
    }
    track.innerHTML = P.map(function (p) { return '<div class="pc-card" role="group" aria-label="' + p.t + '">' + mk(p) + "</div>"; }).join("");
    var cards = [].slice.call(track.children);
    $("#pc-tot").textContent = "(" + pad(N) + ")"; $("#pc-count-tot").textContent = "/ " + pad(N);

    function wrapD(d) { return ((d + N / 2) % N + N) % N - N / 2; }
    function sgn(v) { return v < 0 ? -1 : 1; }
    function size() {
      var w = stage.clientWidth, cw = narrow.matches ? Math.min(w * 0.74, 360) : Math.min(w * 0.56, 560);
      stage.style.setProperty("--cw", cw.toFixed(0) + "px");
      sp = cw * (narrow.matches ? 0.62 : 0.6);
      render();
    }
    function setActive(i) {
      if (i === active) return;
      active = i;
      var p = P[i];
      $("#pc-n").textContent = pad(i + 1); $("#pc-t").textContent = p.t; $("#pc-c").textContent = p.c; $("#pc-y").textContent = p.y; $("#pc-d").textContent = p.d;
      info.classList.remove("sw"); void info.offsetWidth; info.classList.add("sw");
      cards.forEach(function (c, j) { c.classList.toggle("on", j === i); c.setAttribute("aria-current", String(j === i)); });
    }
    function render() {
      cards.forEach(function (c, i) {
        var d = wrapD(i - pos), a = Math.abs(d);
        var x = sgn(d) * (Math.min(a, 1) * sp + Math.max(a - 1, 0) * sp * 0.55);
        var ry = -Math.max(-1, Math.min(1, d)) * (narrow.matches ? 38 : 48);
        var z = -Math.min(a, 2) * 150, s = 1 - Math.min(a, 2) * 0.08;
        var o = Math.max(0, 1 - Math.max(0, a - 0.15) * 0.4);
        c.style.transform = "translate3d(" + x.toFixed(1) + "px,0," + z.toFixed(1) + "px) rotateY(" + ry.toFixed(2) + "deg) scale(" + s.toFixed(3) + ")";
        c.style.opacity = o.toFixed(2);
        c.style.zIndex = 50 - Math.round(a * 10);
      });
      setActive(((Math.round(pos) % N) + N) % N);
    }
    function run() { if (!raf) raf = requestAnimationFrame(tick); }
    function tick() {
      raf = 0;
      if (reduce) pos = target; else pos += (target - pos) * 0.13;
      if (Math.abs(target - pos) < 0.0008) pos = target; else raf = requestAnimationFrame(tick);
      render();
    }
    function go(k) { target = Math.round(target) + k; run(); }

    /* ---------- drag dengan inertia ---------- */
    var dn = null, dragging = false, moved = 0, vel = 0, lastX = 0, lastT = 0;
    stage.addEventListener("pointerdown", function (e) {
      if (e.button > 0) return;
      dn = { x: e.clientX, y: e.clientY, pos: pos, id: e.pointerId }; moved = 0; vel = 0; lastX = e.clientX; lastT = performance.now();
    });
    stage.addEventListener("pointermove", function (e) {
      if (e.pointerType === "mouse" && !dn) { tilt(e); return; }
      if (!dn) return;
      var dx = e.clientX - dn.x, dy = e.clientY - dn.y;
      if (!dragging) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
        dragging = true; stage.setPointerCapture(dn.id); stage.classList.add("grab");
      }
      moved = Math.max(moved, Math.abs(dx));
      var now = performance.now(), dt = Math.max(now - lastT, 1);
      vel = vel * 0.7 + (-(e.clientX - lastX) / sp / dt * 16) * 0.3; lastX = e.clientX; lastT = now;
      pos = dn.pos - dx / sp; target = pos; render();
    });
    function release() {
      if (!dn) return;
      var was = dragging; dn = null; dragging = false; stage.classList.remove("grab");
      if (was) { target = Math.round(pos + Math.max(-1.5, Math.min(1.5, vel * 7))); run(); }
    }
    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);
    stage.addEventListener("pointerleave", function () { track.style.transform = ""; });

    /* kemiringan halus mengikuti kursor (desktop) */
    function tilt(e) {
      var r = stage.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      if (!reduce) track.style.transform = "rotateY(" + (nx * 6).toFixed(2) + "deg) rotateX(" + (-ny * 3).toFixed(2) + "deg)";
    }

    /* klik: panel depan = buka detail, panel samping = putar ke sana */
    stage.addEventListener("click", function (e) {
      if (moved > 6) { moved = 0; return; }
      var c = e.target.closest(".pc-card");
      if (!c) return;
      var i = cards.indexOf(c), d = wrapD(i - pos);
      if (Math.abs(d) < 0.5) openCase(i, c); else { target = Math.round(pos + d); run(); }
    });
    stage.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openCase(active, cards[active]); }
    });
    $("#pc-prev").addEventListener("click", function () { go(-1); });
    $("#pc-next").addEventListener("click", function () { go(1); });
    $("#pc-open").addEventListener("click", function () { openCase(active, cards[active]); });

    /* ---------- modal case study (tumbuh dari panel yang diklik) ---------- */
    function openCase(i, from) {
      var p = P[i], r = from.getBoundingClientRect();
      lastFocus = document.activeElement; clearTimeout(ct);
      $("#m-cv").style.cssText = "--a:" + p.a + ";--b:" + p.b; $("#m-cv").innerHTML = mk(p);
      $("#m-t").textContent = p.t; $("#m-m").textContent = p.c + ", " + p.y;
      $("#m-l").textContent = p.l; $("#m-r").textContent = p.r;
      $("#m-tl").innerHTML = p.tl.map(function (x) { return '<span class="tag">' + x + "</span>"; }).join("");
      var dm = $("#m-demo"), gh = $("#m-gh"), links = dm.parentNode;
      if (p.demo) { dm.hidden = false; dm.href = p.demo; dm.textContent = p.demoLabel || "Lihat demo"; } else { dm.hidden = true; }
      if (p.gh) { gh.hidden = false; gh.href = p.gh; gh.textContent = p.ghLabel || "GitHub"; } else { gh.hidden = true; }
      links.hidden = dm.hidden && gh.hidden;
      mdl.hidden = false;
      var bw = mbox.offsetWidth, bh = mbox.offsetHeight;
      mbox.style.transformOrigin = r.left + r.width / 2 - (innerWidth - bw) / 2 + "px " + (r.top + r.height / 2 - (innerHeight - bh) / 2) + "px";
      void mdl.offsetWidth;
      mdl.classList.add("show"); document.documentElement.classList.add("lock");
      $("#mclose").focus();
    }
    function closeCase() {
      if (mdl.hidden) return;
      mdl.classList.remove("show"); document.documentElement.classList.remove("lock");
      ct = setTimeout(function () { mdl.hidden = true; }, reduce ? 10 : 450);
      if (lastFocus) lastFocus.focus();
    }
    $("#mclose").addEventListener("click", closeCase);
    mdl.addEventListener("click", function (e) { if (e.target === mdl) closeCase(); });
    document.addEventListener("keydown", function (e) {
      if (mdl.hidden) return;
      if (e.key === "Escape") closeCase();
      if (e.key === "Tab") {
        var f = mbox.querySelectorAll("a[href]:not([hidden]),button:not([hidden])"), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });

    $("#pc-hint").textContent = "Tarik atau geser untuk memutar, klik panel depan untuk melihat detail.";
    narrow.addEventListener("change", size);
    new ResizeObserver(size).observe(stage);
    size();
  })();