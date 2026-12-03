---
name: Animemory
description: A free anime guide that opens every section like a TV-anime eyecatch card.
colors:
  ink: "#120c0e"
  ink-2: "#1c1316"
  ink-3: "#2a1b1f"
  ink-4: "#3a262b"
  line: "#3b2a2e"
  line-strong: "#4a434e"
  paper: "#f8efe9"
  paper-2: "#dccdc8"
  muted: "#ae9d9f"
  white: "#ffffff"
  red: "#b3121c"
  red-press: "#940e17"
  red-bright: "#ec3a41"
  wine: "#2a1216"
  wine-text: "#ffd9d6"
  red-text: "#ff8a86"
  red-deep: "#5e0a10"
  yellow: "#e8b04b"
  yellow-ink: "#1a0e00"
  green: "#3ecf7a"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 4.3vw, 3.9rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.025em"
  display-band:
    fontFamily: "Bricolage Grotesque, Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 5.6vw, 4.4rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.025em"
  numeral:
    fontFamily: "Bricolage Grotesque, Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "clamp(6.5rem, 15vw, 9rem)"
    fontWeight: 800
    lineHeight: 0.78
    fontFeature: "'tnum' 1"
  headline:
    fontFamily: "Bricolage Grotesque, Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "clamp(1.8rem, 4.4vw, 3rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Bricolage Grotesque, Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 800
    lineHeight: 1
  body:
    fontFamily: "Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  body-strong:
    fontFamily: "Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "0.96rem"
    fontWeight: 700
    lineHeight: 1.35
  label:
    fontFamily: "Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 700
    lineHeight: 1.4
  nav-group:
    fontFamily: "Bricolage Grotesque, Zen Kaku Gothic New, system-ui, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 800
rounded:
  tag: "3px"
  control: "6px"
  card: "8px"
  stage: "10px"
spacing:
  gutter: "clamp(1rem, 4vw, 3rem)"
  section: "clamp(2.5rem, 5vw, 4rem)"
  tight: "0.5rem"
  card-gap: "1rem"
  grid-row: "1.9rem"
  grid-col: "1.1rem"
components:
  button-red:
    backgroundColor: "{colors.red}"
    textColor: "{colors.white}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.control}"
    padding: "0.7rem 1.35rem"
    height: "2.9rem"
  button-red-hover:
    backgroundColor: "{colors.red-press}"
    textColor: "{colors.white}"
  button-ghost:
    backgroundColor: "{colors.ink-3}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "0.7rem 1.35rem"
    height: "2.9rem"
  button-ghost-hover:
    backgroundColor: "{colors.ink-4}"
  button-on-red:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "0.7rem 1.9rem"
  button-on-red-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  input-search:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "0.55rem 0.85rem"
  input-field:
    backgroundColor: "{colors.ink-2}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "0.5rem 0.65rem"
  band-red:
    backgroundColor: "{colors.red}"
    textColor: "{colors.white}"
    typography: "{typography.display-band}"
    rounded: "{rounded.card}"
    padding: "clamp(1rem, 2.4vw, 1.6rem) clamp(1.1rem, 3vw, 2rem)"
  band-paper:
    backgroundColor: "{colors.wine}"
    textColor: "{colors.wine-text}"
    typography: "{typography.display-band}"
    rounded: "{rounded.card}"
    padding: "clamp(1rem, 2.4vw, 1.6rem) clamp(1.1rem, 3vw, 2rem)"
  band-yellow:
    backgroundColor: "{colors.wine}"
    textColor: "{colors.wine-text}"
    typography: "{typography.display-band}"
    rounded: "{rounded.card}"
    padding: "clamp(1rem, 2.4vw, 1.6rem) clamp(1.1rem, 3vw, 2rem)"
  hero-card:
    backgroundColor: "{colors.red}"
    textColor: "{colors.white}"
    typography: "{typography.display}"
    rounded: "{rounded.stage}"
    padding: "clamp(1.6rem, 4vw, 3.25rem) clamp(1.25rem, 4.5vw, 4rem)"
  tab:
    textColor: "{colors.paper-2}"
    rounded: "{rounded.control}"
    padding: "0.6rem 1rem"
  tab-selected:
    backgroundColor: "{colors.red}"
    textColor: "{colors.white}"
  day-chip:
    textColor: "{colors.paper-2}"
    rounded: "{rounded.control}"
    padding: "0.45rem 0.9rem"
  day-chip-selected:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
  segment-selected:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  card-panel:
    backgroundColor: "{colors.ink-2}"
    textColor: "{colors.paper}"
    rounded: "{rounded.card}"
  score-badge:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    padding: "0.2rem 0.5rem 0.15rem"
  tag:
    backgroundColor: "{colors.ink-3}"
    textColor: "{colors.paper}"
    rounded: "{rounded.tag}"
  dialog:
    backgroundColor: "{colors.ink-2}"
    textColor: "{colors.paper}"
    rounded: "{rounded.stage}"
    width: "min(60rem, calc(100% - 2rem))"
---

# Design System: Animemory

## Overview

**Creative North Star: "The Eyecatch Card"**

Animemory behaves like the commercial-break card in a TV anime: a flat field of colour, one enormous heavy word, a number, and a hard wipe in and out. The whole page is built from that one move. Each section opens on a flat band (deep crimson or dark wine) carrying its name in a heavy modern grotesque, in normal sentence case and, where there is a count, a giant outlined numeral. Between bands the ground is warm near-black, and content sits on it in plain, dense rows and grids of posters.

The system is loud at the edges and quiet in the middle. The bands, the hero card and the wipe spend all the colour; the poster grids, schedules and tracker rows are near-monochrome ink panels so the cover art carries the colour there. Density is high: this is a catalogue people scan, not a brochure people read.

Depth is flat. Fields are stacked, not floated; there is no glass and no glow. The only motion with a personality is the title-card wipe; everything else is short, decisive and settles fast.

**Key Characteristics:**
- Flat colour bands open every section; deep crimson is the shell colour, soft gold marks scores and "now / next / yours".
- Bricolage Grotesque 800, set big and tight in sentence case, against a calm Zen Kaku Gothic New body.
- Giant outlined numerals for ranks, counts and episode numbers.
- Square-ish corners (6px controls, 8px cards and bands, 10px for the hero card and dialog).
- The crimson title-card wipe with a gold leading bar is the signature transition.

## Colors

Two flat fields (deep crimson and dark wine) on a warm near-black ground, with soft gold used sparingly for scores and "now".

### Primary
- **Deep Crimson** (`red`): the committed shell colour. Hero card, red section bands, selected tabs, the primary button, official "where to watch" links, the wipe card, progress bars, the "MEMORY" half of the wordmark. White text only on it.
- **Pressed Red** (`red-press`): hover and pressed state for every red control, and the rotated ink-red band cut across the hero card's lower corner.
- **Red for Words** (`red-text`): red when it has to be read on ink (links, studio names, roles, episode numbers, nav group labels). Never used as a fill.
- **Bright Red** (`red-bright`): the brand red when it is large type on ink: the "memory" half of the wordmark, top-three rank strokes, the hover fill of a rank numeral. Never small text.
- **Deep Red** (`red-deep`): a dark backing for poster placeholders in the hero stack and the "main story" role pill.

### Secondary
- **Soft Gold** (`yellow`): the "now / next / yours" signal, used sparingly. The selected day, scores, watchlist badge, "ready" episode notes, the yellow wipe bar, focus rings, text selection and caret. Ink text only on it.
- **Gold Ink** (`yellow-ink`): text on gold fills (score badges, the selected day).
- **Wine** (`wine`) and **Wine Text** (`wine-text`): the dark band field for Trending and On air, with its pale rose text.

### Tertiary
- **Match Green** (`green`): only the "high confidence" pill on memory-search results.

### Neutral
- **Ink** (`ink`): the page ground, the header, textareas on the red card, the hero's "Find it" button.
- **Raised Ink** (`ink-2`): panels on the ground: spotlight and soon cards, tracker rows, the dialog, menu, footer, segmented controls.
- **Control Ink** (`ink-3`): ghost buttons, chips, tags, image placeholders, skeletons.
- **Control Hover Ink** (`ink-4`): hover for anything on `ink-3`, progress-bar track, count pills.
- **Rule Line** (`line`): 1px hairlines and inset outlines on panels and controls.
- **Strong Rule** (`line-strong`): the hover state of a hairline (panel hover outline, chip hover border, scrollbar thumb).
- **Paper** (`paper`): primary text on ink, a warm off-white; also the hover fill for arrows, close and save buttons.
- **Dim Paper** (`paper-2`): secondary text, synopsis, sub-lines, unselected tabs; the outline colour of trending numerals.
- **Muted** (`muted`): captions, field labels, metadata.
- **White** (`white`): text on red only. Paper is reserved for ink grounds; on red the text goes pure white.

### Named Rules
**The Two Fields Rule.** A colour field is deep crimson or dark wine, never a tint, gradient or blend of them. A section band picks one field; it does not mix two.

**The Gold Means Now Rule.** Gold marks what is current or personal: today's broadcast, the selected day, a score, an episode that is ready, a saved count, keyboard focus. Do not use it as decoration, as a band, or as a second primary.

**The White on Red Rule.** Text on a crimson field is pure white (about 7:1). Red text on ink uses `red-text`, never `red`.

## Typography

**Display Font:** Bricolage Grotesque, self-hosted as a cut-down instance fixed at weight 800 with the optical-size axis kept (about 38 KB latin), falling back to Zen Kaku Gothic New, then system-ui
**Body Font:** Zen Kaku Gothic New (400, 500, 700), falling back to system-ui
**Label/Mono Font:** none; labels use the body face at 700

**Character:** a heavy, slightly quirky modern grotesque set big and tight in sentence case, against a quiet Japanese gothic that reads cleanly in English and Spanish at small sizes. Both faces are self-hosted.

### Hierarchy
- **Display** (800, clamp(2.1rem, 4.3vw, 3.9rem), 0.95): the hero card headline only.
- **Display Band** (800, clamp(2.2rem, 5.6vw, 4.4rem), 0.95): section names inside eyecatch bands. Outside a band, section titles drop to clamp(1.9rem, 3.6vw, 2.9rem).
- **Numeral** (800, clamp(6.5rem, 15vw, 9rem), 0.78, tabular): outlined trending ranks. Band counts run clamp(3rem, 8vw, 6rem) at 0.8; spotlight ranks 3.4rem.
- **Headline** (800, clamp(1.8rem, 4.4vw, 3rem), 0.95): the show title in the details dialog. The wipe card's title runs clamp(1.8rem, 5vw, 3.6rem).
- **Title** (800, 1.05-1.2rem, 1.0): sub-sections (tracker groups, coming-soon months, dialog sections).
- **Body** (400, 1rem, 1.6): running text. Synopsis and long notes cap at 68ch; the hero lead caps at 52ch.
- **Body Strong** (700, 0.84-1.15rem, 1.3-1.35): show names on cards, buttons, chips, tabs. Clamped to two lines on cards.
- **Label** (700, 0.74-0.8rem): field labels, dt terms and metadata in `muted`. Sentence case.
- **Nav Group** (Bricolage Grotesque 800, 0.78rem, `red-text`): group headings inside the menu and footer navigation only.

### Named Rules
**The One Voice Rule.** Display type is always Bricolage Grotesque at weight 800, tight leading (0.78-1.0), -0.025em tracking, in sentence case. Never set it light, never in all caps, never stretched.

**The Outlined Numeral Rule.** Ranks, counts and order numbers are big Bricolage numerals drawn as a 2.5-3px stroke with a transparent or ink fill, tabular. The top three ranks take the bright red stroke; hover fills the numeral bright red.

## Layout

A single full-width column with a fluid side gutter (`spacing.gutter`). Sections are stacked blocks with fluid top padding (`spacing.section`) and a band at their head. Horizontal content (spotlight, trending, schedule strip, recommendations) runs in sideways-scrolling rows that bleed to the viewport edge by cancelling the gutter, snap by proximity, hide their scrollbars, and fade at whichever edge still has more (a 3rem mask).

Grids are auto-fill: posters at minmax(10.5rem, 1fr) with 1.9rem rows and 1.1rem columns; wide cards (coming soon, up next, memory results) at minmax(min(22rem, 100%), 1fr) with 1rem gaps. Spotlight cards are min(26rem, 84vw) wide; trending items clamp(12rem, 40vw, 15.5rem); schedule slots 9rem.

The hero card is inset by the gutter with its content capped at 50rem, and a tilted three-poster stack sits on its right on wide screens. The details dialog is min(60rem, viewport - 2rem), a 14.5rem sticky side column beside the content.

Responsive steps: at 1100px the poster stack shrinks; at 820px it disappears and the footer goes to two columns; at 720px the header wraps, search becomes a toggle, the hero form stacks, the poster grid locks to two columns, wide-card grids go single-column and the dialog collapses to one column; at 640px side facts hide; at 520px the footer is one column. On phones and coarse pointers every control is at least 44px.

## Elevation & Depth

Flat by default. Depth comes from stacking fields of ink (`ink` ground, `ink-2` panels, `ink-3` controls) separated by 1px inset hairlines, not from shadows. A single soft drop shadow appears only as a response to hover on content cards, and a few objects that physically sit over other content (menu, dialog, toast, hero posters, the portrait over the spotlight banner) carry a heavier one. There is no glass, no blur and no coloured glow.

### Shadow Vocabulary
- **Hover lift** (`box-shadow: 0 14px 32px -10px rgba(0, 0, 0, .7)`): added with a 2-4px rise when a poster, spotlight, soon or up-next card is hovered. Removed on touch devices.
- **Panel outline** (`box-shadow: inset 0 0 0 1px #36303a`): the resting edge of every raised panel and ghost control; turns `line-strong` on hover.
- **Overlay** (`box-shadow: 0 0 0 1px #36303a, 0 40px 80px -20px rgba(0, 0, 0, .8)`): the details dialog. Menu uses 24px 0 48px -12px; toast 0 18px 40px -10px.
- **Held card** (`box-shadow: 0 22px 40px -12px rgba(0, 0, 0, .5)` plus a 4px white outline): the tilted hero posters, like cards a host holds up.

### Named Rules
**The Flat Field Rule.** Bands, the hero card, tabs and chips never carry a shadow. If a surface is a colour field, it is flat.

## Shapes

Square-ish, never pill. Four radius steps: 3px for tiny tags and count pills, 6px for every control and poster, 8px for cards, panels, bands and segmented tracks, 10px for the two stages (hero card and details dialog). Nothing is fully rounded; even the "trust" bullet and stats separators are 1-2px-cornered squares.

The recurring silhouettes are 2:3 posters, 16:7 spotlight banners and 16:9 trailers and episode thumbnails. The hero card carries one ornament: a band of pressed red rotated -12 degrees across its lower right corner, like the wipe that ends an eyecatch. Hero posters are tilted -9, 7 and -1.5 degrees. Focus is a 3px yellow outline at 2px offset, drawn inset (-3px) inside sideways-scrolling rows, and white on red fields.

## Components

### Buttons
Decisive, flat and heavy: bold body text in a square-ish block that presses in on click.
- **Shape:** gently squared (6px), minimum height 2.9rem (2.4rem small, 44px on touch).
- **Primary:** Deep Crimson with white bold text, 0.7rem 1.35rem padding.
- **Hover / Focus:** red deepens to Pressed Red in 150ms; active scales to 0.97; focus is the 3px yellow ring.
- **Ghost:** Control Ink with a 1px inset hairline, paper text; hover to Control Hover Ink.
- **On red:** inside the hero card the button flips to ink with white text, and hovers to paper with ink text.
- **Icon squares:** arrows, save, close and play are 2.3-2.75rem squares at 6px; they invert to paper/ink on hover (save turns red when pressed; play is red).

### Chips
- **Style:** 6px-cornered blocks, bold 0.85-0.98rem text. Example chips on the red card are white-outlined and fill white on hover.
- **State:** browse tabs select to Deep Crimson; the day picker selects to Soft Gold; segmented and mode switches select to Paper with ink text. Unselected is transparent with `paper-2` text.

### Cards / Containers
- **Corner Style:** 8px for panels, 6px for posters.
- **Background:** Raised Ink (`ink-2`) on the ink ground; posters sit directly on the ground with a Control Ink placeholder.
- **Shadow Strategy:** flat with an inset hairline at rest; hover lift on hover (see Elevation).
- **Border:** 1px inset `line`, `line-strong` on hover.
- **Internal Padding:** 0.65-1.1rem; poster cards have none, with the title below the image.

### Inputs / Fields
- **Style:** ink or raised-ink fill, 1-2px border (`paper-2` on the header search, `ink` on the hero textarea, `line` on form fields), 6px corners, paper text, yellow caret, muted placeholder.
- **Focus:** border turns Soft Gold; the hero textarea adds a 3px translucent yellow halo.
- **Selects:** custom chevron in `paper-2`, bold text, border to `line-strong` on hover.

### Navigation
- **Header:** sticky ink bar with a bottom hairline. Wordmark in Bricolage Grotesque 800, "memory" in Bright Red. Search on the right; on phones it hides behind a toggle.
- **Menu:** a raised-ink drawer from the left (min(22rem, 100%)), bold paper links separated by hairlines, hovering to yellow; Nav Group headings in `red-text`; a yellow "Surprise me" block at the foot.
- **Dialog tabs:** text tabs with a 4px Deep Crimson underline for the selected one.

### Eyecatch Band (signature)
The head of every home section. A full-width flat field (crimson or wine) at 8px corners with the section name in Display Band type, a sub-line, and on the right an outlined count numeral (white stroke on crimson, bright red stroke on wine) plus the row's arrow buttons, which take the band's own colour as an outline.

### Trending Rank (signature)
A giant outlined numeral (ink fill, 3px `paper-2` stroke; red stroke for the top three) sits behind and to the left of a 2:3 poster, the show name on a dark scrim at the poster's foot. Hover lifts the poster 4px and fills the numeral red.

### Title-Card Wipe (signature)
When details open or a browse list changes, a Deep Crimson card bearing the show or list name in heavy Bricolage Grotesque sweeps across the surface left to right, holds, and exits right, with a 1.25rem Soft Gold bar leading it in and chasing it out. It runs 620ms on cubic-bezier(.7, 0, .2, 1) and is removed entirely under reduced motion.

## Do's and Don'ts

### Do:
- **Do** open every home section on an eyecatch band in one of the two fields (crimson, wine), with the name in Bricolage Grotesque 800, sentence case.
- **Do** use the outlined numeral for any rank, count or order number: Bricolage Grotesque 800, 2.5-3px stroke, tabular figures, bright red stroke for the top three.
- **Do** keep gold for what is current or personal: today, the selected day, scores, ready episodes, the saved badge, focus.
- **Do** put pure white text on red and `red-text` for red words on ink.
- **Do** keep content surfaces on stepped ink (`ink`, `ink-2`, `ink-3`) with 1px inset hairlines, and let cover art carry the colour.
- **Do** keep corners at 3 / 6 / 8 / 10px by role, and every touch control at least 44px.
- **Do** use the title-card wipe (crimson card, gold leading bar) as the one transition with character, and drop it under reduced motion.

### Don't:
- **Don't** add glass, blur, backdrop filters or coloured glows; the world is flat fields.
- **Don't** put shadows on bands, the hero card, tabs or chips.
- **Don't** use pills or fully rounded corners.
- **Don't** set display type light or in all caps, and don't use a system face for display.
- **Don't** put long lists or results directly on a red field; drop them onto an ink sheet inside the card.
- **Don't** use `red` for small text on ink, or paper-coloured text on red.
