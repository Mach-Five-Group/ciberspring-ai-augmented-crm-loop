/* Article behaviours: read time, contents rail, loop diagram. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var body = document.querySelector(".article-body");

  // Read time from the real word count (~230 words per minute).
  var readTime = document.querySelector("[data-read-time]");
  if (body && readTime) {
    var words = body.textContent.trim().split(/\s+/).length;
    readTime.textContent = Math.max(1, Math.round(words / 230)) + " min read";
  }

  // Contents rail: mark the section in view and track reading progress.
  var links = Array.prototype.slice.call(document.querySelectorAll(".toc a"));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  var bar = document.querySelector(".rail__progress span");
  var ticking = false;

  function update() {
    ticking = false;
    if (!body) return;
    var line = window.innerHeight * 0.35;
    var current = 0;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) current = i; });
    links.forEach(function (a, i) {
      if (i === current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    if (bar) {
      var r = body.getBoundingClientRect();
      var total = r.height - window.innerHeight * 0.6;
      var done = Math.min(1, Math.max(0, (line - r.top) / Math.max(1, total)));
      bar.parentNode.parentNode.style.setProperty("--read", done.toFixed(3));
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();

  // Loop diagram: draw once, then orbit the marker three times.
  var loop = document.querySelector(".loop");
  function playLoop() {
    if (!loop || loop.classList.contains("is-drawn")) return;
    var arc = loop.querySelector(".loop__arc");
    if (arc && arc.getTotalLength) loop.style.setProperty("--arc-len", Math.ceil(arc.getTotalLength()));
    // Next frame so the start state paints before the transition.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        loop.classList.add("is-drawn");
        var orbit = document.getElementById("loopOrbit");
        if (!reduceMotion && orbit && orbit.beginElementAt) {
          orbit.addEventListener("beginEvent", function () { loop.classList.add("is-orbiting"); }, { once: true });
          orbit.beginElementAt(1.4);
        }
      });
    });
  }
  if (document.documentElement.classList.contains("pin-locked")) {
    document.addEventListener("pingate:unlock", playLoop, { once: true });
  } else {
    playLoop();
  }
})();
