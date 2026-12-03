# Animemory (anime discovery page)

A complete anime discovery site: spotlight, trending, the weekly Japan broadcast schedule, a Coming soon
tab in AniList's style, the full MyAnimeList catalog (A–Z, genres, years, season archive back to 1917),
and a personal watchlist with progress, scores, notes, export and import.

**Every show's detail view has:** trailer, where to watch (official services), summary and recap links,
related seasons, recommendations, and tabs for episodes (filler and recap marked), characters with
Japanese, Spanish and English voice actors, opening and ending songs, and official pictures.

**Right picture for every anime:** posters come from MyAnimeList; if one is missing, broken or MyAnimeList's
"no image" placeholder, the page uses the AniList cover for the same show, and only if both are missing
shows a clean title card.

**"Can't remember the name?" bar:** describe what you remember (English or Spanish). It always searches
by genres, tags, decade, format, character names and title words, for free, for everyone.

**AI suggestions are independent of the site owner.** Any visitor can add their own Anthropic API key in the
bar's "AI suggestions" panel. The key stays in that visitor's browser, requests go straight from their
browser to Anthropic, and they're billed to that visitor's key. The site has no server, no shared key,
and no cost for the owner.

## Files

- `index.html`, `styles.css`, `app.js` — the site (no build step). Data from [Jikan](https://jikan.moe) (MyAnimeList) and [AniList](https://anilist.co).
- `ai/identify.ts` — the AI search source (Claude, visitor's own key).
- `vendor/claude-identify.js` — the bundled AI search; only downloaded when a visitor uses AI.
- `package.json` — `npm install && npm run build:ai` rebuilds the bundle after changing `ai/identify.ts`.

## Publish

Any static host works: GitHub Pages, Netlify, Vercel, Cloudflare Pages. No environment variables or keys are needed.
The AI panel needs the page served over http(s); opening `index.html` straight from disk disables only that panel.
