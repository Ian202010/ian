# Ianime (anime discovery page)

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
by genres, tags, decade, format, character names and title words. If the AI function below is set up,
Claude also suggests matches with a short reason for each.

## Files

- `index.html`, `styles.css`, `app.js` — the site (no build step). Data from [Jikan](https://jikan.moe) (MyAnimeList) and [AniList](https://anilist.co).
- `netlify/functions/identify.mts` — optional AI search (`/api/identify`), runs on Netlify so your API key stays private.
- `netlify.toml`, `package.json` — Netlify settings and the function's dependencies.

## Publish

1. On [Netlify](https://app.netlify.com), add a new site from this GitHub repo. Set **Base directory** to `anime-site`.
2. Optional, for AI search: in **Site configuration → Environment variables**, add `ANTHROPIC_API_KEY`
   with a key from [console.anthropic.com](https://console.anthropic.com). Each search costs a fraction of a cent;
   set a monthly spend limit in the Anthropic Console. Without a key the bar still works with keyword search.

Opening `index.html` directly, or hosting on GitHub Pages, works too; only the AI suggestions need Netlify.
