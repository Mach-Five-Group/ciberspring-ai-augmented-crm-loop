/*
 * <cs-word-cycle> — one large sentence whose last word keeps changing.
 *
 * The sentence stays put; its last word is typed off, then the next word
 * is typed on (in orange), holds, and the cycle repeats.
 *
 * Content is plain HTML inside the element (readable without JS, and by
 * screen readers, which get the sentence and every ending at once):
 *
 *   <cs-word-cycle aria-label="...">
 *     <p>The start of the sentence</p>
 *     <ul><li>ending</li><li>another ending</li></ul>
 *   </cs-word-cycle>
 *
 * Optional attributes (milliseconds):
 *   type-speed  per character while typing on  (default 70; typing off is 2x faster)
 *   hold        time the finished word stays up (default 2400)
 *
 * Pauses on hover, keyboard focus, when scrolled out of view and when the
 * tab is hidden. The step dots jump to a word, which holds and then the
 * cycle carries on from there. With prefers-reduced-motion, words swap
 * with a short fade and advance more slowly.
 * Styling follows the article's tokens (custom properties inherit into
 * the shadow root) with fallbacks so it also works standalone.
 */
(function () {
  "use strict";

  var EASE = "cubic-bezier(.16,1,.3,1)";
  var STYLE = [
    ":host{display:block;position:relative;margin:2.5rem 0;color:var(--ink,#fff);font-family:inherit}",
    ":host([hidden]){display:none}",
    ".frame{border-radius:1.5rem;border:1px solid var(--line,rgb(121 176 221/.22));overflow:hidden;",
    "background:radial-gradient(30rem 18rem at 8% 100%,rgb(255 138 61/.10),transparent 70%),",
    "radial-gradient(30rem 18rem at 92% 0%,rgb(0 135 232/.18),transparent 70%),",
    "linear-gradient(180deg,rgb(13 192 255/.05),rgb(5 15 29/.6));box-shadow:0 24px 48px -28px rgb(0 0 0/.8)}",
    ".stage{display:grid;align-items:center;padding:clamp(1.75rem,5vw,3rem) clamp(1.5rem,4vw,2.5rem)}",
    ".stage>*,.sizer>*{grid-area:1/1}",
    ".sizer{display:grid;visibility:hidden}",
    ".line{margin:0;font-size:clamp(2.25rem,1.4rem + 3vw,3.5rem);line-height:1.08;font-weight:800;",
    "letter-spacing:-.025em;color:var(--ink,#fff);text-wrap:balance}",
    ".word{color:var(--orange,#ff8a3d);white-space:nowrap}",
    ".caret{display:inline-block;width:3px;height:.95em;margin-left:.04em;vertical-align:-.12em;",
    "background:var(--orange,#ff8a3d);border-radius:999px;animation:blink 1.05s steps(1) infinite}",
    ".caret.busy{animation:none}",
    "@keyframes blink{50%{opacity:0}}",
    ".typed{transition:opacity .35s ease-out}",
    ".typed.gone{opacity:0}",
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
    "@media (prefers-reduced-motion:reduce){.caret{display:none}}"
  ].join("");

  function num(el, name, fallback) {
    var v = parseInt(el.getAttribute(name), 10);
    return isFinite(v) && v >= 0 ? v : fallback;
  }
  function chars(s) { return Array.from(s); }
  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function clean(s) { return s.replace(/\s+/g, " ").trim(); }

  class CsWordCycle extends HTMLElement {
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

    _build() {
      var p = this.querySelector(":scope > p");
      this._stem = p ? clean(p.textContent) : "";
      this._words = Array.prototype.map.call(this.querySelectorAll(":scope > ul > li, :scope > ol > li"), function (li) {
        return clean(li.textContent);
      }).filter(Boolean);
      if (!this._stem || !this._words.length) return false;

      this._reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
      var n = this._words.length;
      var stem = esc(this._stem) + " ";
      var root = this.attachShadow({ mode: "open" });
      var sizer = this._words.map(function (w) {
        return '<p class="line">' + stem + '<span class="word">' + esc(w) + '<span class="caret"></span></span></p>';
      }).join("");
      var steps = this._words.map(function (w, i) {
        return '<li><button class="step" type="button" aria-label="Show ending ' + (i + 1) + " of " + n +
          ": " + esc(w) + '"><span></span></button></li>';
      }).join("");

      root.innerHTML =
        "<style>" + STYLE + "</style>" +
        '<div class="frame">' +
          '<div class="stage" aria-hidden="true">' +
            '<div class="sizer">' + sizer + "</div>" +
            '<p class="line live">' + stem + '<span class="word"><span class="typed"></span><span class="caret"></span></span></p>' +
          "</div>" +
          '<div class="controls">' +
            '<div class="nav"><ol class="steps">' + steps + '</ol><span class="count" aria-hidden="true"></span></div>' +
          "</div>" +
          '<div class="sr"><slot></slot></div>' +
        "</div>";

      this._typed = root.querySelector(".live .typed");
      this._caret = root.querySelector(".live .caret");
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

      this._setStep(0);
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

    // Show word i whole, then hold and carry on cycling from it.
    _goto(i) {
      this._index = i;
      this._setStep(i);
      this._typed.classList.remove("gone");
      this._typed.textContent = this._words[i];
      this._caret.classList.remove("busy");
      this._start(true);
    }

    _setStep(i) {
      this._stepBtns.forEach(function (b, k) {
        if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      });
      this._count.textContent = (i + 1) + " / " + this._words.length;
    }

    async _loop(run, fromHold) {
      var reduce = this._reduce.matches;
      var hold = num(this, "hold", 2400);
      var n = this._words.length;
      var skipShow = !!fromHold;
      for (;;) {
        if (!skipShow) {
          if (!(await this._step(0, run))) return;
          this._setStep(this._index);
          if (reduce) {
            this._typed.textContent = this._words[this._index];
            this._typed.classList.remove("gone");
          } else if (!(await this._typeOn(this._words[this._index], run))) return;
        }
        skipShow = false;
        if (!(await this._hold(reduce ? Math.max(hold * 2, 6000) : hold, run))) return;
        if (reduce) {
          this._typed.classList.add("gone");
          if (!(await this._step(380, run))) return;
        } else if (!(await this._typeOff(run))) return;
        this._index = (this._index + 1) % n;
      }
    }

    async _typeOn(word, run) {
      var speed = num(this, "type-speed", 70);
      var letters = chars(word);
      this._caret.classList.add("busy");
      for (var k = 1; k <= letters.length; k++) {
        this._typed.textContent = letters.slice(0, k).join("");
        if (!(await this._step(speed, run))) return false;
      }
      this._caret.classList.remove("busy");
      return true;
    }

    async _typeOff(run) {
      var speed = Math.max(12, Math.round(num(this, "type-speed", 70) / 2));
      var letters = chars(this._typed.textContent);
      this._caret.classList.add("busy");
      for (var k = letters.length - 1; k >= 0; k--) {
        this._typed.textContent = letters.slice(0, k).join("");
        if (!(await this._step(speed, run))) return false;
      }
      this._caret.classList.remove("busy");
      return this._step(360, run);
    }
  }

  if (!customElements.get("cs-word-cycle")) customElements.define("cs-word-cycle", CsWordCycle);
})();
