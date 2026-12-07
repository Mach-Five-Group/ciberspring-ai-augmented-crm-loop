# The WebMCP-Enabled Intelligent Enterprise (Ciberspring article)

Static HTML/CSS/JS, no build step. Published from the `gh-pages` branch as a PIN-gated pre-release preview. Product context: PRODUCT.md. Design system: DESIGN.md.

## Rules

- **Keep `llms.txt` in sync.** It is generated from `index.html`; never edit it by hand. After any change to `index.html` (title, dek, sections, headings, interactive slots, related links), run `python3 tools/build_llms.py` and include the updated `llms.txt` in the same commit. If the article moves to its permanent home, update `BASE_URL` in that script.
- **Keep the PIN gate working.** `pin-gate.js` loads synchronously in `<head>` and `<html class="pin-locked">` hides the page until a PIN whose digits sum to 9 is entered. Removing both lines lifts the gate when the article goes live (also remove `robots.txt` and the `noindex` meta then).
- Copy is placeholder (lorem ipsum) except the opening section `#s-vision`, which is taken verbatim from `design/The Data Agency Vision.md`. Don't invent statistics, quotes, customers or author credentials.

## Components

- `<cs-card-cycle>` (`js/cs-card-cycle.js`): interactive element 1. Cards are plain `<article><h3>caption</h3><ul><li>…</li></ul></article>` children; the component types each caption, reveals bullets one by one, holds, removes the card in reverse and moves on. Attributes: `type-speed`, `bullet-delay`, `hold` (ms). Has step dots (jump to a card, then the cycle continues); pauses on hover, focus, off-screen and hidden tab; honours reduced motion.
- `<cs-word-cycle>` (`js/cs-word-cycle.js`): interactive element 2. Children are `<p>sentence start</p><ul><li>ending</li>…</ul>`; the component shows the sentence large, then types the last word off and the next ending on, in Signal Orange (`--orange`). Attributes: `type-speed`, `hold` (ms). Same step dots, pausing and reduced-motion behaviour as the card cycle.
- `<cs-faq-cycle>` (`js/cs-faq-cycle.js`): interactive element 3. Empty element; its content is the FAQPage JSON-LD named by `source` (`<script type="application/ld+json" id="faq-data">` in the head). Each question types on in quotes, then the answer appears below in Signal Orange; next pair. Attributes: `source`, `type-speed`, `hold` (ms; plus ~200ms per answer word). **Edit FAQ copy only in that JSON-LD**: it feeds the component, search engines and the `## FAQ` section of `llms.txt`. The Q&As are placeholders until the real ones are defined.
- Every interactive element carries `data-interactive="N"` so `tools/build_llms.py` lists it. A new component type needs its own description branch in that script.

## Local preview

Double-click `open-page.command`: it rebuilds `llms.txt`, starts the local server in the background if needed (http://localhost:8000) and opens the page in the browser. Stop the server with `lsof -ti tcp:8000 | xargs kill`.
