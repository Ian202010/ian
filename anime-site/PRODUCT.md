# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three audiences, equally important (confirmed by the owner):

- **Finders**: anime fans browsing for their next show (trending, top rated, this season, coming soon, the full catalog).
- **Trackers**: fans following shows week to week, who need what airs next, their progress and their lists.
- **Rememberers**: people who recall a scene, a character or a feeling but not the title, and want the name.

Visitors use English or Spanish.

## Product Purpose

Animemory is a free anime guide: what's airing in Japan this week, what's coming soon, every anime on MyAnimeList, official trailers and where to watch, and a personal watchlist. Success is a visitor finding the show they wanted (by browsing or by describing it) and coming back to track it.

## Positioning

"Can't remember the name?": describe an anime in plain words (English or Spanish) and get its name, through keyword matching for everyone and optional AI suggestions with the visitor's own Claude key. Neighbouring trackers search by title only.

## Operating Context

- Data comes live from Jikan (MyAnimeList), AniList and Kitsu in the visitor's browser. There is no server and no account.
- The watchlist (status, progress, score, notes) lives in the visitor's browser and can be exported and imported as a file.
- Broadcast schedules are Japan time (JST); countdowns use the visitor's own clock.
- Animemory never hosts or links to unofficial video. "Where to watch" lists official services only.

## Capabilities and Constraints

- Static site: index.html, styles.css, app.js, plus a bundled browser module for AI (vendor/claude-identify.js). Any static host works.
- AI suggestions are billed to the visitor's own Anthropic key, which never leaves their browser except to go to Anthropic.
- Adult titles are filtered out.
- Must work on phones (touch targets 44px), with keyboard and screen readers, and under reduced motion.

## Brand Commitments

- Name: Animemory (renamed from Ianime before launch: that name is used by a pirate streaming site). Wordmark: "ANIMEMORY" in heavy wide capitals, "MEMORY" in red.
- The owner's reference: hianime's home page (spotlight and numbered trending row), in red. Dark theme with a red accent.
- Visual direction chosen by the owner: "Eyecatch" (TV-anime title cards: flat crimson/wine fields on warm black, heavy type, outlined rank numerals, a title-card wipe). Later refined at the owner's request: display font changed to Bricolage Grotesque in sentence case, palette changed to deep crimson, warm black and soft gold (gold only for scores and "now").
