/*
 * <cs-faq-cycle> — cycles through the page's FAQ, one question at a time.
 *
 * The question types on in quotes; the answer then appears below it in
 * smaller orange text, holds, and the pair is removed before the next one.
 *
 * The questions and answers come from the page's FAQPage JSON-LD, so the
 * structured data and what readers see never drift apart:
 *
 *   <script type="application/ld+json" id="faq-data">
 *     { "@context": "https://schema.org", "@type": "FAQPage",
 *       "mainEntity": [ { "@type": "Question", "name": "…",
 *         "acceptedAnswer": { "@type": "Answer", "text": "…" } } ] }
 *   </script>
 *   <cs-faq-cycle source="faq-data" aria-label="…"></cs-faq-cycle>
 *
 * `source` is the id of the JSON-LD script. Without it, the first FAQPage
 * found on the page is used (including one inside an @graph or array).
 *
 * Optional attributes (milliseconds):
 *   type-speed  per character while typing the question (default 34)
 *   hold        base time the finished pair stays up    (default 3000;
 *               plus about 200ms per word of the answer, for reading)
 *
 * Pauses on hover, keyboard focus, when scrolled out of view and when the
 * tab is hidden. The step dots jump to a question, which holds and then
 * the cycle carries on from there. Screen readers get every question and
 * answer as a list instead of the animation. With prefers-reduced-motion,
 * whole pairs are shown without typing and advance more slowly.
 */
(function () {
  "use strict";

  var EASE = "cubic-bezier(.16,1,.3,1)";
  var STYLE = [
    ":host{display:block;position:relative;margin:2.5rem 0;color:var(--text,#e6eff6);font-family:inherit}",
    ":host([hidden]){display:none}",
    ".frame{border-radius:1.5rem;border:1px solid var(--line,rgb(121 176 221/.22));overflow:hidden;",
    "background:radial-gradient(30rem 18rem at 8% 100%,rgb(255 138 61/.10),transparent 70%),",
    "radial-gradient(30rem 18rem at 92% 0%,rgb(0 135 232/.18),transparent 70%),",
    "linear-gradient(180deg,rgb(13 192 255/.05),rgb(5 15 29/.6));box-shadow:0 24px 48px -28px rgb(0 0 0/.8)}",
    ".stage{display:grid;padding:clamp(1.5rem,4vw,2.5rem)}",
    ".stage>*,.sizer>*{grid-area:1/1}",
    ".sizer{display:grid;visibility:hidden}",
    ".q{margin:0;max-width:34ch;font-size:clamp(1.5rem,1.2rem + 1vw,1.875rem);line-height:1.25;font-weight:800;",
    "letter-spacing:-.015em;color:var(--ink,#fff);text-wrap:balance;text-indent:-.42em}",
    ".rest{color:transparent}",
    ".caret{display:inline-block;width:2px;height:1.05em;margin-right:-2px;vertical-align:-.16em;",
    "background:var(--cyan,#0dc0ff);border-radius:999px;animation:blink 1.05s steps(1) infinite}",
    ".caret.off{visibility:hidden;animation:none}",
    "@keyframes blink{50%{opacity:0}}",
    ".a{margin:1.25rem 0 0;max-width:38rem;font-size:1.125rem;line-height:1.6;font-weight:600;color:var(--orange,#ff8a3d)}",
    ".live .a{opacity:0;transform:translateY(.55rem);filter:blur(4px);",
    "transition:opacity .5s " + EASE + ",transform .6s " + EASE + ",filter .5s " + EASE + "}",
    ".live .a.in{opacity:1;transform:none;filter:none}",
    ".live .a.out{opacity:0;transform:translateY(-.4rem);filter:blur(3px);transition-duration:.3s}",
    ".live.fade{transition:opacity .4s ease-out}",
    ".live.fade.gone{opacity:0}",
    ".controls{display:flex;align-items:center;gap:1rem;",
    "padding:.75rem clamp(1.5rem,4vw,2.5rem);border-top:1px solid rgb(121 176 221/.12)}",
    ".nav{display:flex;align-items:center;gap:.9rem}",
    ".steps{display:flex;gap:.25rem;list-style:none;margin:0;padding:0}",
    ".step{appearance:none;border:0;background:none;padding:.65rem .2rem;cursor:pointer;border-radius:.75rem}",
    ".step span{display:block;width:1.75rem;height:4px;border-radius:999px;background:rgb(121 176 221/.25);",
    "transition:background-color .3s " + EASE + ",width .3s " + EASE + "}",
    ".step[aria-current=true] span{width:2.5rem;background:var(--orange,#ff8a3d)}",
    ".step:hover span{background:rgb(121 176 221/.55)}",
    ".step[aria-current=true]:hover span{background:var(--orange,#ff8a3d)}",
    ".count{font-size:.8125rem;font-weight:600;color:var(--text-muted,#a9c3d8);font-variant-numeric:tabular-nums;white-space:nowrap}",
    "@media (max-width:360px){.nav{gap:.5rem}.step span{width:1.25rem}.step[aria-current=true] span{width:1.75rem}}",
    "button:focus-visible{outline:2px solid var(--cyan,#0dc0ff);outline-offset:3px}",
    ".sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}",
    "@media (prefers-reduced-motion:reduce){.live .a,.live .a.out{transition:none;filter:none;transform:none}.caret{display:none}}"
  ].join("");

  function num(el, name, fallback) {
    var v = parseInt(el.getAttribute(name), 10);
    return isFinite(v) && v >= 0 ? v : fallback;
  }
  function chars(s) { return Array.from(s); }
  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  // Answer text in JSON-LD may carry simple HTML; show it as plain text.
  function plain(s) {
    var d = document.createElement("div");
    d.innerHTML = String(s || "");
    return d.textContent.replace(/\s+/g, " ").trim();
  }
  function isType(node, t) {
    var v = node && node["@type"];
    return v === t || (Array.isArray(v) && v.indexOf(t) !== -1);
  }
  function findFaq(data) {
    if (!data || typeof data !== "object") return null;
    if (Array.isArray(data)) {
      for (var i = 0; i < data.length; i++) { var f = findFaq(data[i]); if (f) return f; }
      return null;
    }
    if (isType(data, "FAQPage")) return data;
    return data["@graph"] ? findFaq(data["@graph"]) : null;
  }
  function readFaq(script) {
    try { return findFaq(JSON.parse(script.textContent)); } catch (e) { return null; }
  }
  function pairsFrom(faq) {
    var items = faq && faq.mainEntity;
    if (!items) return [];
    if (!Array.isArray(items)) items = [items];
    return items.map(function (q) {
      var a = q && q.acceptedAnswer;
      if (Array.isArray(a)) a = a[0];
      return { q: plain(q && q.name), a: plain(a && a.text) };
    }).filter(function (p) { return p.q && p.a; });
  }

  class CsFaqCycle extends HTMLElement {
    constructor() {
      super();
      this._run = 0;
      this._index = 0;
      this._waiters = [];
      this._why = { hover: false, focus: false, offscreen: true, hidden: false };
    }

    connectedCallback() {
      if (!this._built && !this._build()) return;
      this._observe();
      this._start(false);
    }

    disconnectedCallback() {
      this._run++;
      if (this._io) this._io.disconnect();
      document.removeEventListener("visibilitychange", this._onVis);
    }

    _load() {
      var id = this.getAttribute("source");
      if (id) {
        var el = document.getElementById(id);
        return el ? pairsFrom(readFaq(el)) : [];
      }
      var scripts = document.querySelectorAll('script[type="application/ld+json"]');
      for (var i = 0; i < scripts.length; i++) {
        var faq = readFaq(scripts[i]);
        if (faq) return pairsFrom(faq);
      }
      return [];
    }

    _build() {
      this._pairs = this._load();
      if (!this._pairs.length) {
        console.warn("cs-faq-cycle: no FAQPage JSON-LD with questions and answers found");
        this.hidden = true;
        return false;
      }

      this._reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
      var n = this._pairs.length;
      var root = this.attachShadow({ mode: "open" });
      var sizer = this._pairs.map(function (p) {
        return '<div><p class="q">“' + esc(p.q) + '”</p><p class="a">' + esc(p.a) + "</p></div>";
      }).join("");
      var steps = this._pairs.map(function (p, i) {
        return '<li><button class="step" type="button" aria-label="Show question ' + (i + 1) + " of " + n +
          ": " + esc(p.q) + '"><span></span></button></li>';
      }).join("");
      var list = this._pairs.map(function (p) {
        return "<dt>" + esc(p.q) + "</dt><dd>" + esc(p.a) + "</dd>";
      }).join("");

      root.innerHTML =
        "<style>" + STYLE + "</style>" +
        '<div class="frame">' +
          '<div class="stage" aria-hidden="true">' +
            '<div class="sizer">' + sizer + "</div>" +
            '<div class="live"></div>' +
          "</div>" +
          '<div class="controls">' +
            '<div class="nav"><ol class="steps">' + steps + '</ol><span class="count" aria-hidden="true"></span></div>' +
          "</div>" +
          '<dl class="sr">' + list + "</dl>" +
        "</div>";

      this._live = root.querySelector(".live");
      this._count = root.querySelector(".count");
      this._stepBtns = Array.prototype.slice.call(root.querySelectorAll(".step"));

      var self = this;
      this._stepBtns.forEach(function (btn, i) {
        btn.addEventListener("click", function () { self._goto(i); });
      });
      this.addEventListener("pointerenter", function () { self._why.hover = true; self._update(); });
      this.addEventListener("pointerleave", function () { self._why.hover = false; self._update(); });
      this.addEventListener("focusin", function () { self._why.focus = true; self._update(); });
      this.addEventListener("focusout", function (e) {
        if (!self.contains(e.relatedTarget) && !(self.shadowRoot.contains(e.relatedTarget))) {
          self._why.focus = false; self._update();
        }
      });
      this._onVis = function () { self._why.hidden = document.hidden; self._update(); };

      this._built = true;
      return true;
    }

    _observe() {
      var self = this;
      document.addEventListener("visibilitychange", this._onVis);
      if ("IntersectionObserver" in window) {
        this._io = new IntersectionObserver(function (entries) {
          self._why.offscreen = !entries[entries.length - 1].isIntersecting;
          self._update();
        }, { threshold: 0.35 });
        this._io.observe(this);
      } else {
        this._why.offscreen = false;
      }
    }

    get _paused() {
      var w = this._why;
      return w.hover || w.focus || w.offscreen || w.hidden;
    }

    _update() {
      if (this._paused) return;
      var waiters = this._waiters;
      this._waiters = [];
      waiters.forEach(function (r) { r(); });
    }

    // Wait `ms` of running time; resolves false if this run was cancelled.
    _step(ms, run) {
      var self = this;
      var gate = this._paused ? new Promise(function (r) { self._waiters.push(r); }) : Promise.resolve();
      return gate.then(function () {
        if (run !== self._run) return false;
        return new Promise(function (r) { setTimeout(r, ms); });
      }).then(function () { return run === self._run && self.isConnected; });
    }

    async _hold(ms, run) {
      for (var t = 0; t < ms; t += 100) if (!(await this._step(100, run))) return false;
      return true;
    }

    _start(fromHold) {
      var run = ++this._run;
      this._loop(run, fromHold);
    }

    // Show pair i whole, then hold and carry on cycling from it.
    _goto(i) {
      this._index = i;
      this._render(i, true);
      this._start(true);
    }

    _holdFor(i, reduce) {
      var base = num(this, "hold", 3000);
      var ms = base + this._pairs[i].a.split(" ").length * 200;
      return reduce ? Math.max(ms * 1.5, 6000) : ms;
    }

    async _loop(run, fromHold) {
      var reduce = this._reduce.matches;
      var n = this._pairs.length;
      var skipShow = !!fromHold;
      for (;;) {
        if (!skipShow) {
          if (!(await this._step(0, run))) return;
          if (reduce) {
            this._render(this._index, true);
          } else if (!(await this._typeIn(this._index, run))) return;
        }
        skipShow = false;
        if (!(await this._hold(this._holdFor(this._index, reduce), run))) return;
        if (!(await this._removeOut(run, reduce))) return;
        this._index = (this._index + 1) % n;
      }
    }

    _setStep(i) {
      this._stepBtns.forEach(function (b, k) {
        if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      });
      this._count.textContent = (i + 1) + " / " + this._pairs.length;
    }

    _render(i, whole) {
      var p = this._pairs[i];
      var text = "“" + p.q + "”";
      this._setStep(i);
      this._live.className = "live";
      this._live.innerHTML =
        '<p class="q"><span class="typed"></span><span class="caret' + (whole ? " off" : "") +
        '"></span><span class="rest"></span></p><p class="a' + (whole ? " in" : "") + '">' + esc(p.a) + "</p>";
      this._typed = this._live.querySelector(".typed");
      this._rest = this._live.querySelector(".rest");
      this._caret = this._live.querySelector(".caret");
      this._answer = this._live.querySelector(".a");
      if (whole) this._typed.textContent = text;
      else this._rest.textContent = text;
    }

    async _typeIn(i, run) {
      var speed = num(this, "type-speed", 34);
      var letters = chars("“" + this._pairs[i].q + "”");
      this._render(i, false);
      if (!(await this._step(220, run))) return false;
      for (var k = 1; k <= letters.length; k++) {
        this._typed.textContent = letters.slice(0, k).join("");
        this._rest.textContent = letters.slice(k).join("");
        var ch = letters[k - 1];
        var wait = /[.,;:!?]/.test(ch) ? speed * 5 : ch === " " ? speed * 1.6 : speed;
        if (!(await this._step(wait, run))) return false;
      }
      this._caret.classList.add("off");
      if (!(await this._step(420, run))) return false;
      this._answer.classList.add("in");
      return true;
    }

    async _removeOut(run, reduce) {
      if (reduce) {
        this._live.classList.add("fade");
        void this._live.offsetWidth;
        this._live.classList.add("gone");
        return this._step(420, run);
      }
      this._answer.classList.remove("in");
      this._answer.classList.add("out");
      if (!(await this._step(380, run))) return false;
      this._caret.classList.remove("off");
      var letters = chars(this._typed.textContent);
      var speed = Math.max(8, Math.round(num(this, "type-speed", 34) / 3));
      for (var k = letters.length - 1; k >= 0; k--) {
        this._typed.textContent = letters.slice(0, k).join("");
        this._rest.textContent = letters.slice(k).join("");
        if (!(await this._step(speed, run))) return false;
      }
      return this._step(280, run);
    }
  }

  if (!customElements.get("cs-faq-cycle")) customElements.define("cs-faq-cycle", CsFaqCycle);
})();
