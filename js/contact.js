(function () {
  /* PENGATURAN: ganti dengan milikmu */
  var EMAIL = "damarnugroho6890@gmail.com";
  /* ENDPOINT (opsional): alamat layanan formulir, mis. Formspree "https://formspree.io/f/xxxx".
     Jika diisi, pesan terkirim langsung dari website. Jika kosong, tombol kirim
     membuka aplikasi email pengunjung dengan pesan yang sudah terisi. */
  var ENDPOINT = "";

  var $ = function (s) { return document.querySelector(s); };
  var form = $("#k-form"), st = $("#k-st"), btn = $("#k-kirim"), cp = $("#k-copy");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, back = 0;

  $("#k-addr").textContent = EMAIL; $("#k-addr").href = "mailto:" + EMAIL;
  $("#k-year").textContent = new Date().getFullYear();
  function say(t, k) { st.textContent = t; st.className = "cf-st" + (k ? " " + k : ""); }

  /* salin email */
  function salin() {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(EMAIL);
    return new Promise(function (ok, gagal) {
      var t = document.createElement("textarea");
      t.value = EMAIL; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select();
      try { document.execCommand("copy") ? ok() : gagal(); } catch (e) { gagal(); }
      t.remove();
    });
  }
  cp.addEventListener("click", function () {
    var lbl = $("#k-copy-t");
    salin().then(function () { lbl.textContent = "Tersalin"; }, function () { lbl.textContent = "Gagal menyalin"; });
    clearTimeout(back); back = setTimeout(function () { lbl.textContent = "Salin email"; }, 2000);
  });

  /* kirim pesan */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.situs.value) return; // jebakan untuk bot
    var d = { nama: form.nama.value.trim(), email: form.email.value.trim(), pesan: form.pesan.value.trim() };
    if (!ENDPOINT) {
      location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Pesan dari " + d.nama) + "&body=" + encodeURIComponent(d.pesan + "\n\n" + d.nama + "\n" + d.email);
      say("Aplikasi emailmu akan terbuka dengan pesan yang sudah terisi. Tinggal kirim.", "ok");
      return;
    }
    btn.disabled = true; say("Mengirim pesan...");
    fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); say("Pesan terkirim. Terima kasih, saya akan segera membalas.", "ok"); })
      .catch(function () { say("Pesan belum terkirim. Coba lagi, atau kirim langsung ke " + EMAIL + ".", "err"); })
      .then(function () { btn.disabled = false; });
  });

  /* blob penutup naik saat section terlihat */
  var blob = $("#k-blob");
  if (reduce || !("IntersectionObserver" in window)) blob.classList.add("seen");
  else new IntersectionObserver(function (es, io) {
    if (es[0].isIntersecting) { blob.classList.add("seen"); io.disconnect(); }
  }, { threshold: 0.2 }).observe($("#contact"));
})();
