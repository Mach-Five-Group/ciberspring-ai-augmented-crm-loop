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

  // Section headings: the heading text links to its section, and a link
  // button beside it copies the section's URL to the clipboard.
  var ICON_LINK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/></svg>';
  var ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var status = document.createElement("div");
  status.className = "copy-toast";
  status.setAttribute("role", "status");
  document.body.appendChild(status);
  var toastTimer;

  function sectionUrl(id) { return location.href.split("#")[0] + "#" + id; }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { /* fall through */ }
      ta.remove();
      if (ok) resolve(); else reject(new Error("copy failed"));
    });
  }

  function toast(msg) {
    clearTimeout(toastTimer);
    status.textContent = msg;
    status.classList.add("is-on");
    toastTimer = setTimeout(function () { status.classList.remove("is-on"); }, 2200);
  }

  Array.prototype.forEach.call(document.querySelectorAll(".article-body section[id] > h2"), function (h) {
    var id = h.parentNode.id;
    var label = h.textContent.replace(/\s+/g, " ").trim();
    var link = document.createElement("a");
    link.className = "heading-link";
    link.href = "#" + id;
    while (h.firstChild) link.appendChild(h.firstChild);
    h.appendChild(link);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "heading-copy";
    btn.setAttribute("aria-label", "Copy link to section: " + label);
    btn.innerHTML = ICON_LINK;
    h.appendChild(btn);
    h.classList.add("has-anchor");

    btn.addEventListener("click", function () {
      var url = sectionUrl(id);
      if (history.replaceState) history.replaceState(null, "", "#" + id);
      copyText(url).then(function () {
        btn.innerHTML = ICON_CHECK;
        btn.classList.add("is-copied");
        toast("Link copied");
        setTimeout(function () { btn.innerHTML = ICON_LINK; btn.classList.remove("is-copied"); }, 1800);
      }, function () {
        toast("Couldn't copy. The link is in the address bar.");
      });
    });
  });

  // Other copy-link buttons: <button data-copy-href="path" data-copy-label="name">.
  Array.prototype.forEach.call(document.querySelectorAll("[data-copy-href]"), function (btn) {
    var icon = btn.querySelector(".copy-link__icon");
    btn.addEventListener("click", function () {
      var url = new URL(btn.getAttribute("data-copy-href"), location.href).href;
      var name = btn.getAttribute("data-copy-label") || "link";
      copyText(url).then(function () {
        if (icon) icon.innerHTML = ICON_CHECK;
        btn.classList.add("is-copied");
        toast("Link to " + name + " copied");
        setTimeout(function () {
          if (icon) icon.innerHTML = ICON_LINK;
          btn.classList.remove("is-copied");
        }, 1800);
      }, function () {
        toast("Couldn't copy. Open the " + name + " link and copy it from the address bar.");
      });
    });
  });

  // WebMCP demo: the button opens the floating inspector docked in the corner.
  var inspector = document.getElementById("webmcp-inspector");
  Array.prototype.forEach.call(document.querySelectorAll("[data-open-inspector]"), function (btn) {
    if (!inspector) { btn.hidden = true; return; }
    btn.addEventListener("click", function () {
      customElements.whenDefined("machvive-webmcp-inspect").then(function () { inspector.show(); });
    });
  });

  // A shared link lands on the PIN gate; jump to its section once unlocked.
  function jumpToHash() {
    var target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: "instant" });
  }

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
    document.addEventListener("pingate:unlock", function () { jumpToHash(); playLoop(); }, { once: true });
  } else {
    playLoop();
    if (location.hash) window.addEventListener("load", jumpToHash, { once: true });
  }
})();
