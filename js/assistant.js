/* Asisten AI portofolio: widget chat. Memanggil /api/chat; jika tidak tersedia, menjawab dari data/kb.json (mode offline). */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var KB = null, hist = [], busy = false, started = false, offline = false;
  var CHIPS = ["Proyek apa yang pernah dibuat?", "Apa saja keahliannya?", "Bagaimana cara menghubungi Damar?", "Pengalaman organisasinya?"];

  var root = document.createElement("div");
  root.className = "as";
  root.innerHTML =
    '<div class="as-panel" id="as-panel" role="dialog" aria-label="Asisten AI Damar" aria-modal="false">' +
    '<div class="as-head"><div class="as-av">D<b>.</b></div><div class="as-t"><strong>Asisten Damar</strong><small id="as-st">AI · menjawab dari profil Damar</small></div>' +
    '<button class="as-x" type="button" aria-label="Tutup asisten">×</button></div>' +
    '<div class="as-log" id="as-log" aria-live="polite"></div><div class="as-chips" id="as-chips"></div>' +
    '<form class="as-form" autocomplete="off"><input type="text" maxlength="300" placeholder="Tulis pertanyaan…" aria-label="Pertanyaan untuk asisten" />' +
    '<button type="submit" aria-label="Kirim"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>' +
    '<p class="as-note">Jawaban AI bisa keliru. Untuk hal penting, hubungi Damar langsung.</p></div>' +
    '<button class="as-fab" type="button" aria-label="Buka asisten AI" aria-expanded="false" aria-controls="as-panel">' +
    '<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/></svg></button>';
  document.body.appendChild(root);

  var $ = function (s) { return root.querySelector(s); };
  var fab = $(".as-fab"), log = $("#as-log"), chips = $("#as-chips"), form = $(".as-form"), input = form.querySelector("input"), send = form.querySelector("button"), st = $("#as-st");

  function bubble(cls, text) {
    var d = document.createElement("div");
    d.className = "as-m " + cls;
    if (text != null) d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  function reveal(node, text, done) {
    if (reduce) { node.textContent = text; done(); return; }
    var i = 0;
    (function step() {
      i = Math.min(text.length, i + 3);
      node.textContent = text.slice(0, i);
      log.scrollTop = log.scrollHeight;
      if (i < text.length) setTimeout(step, 16); else done();
    })();
  }

  /* ---------- jawaban offline dari data/kb.json ---------- */
  function local(q) {
    q = q.toLowerCase();
    var has = function () { return [].slice.call(arguments).some(function (w) { return q.indexOf(w) > -1; }); };
    if (!KB) return "Maaf, saya belum bisa menjawab sekarang. Silakan kirim pesan lewat formulir di bagian Contact.";
    if (has("proyek", "project", "karya", "dibuat", "portofolio", "portfolio"))
      return "Beberapa proyek " + KB.nama + ":\n" + KB.proyek.map(function (p) { return "• " + p.judul + " (" + p.kategori + ", " + p.tahun + "): " + p.deskripsi; }).join("\n");
    if (has("sertifikat", "certif", "kursus", "pelatihan"))
      return "Sertifikat dan pelatihan:\n" + KB.sertifikat.map(function (c) { return "• " + c.judul + " – " + c.penerbit + " (" + c.tahun + ")"; }).join("\n");
    if (has("organisasi", "pengalaman", "panitia", "himasisfo", "experience", "kepanitiaan")) return "Pengalaman organisasi dan kepanitiaan:\n" + KB.organisasi.map(function (o) { return "• " + o; }).join("\n");
    if (has("skill", "keahlian", "bisa", "tools", "teknologi", "figma", "bahasa", "stack"))
      return "Keahlian " + KB.nama + ":\n" + Object.keys(KB.keahlian).map(function (k) { return "• " + k + ": " + KB.keahlian[k].join(", "); }).join("\n");
    if (has("kuliah", "pendidikan", "kampus", "ipk", "universitas", "jurusan", "education", "study")) return KB.pendidikan;
    if (has("kontak", "hubungi", "email", "kerja sama", "kerjasama", "hire", "contact", "kolaborasi", "reach"))
      return "Kamu bisa menghubungi " + KB.nama + " lewat email di " + KB.kontak.email + ". " + KB.kontak.form;
    if (has("siapa", "tentang", "about", "who", "halo", "hai", "hi", "hello"))
      return KB.nama + " adalah " + KB.peran.join(", ") + ". " + KB.ringkas;
    return "Maaf, saya belum punya informasi tentang itu. Coba tanya soal proyek, keahlian, sertifikat, pengalaman, atau cara menghubungi " + KB.nama + ".";
  }

  /* ---------- kirim pertanyaan ---------- */
  function ask(q) {
    q = q.trim();
    if (!q || busy) return;
    busy = true; send.disabled = true; chips.hidden = true;
    bubble("me", q);
    hist.push({ role: "user", content: q });
    var dots = bubble("dots");
    dots.innerHTML = "<i></i><i></i><i></i>";
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 22000);
    fetch("api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: hist.slice(-8) }), signal: ctl.signal })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { if (!d || !d.reply) throw new Error("kosong"); return d.reply; })
      .catch(function () { offline = true; st.textContent = "Mode offline · jawaban dari data situs"; return local(q); })
      .then(function (reply) {
        clearTimeout(timer);
        dots.remove();
        hist.push({ role: "assistant", content: reply });
        var b = bubble("bot", "");
        reveal(b, reply, function () { busy = false; send.disabled = false; input.focus(); });
      });
  }

  function open(v) {
    root.classList.toggle("open", v);
    fab.setAttribute("aria-expanded", String(v));
    fab.setAttribute("aria-label", v ? "Tutup asisten AI" : "Buka asisten AI");
    if (!v) return;
    if (!started) {
      started = true;
      bubble("bot", "Halo! Saya asisten AI Damar. Tanyakan apa saja soal proyek, keahlian, pengalaman, atau cara menghubunginya.");
      CHIPS.forEach(function (t) {
        var b = document.createElement("button");
        b.type = "button"; b.textContent = t;
        b.addEventListener("click", function () { ask(t); });
        chips.appendChild(b);
      });
      fetch("data/kb.json").then(function (r) { return r.json(); }).then(function (j) { KB = j; }).catch(function () {});
    }
    setTimeout(function () { input.focus(); }, 350);
  }

  fab.addEventListener("click", function () { open(!root.classList.contains("open")); });
  $(".as-x").addEventListener("click", function () { open(false); fab.focus(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("open")) { open(false); fab.focus(); } });
  form.addEventListener("submit", function (e) { e.preventDefault(); var v = input.value; input.value = ""; ask(v); });
})();
