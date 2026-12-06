# AI-Augmented CRM Loop (Ciberspring article)

Static HTML/CSS/JS, no build step. Published from the `gh-pages` branch as a PIN-gated pre-release preview. Product context: PRODUCT.md. Design system: DESIGN.md.

## Rules

- **Keep `llms.txt` in sync.** It is generated from `index.html`; never edit it by hand. After any change to `index.html` (title, dek, sections, headings, interactive slots, related links), run `python3 tools/build_llms.py` and include the updated `llms.txt` in the same commit. If the article moves to its permanent home, update `BASE_URL` in that script.
- **Keep the PIN gate working.** `pin-gate.js` loads synchronously in `<head>` and `<html class="pin-locked">` hides the page until a PIN whose digits sum to 9 is entered. Removing both lines lifts the gate when the article goes live (also remove `robots.txt` and the `noindex` meta then).
- Copy is placeholder (lorem ipsum); don't invent statistics, quotes, customers or author credentials.

## Local preview

Double-click `open-page.command`: it rebuilds `llms.txt`, starts the local server in the background if needed (http://localhost:8000) and opens the page in the browser. Stop the server with `lsof -ti tcp:8000 | xargs kill`.
