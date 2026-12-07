---
name: Ciberspring Insights
description: Long-form Ciberspring Insights articles on a deep navy ground, with a calm reading column and a sticky contents rail.
colors:
  navy-950: "#030a14"
  navy-900: "#050f1d"
  navy-850: "#02172b"
  navy-800: "#06223d"
  navy-700: "#05365e"
  ink: "#ffffff"
  text: "#e6eff6"
  text-muted: "#a9c3d8"
  cyan: "#0dc0ff"
  orange: "#ff8a3d"
  blue: "#0087e8"
  link: "#47bdff"
  sky: "#79b0dd"
  cyan-mist: "#9fdcff"
  button-blue: "#0062b3"
  button-blue-end: "#0a78d1"
  button-blue-hover: "#00579f"
  button-blue-hover-end: "#0a6dbf"
  line: "rgb(121 176 221 / 0.22)"
  line-strong: "rgb(13 192 255 / 0.45)"
  panel: "rgb(5 15 29 / 0.55)"
typography:
  display:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.4rem + 3vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.2rem + 1vw, 1.875rem)"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    lineHeight: 1.3
  dek:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.55
  body:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 500
    lineHeight: 1.7
  label:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.4
  caption:
    fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  md: "0.75rem"
  field: "1rem"
  lg: "1.5rem"
  pill: "999px"
spacing:
  gutter: "clamp(1.25rem, 3vw, 2.75rem)"
  panel: "clamp(1.5rem, 4vw, 2.5rem)"
  column-gap: "clamp(2.5rem, 5vw, 4.5rem)"
  block: "2.5rem"
  page-max: "1336px"
  column: "44rem"
  measure: "37.5rem"
  rail: "19rem"
components:
  button-primary:
    backgroundColor: "{colors.button-blue}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.4rem"
  button-primary-hover:
    backgroundColor: "{colors.button-blue-end}"
    textColor: "{colors.ink}"
  button-quiet:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.4rem"
  tag:
    backgroundColor: "rgb(13 192 255 / 0.08)"
    textColor: "{colors.cyan-mist}"
    rounded: "{rounded.pill}"
    padding: "0.3rem 0.85rem"
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: "1.5rem 1.75rem"
  toc-link:
    textColor: "{colors.text-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.6rem"
  toc-link-active:
    backgroundColor: "rgb(13 192 255 / 0.1)"
    textColor: "{colors.ink}"
  input-field:
    backgroundColor: "rgb(2 8 18 / 0.7)"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0.85rem 1rem"
---

# Design System: Ciberspring Insights

## Overview

**Creative North Star: "The Navy Reading Room"**

A Ciberspring Insights article is a quiet reading room set inside the brand's navy frame. The ground is a deep vertical navy gradient that brightens toward a blue glow as the reader descends; on it sits one calm, wide-margin reading column and, beside it, a sticky contents rail. Brand energy is carried by small, precise signals (cyan numerals on the active contents entry, a cyan progress hairline, cyan nodes in the loop diagram), never by loud surfaces.

Density is low and the measure is long-form: body copy at 1.0625rem with a 1.7 line height, held to a 37.5rem measure. Hierarchy comes from a single family, Montserrat, split between heavy 800 display weights and a 500 reading weight. Containers are translucent navy panels with hairline sky-tinted borders and generous 1.5rem corners; controls and tags are pills. The world refuses both the generic white blog template and the neon-glow AI page: its glow is atmospheric, painted into the ground, and never outlines text or edges.

The system is brand-pinned to ciberspring.com's article pages so it can move there unchanged in spirit.

**Key Characteristics:**
- Deep navy vertical gradient ground with soft radial blue light; no white surfaces on screen.
- One family (Montserrat variable, self-hosted): 800 for headings, 500 for reading, 600 to 700 for labels.
- Cyan as signal, link blue as text, white as emphasis.
- Translucent navy panels, hairline borders, 1.5rem corners; pills for every control and tag.
- Soft sunken shadows below floating panels; depth otherwise from translucency and tone.
- Motion is a single expo-out curve, short for state, slow only for the one-time loop draw.

## Colors

A cold, single-hue navy-to-cyan family: every color sits between hue 231 and 252, so the page reads as one material lit from within. One warm exception, Signal Orange, exists for a single job.

### Primary
- **Signal Cyan** (cyan): the brand's signal. Focus rings, active contents numerals, the progress bar's leading end, loop-diagram nodes and highlighted phrases in display copy. Small areas only.
- **Brand Blue** (blue): the second accent. Starts the progress bar and loop-arc gradients and tints the radial light in the ground.

### Secondary
- **Link Blue** (link): inline links in the reading column and rail actions. Lighter and less saturated than Signal Cyan so running text stays calm; underlined with a 1px rule at 0.22em offset, turning white with a cyan underline on hover.
- **Button Blue** (button-blue to button-blue-end): the primary button's horizontal gradient. A deeper blue than Brand Blue so white labels hold contrast across the whole pill.
- **Cyan Mist** (cyan-mist): text on pill tags, over a faint cyan wash.
- **Signal Orange** (orange): the warm counterpoint, used only inside the cycling panels: the changing word in `<cs-word-cycle>` (text and caret), the answers in `<cs-faq-cycle>`, the current step bar in both, and a faint 0.10 glow in their corner. About 8:1 on Night Navy. Never for links, buttons or body text.

### Neutral
- **Abyss Navy** (navy-950): the footer floor, the darkest band.
- **Night Navy** (navy-900): the page's top and its base color; masthead glass is this at 72 to 92% opacity.
- **Deep Navy** (navy-850), **Harbor Navy** (navy-800), **Lit Navy** (navy-700): the descending stops of the body gradient (0%, 30%, 62%, 88%), returning to Deep Navy at the very bottom.
- **Ink White** (ink): headings, emphasized meta, button labels, hover state for links and nav.
- **Mist Text** (text): body copy and default UI text; never pure white for running text.
- **Fog Text** (text-muted): meta lines, captions, figure notes, inactive contents entries, footer.
- **Sky** (sky): the source hue for hairlines; used at alpha as line, at 0.12 to 0.14 for masthead and figure borders, and at 0.6 for inactive contents numerals.
- **Hairline** (line) and **Signal Hairline** (line-strong): default container border and its hover/emphasis upgrade.
- **Panel Glass** (panel): translucent navy fill for panels on the gradient ground.

### Named Rules
**The Navy Ground Rule.** Every screen sits on the navy gradient. Content surfaces are translucent navy panels, never white or light gray; the only light surface is the print stylesheet.

**The Cyan Is Signal Rule.** Signal Cyan marks state and the one thing to notice: focus, current position, progress, a highlighted phrase. It is never a large fill and never the color of running links; links use Link Blue.

**The Legible Gradient Rule.** Button gradients stay in the deep-blue band (button-blue to button-blue-end) so white labels keep at least 4.5:1 across the pill. The lighter Brand Blue to Sky gradient named in the original direction was not shipped, because white text on Sky fails contrast.

## Typography

**Display Font:** Montserrat variable (with ui-sans-serif, system-ui, sans-serif)
**Body Font:** Montserrat variable (same stack)

**Character:** One geometric sans carrying everything. Heavy 800 headings with slight negative tracking give the brand's confident voice; a 500 reading weight keeps long paragraphs even and warm on the dark ground.

### Hierarchy
- **Display** (800, clamp(2.25rem, 1.4rem + 3vw, 3.5rem), 1.08, -0.025em): the article title only. Balanced wrapping.
- **Headline** (800, clamp(1.5rem, 1.2rem + 1vw, 1.875rem), 1.25, -0.015em): section headings in the reading column. The hero figure's lead statement uses the same voice one step larger (clamp(1.375rem, 1.1rem + 1vw, 1.75rem), 1.3).
- **Title** (800, 1.125rem, 1.3 to 1.35): panel headings: the contents rail, related-article card, interactive slots; 1.25rem for the article close heading.
- **Dek** (500, 1.25rem, 1.55): the standfirst under the title, 38rem max; drops to 1.125rem under 720px.
- **Body** (500, 1.0625rem, 1.7): reading copy at a 37.5rem measure, pretty wrapping, 1.35em paragraph spacing; 1rem under 720px. The first line of the first paragraph lifts to Ink White.
- **Label** (600, 0.9375rem, 1.4): breadcrumb (0.875rem), contents entries, meta; buttons and tags step up to 700.
- **Caption** (500, 0.8125rem): figure captions and contents numerals (800, tabular figures).

### Named Rules
**The One Family Rule.** Montserrat is the only typeface. Hierarchy is weight (800 against 500) and size, never a second face, italic display, or a system display font.

**The Tight-Only-When-Heavy Rule.** Negative letter-spacing belongs to 800-weight headings (-0.01em to -0.025em). Body, labels and buttons keep normal tracking; there is no uppercase tracked-out label style.

## Layout

A centered page up to 1336px with a fluid gutter (clamp(1.25rem, 3vw, 2.75rem)). The article is a two-column grid: a 44rem main column and a 19rem rail, separated by clamp(2.5rem, 5vw, 4.5rem), centered as a pair. The title block sits atop the main column; the rail spans the full height beside it and its panel is sticky at 6.5rem from the top, clearing the sticky masthead.

Reading paragraphs stop at 37.5rem inside the 44rem column, leaving a quiet right margin. Block-level figures (hero figure, interactive slots) take the full column width and are spaced 2.5rem from the prose. Sections step by 1.5rem of padding plus a 2.25rem heading margin; the close sits 3.5rem below the last section behind a hairline rule; the footer starts 5rem below.

At 1080px and below the grid collapses to one column ordered head, rail, body; the rail panel becomes static and loses its progress bar and back-to-top link. At 720px the body steps down to 1rem, buttons compact, and the loop diagram drops its sublabels and enlarges its labels. Under 380px the masthead hides its Insights link (the breadcrumb already carries it).

## Elevation & Depth

A hybrid: depth is mostly tonal (translucent navy panels and hairline borders over a lit gradient), with soft, sunken black shadows only under elements that float: the hero figure, the sticky rail panel, the PIN gate card and the primary button. Shadows use a large negative spread so they read as a pool of darkness under the object rather than an outline. The masthead is frosted glass (navy-900 at 72 to 92% with an 18px backdrop blur) over a faint sky hairline.

Light in this world is atmospheric: large, low-alpha radial gradients of Brand Blue and Signal Cyan painted into the page ground and the hero figure. That is the world's native glow, and it belongs there.

### Shadow Vocabulary
- **Button lift** (`box-shadow: 0 8px 20px -8px rgb(0 0 0 / 0.55), inset 0 1px 0 rgb(255 255 255 / 0.18)`): primary button at rest; deepens to `0 12px 24px -8px rgb(0 0 0 / 0.6)` with a 0.22 top highlight on hover.
- **Panel float** (`box-shadow: 0 24px 48px -28px rgb(0 0 0 / 0.8)`): the sticky contents rail.
- **Figure float** (`box-shadow: 0 30px 60px -30px rgb(0 0 0 / 0.7)`): the hero figure and the PIN gate card.
- **Field focus** (`box-shadow: 0 0 0 3px rgb(13 192 255 / 0.25)`): text field focus ring, paired with a cyan border.

### Named Rules
**The Sunken Shadow Rule.** Shadows are black, soft and negative-spread, falling below the object. No colored outer glows on boxes or text, and no hard offset shadows; the only colored shadow is the field focus ring.

## Shapes

Two shapes do almost all the work. Containers (hero figure, rail panel, related card, interactive slots, gate card) are panels with generous 1.5rem corners and a 1px hairline border. Controls and small labels (buttons, tags, skip link) are full pills. Between them sit 1rem corners for the slot icon tile and the text field, and 0.75rem for contents-entry highlights; focus rings round to 0.25rem. Circles appear only as signals: the status dot and loop-diagram nodes. Dividers are 1px hairlines; the reading-progress bar is a 3px rounded track.

## Components

### Buttons
Solid, quietly lifted pills.
- **Shape:** full pill (999px).
- **Primary:** horizontal gradient from Button Blue to Button Blue End, Ink White label at 700 0.95rem, padding 0.7rem 1.4rem, Button lift shadow. A trailing inline SVG chevron (1em) may follow the label.
- **Hover / Focus:** rises 1px, gradient deepens one step (#00579f to #0a6dbf, white text 5.3:1 at the light end), shadow deepens; 0.25s expo-out. Focus uses the global 2px cyan outline at 3px offset.
- **Quiet:** Panel Glass fill with a sky hairline at 0.35, no shadow; on hover the fill becomes a 0.1 cyan wash and the border turns Signal Cyan, with no lift. Used in the masthead ("Get in touch").
- **Compact (under 720px):** padding 0.5rem 0.9rem, 0.8125rem label.

### Chips
- **Tag:** pill, 1px hairline border, 0.08 cyan wash, Cyan Mist text at 700 0.875rem, padding 0.3rem 0.85rem. Topic labels in the article meta line.

### Cards / Containers
- **Corner Style:** 1.5rem.
- **Background:** Panel Glass, or a top-down wash from 0.05 cyan into Panel Glass (rail panel); the hero figure uses its own darker gradient (#020812 to #041a30) under a radial Brand Blue light.
- **Shadow Strategy:** flat unless floating (see Elevation & Depth).
- **Border:** 1px Hairline; upgrades to Signal Hairline on hover.
- **Internal Padding:** 1.5rem to 1.75rem; fluid clamp(1.5rem, 4vw, 2.75rem) for figures.
- **Related card:** whole card is the link; on hover it rises 2px, the border strengthens, and the trailing arrow slides 3px right.

### Inputs / Fields
Shipped only in the preview PIN gate, which is temporary; treat it as the provisional field pattern.
- **Style:** 1rem corners, sky hairline at 0.35, near-black navy fill (rgb(2 8 18 / 0.7)), Ink White 700 text, cyan caret.
- **Focus:** border turns Signal Cyan plus the Field focus ring; no outline.
- **Error:** border #ff8a8a, message in #ffb3b3 at 600 0.9rem below the field. Not yet a palette token.

### Navigation
- **Masthead:** sticky frosted navy bar with no logo or wordmark (removed at the user's request); right-aligned Insights link (600 0.95rem, Mist Text, white and underlined on hover) and a quiet pill button.
- **Breadcrumb:** 600 0.875rem Mist Text links separated by a Fog Text ">" character; current page in Link Blue at 500.
- **Contents rail:** "On this page" panel with a 3px progress track (Brand Blue to Signal Cyan fill, scaled to reading progress) and an ordered list. Entries are Fog Text 600 0.9375rem with counter numerals in sky at 0.6; hover gives a faint sky wash and white text; the current section gets a 0.1 cyan wash, white text and a cyan numeral. A "Back to top" link in Link Blue closes the panel.

### Word Cycle (`<cs-word-cycle>`)
A panel (1.5rem corners, hairline, navy glass with a faint orange glow bottom-left) holding one sentence at the Display size (800, clamp(2.25rem, 1.4rem + 3vw, 3.5rem), 1.08, -0.025em) in Ink White. Its last word is Signal Orange: typed off at half speed, then the next ending typed on with a 3px orange caret, held about 2.4s. A footer of step bars (orange when current) and an "N / M" count matches `<cs-card-cycle>`. Height is fixed to the longest ending. Pauses on hover, focus, off-screen and hidden tab; under reduced motion words swap with a fade.

### FAQ Cycle (`<cs-faq-cycle>`)
The same panel as the Word Cycle. Each question types on in curly quotes at the Headline size (800, clamp(1.5rem, 1.2rem + 1vw, 1.875rem), 1.25) in Ink White, with a cyan caret and the opening quote hung into the margin (text-indent -0.42em) so the words align with the answer. The answer then rises in below at 600 1.125rem/1.6 in Signal Orange, 38rem max. The pair holds 3s plus about 200ms per answer word, then the answer lifts out and the question deletes backwards. Content comes only from the page's FAQPage JSON-LD. Same footer, pausing and reduced-motion behaviour as the other cycles.

### Loop Diagram (signature)
An inline SVG figure inside the hero panel: a dashed sky track, a gradient arc (Brand Blue to Signal Cyan, 3px, round caps), four numbered nodes (dark navy fill, cyan stroke, cyan 800 numerals) with white 700 labels, and a cyan-washed core. It draws once after unlock: the arc strokes in over 1.6s, nodes fade and scale in with 0.3s stagger, then one white marker orbits. Under reduced motion it renders complete and the marker is removed.

## Do's and Don'ts

### Do:
- **Do** set every screen on the navy gradient ground and build containers as translucent navy panels with a 1px hairline and 1.5rem corners.
- **Do** keep running text in Mist Text at 500 weight, 1.0625rem/1.7, held to a 37.5rem measure; reserve Ink White for headings and emphasis.
- **Do** use Signal Cyan for focus, current position, progress and single highlighted phrases, and Link Blue for inline links.
- **Do** make every button and tag a pill, and keep primary button gradients in the Button Blue band so white labels pass 4.5:1.
- **Do** use the single expo-out curve (cubic-bezier(0.16, 1, 0.3, 1)) for state changes at 0.2s to 0.25s, and honor prefers-reduced-motion.
- **Do** draw icons as inline stroked SVG at 1em (actions) or 1.75rem (slot tiles), inheriting currentColor.
- **Do** reference the :root custom properties rather than repeating hex values.

### Don't:
- **Don't** introduce white or light-gray content surfaces; light belongs only to print.
- **Don't** add a second typeface or swap in a system display face; Montserrat carries every role.
- **Don't** put colored glows on boxes, borders or text, or use hard offset shadows; the world's glow lives in the ground's radial gradients.
- **Don't** fill large areas with Signal Cyan or use it for running links.
- **Don't** add uppercase tracked kicker or eyebrow labels above headings; the build has none and headings stand on their own.
- **Don't** reuse the dashed interactive-slot placeholder for finished components; it exists only to mark undecided slots.
