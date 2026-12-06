/*
 * pin-gate.js — temporary client-side PIN gate for the gh-pages preview.
 *
 * Rule: a PIN is accepted when it is all digits and the digits add up to 9
 * (e.g. 9, 18, 333, 1206, 0045).
 *
 * This is a courtesy lock, not security: the page source is still public.
 * Remove this script (and the "pin-locked" class on <html>) when the article
 * moves to its permanent home.
 *
 * Load it in <head> WITHOUT defer/async so the page is hidden before it paints:
 *   <html lang="en" class="pin-locked">
 *   <script src="pin-gate.js"></script>
 */
(function () {
  "use strict";

  var STORAGE_KEY = "pinGate:unlocked";
  var root = document.documentElement;

  function isValidPin(value) {
    if (!/^\d{1,12}$/.test(value)) return false;
    var sum = 0;
    for (var i = 0; i < value.length; i++) sum += value.charCodeAt(i) - 48;
    return sum === 9;
  }

  function unlock() {
    root.classList.remove("pin-locked");
    var gate = document.getElementById("pin-gate");
    if (gate) gate.remove();
    document.dispatchEvent(new CustomEvent("pingate:unlock"));
  }

  try {
    if (sessionStorage.getItem(STORAGE_KEY) === "1") {
      unlock();
      return;
    }
  } catch (e) { /* storage blocked: ask every time */ }

  // Hide everything except the gate until unlocked (runs before first paint).
  var style = document.createElement("style");
  // Styled to match the article (Montserrat comes from css/article.css; system sans is the fallback).
  style.textContent =
    "html.pin-locked body > *:not(#pin-gate){display:none !important}" +
    "#pin-gate{position:fixed;inset:0;z-index:2147483647;display:grid;grid-template-columns:minmax(0,24rem);justify-content:center;align-content:center;padding:1.25rem;overflow:auto;" +
    "color:#e6eff6;font:500 16px/1.55 Montserrat,ui-sans-serif,system-ui,sans-serif;" +
    "background:radial-gradient(50rem 32rem at 80% 10%,rgb(0 135 232/.18),transparent 70%)," +
    "linear-gradient(180deg,#050f1d 0%,#02172b 55%,#05365e 100%);background-color:#050f1d}" +
    "#pin-gate form{display:grid;grid-template-columns:minmax(0,1fr);gap:1rem;width:100%;min-width:0;padding:clamp(1.5rem,6vw,2rem) clamp(1.25rem,6vw,2rem) 1.25rem;border-radius:1.5rem;" +
    "border:1px solid rgb(121 176 221/.22);background:rgb(5 15 29/.6);box-shadow:0 30px 60px -30px rgb(0 0 0/.8)}" +
    "#pin-gate h1{margin:0;font-size:1.75rem;line-height:1.2;font-weight:800;letter-spacing:-.02em;color:#fff}" +
    "#pin-gate p{margin:0;color:#a9c3d8;font-size:.95rem}" +
    "#pin-gate input{width:100%;min-width:0;font-family:inherit;font-size:1.5rem;font-weight:700;line-height:1.2;letter-spacing:.35em;text-align:center;" +
    "padding:.85rem 1rem;border-radius:1rem;border:1px solid rgb(121 176 221/.35);background:rgb(2 8 18/.7);" +
    "color:#fff;caret-color:#0dc0ff;transition:border-color .2s}" +
    "#pin-gate input:focus{outline:none;border-color:#0dc0ff;box-shadow:0 0 0 3px rgb(13 192 255/.25)}" +
    "#pin-gate input[aria-invalid=true]{border-color:#ff8a8a}" +
    "#pin-gate button{font-family:inherit;font-size:1rem;font-weight:700;line-height:1.2;padding:.9rem 1rem;border:0;border-radius:999px;cursor:pointer;" +
    "color:#fff;background-color:#0062b3;background-image:linear-gradient(90deg,#0062b3,#0a78d1);" +
    "box-shadow:0 8px 20px -8px rgb(0 0 0/.55),inset 0 1px 0 rgb(255 255 255/.18)}" +
    "#pin-gate button:hover{background-image:linear-gradient(90deg,#00579f,#0a6dbf)}" +
    "#pin-gate button:focus-visible{outline:2px solid #0dc0ff;outline-offset:3px}" +
    "#pin-gate [role=alert]{min-height:1.5em;margin-top:-.35rem;font-size:.9rem;font-weight:600;color:#ffb3b3}";
  document.head.appendChild(style);

  function mountGate() {
    var gate = document.createElement("div");
    gate.id = "pin-gate";
    gate.innerHTML =
      '<form novalidate>' +
      '<h1 id="pin-gate-title">Preview access</h1>' +
      '<p id="pin-gate-hint">This page is in review. Enter your PIN to continue.</p>' +
      '<input id="pin-gate-input" type="password" inputmode="numeric" autocomplete="off" ' +
      'pattern="[0-9]*" maxlength="12" aria-labelledby="pin-gate-title" ' +
      'aria-describedby="pin-gate-hint pin-gate-error" required>' +
      '<button type="submit">Unlock</button>' +
      '<div id="pin-gate-error" role="alert" aria-live="assertive"></div>' +
      '</form>';
    document.body.prepend(gate);

    var form = gate.querySelector("form");
    var input = gate.querySelector("input");
    var error = gate.querySelector("[role=alert]");

    input.addEventListener("input", function () {
      input.value = input.value.replace(/\D/g, "");
      error.textContent = "";
      input.removeAttribute("aria-invalid");
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (isValidPin(input.value)) {
        try { sessionStorage.setItem(STORAGE_KEY, "1"); } catch (e) {}
        unlock();
      } else {
        error.textContent = "That PIN didn't work. Check it and try again.";
        input.setAttribute("aria-invalid", "true");
        input.value = "";
        input.focus();
      }
    });

    input.focus();
  }

  if (document.body) mountGate();
  else document.addEventListener("DOMContentLoaded", mountGate);
})();
