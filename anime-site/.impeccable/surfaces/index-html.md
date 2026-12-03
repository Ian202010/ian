---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface brief: home (index.html)

Scope: the whole single-page app (home, browse tabs, details dialog, tracker). Mode: Operate.
Audience: finders, trackers, rememberers (PRODUCT.md). Task: find a show by browsing or describing it, then track it.
Constraints: static site, CSP (fonts from Google Fonts only), no new data sources, all features keep working, WCAG AA, reduced motion respected, mobile 390px.
Comparable products the owner named: hianime (original reference), Crunchyroll, HIDIVE.

## Direction contract

THESIS: Animemory is the commercial break you look forward to. Every section opens like a TV-anime eyecatch card: a flat colour field, one huge heavy word, a number. It refuses the category default of a dim grey grid with a red button and a glossy carousel.

OWN-WORLD: Warm black ground (#120c0e), warm off-white text, deep crimson (#b3121c family) as the committed shell colour with dark wine (#2a1216) bands, soft gold (#e8b04b) only for scores and "now / new / your next" states. Heavy modern grotesque display type (Bricolage Grotesque 800, sentence case) set big and tight; Zen Kaku Gothic New for UI and body. Flat fields, square-ish 6px corners, no glass, no glow. Outlined giant numerals for rank and episode numbers.

STORY: The visitor sees one bold red card asking what they remember, types it, and gets the name. Below, numbered Trending and a yellow "On air today" card prove the site is current. Opening any anime plays a 300ms title-card wipe, then the details. They save it and the tracker shows Up next.

FIRST VIEWPORT: Ink header with wordmark "ANIMEMORY" (red "MEMORY"), search, menu. Below, a full-width red eyecatch card: left, heavy white headline "Find any anime, even if you forgot its name" at clamp(2.4rem,5vw,4.6rem), the textarea and black "Find it" button inside the card; right on desktop, a tilted stack of 3 poster cards. Spotlight row starts at the fold.

FORM: candidate 6 of my ordered list (Eyecatch title card). seed:f4a9c7e8d0862c1c. Signature move: the title-card wipe (red field with the show's title in heavy type sweeping across) on opening details and on tab switches; plus outlined giant rank numerals.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
