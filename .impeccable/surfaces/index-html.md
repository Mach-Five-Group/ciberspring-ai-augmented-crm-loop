---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: article page (index.html)

Mode: Read. Long-form article "AI-Augmented CRM Loop" for revenue/ops teams; success = reader trusts Ciberspring's expertise. Code-led (Read surface). Copy is lorem ipsum placeholder; four interactive slots are undecided and must stay visibly marked. PIN gate (pin-gate.js) must keep working and be restyled to match.

## Direction contract

THESIS: A Ciberspring Insights article, built as a sibling of ciberspring.com/articles/salesforce-industry-cloud/ so it can move there unchanged in spirit. Refuses the generic white blog template and the neon-glow AI page; the brand's navy frame with a calm, wide-margin reading column.

OWN-WORLD: Deep navy vertical gradient ground (#050F1D → #02172B → #05365E glow), Montserrat variable self-hosted (800 for display, 500 body), body #E6EFF6, cyan #0DC0FF and blue #0087E8 accents, pill tags and pill gradient buttons (#0087E8 → #79B0DD), hairline cyan-tinted borders, rounded 1.5rem panels as in the reference sidebar.

STORY: Reader lands (after PIN), sees where they are (breadcrumb), reads the question-style title and meta, grasps the loop concept from the hero diagram, scans the "On this page" rail, reads section by section, meets interactive figures in-flow, ends at a real close.

FIRST VIEWPORT: Masthead (no wordmark, by user request; Insights link and quiet contact pill right-aligned). Breadcrumb. H1 at ~3.5rem/800 across the main column, meta line (date | computed read time), pill tag. Right rail: "On this page" contents panel, sticky. Below title: hero figure panel holding the animated loop diagram. No primary CTA; the action is reading.

FORM: Brand-pinned Insights article (Ciberspring reference). seed: none (pinned) — user: "See: https://ciberspring.com/articles/salesforce-industry-cloud/" in answer to which brand/visual identity to use. Signature move: the loop diagram (one orbiting marker, drawn once on load) and a contents rail whose progress tracks the reading.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved
- Real copy, sources, author/subject-matter expert, publish date.
- Interactive tool 4. (Element 1 is built: `<cs-card-cycle>`, a single card that types its caption, reveals bullets one by one, then hands off to the next card. Element 2 is built: `<cs-word-cycle>`, a large sentence whose last word, in orange, is typed off and on in turn. Element 3 is built: `<cs-faq-cycle>`, question-and-answer pairs from the page's FAQPage JSON-LD, question typed on in quotes, answer in orange below. All use placeholder lorem content; the real FAQ questions and answers are still to be defined.)
- Logo/wordmark: removed by user request; no brand mark in the masthead or gate for now. Footer carries no copyright line (user request).
