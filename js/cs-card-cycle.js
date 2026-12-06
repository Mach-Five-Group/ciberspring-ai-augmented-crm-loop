/*
 * <cs-card-cycle> — a single card that cycles through a sequence of cards.
 *
 * For each card: the caption types on, the bullet points appear one by one,
 * the card holds, then it is removed in reverse and the next card begins.
 *
 * Content is plain HTML inside the element (readable without JS, and by
 * screen readers, which get the full text instead of the typing animation):
 *
 *   <cs-card-cycle aria-label="Key points">
 *     <article>
 *       <h3>Caption</h3>
 *       <ul><li>Bullet</li><li>Bullet</li></ul>
 *     </article>
 *     ...
 *   </cs-card-cycle>
 *
 * Optional attributes (milliseconds):
 *   type-speed   per character while typing      (default 34)
 *   bullet-delay between bullet points            (default 520)
 *   hold         time the finished card stays up  (default 2800)
 *
 * Pauses on hover, keyboard focus, when scrolled out of view and when the
 * tab is hidden; the Pause button and step dots give the reader control.
 * With prefers-reduced-motion, whole cards are shown without typing or
 * movement and advance more slowly.
 * Styling follows the article's tokens (custom properties inherit into
 * the shadow root) with fallbacks so it also works standalone.
 */
(function () {
  "use strict";

  var ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.6v12.8a1 1 0 0 0 1.5.86l10.2-6.4a1 1 0 0 0 0-1.72L9.5 4.74A1 1 0 0 0 8 5.6Z"/></svg>';

  var STYLE = [
    ":host{display:block;position:relative;margin:2.5rem 0;color:var(--text,#e6eff6);font-family:inherit}",
    ":host([hidden]){display:none}",
    ".frame{border-radius:1.5rem;border:1px solid var(--line,rgb(121 176 221/.22));overflow:hidden;",
    "background:radial-gradient(30rem 18rem at 92% 0%,rgb(0 135 232/.18),transparent 70%),",
    "linear-gradient(180deg,rgb(13 192 255/.05),rgb(5 15 29/.6));box-shadow:0 24px 48px -28px rgb(0 0 0/.8)}",
    ".stage{display:grid;padding:clamp(1.5rem,4vw,2.5rem)}",
    ".stage>*,.sizer>*{grid-area:1/1}",
    ".sizer{display:grid;visibility:hidden}",
    ".cap{margin:0;max-width:32ch;font-size:clamp(1.5rem,1.2rem + 1vw,1.875rem);line-height:1.25;font-weight:800;",
    "letter-spacing:-.015em;color:var(--ink,#fff);text-wrap:balance}",
    ".rest{color:transparent}",
    ".caret{display:inline-block;width:2px;height:1.05em;margin-right:-2px;vertical-align:-.16em;",
    "background:var(--cyan,#0dc0ff);border-radius:999px;animation:blink 1.05s steps(1) infinite}",
    ".caret.off{visibility:hidden;animation:none}",
    "@keyframes blink{50%{opacity:0}}",
    ".points{list-style:none;margin:1.5rem 0 0;padding:0;display:grid;gap:.85rem;max-width:38rem}",
    ".points li{display:grid;grid-template-columns:1.6rem 1fr;align-items:baseline;font-size:1.0625rem;line-height:1.7;font-weight:500}",
    ".points li::before{content:'';width:.5rem;height:.5rem;border-radius:50%;background:var(--cyan,#0dc0ff);transform:translateY(-.12em)}",
    ".live li{opacity:0;transform:translateY(.55rem);filter:blur(4px);",
    "transition:opacity .5s cubic-bezier(.16,1,.3,1),transform .6s cubic-bezier(.16,1,.3,1),filter .5s cubic-bezier(.16,1,.3,1)}",
    ".live li.in{opacity:1;transform:none;filter:none}",
    ".live li.out{opacity:0;transform:translateY(-.4rem);filter:blur(3px);transition-duration:.28s}",
    ".live.fade{transition:opacity .4s ease-out}",
    ".live.fade.gone{opacity:0}",
    ".controls{display:flex;align-items:center;justify-content:space-between;gap:1rem;",
    "padding:.75rem clamp(1.5rem,4vw,2.5rem);border-top:1px solid rgb(121 176 221/.12)}",
    ".nav{display:flex;align-items:center;gap:.9rem}",
    ".steps{display:flex;gap:.25rem;list-style:none;margin:0;padding:0}",
    ".step{appearance:none;border:0;background:none;padding:.65rem .2rem;cursor:pointer;border-radius:.75rem}",
    ".step span{display:block;width:1.75rem;height:4px;border-radius:999px;background:rgb(121 176 221/.25);",
    "transition:background-color .3s cubic-bezier(.16,1,.3,1),width .3s cubic-bezier(.16,1,.3,1)}",
    ".step[aria-current=true] span{width:2.5rem;background:var(--cyan,#0dc0ff)}",
    ".step:hover span{background:rgb(121 176 221/.55)}",
    ".step[aria-current=true]:hover span{background:var(--cyan,#0dc0ff)}",
    ".count{font-size:.8125rem;font-weight:600;color:var(--text-muted,#a9c3d8);font-variant-numeric:tabular-nums;white-space:nowrap}",
    "@media (max-width:360px){.nav{gap:.5rem}.step span{width:1.25rem}.step[aria-current=true] span{width:1.75rem}}",
    ".toggle{appearance:none;display:inline-flex;align-items:center;gap:.45rem;padding:.45rem .95rem;",
    "border-radius:999px;border:1px solid rgb(121 176 221/.35);background:rgb(5 15 29/.6);color:var(--ink,#fff);",
    "font:inherit;font-size:.8125rem;font-weight:700;line-height:1.2;cursor:pointer;",
    "transition:border-color .2s cubic-bezier(.16,1,.3,1),background-color .2s cubic-bezier(.16,1,.3,1)}",
    ".toggle:hover{border-color:var(--cyan,#0dc0ff);background:rgb(13 192 255/.1)}",
    ".toggle svg{width:.9em;height:.9em}",
    "button:focus-visible{outline:2px solid var(--cyan,#0dc0ff);outline-offset:3px}",
    ".sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}",
    "@media (prefers-reduced-motion:reduce){.live li,.live li.out{transition:none;filter:none;transform:none}.caret{display:none}}"
  ].join("");

  function num(el, name, fallback) {
    var v = parseInt(el.getAttribute(name), 10);
    return isFinite(v) && v >= 0 ? v : fallback;
  }
  function chars(s) { return Array.from(s); }
  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  class CsCardCycle extends HTMLElement {
    constructor() {
      super();
      this._run = 0;
      this._index = 0;
      this._waiters = [];
      this._why = { user: false, hover: false, focus: false, offscreen: true, hidden: false };
      this._static = false; // a card was shown whole (reduced motion or manual pick)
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
      this._cards = Array.prototype.map.call(this.querySelectorAll(":scope > article"), function (a) {
        var h = a.querySelector("h1,h2,h3,h4,h5,h6");
        return {
          caption: h ? h.textContent.replace(/\s+/g, " ").trim() : "",
          bullets: Array.prototype.map.call(a.querySelectorAll("li"), function (li) {
            return li.textContent.replace(/\s+/g, " ").trim();
          })
        };
      });
      if (!this._cards.length) return false;

      this._reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
      var n = this._cards.length;
      var root = this.attachShadow({ mode: "open" });
      var sizer = this._cards.map(function (c) {
        return '<div><p class="cap">' + esc(c.caption) + '</p><ul class="points">' +
          c.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul></div>";
      }).join("");
      var steps = this._cards.map(function (c, i) {
        return '<li><button class="step" type="button" aria-label="Show card ' + (i + 1) + " of " + n +
          ": " + esc(c.caption) + '"><span></span></button></li>';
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
            '<button class="toggle" type="button"></button>' +
          "</div>" +
          '<div class="sr"><slot></slot></div>' +
        "</div>";

      this._live = root.querySelector(".live");
      this._count = root.querySelector(".count");
      this._stepBtns = Array.prototype.slice.call(root.querySelectorAll(".step"));
      this._toggle = root.querySelector(".toggle");

      var self = this;
      this._toggle.addEventListener("click", function () {
        self._why.user = !self._why.user;
        self._renderToggle();
        if (!self._why.user && self._static) self._start(true);
        else self._update();
      });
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

      this._renderToggle();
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
      return w.user || w.hover || w.focus || w.offscreen || w.hidden;
    }

    _update() {
      if (this._paused) return;
      var waiters = this._waiters;
      this._waiters = [];
      waiters.forEach(function (r) { r(); });
    }

    _renderToggle() {
      var paused = this._why.user;
      this._toggle.innerHTML = (paused ? ICON_PLAY : ICON_PAUSE) + "<span>" + (paused ? "Play" : "Pause") + "</span>";
      this._toggle.setAttribute("aria-label", (paused ? "Play" : "Pause") + " card animation");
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

    _goto(i) {
      this._run++;
      this._why.user = true;
      this._renderToggle();
      this._index = i;
      this._renderCard(i, true);
      this._static = true;
    }

    async _loop(run, fromHold) {
      var reduce = this._reduce.matches;
      var hold = num(this, "hold", 2800);
      var n = this._cards.length;
      var skipShow = !!fromHold;
      for (;;) {
        if (!skipShow) {
          if (!(await this._step(0, run))) return;
          if (reduce) {
            this._renderCard(this._index, true);
          } else if (!(await this._typeIn(this._index, run))) return;
        }
        skipShow = false;
        this._static = false;
        if (!(await this._hold(reduce ? Math.max(hold * 2, 6000) : hold, run))) return;
        if (!(await this._removeOut(run, reduce))) return;
        this._index = (this._index + 1) % n;
      }
    }

    _setStep(i) {
      this._stepBtns.forEach(function (b, k) {
        if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      });
      this._count.textContent = (i + 1) + " / " + this._cards.length;
    }

    _renderCard(i, whole) {
      var c = this._cards[i];
      this._setStep(i);
      this._live.className = "live";
      this._live.innerHTML =
        '<p class="cap"><span class="typed"></span><span class="caret' + (whole ? " off" : "") +
        '"></span><span class="rest"></span></p><ul class="points">' +
        c.bullets.map(function (b) { return '<li class="' + (whole ? "in" : "") + '">' + esc(b) + "</li>"; }).join("") +
        "</ul>";
      this._typed = this._live.querySelector(".typed");
      this._rest = this._live.querySelector(".rest");
      this._caret = this._live.querySelector(".caret");
      if (whole) this._typed.textContent = c.caption;
      else this._rest.textContent = c.caption;
    }

    async _typeIn(i, run) {
      var speed = num(this, "type-speed", 34);
      var gap = num(this, "bullet-delay", 520);
      var c = this._cards[i];
      var letters = chars(c.caption);
      this._renderCard(i, false);
      if (!(await this._step(220, run))) return false;
      for (var k = 1; k <= letters.length; k++) {
        this._typed.textContent = letters.slice(0, k).join("");
        this._rest.textContent = letters.slice(k).join("");
        var ch = letters[k - 1];
        var wait = /[.,;:!?]/.test(ch) ? speed * 5 : ch === " " ? speed * 1.6 : speed;
        if (!(await this._step(wait, run))) return false;
      }
      if (!(await this._step(320, run))) return false;
      var items = this._live.querySelectorAll("li");
      for (var b = 0; b < items.length; b++) {
        items[b].classList.add("in");
        if (!(await this._step(gap, run))) return false;
      }
      this._caret.classList.add("off");
      return true;
    }

    async _removeOut(run, reduce) {
      if (reduce) {
        this._live.classList.add("fade");
        void this._live.offsetWidth;
        this._live.classList.add("gone");
        return this._step(420, run);
      }
      var items = this._live.querySelectorAll("li");
      for (var b = items.length - 1; b >= 0; b--) {
        items[b].classList.remove("in");
        items[b].classList.add("out");
        if (!(await this._step(110, run))) return false;
      }
      if (!(await this._step(260, run))) return false;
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

  if (!customElements.get("cs-card-cycle")) customElements.define("cs-card-cycle", CsCardCycle);
})();
