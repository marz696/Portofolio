/* Splash: counter 0-100%, peran berganti, lalu panel gradasi menyapu naik.
   Panggil: runSplash({ reduce: bool, onDone: fn })  -> onDone dipanggil saat Home mulai terbuka. */
(function () {
  var DURATION = 2600; // lama counter (ms)
  var ROLES = 3;

  window.runSplash = function (opt) {
    opt = opt || {};
    var reduce = !!opt.reduce,
      splash = document.getElementById("splash"),
      num = document.getElementById("spN"),
      bar = splash.querySelector(".sp-bar i"),
      roles = splash.querySelector(".sp-roles"),
      finished = false,
      raf = 0,
      t0 = 0,
      dur = reduce ? 500 : DURATION;

    function ease(p) {
      return 1 - Math.pow(1 - p, 2.2);
    }
    function finish() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      num.textContent = "100";
      bar.style.setProperty("--p", 1);
      bar.parentNode.style.setProperty("--p", 1);
      splash.classList.add("cover");
      if (opt.onDone) opt.onDone(); // Home mulai beranimasi di bawah panel, jadi tidak ada jeda kosong
      setTimeout(
        function () {
          splash.classList.add("reveal");
        },
        reduce ? 250 : 800,
      );
      setTimeout(
        function () {
          splash.classList.add("done");
        },
        reduce ? 600 : 1800,
      );
    }
    function tick(now) {
      if (finished) return;
      if (!t0) t0 = now;
      var p = Math.min((now - t0) / dur, 1),
        v = ease(p);
      num.textContent = Math.round(v * 100);
      bar.parentNode.style.setProperty("--p", v.toFixed(3));
      roles.style.setProperty("--r", Math.min(ROLES - 1, Math.floor(p * ROLES)));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setTimeout(finish, 250);
    }

    setTimeout(function () {
      splash.classList.add("in");
      raf = requestAnimationFrame(tick);
    }, 120);
  };
})();
