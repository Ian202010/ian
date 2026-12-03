// Animemory — anime discovery page.
// Data: Jikan (https://jikan.moe, MyAnimeList data) for the catalog and details,
// AniList (https://anilist.co/graphiql) for trending, exact episode countdowns, banners and extra trailers.
// Endpoints and parameters checked against Jikan's OpenAPI spec (jikan-me/jikan-rest).
const API = "https://api.jikan.moe/v4";
const ANILIST = "https://graphql.anilist.co";
const WL_KEY = "animemory.watchlist.v1";
// Carry over lists saved under the site's earlier name.
try { const old = localStorage.getItem("ianime.watchlist.v1"); if (old && !localStorage.getItem(WL_KEY)) localStorage.setItem(WL_KEY, old); } catch {}

const DAYS = [
  ["monday", "Mon", "月"], ["tuesday", "Tue", "火"], ["wednesday", "Wed", "水"],
  ["thursday", "Thu", "木"], ["friday", "Fri", "金"], ["saturday", "Sat", "土"],
  ["sunday", "Sun", "日"],
];

// `continuing` keeps long-running shows (One Piece etc.) in season lists, like MyAnimeList does.
const VIEWS = {
  season:   (p) => `${API}/seasons/now?sfw&continuing&limit=24&page=${p}`,
  top:      (p) => `${API}/top/anime?sfw&limit=24&page=${p}`,
  popular:  (p) => `${API}/top/anime?sfw&filter=bypopularity&limit=24&page=${p}`,
  search:   (p, q) => `${API}/anime?q=${encodeURIComponent(q)}&sfw&order_by=members&sort=desc&limit=24&page=${p}`,
  catalog:  (p) => `${API}/anime?${catalogParams()}&limit=24&page=${p}`,
  archive:  (p) => `${API}/seasons/${state.archive.year}/${state.archive.season}?sfw&continuing&limit=24&page=${p}${state.archive.type ? `&filter=${state.archive.type}` : ""}`,
};

const $ = (id) => document.getElementById(id);
const els = {
  days: $("days"), strip: $("strip"), dayLabel: $("onair-day"),
  tabs: $("tabs"), grid: $("grid"), status: $("status"), more: $("more"),
  wlCount: $("wl-count"), dialog: $("detail"), dBody: $("d-body"),
  form: $("search-form"), input: $("search-input"),
  wlBadge: $("wl-badge"),
  spot: $("spot-row"), trend: $("trend-row"), menu: $("menu"), tracker: $("tracker"),
  soon: $("soon"), soonList: $("soon-list"), soonMore: $("soon-more"),
};

const state = {
  view: "season", page: 1, query: "", req: 0, detailReq: 0, cache: new Map(), autoplay: false,
  catalog: { type: "", status: "", genre: "", letter: "", order: "members", year: "" },
  archive: { year: 0, season: "", type: "" },
};
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Ids are MyAnimeList numbers, or "ani-123" for AniList-only entries (often brand-new announcements).
const idOf = (v) => (/^\d+$/.test(String(v)) ? +v : String(v));

/* ---------- Jikan, with a polite queue (about 3 requests/second allowed) ---------- */
let queue = Promise.resolve();
const inflight = new Map(); // one request per address, even if asked for twice
function api(url, tries = 3) {
  if (state.cache.has(url)) return Promise.resolve(state.cache.get(url));
  if (inflight.has(url)) return inflight.get(url);
  const run = async () => {
    for (let i = 0; i < tries; i++) {
      const res = await fetch(url).catch(() => null);
      if (res && res.ok) {
        const json = await res.json();
        state.cache.set(url, json);
        return json;
      }
      if (res && res.status !== 429 && res.status < 500) throw new Error(`HTTP ${res.status}`);
      await wait(1000 * (i + 1));
    }
    throw new Error("The anime database didn't respond");
  };
  const p = queue.then(run);
  queue = p.catch(() => {}).then(() => wait(400));
  inflight.set(url, p);
  p.catch(() => {}).finally(() => inflight.delete(url));
  return p;
}

/* ---------- AniList GraphQL, with its own queue (about 30 requests/minute allowed) ---------- */
const MEDIA_FIELDS = `id idMal siteUrl isAdult format episodes genres averageScore popularity status
  title { romaji english } coverImage { extraLarge large color } bannerImage
  startDate { year month day } season seasonYear description(asHtml: false)
  trailer { id site } nextAiringEpisode { airingAt episode }
  studios(isMain: true) { nodes { name } } countryOfOrigin`;
let aniQueue = Promise.resolve();
const aniCache = new Map();
function anilist(query, variables = {}) {
  const key = query + JSON.stringify(variables);
  if (aniCache.has(key)) return Promise.resolve(aniCache.get(key));
  const run = async () => {
    for (let i = 0; i < 2; i++) { // one quick retry, then the page falls back to MyAnimeList data
      const res = await fetch(ANILIST, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ query, variables }),
      }).catch(() => null);
      if (res && res.ok) {
        const json = await res.json();
        if (json.errors?.length) throw new Error(json.errors[0].message);
        aniCache.set(key, json.data);
        return json.data;
      }
      if (res && res.status !== 429 && res.status < 500) throw new Error(`HTTP ${res.status}`);
      if (i === 0) await wait(1200);
    }
    throw new Error("AniList didn't respond");
  };
  const p = aniQueue.then(run);
  aniQueue = p.catch(() => {}).then(() => wait(700));
  return p;
}
const FORMAT = { TV: "TV", TV_SHORT: "TV short", MOVIE: "Movie", SPECIAL: "Special", OVA: "OVA", ONA: "ONA", MUSIC: "Music" };
const stripTags = (h) => (h || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/\n{3,}/g, "\n\n").trim();
function trailerFromAni(t) {
  if (!t?.id) return null;
  if (t.site === "youtube") return { youtube_id: t.id };
  if (t.site === "dailymotion") return { dailymotion_id: t.id };
  return null;
}
// Turn an AniList entry into the same shape as a Jikan entry so the whole page can use it.
function fromAni(m) {
  const id = m.idMal || `ani-${m.id}`;
  const a = {
    mal_id: id, ani_id: m.id, title: m.title?.romaji, title_english: m.title?.english,
    images: { webp: { large_image_url: m.coverImage?.extraLarge || m.coverImage?.large } },
    banner: m.bannerImage, color: m.coverImage?.color,
    score: m.averageScore ? m.averageScore / 10 : null, episodes: m.episodes,
    type: FORMAT[m.format] || m.format, year: m.seasonYear || m.startDate?.year,
    season: m.season ? m.season.toLowerCase() : null,
    synopsis: stripTags(m.description), genres: (m.genres || []).map((name) => ({ name })),
    studios: (m.studios?.nodes || []).map((s) => ({ name: s.name })),
    trailer: trailerFromAni(m.trailer), next: m.nextAiringEpisode, startDate: m.startDate,
    status: { RELEASING: "Currently Airing", NOT_YET_RELEASED: "Not yet aired", FINISHED: "Finished Airing", HIATUS: "On hiatus" }[m.status] || "",
    url: m.siteUrl, popularity: m.popularity, origin: m.countryOfOrigin,
  };
  if (!state.cache.has(`anime:${id}`)) state.cache.set(`anime:${id}`, a);
  return a;
}

/* ---------- Small shared UI pieces: icons, toast, retry, roving tabs, edge fades ---------- */
const ICON = {
  save: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>`,
  saved: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" fill="currentColor"/></svg>`,
  prev: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>`,
  next: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>`,
};
let toastTimer = null;
// A short message at the bottom of the screen, with an optional action (Undo, Open list).
function toast(message, action, label = "Undo") {
  const t = $("toast");
  t.innerHTML = `<span>${esc(message)}</span>${action ? `<button type="button">${esc(label)}</button>` : ""}`;
  t.hidden = false;
  if (action) t.querySelector("button").addEventListener("click", () => { t.hidden = true; action(); });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, action ? 8000 : 4000);
}
// Plain-language failure with a Retry button; the technical reason goes to the console only.
function failure(el, message, retry, err) {
  if (err) console.warn(message, err);
  el.innerHTML = `<p class="fail">${esc(message)} <button type="button" class="btn btn-ghost btn-sm">Try again</button></p>`;
  el.querySelector("button").addEventListener("click", retry);
}
// In a tab list only the selected tab is a Tab stop; arrow keys move between tabs.
function rove(list) {
  if (!list) return;
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const current = tabs.find((t) => t.getAttribute("aria-selected") === "true");
  tabs.forEach((t) => { t.tabIndex = t === current || (!current && t === tabs[0]) ? 0 : -1; });
}
// Rows that scroll sideways fade at the edge while there is more to see.
function edgeFade(el) {
  if (!el) return;
  const update = () => {
    el.classList.toggle("fade-r", el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    el.classList.toggle("fade-l", el.scrollLeft > 4);
  };
  el.addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  new MutationObserver(update).observe(el, { childList: true });
  update();
}

/* ---------- Watchlist (localStorage) with progress, score and notes ---------- */
// Watchlist entries come from this browser or from imported files, so every field is checked
// and given a safe type before it can reach the page (a crafted file must not inject code).
const WL_LISTS = ["watching", "plan", "paused", "done", "dropped"];
function cleanEntry(key, v) {
  if (!v || typeof v !== "object") return null;
  const id = String(v.mal_id ?? key);
  if (!/^(\d{1,9}|ani-\d{1,9})$/.test(id) || String(key) !== id) return null;
  const text = (t, n) => (typeof t === "string" ? t.slice(0, n) : "");
  const num = (x, max) => { const n = Number(x); return x !== null && x !== "" && Number.isFinite(n) && n >= 0 && n <= max ? n : null; };
  const title = text(v.title, 300).trim();
  if (!title) return null;
  const episodes = num(v.episodes, 100000);
  const myScore = num(v.myScore, 10);
  return {
    mal_id: idOf(id), title,
    image: typeof v.image === "string" && /^https:\/\//.test(v.image) ? v.image.slice(0, 500) : "",
    score: num(v.score, 10), episodes: episodes === null ? null : Math.floor(episodes),
    type: text(v.type, 30), year: num(v.year, 3000),
    list: WL_LISTS.includes(v.list) ? v.list : "plan",
    progress: Math.floor(num(v.progress, 100000) || 0),
    myScore: myScore >= 1 ? String(Math.round(myScore)) : "",
    notes: text(v.notes, 500), added: num(v.added, 1e14) || Date.now(), minutes: num(v.minutes, 600),
  };
}
function cleanWatchlist(obj) {
  const out = {};
  if (!obj || typeof obj !== "object") return out;
  for (const [k, v] of Object.entries(obj)) {
    const e = cleanEntry(k, v);
    if (e) out[String(e.mal_id)] = e;
  }
  return out;
}
function loadWL() {
  try { return cleanWatchlist(JSON.parse(localStorage.getItem(WL_KEY))); } catch { return {}; }
}
let watchlist = loadWL();
function saveWL() {
  try { localStorage.setItem(WL_KEY, JSON.stringify(watchlist)); } catch {}
  const n = Object.keys(watchlist).length;
  els.wlCount.textContent = n;
  els.wlCount.hidden = n === 0;
  els.wlBadge.textContent = n;
  els.wlBadge.hidden = n === 0;
  const exp = document.getElementById("wl-export");
  if (exp) exp.disabled = n === 0;
}
// "24 min per ep" / "1 hr 45 min" -> minutes; null when unknown
function minutesOf(a) {
  const d = String(a.duration || "");
  const h = +(d.match(/(\d+)\s*hr/)?.[1] || 0), m = +(d.match(/(\d+)\s*min/)?.[1] || 0);
  return h * 60 + m || null;
}
function slim(a) {
  return { mal_id: a.mal_id, title: displayTitle(a), image: poster(a), score: a.score, minutes: minutesOf(a),
    episodes: a.episodes, type: a.type, year: a.year, list: "plan", progress: 0, myScore: "", notes: "",
    added: Date.now() };
}
function refreshSaved(id) {
  document.querySelectorAll(".save").forEach((b) => { if (b.dataset.id === String(id)) setSaveBtn(b); });
  if (state.view === "watchlist") renderWatchlist();
  if (els.dialog.open && state.detailShown && String(state.detailShown.a.mal_id) === String(id)) {
    renderDetail(state.detailShown.a, state.detailShown.partial);
  }
}
function toggleSave(a) {
  const id = a.mal_id;
  const removed = watchlist[id];
  if (removed) {
    // Removing keeps the entry for a few seconds, so progress, score and notes can come back.
    delete watchlist[id];
    saveWL();
    refreshSaved(id);
    toast(`Removed “${removed.title}” from your watchlist`, () => { watchlist[id] = removed; saveWL(); refreshSaved(id); });
  } else {
    watchlist[id] = slim(a);
    saveWL();
    refreshSaved(id);
    toast(`Saved “${displayTitle(a)}” to your watchlist`, () => {
      if (els.dialog.open) els.dialog.close();
      state.query = ""; setView("watchlist");
      $("browse").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }, "Open list");
  }
}
function setSaveBtn(btn) {
  const on = !!watchlist[btn.dataset.id];
  btn.setAttribute("aria-pressed", on);
  btn.innerHTML = on ? ICON.saved : ICON.save;
  btn.title = on ? "Saved. Click to remove" : "Save to watchlist";
  btn.setAttribute("aria-label", `${on ? "Remove from" : "Save to"} watchlist: ${btn.dataset.title}`);
}
function saveFromButton(btn) {
  const a = state.cache.get(`anime:${idOf(btn.dataset.id)}`) || watchlist[btn.dataset.id];
  if (a) toggleSave(a);
}

/* ---------- Helpers ---------- */
const displayTitle = (a) => a.title_english || a.title;
// MyAnimeList serves a "?" picture or a site icon when a show has no art; treat those as missing.
const PLACEHOLDER_RE = /questionmark|qm_50|apple-touch-icon|\/na(_series)?\.(gif|png|jpe?g)|\/default\.(jpg|png)$/i;
function imgSources(a) {
  const i = a.images || {};
  const list = [a.image, i.webp?.large_image_url, i.jpg?.large_image_url, i.webp?.image_url, i.jpg?.image_url, i.jpg?.small_image_url];
  return [...new Set(list.filter((u) => u && !PLACEHOLDER_RE.test(u)))];
}
const poster = (a) => imgSources(a)[0] || "";
// Every picture carries its backups; the image error handler below walks through them.
function imgAttrs(a, title = displayTitle(a), first = null) {
  const sources = imgSources(a);
  if (first) sources.unshift(first);
  const [src, ...rest] = sources;
  const mal = typeof a.mal_id === "number" ? a.mal_id : "";
  return `decoding="async" src="${esc(src || placeholderImg(title))}" data-alt-src="${esc(rest.join(" "))}" data-mal="${mal}" data-title="${esc(title)}"${src ? "" : ' data-need-cover="1"'}`;
}
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = (u) => (typeof u === "string" && /^https?:\/\//i.test(u) ? u : "#");
const cap = (w) => (w ? w[0].toUpperCase() + w.slice(1) : "");
const fmtScore = (a) => (a.score ? a.score.toFixed(a.ani_id ? 1 : 2) : "");
function metaLine(a) {
  return [a.type, a.episodes ? `${a.episodes} ep` : null, a.year].filter(Boolean).join(", ");
}
function uniq(list) {
  const seen = new Set();
  return list.filter((a) => !seen.has(a.mal_id) && seen.add(a.mal_id));
}
// Jikan's trailer.youtube_id is sometimes empty while the embed URL still holds the video id.
function youtubeId(t) {
  if (!t) return null;
  return t.youtube_id
    || (t.embed_url || "").match(/embed\/([\w-]{11})/)?.[1]
    || (t.url || "").match(/[?&]v=([\w-]{11})/)?.[1]
    || null;
}
const hasTrailer = (a) => !!(youtubeId(a.trailer) || a.trailer?.dailymotion_id);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
// AniList-style countdown text
function until(at) {
  const s = at - Date.now() / 1000;
  if (s <= 0) return "now";
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  if (d) return `${plural(d, "day")}, ${plural(h, "hour")}`;
  if (h) return `${h}h ${m}m`;
  return `${Math.max(m, 1)}m`;
}
function tick() {
  document.querySelectorAll("[data-at]").forEach((el) => {
    const at = +el.dataset.at;
    el.textContent = at * 1000 <= Date.now() ? (el.dataset.past || "now") : until(at);
  });
}
setInterval(tick, 30000);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/* ---------- On air strip (Japan broadcast schedule) ---------- */
function jstDayIndex() {
  const jst = new Date(Date.now() + 9 * 3600e3);
  return (jst.getUTCDay() + 6) % 7; // Monday = 0
}
// This week's broadcast moment (unix seconds) for a JST weekday + "HH:MM".
function broadcastAt(dayIdx, time) {
  const [h, m] = time.split(":").map(Number);
  const jst = new Date(Date.now() + 9 * 3600e3);
  const todayIdx = (jst.getUTCDay() + 6) % 7;
  return (Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate() + (dayIdx - todayIdx), h, m) - 9 * 3600e3) / 1000;
}
function buildDays() {
  const today = jstDayIndex();
  els.days.innerHTML = DAYS.map(([key, en, jp], i) =>
    `<button role="tab" data-day="${key}" aria-selected="${i === today}">${en}<span class="jp" aria-hidden="true">${jp}</span></button>`
  ).join("");
  els.days.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-day]");
    if (b) selectDay(b.dataset.day);
  });
  selectDay(DAYS[today][0]);
}
async function selectDay(key) {
  els.days.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.day === key));
  const idx = DAYS.findIndex((d) => d[0] === key);
  const dayName = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][idx];
  els.dayLabel.textContent = idx === jstDayIndex() ? "today" : dayName;
  rove(els.days);
  els.strip.innerHTML = `<p class="empty">Loading the ${key} schedule…</p>`;
  try {
    // A busy day can have more than 25 shows (the API's page size), so read every page.
    // `kids` includes children's shows, which the schedule hides by default.
    let all = [], page = 1, json;
    do {
      json = await api(`${API}/schedules?filter=${key}&sfw&kids=true&limit=25&page=${page}`);
      all = all.concat(json.data);
      page += 1;
    } while (json.pagination?.has_next_page && page <= 6);
    if (!els.days.querySelector(`[data-day="${key}"][aria-selected="true"]`)) return; // user picked another day
    const shows = uniq(all)
      .sort((a, b) => (a.broadcast?.time || "99").localeCompare(b.broadcast?.time || "99"));
    if (!shows.length) { els.strip.innerHTML = `<p class="empty">Nothing is scheduled for this day.</p>`; return; }
    const now = Date.now() / 1000;
    els.strip.innerHTML = shows.map((a) => {
      const t = a.broadcast?.time;
      const at = t ? broadcastAt(idx, t) : null;
      const local = at ? new Date(at * 1000).toLocaleTimeString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" }) : "";
      const cd = at && at > now
        ? `<span class="cd" title="${esc(local)} your time">in <span data-at="${at}" data-past="airing">${until(at)}</span></span>`
        : at && now - at < 86400 ? `<span class="cd done">Aired</span>` : "";
      return `
      <button class="slot" data-id="${a.mal_id}">
        <span class="time">${esc(t || "TBA")}</span>${cd}
        <img ${imgAttrs(a)} alt="" loading="lazy">
        <span class="name">${esc(displayTitle(a))}</span>
      </button>`;
    }).join("");
    shows.forEach((a) => state.cache.set(`anime:${a.mal_id}`, a));
  } catch (err) {
    failure(els.strip, "The broadcast schedule didn't load.", () => selectDay(key), err);
  }
}
els.strip.addEventListener("click", (e) => {
  const s = e.target.closest(".slot");
  if (s) openDetail(idOf(s.dataset.id));
});

/* ---------- Browse grid ---------- */
function cardHTML(a) {
  return `
    <article class="card">
      <button class="card-open" data-id="${esc(a.mal_id)}" title="${esc(displayTitle(a))}">
        <div class="poster">
          <img ${imgAttrs(a)} alt="" loading="lazy">
          ${a.score ? `<span class="score" aria-label="Score ${fmtScore(a)}">★ ${fmtScore(a)}</span>` : ""}
        </div>
        <h3>${esc(displayTitle(a))}</h3>
        <p class="meta">${esc(a.metaOverride || metaLine(a))}</p>
      </button>
      <button class="save" data-id="${esc(a.mal_id)}" data-title="${esc(displayTitle(a))}"></button>
    </article>`;
}
function skeletons(n = 12) {
  return Array.from({ length: n }, () => `<div class="card skeleton" aria-hidden="true"><div class="poster"><div></div></div><div class="bar"></div></div>`).join("");
}
function appendCards(list, cache = true) {
  els.grid.insertAdjacentHTML("beforeend", list.map(cardHTML).join(""));
  els.grid.querySelectorAll(".save:not([aria-pressed])").forEach(setSaveBtn);
  if (cache) list.forEach((a) => state.cache.set(`anime:${a.mal_id}`, a));
}

async function loadView(reset = true) {
  const v = state.view;
  $("catalog-filters").hidden = v !== "catalog";
  $("archive-filters").hidden = v !== "archive";
  $("wl-tools").hidden = v !== "watchlist";
  els.soon.hidden = v !== "soon";
  els.tracker.hidden = v !== "watchlist";
  els.grid.hidden = v === "soon" || v === "watchlist";
  $("gems-filters").hidden = v !== "gems";
  if (v === "gems") return loadGems(reset);
  if (v === "soon") {
    state.req++;
    els.more.hidden = true;
    els.status.textContent = "";
    return loadSoon(true);
  }
  if (v === "watchlist") { state.req++; return renderWatchlist(); }
  const req = ++state.req; // newer requests win; older responses are ignored
  if (reset) { state.page = 1; els.grid.innerHTML = skeletons(); }
  els.grid.setAttribute("aria-busy", "true");
  els.more.hidden = true;
  els.more.disabled = true;
  els.status.textContent = v === "search" ? `Searching for “${state.query}”…` : "";
  try {
    const json = await api(VIEWS[v](state.page, state.query));
    if (req !== state.req) return;
    if (reset) els.grid.innerHTML = "";
    const shown = new Set([...els.grid.querySelectorAll(".card-open")].map((b) => idOf(b.dataset.id)));
    const list = uniq(json.data).filter((a) => !shown.has(a.mal_id));
    if (!list.length && reset) {
      els.grid.innerHTML = v === "search"
        ? `<div class="empty-state"><h3>No matches</h3><p>Nothing found for “${esc(state.query)}”. Try the Japanese title, a shorter word, or browse All anime.</p></div>`
        : `<div class="empty-state"><h3>Nothing here</h3><p>No anime match these filters. Remove a filter to see more.</p></div>`;
    } else appendCards(list);
    const total = json.pagination?.items?.total;
    const count = total != null ? `${total.toLocaleString()} anime` : "";
    if (v === "search") {
      els.status.innerHTML = `<span class="search-chip">Results for “${esc(state.query)}”${count ? `: ${esc(count)}` : ""}
        <button type="button" id="clear-search" aria-label="Clear search">${ICON.prev.replace('m15 5-7 7 7 7', 'M6 6l12 12M18 6 6 18')}</button></span>`;
      $("clear-search").addEventListener("click", clearSearch);
    }
    else if (v === "catalog" && state.catalog.producer) {
      els.status.innerHTML = `<span class="search-chip">Anime by ${esc(state.catalog.producerName)}${count ? `: ${esc(count)}` : ""}
        <button type="button" id="clear-studio" aria-label="Show all studios">${ICON.prev.replace('m15 5-7 7 7 7', 'M6 6l12 12M18 6 6 18')}</button></span>`;
      $("clear-studio").addEventListener("click", () => { state.catalog.producer = ""; state.catalog.producerName = ""; loadView(true); });
    }
    else if (v === "catalog") els.status.textContent = count ? `${count} match` : "";
    else if (v === "archive") els.status.textContent = `${cap(state.archive.season)} ${state.archive.year}${count ? `: ${count}` : ""}`;
    els.more.hidden = !json.pagination?.has_next_page;
  } catch (err) {
    if (req !== state.req) return;
    if (reset) els.grid.innerHTML = "";
    failure(els.status, "The anime database didn't answer.", () => loadView(reset), err);
  } finally {
    if (req === state.req) { els.more.disabled = false; els.grid.removeAttribute("aria-busy"); }
  }
}

const listLabel = (l) => ({ plan: "Plan to watch", watching: "Watching", done: "Finished", paused: "Paused", dropped: "Dropped" }[l] || "Plan to watch");
const LISTS = WL_LISTS;
/* ---------- My watchlist as a tracker: stats, Up next, lists by status ---------- */
const Q_AIRING = `query ($ids: [Int]) { Page(perPage: 50) { media(idMal_in: $ids, type: ANIME) { idMal status episodes nextAiringEpisode { airingAt episode } } } }`;
const airing = { data: new Map(), fetched: 0, loading: false };
// Live "next episode" info for shows being watched or planned, at most every 10 minutes.
async function loadAiring() {
  if (airing.loading || Date.now() - airing.fetched < 600000) return;
  const ids = Object.values(watchlist).filter((w) => typeof w.mal_id === "number" && ["watching", "plan", "paused"].includes(w.list)).map((w) => w.mal_id);
  if (!ids.length) return;
  airing.loading = true;
  try {
    for (let i = 0; i < ids.length; i += 50) {
      const d = await anilist(Q_AIRING, { ids: ids.slice(i, i + 50) });
      for (const m of d.Page.media) airing.data.set(m.idMal, m);
    }
    airing.fetched = Date.now();
    if (state.view === "watchlist") renderTracker();
  } catch {} finally { airing.loading = false; }
}
function totalOf(w) {
  return w.episodes || airing.data.get(w.mal_id)?.episodes || null;
}
// How many episodes are out right now (null when unknown).
function airedOf(w) {
  const m = airing.data.get(w.mal_id);
  if (!m) return null;
  if (m.nextAiringEpisode) return m.nextAiringEpisode.episode - 1;
  if (m.status === "FINISHED") return m.episodes || totalOf(w);
  return null;
}
function bar(w) {
  const total = totalOf(w);
  const pct = total ? Math.min(100, Math.round(((w.progress || 0) / total) * 100)) : 0;
  return `<span class="bar" role="img" aria-label="${w.progress || 0} of ${total || "?"} episodes watched"><i style="width:${pct}%"></i></span>`;
}
function plusOne(w) {
  const total = totalOf(w);
  if (total && (w.progress || 0) >= total) return "";
  return `<button type="button" class="btn btn-ghost btn-sm plus" data-plus="${esc(w.mal_id)}" aria-label="Mark episode ${(w.progress || 0) + 1} of ${esc(w.title)} watched">+1</button>`;
}
function upNextLine(w) {
  const p = w.progress || 0, total = totalOf(w), aired = airedOf(w), m = airing.data.get(w.mal_id);
  if (aired != null && aired > p) {
    const n = aired - p;
    return `<b class="ready">${n === 1 ? "Episode " + (p + 1) + " is out" : `${n} episodes ready`}</b>`;
  }
  if (m?.nextAiringEpisode && m.nextAiringEpisode.episode === p + 1) {
    return `Ep ${p + 1} airs in <b data-at="${m.nextAiringEpisode.airingAt}" data-past="now">${until(m.nextAiringEpisode.airingAt)}</b>`;
  }
  if (total) return `${total - p} of ${total} left`;
  return `Next: episode ${p + 1}`;
}
function trackerStats() {
  const items = Object.values(watchlist);
  const eps = items.reduce((n, w) => n + (w.progress || 0), 0);
  const mins = items.reduce((n, w) => n + (w.progress || 0) * (w.minutes || 24), 0);
  const scored = items.filter((w) => w.myScore);
  const mean = scored.length ? (scored.reduce((n, w) => n + +w.myScore, 0) / scored.length).toFixed(1) : "–";
  const guess = items.some((w) => w.progress && !w.minutes);
  return [
    [items.length, "shows saved"],
    [eps.toLocaleString(), "episodes watched"],
    [`${guess ? "about " : ""}${(mins / 60).toFixed(mins >= 600 ? 0 : 1)}`, "hours watched"],
    [items.filter((w) => w.list === "done").length, "finished"],
    [mean, "your average score"],
  ];
}
function renderTracker() {
  const items = Object.values(watchlist);
  els.more.hidden = true;
  els.status.textContent = "";
  if (!items.length) {
    els.tracker.innerHTML = `<div class="empty-state"><h3>Your watchlist is empty</h3>
      <p>Save shows with the bookmark on any poster. Here you'll see what to watch next, when new episodes air, and your progress.</p>
      <div class="empty-actions"><button type="button" class="btn btn-red btn-sm" data-go-view="season">Browse this season</button>
      <button type="button" class="btn btn-ghost btn-sm" data-go-find>Find an anime</button></div></div>`;
    return;
  }
  loadAiring();
  const watching = items.filter((w) => w.list === "watching").sort((a, b) => {
    const ready = (w) => { const x = airedOf(w); return x != null && x > (w.progress || 0) ? 0 : 1; };
    const next = (w) => airing.data.get(w.mal_id)?.nextAiringEpisode?.airingAt || Infinity;
    return ready(a) - ready(b) || next(a) - next(b) || (b.added || 0) - (a.added || 0);
  });
  const groups = [["plan", "Plan to watch", true], ["paused", "Paused", true], ["done", "Finished", false], ["dropped", "Dropped", false]];
  const row = (w) => `
    <li class="t-row">
      <button class="t-open" data-open-id="${esc(w.mal_id)}" aria-label="Open ${esc(w.title)}"><img ${imgAttrs(w, w.title)} alt="" loading="lazy"></button>
      <div class="t-main">
        <button class="t-title" data-open-id="${esc(w.mal_id)}">${esc(w.title)}</button>
        <span class="t-meta">${esc([w.type, totalOf(w) ? `${w.progress || 0} of ${totalOf(w)} watched` : w.progress ? `${w.progress} watched` : null, w.myScore ? `your score ${w.myScore}` : null].filter(Boolean).join(", "))}</span>
        ${bar(w)}
      </div>
      ${w.list === "done" || w.list === "dropped" ? "" : plusOne(w)}
    </li>`;
  els.tracker.innerHTML = `
    <p class="stats" aria-label="Your watching stats">${trackerStats().map(([n, l]) => `<span><b>${esc(n)}</b> ${esc(l)}</span>`).join("")}</p>
    <section class="t-group" aria-labelledby="t-next">
      <h3 id="t-next">Up next <span class="count">${watching.length}</span></h3>
      ${watching.length ? `<ul class="next-grid${watching.length > 8 && !state.showAllNext ? " is-capped" : ""}">${watching.map((w) => `
        <li class="next-card">
          <button class="t-open" data-open-id="${esc(w.mal_id)}" aria-label="Open ${esc(w.title)}"><img ${imgAttrs(w, w.title)} alt="" loading="lazy"></button>
          <div class="t-main">
            <button class="t-title" data-open-id="${esc(w.mal_id)}">${esc(w.title)}</button>
            <span class="t-when">${upNextLine(w)}</span>
            ${bar(w)}
            <span class="t-meta">Watched ${w.progress || 0}${totalOf(w) ? ` of ${totalOf(w)}` : ""}</span>
          </div>
          ${plusOne(w)}
        </li>`).join("")}</ul>
        ${watching.length > 8 && !state.showAllNext ? `<div class="more-wrap"><button type="button" class="btn btn-ghost btn-sm" data-show-all-next>Show all ${watching.length}</button></div>` : ""}`
        : `<p class="note">Nothing in progress. Press +1 on a show below, or set a show to Watching in its details, and it moves here.</p>`}
    </section>
    ${groups.map(([key, label, open]) => {
      const list = items.filter((w) => w.list === key).sort((a, b) => (b.added || 0) - (a.added || 0));
      if (!list.length) return "";
      return `<details class="t-group"${open ? " open" : ""}><summary><h3>${label} <span class="count">${list.length}</span></h3></summary>
        <ul class="t-list">${list.map(row).join("")}</ul></details>`;
    }).join("")}`;
  tick();
}
function renderWatchlist() { renderTracker(); }
// +1: next episode watched; moves Plan to Watching, and to Finished on the last episode.
function bump(id) {
  const w = watchlist[id];
  if (!w) return;
  const before = { ...w };
  const total = totalOf(w);
  w.progress = Math.min(total || Infinity, (w.progress || 0) + 1);
  if (w.list === "plan" || w.list === "paused") w.list = "watching";
  if (total && w.progress >= total) w.list = "done";
  saveWL();
  renderTracker();
  toast(w.list === "done" ? `Finished “${w.title}”` : `Watched episode ${w.progress} of “${w.title}”`, () => {
    watchlist[id] = before; saveWL(); renderTracker();
  });
}
els.tracker.addEventListener("click", (e) => {
  const plus = e.target.closest("[data-plus]");
  if (plus) return bump(plus.dataset.plus);
  if (e.target.closest("[data-show-all-next]")) { state.showAllNext = true; return renderTracker(); }
  const open = e.target.closest("[data-open-id]");
  if (open) return openDetail(idOf(open.dataset.openId));
  const go = e.target.closest("[data-go-view]");
  if (go) return setView(go.dataset.goView);
  if (e.target.closest("[data-go-find]")) { $("find").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); $("mem-input").focus({ preventScroll: true }); }
});

const BROWSE_SUB = {
  season: "Everything airing in Japan this season",
  top: "The highest-scored anime of all time on MyAnimeList",
  popular: "The anime the most people have on their lists",
  gems: "Well-loved shows that fewer people have found",
  soon: "Premieres, this week's episodes and the most-awaited shows",
  catalog: "Every anime on MyAnimeList, A to Z, with filters",
  archive: "Any season, all the way back to 1917",
  watchlist: "What you're watching, what's next, and everything you saved",
  search: "Titles that match what you typed",
};
function setView(view) {
  if (view !== "search") state.lastView = view;
  state.view = view;
  els.tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.view === view));
  rove(els.tabs);
  const active = els.tabs.querySelector('[aria-selected="true"]');
  $("browse-title").textContent = view === "search" ? "Search results" : active ? active.firstChild.textContent.trim() : "Browse";
  $("browse-sub").textContent = BROWSE_SUB[view] || "";
  active?.scrollIntoView({ block: "nearest", inline: "nearest" });
  if (view === "catalog") loadGenres();
  loadView(true);
}
function clearSearch() {
  els.input.value = "";
  state.query = "";
  setView(state.lastView || "season");
  els.input.focus();
}
els.tabs.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-view]");
  if (!b) return;
  if (b.getAttribute("aria-selected") !== "true") eyecatch($("browse"), b.firstChild.textContent.trim());
  state.query = ""; setView(b.dataset.view);
});
// The site's signature: a red title card sweeps across, like an anime eyecatch, then reveals what's next.
function eyecatch(el, text) {
  if (reduceMotion || !el) return;
  el.classList.remove("is-wiping");
  el.dataset.wipe = String(text || "").slice(0, 90);
  if (el.id === "browse") el.style.setProperty("--wipe-top", `${els.tabs.offsetTop + els.tabs.offsetHeight + 8}px`);
  void el.offsetWidth; // restart the animation
  el.classList.add("is-wiping");
  clearTimeout(el._wipeT);
  el._wipeT = setTimeout(() => el.classList.remove("is-wiping"), 700);
}
els.more.addEventListener("click", () => {
  if (state.view === "gems") { gems.page += 1; return loadGems(false); }
  state.page += 1; loadView(false);
});
els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  const q = els.input.value.trim();
  if (!q) return;
  state.query = q;
  setView("search");
  $("browse").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
});
els.grid.addEventListener("click", (e) => {
  const save = e.target.closest(".save");
  if (save) return saveFromButton(save);
  const open = e.target.closest(".card-open");
  if (open) openDetail(idOf(open.dataset.id));
});

/* ---------- Detail dialog ---------- */
async function openDetail(id, autoplay = false) {
  state.autoplay = autoplay;
  const req = ++state.detailReq;
  const quick = state.cache.get(`anime:${id}`) || watchlist[id];
  const isMal = typeof id === "number";
  if (quick) renderDetail(quick, isMal);
  else els.dBody.innerHTML = `<div class="d-wrap"><p>Loading…</p></div>`;
  if (!els.dialog.open) {
    els.dialog.showModal();
    eyecatch(els.dialog, quick ? displayTitle(quick) : "Animemory");
  }
  if (!isMal) return; // AniList-only entry: everything we know is already shown
  try { history.replaceState(null, "", `#anime-${id}`); } catch {}
  try {
    const json = await api(`${API}/anime/${id}/full`);
    if (json?.data?.mal_id !== id) throw new Error("unexpected answer"); // keep what we already show
    if (els.dialog.open && req === state.detailReq) {
      // keep the extras an AniList copy had (wide banner, exact next episode, trailer)
      const full = { ...json.data, banner: quick?.banner, next: quick?.next, origin: quick?.origin };
      if (!hasTrailer(full) && quick && hasTrailer(quick)) full.trailer = quick.trailer;
      renderDetail(full, false);
    }
  } catch {
    if (req !== state.detailReq) return;
    if (quick) renderDetail(quick, false);
    else { els.dBody.innerHTML = `<div class="d-wrap"><div id="d-fail"></div></div>`; failure($("d-fail"), "This anime didn't load.", () => openDetail(id, autoplay)); }
  }
}

function trailerEmbed(a) {
  const yt = youtubeId(a.trailer);
  const auto = state.autoplay ? "?autoplay=1" : "";
  const src = yt
    ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}${auto}`
    : `https://www.dailymotion.com/embed/video/${encodeURIComponent(a.trailer.dailymotion_id)}${auto}`;
  return `<iframe class="trailer" id="d-trailer" src="${src}" title="Trailer for ${esc(displayTitle(a))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`;
}
const ytSearch = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
function trailerFallback(a) {
  return `<p>No official trailer is listed for this title in MyAnimeList or AniList.</p>
    <a class="btn btn-ghost btn-sm" href="${ytSearch(`${displayTitle(a)} anime trailer`)}" target="_blank" rel="noopener">Search YouTube for a trailer</a>`;
}
// Second source for trailers: AniList often has one when MyAnimeList doesn't.
const Q_TRAILER = `query ($id: Int) { Media(idMal: $id, type: ANIME) { trailer { id site } } }`;
async function findTrailer(a, req) {
  let t = null;
  if (typeof a.mal_id === "number") {
    try { t = trailerFromAni((await anilist(Q_TRAILER, { id: a.mal_id })).Media?.trailer); } catch {}
  }
  const box = $("d-trailer");
  if (!box || req !== state.detailReq) return;
  if (t) {
    a.trailer = t;
    box.outerHTML = trailerEmbed(a);
  } else {
    box.classList.remove("is-loading");
    box.innerHTML = trailerFallback(a);
  }
}

/* ---------- Earning: support link and "Buy & read" shopping links (settings in config.js) ---------- */
const CONFIG = window.ANIMEMORY_CONFIG || {};
// only real web addresses are used
const cfgUrl = (u) => (typeof u === "string" && /^https:\/\/[^\s"'<>]+$/i.test(u) ? u : "");
const AMAZON_STORE = /^www\.amazon\.[a-z.]{2,8}$/i.test(CONFIG.amazonStore || "") ? CONFIG.amazonStore : "www.amazon.com";
const AMAZON_TAG = /^[\w-]{1,40}$/.test(CONFIG.amazonTag || "") ? CONFIG.amazonTag : "";
function amazonLink(query) {
  return `https://${AMAZON_STORE}/s?k=${encodeURIComponent(query)}${AMAZON_TAG ? `&tag=${encodeURIComponent(AMAZON_TAG)}` : ""}`;
}
function shopHTML(a) {
  const t = displayTitle(a);
  const src = String(a.source || "").toLowerCase();
  const read = src.includes("light novel") ? ["Read the light novel", `${t} light novel`]
    : src.includes("novel") ? ["Read the novel", `${t} novel`]
    : src.includes("manga") || src.includes("web") || !src ? ["Read the manga", `${t} manga`] : null;
  const links = [read, ["Blu-ray & DVD", `${t} Blu-ray`], ["Figures & merch", `${t} figure`]].filter(Boolean);
  return `<div class="d-section links shop"><h3>Buy &amp; read</h3><ul>${links.map(([label, q]) =>
    `<li><a href="${esc(amazonLink(q))}" target="_blank" rel="sponsored noopener">${esc(label)}</a></li>`).join("")}</ul>
    ${AMAZON_TAG ? `<p class="where-note">Animemory may earn a commission from these links, at no extra cost to you.</p>` : ""}</div>`;
}
(function setUpEarning() {
  const support = cfgUrl(CONFIG.supportUrl);
  for (const id of ["support-top", "support-foot"]) {
    const el = document.getElementById(id);
    if (!el || !support) continue;
    el.href = support;
    el.hidden = false;
    if (CONFIG.supportLabel && id === "support-foot") el.lastChild.textContent = ` ${String(CONFIG.supportLabel).slice(0, 40)}`;
  }
  const note = document.getElementById("affiliate-note");
  if (note) note.hidden = !AMAZON_TAG;
})();

function summaryHTML(a) {
  const t = displayTitle(a);
  const wiki = (a.external || []).find((x) => /wikipedia\.org/i.test(x.url || ""));
  const links = [
    wiki ? ["Read the Wikipedia article", wiki.url] : ["Find it on Wikipedia", `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(`${t} anime`)}`],
    ["Watch a recap video", ytSearch(`${t} anime recap`)],
    ["Ver resumen en español", ytSearch(`${t} resumen anime`)],
  ];
  return `<div class="d-section links"><h3>Summary and recap</h3><ul>${links.map(([label, url]) =>
    `<li><a href="${esc(safeUrl(url))}" target="_blank" rel="noopener">${esc(label)}</a></li>`).join("")}</ul></div>`;
}

function trackHTML(a, saved) {
  if (!saved) return "";
  const max = a.episodes || saved.episodes || "";
  return `
    <div class="track">
      <label>Status
        <select id="d-list">${LISTS.map((l) => `<option value="${l}" ${saved.list === l ? "selected" : ""}>${listLabel(l)}</option>`).join("")}</select>
      </label>
      <div class="prog-field">
        <label for="d-prog">Episodes watched</label>
        <span class="prog">
          <input id="d-prog" type="number" inputmode="numeric" min="0" ${max ? `max="${max}"` : ""} value="${saved.progress || 0}">
          <span class="of">${max ? `of ${max}` : ""}</span>
          <button type="button" class="btn btn-ghost btn-sm" id="d-plus" aria-label="Mark the next episode watched">+1</button>
        </span>
      </div>
      <label>My score
        <select id="d-score"><option value="">No score</option>${[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => `<option ${String(saved.myScore) === String(n) ? "selected" : ""}>${n}</option>`).join("")}</select>
      </label>
      <label class="wide">Notes
        <textarea id="d-notes" rows="2" maxlength="500" placeholder="Where you left off, who recommended it…">${esc(saved.notes || "")}</textarea>
      </label>
    </div>`;
}

// Users ask for Chinese and Korean animation to be labelled, not lumped in as "anime".
const ORIGIN = { CN: "Chinese animation (donghua)", KR: "Korean animation", TW: "Taiwanese animation" };
function airedText(a) {
  const t = a.aired?.string || "";
  const m = t.match(/^(.*) to \?$/);
  return m ? `Since ${m[1]}` : t;
}
function renderDetail(a, partial) {
  state.detailShown = { a, partial };
  const saved = watchlist[a.mal_id];
  // A few key facts up top; everything else in "More info".
  const key = [
    a.score && `<li class="hl"><span aria-hidden="true">★</span> ${fmtScore(a)}</li>`,
    [a.type, a.episodes && plural(a.episodes, "episode")].filter(Boolean).join(", ") && `<li>${esc([a.type, a.episodes && plural(a.episodes, "episode")].filter(Boolean).join(", "))}</li>`,
    a.next?.airingAt && a.next.airingAt * 1000 > Date.now()
      ? `<li class="next">Ep ${a.next.episode} in <span data-at="${a.next.airingAt}">${until(a.next.airingAt)}</span></li>`
      : a.status && `<li>${esc(a.status)}</li>`,
    a.season && a.year && `<li>${esc(cap(a.season))} ${a.year}</li>`,
    a.origin && ORIGIN[a.origin] && `<li class="origin">${ORIGIN[a.origin]}</li>`,
  ].filter(Boolean).join("");
  const studioLinks = (a.studios || []).map((x) => x.mal_id
    ? `<button type="button" class="studio-link" data-studio="${esc(x.mal_id)}" data-studio-name="${esc(x.name)}">${esc(x.name)}</button>`
    : esc(x.name)).join(", ");
  const more = [
    ["Studio", (a.studios || []).map((x) => x.name).join(", ")],
    ["Aired", airedText(a)],
    ["Broadcast", !a.next && a.status === "Currently Airing" ? a.broadcast?.string : ""],
    ["Length", a.duration],
    ["Age rating", a.rating ? a.rating.split(" - ")[0] : ""],
    ["Based on", a.source],
    ["Ranked", a.rank ? `#${a.rank} by score` : ""],
    ["Popularity", a.popularity && !a.ani_id ? `#${a.popularity}` : ""],
  ].filter(([, v]) => v);
  const tags = [...(a.genres || []), ...(a.themes || []), ...(a.demographics || [])].map((g) => `<li>${esc(g.name)}</li>`).join("");
  const isMal = typeof a.mal_id === "number";
  const synonyms = (a.title_synonyms || []).filter(Boolean).slice(0, 4);
  const tabs = isMal && !partial
    ? `<div class="d-tabs" role="tablist" aria-label="Anime details">
        ${[["overview", "Overview"], ["order", "Watch order"], ["episodes", "Episodes"], ["characters", "Characters"], ["music", "Music"], ["pictures", "Pictures"]]
          .map(([k, t], i) => `<button role="tab" data-tab="${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t}</button>`).join("")}
      </div>`
    : "";
  els.dBody.innerHTML = `
    ${a.banner ? `<img class="d-banner" src="${esc(a.banner)}" alt="" data-title="">` : ""}
    <div class="d-wrap">
      <aside class="d-side">
        <img class="d-poster" ${imgAttrs(a)} alt="Poster for ${esc(displayTitle(a))}">
        ${more.length ? `<dl class="side-facts">${more.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${k === "Studio" ? studioLinks : esc(v)}</dd></div>`).join("")}</dl>` : ""}
      </aside>
      <div>
        <h2 id="d-title">${esc(displayTitle(a))}</h2>
        ${a.title_english && a.title !== a.title_english ? `<p class="d-alt">${esc(a.title)}${a.title_japanese ? `, ${esc(a.title_japanese)}` : ""}</p>` : `<p class="d-alt">${esc(a.title_japanese || "")}</p>`}
        ${synonyms.length ? `<p class="d-alt small">Also known as ${synonyms.map(esc).join(", ")}</p>` : ""}
        <ul class="facts">${key}</ul>
        <div class="d-actions">
          <button class="btn ${saved ? "btn-ghost" : "btn-red"}" id="d-save">${saved ? `${ICON.saved} Saved` : `${ICON.save} Add to watchlist`}</button>
          ${a.url ? `<a class="btn btn-ghost" href="${esc(safeUrl(a.url))}" target="_blank" rel="noopener">${/anilist/.test(a.url) ? "AniList" : "MyAnimeList"}</a>` : ""}
        </div>
        ${tabs}
        <div class="d-panel" data-panel="overview">
          ${trackHTML(a, saved)}
          <p class="synopsis">${esc(a.synopsis || (partial ? "Loading synopsis…" : "No synopsis yet."))}</p>
          ${tags ? `<ul class="tags" aria-label="Genres and themes">${tags}</ul>` : ""}
          ${more.length ? `<details class="more-info narrow-only"><summary>More info</summary><dl>${more.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${k === "Studio" ? studioLinks : esc(v)}</dd></div>`).join("")}</dl></details>` : ""}
          ${a.background ? `<details class="more-info"><summary>Background</summary><p>${esc(a.background)}</p></details>` : ""}
          <div class="d-section">
            <h3>Trailer</h3>
            ${hasTrailer(a) ? trailerEmbed(a) : `<div class="trailer-missing is-loading" id="d-trailer"><p>Looking for a trailer…</p></div>`}
          </div>
          <div class="d-section where">
            <h3>Where to watch</h3>
            <p class="where-note">Animemory doesn't play episodes. These are the official services that stream it. What each one offers, including subtitles and dubs, depends on your country.</p>
            ${a.streaming?.length
              ? `<ul>${a.streaming.map((x) => `<li><a href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener">${esc(x.name)}</a></li>`).join("")}</ul>`
              : `<p>${partial ? "Checking streaming services…" : "No official streaming links listed yet."}</p>`}
          </div>
          ${summaryHTML(a)}
          ${shopHTML(a)}
          ${relationsHTML(a)}
          <div class="recs" id="d-recs"></div>
        </div>
        ${isMal && !partial ? `
          <div class="d-panel" data-panel="order" hidden></div>
          <div class="d-panel" data-panel="episodes" hidden></div>
          <div class="d-panel" data-panel="characters" hidden></div>
          <div class="d-panel" data-panel="music" hidden></div>
          <div class="d-panel" data-panel="pictures" hidden></div>` : ""}
      </div>
    </div>`;
  const req = state.detailReq;
  if (!partial) {
    if (isMal) state.cache.set(`anime:${a.mal_id}`, a);
    if (!hasTrailer(a)) findTrailer(a, req);
    if (isMal) loadRecs(a.mal_id, req);
  }
  if (state.autoplay && hasTrailer(a)) els.dBody.querySelector(".trailer")?.scrollIntoView({ block: "center" });
  $("d-save").addEventListener("click", () => toggleSave(a));
  bindTracking(a);
  els.dBody.querySelector(".d-tabs")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (b) showDetailTab(a, b.dataset.tab, req);
  });
}

/* ---------- Detail tabs: episodes, characters, music, pictures ---------- */
function showDetailTab(a, tab, req) {
  els.dBody.querySelectorAll("[data-tab]").forEach((b) => { b.setAttribute("aria-selected", b.dataset.tab === tab); b.tabIndex = b.dataset.tab === tab ? 0 : -1; });
  els.dBody.querySelectorAll("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== tab));
  const panel = els.dBody.querySelector(`[data-panel="${tab}"]`);
  if (!panel || panel.dataset.loaded) return;
  panel.dataset.loaded = "1";
  ({ order: loadWatchOrder, episodes: loadEpisodes, characters: loadCharacters, music: renderMusic, pictures: loadPictures })[tab]?.(a, panel, req);
}
// Watch order: the whole franchise in release order, each entry labelled so people know what to skip.
const Q_START = `query ($idMal: Int) { Media(idMal: $idMal, type: ANIME) { id } }`;
const Q_REL = `query ($ids: [Int]) { Page(perPage: 50) { media(id_in: $ids, type: ANIME) {
  id idMal isAdult format episodes status title { romaji english } coverImage { large } startDate { year month day } countryOfOrigin
  relations { edges { relationType node { id type format } } } } } }`;
const FOLLOW = ["PREQUEL", "SEQUEL", "PARENT", "SIDE_STORY", "SUMMARY", "ALTERNATIVE", "COMPILATION"];
const orderCache = new Map();
async function buildWatchOrder(malId) {
  if (orderCache.has(malId)) return orderCache.get(malId);
  const start = (await anilist(Q_START, { idMal: malId })).Media?.id;
  if (!start) throw new Error("not on AniList");
  const nodes = new Map(), how = new Map([[start, "START"]]);
  let frontier = [start];
  for (let level = 0; level < 6 && frontier.length && nodes.size < 40; level++) {
    const d = await anilist(Q_REL, { ids: frontier.slice(0, 50) });
    const next = [];
    for (const m of d.Page.media) {
      if (m.isAdult) continue;
      nodes.set(m.id, m);
      // spin-offs are listed, but their own relations aren't followed, so one franchise doesn't pull in another
      if (how.get(m.id) === "SPIN_OFF") continue;
      for (const e of m.relations?.edges || []) {
        if (e.node.type !== "ANIME" || (!FOLLOW.includes(e.relationType) && e.relationType !== "SPIN_OFF")) continue;
        if (!how.has(e.node.id)) { how.set(e.node.id, e.relationType); next.push(e.node.id); }
      }
    }
    frontier = next.filter((id) => !nodes.has(id));
  }
  const dateKey = (m) => (m.startDate?.year || 9999) * 10000 + (m.startDate?.month || 12) * 100 + (m.startDate?.day || 31);
  const role = (m) => {
    const rel = how.get(m.id);
    if (rel === "SUMMARY" || rel === "COMPILATION") return ["recap", "Recap, safe to skip"];
    if (rel === "ALTERNATIVE") return ["alt", "Alternate version"];
    if (rel === "SPIN_OFF") return ["extra", "Spin-off"];
    if (m.format === "MOVIE") return ["movie", rel === "SIDE_STORY" ? "Movie, optional" : "Movie"];
    if (["TV", "TV_SHORT", "ONA"].includes(m.format) && rel !== "SIDE_STORY") return ["main", "Main story"];
    return ["extra", "Optional extra"];
  };
  const list = [...nodes.values()].sort((x, y) => dateKey(x) - dateKey(y)).map((m) => ({ m, role: role(m), here: m.id === start }));
  orderCache.set(malId, list);
  return list;
}
async function loadWatchOrder(a, panel, req) {
  panel.innerHTML = `<p class="note">Putting the series in order…</p>`;
  try {
    const list = await buildWatchOrder(a.mal_id);
    if (req !== state.detailReq) return;
    if (list.length < 2) { panel.innerHTML = `<p class="note">This is a single title: no sequels, prequels or extras to keep in order.</p>`; return; }
    panel.innerHTML = `
      <p class="note">${list.length} entries in release order. Watch the main story and movies in this order; extras and recaps are up to you.</p>
      <ol class="order-list">${list.map(({ m, role, here }, i) => {
        const id = m.idMal || `ani-${m.id}`;
        const w = watchlist[id];
        const year = m.startDate?.year || "TBA";
        const fmt = FORMAT[m.format] || m.format || "";
        const title = m.title?.english || m.title?.romaji || "Untitled";
        return `<li class="order-item${here ? " is-here" : ""} role-${role[0]}">
          <span class="order-no" aria-hidden="true">${i + 1}</span>
          <button type="button" class="t-open" data-open="${esc(id)}" aria-label="Open ${esc(title)}"><img ${imgAttrs({ images: { webp: { large_image_url: m.coverImage?.large } }, mal_id: m.idMal || "" }, title)} alt="" loading="lazy"></button>
          <div class="t-main">
            <button type="button" class="t-title" data-open="${esc(id)}">${esc(title)}</button>
            <span class="t-meta">${esc([fmt, m.episodes ? plural(m.episodes, "episode") : null, year].filter(Boolean).join(", "))}</span>
            <span class="order-tags"><span class="role">${role[1]}</span>${here ? `<span class="here">You are here</span>` : ""}${w ? `<span class="mine">${w.list === "done" ? "Watched" : listLabel(w.list)}</span>` : ""}</span>
          </div>
        </li>`;
      }).join("")}</ol>`;
    // entries only on AniList open from what we already know
    list.forEach(({ m }) => { if (!m.idMal) fromAni({ ...m, description: "", genres: [], studios: { nodes: [] } }); });
  } catch (err) {
    if (req !== state.detailReq) return;
    const rel = relationsHTML(a);
    panel.innerHTML = rel ? `<p class="note">The full watch order couldn't be built right now. Here are the titles directly connected to this one.</p>${rel}`
      : `<div id="order-fail"></div>`;
    if (!rel) failure($("order-fail"), "The watch order didn't load.", () => loadWatchOrder(a, panel, req), err);
  }
}

async function loadEpisodes(a, panel, req, page = 1) {
  if (page === 1) panel.innerHTML = `<p class="note">Loading episodes…</p>`;
  try {
    const json = await api(`${API}/anime/${a.mal_id}/episodes?page=${page}`);
    if (req !== state.detailReq) return;
    const eps = json.data || [];
    if (page === 1) {
      if (!eps.length) {
        panel.innerHTML = `<p class="note">${a.type === "Movie" ? "Movies don't have an episode list."
          : a.status === "Currently Airing" ? "No episode list yet. Episodes are added as they air."
          : a.status === "Not yet aired" ? "Episodes appear here once it starts airing." : "No episode list for this title yet."}</p>`;
        return;
      }
      panel.innerHTML = `
        <div class="ep-head">
          <p class="note" id="ep-summary"></p>
          <div class="ep-toggles">
            <label class="ep-toggle"><input type="checkbox" id="ep-hide-filler"> Hide filler and recap episodes</label>
            <label class="ep-toggle"><input type="checkbox" id="ep-spoilers"${watchlist[a.mal_id] ? " checked" : ""}> Hide titles of episodes I haven't watched</label>
          </div>
        </div>
        <ol class="ep-list" id="ep-list"></ol>
        <div class="more-wrap"><button class="btn btn-ghost btn-sm" id="ep-more" hidden>Load more episodes</button></div>`;
      loadEpisodeThumbs(a, panel, req);
      $("ep-hide-filler").addEventListener("change", (e) => panel.classList.toggle("hide-filler", e.target.checked));
      // Episode titles often give away what happens, so unwatched ones can stay hidden.
      panel.classList.toggle("no-spoilers", !!watchlist[a.mal_id]);
      $("ep-spoilers").addEventListener("change", (e) => panel.classList.toggle("no-spoilers", e.target.checked));
      const reveal = (t) => { if (t) { t.classList.add("revealed"); t.removeAttribute("role"); t.removeAttribute("aria-label"); t.tabIndex = -1; } };
      panel.addEventListener("click", (e) => reveal(e.target.closest(".ep-title.unseen")));
      panel.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches(".ep-title.unseen")) { e.preventDefault(); reveal(e.target); } });
      $("ep-more").addEventListener("click", () => loadEpisodes(a, panel, req, +$("ep-more").dataset.next));
    }
    $("ep-list").insertAdjacentHTML("beforeend", eps.map((ep) => {
      const tags = [ep.filler && `<span class="tag filler" title="Filler: not from the original story">Filler</span>`, ep.recap && `<span class="tag recap" title="Recap: mostly earlier scenes">Recap</span>`].filter(Boolean).join("");
      const date = ep.aired ? new Date(ep.aired).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "";
      const unseen = ep.mal_id > (watchlist[a.mal_id]?.progress || 0);
      return `<li class="${ep.filler || ep.recap ? "is-filler" : ""}">
        <span class="ep-no" data-ep="${ep.mal_id}">${ep.mal_id}</span>
        <span class="ep-title${unseen ? " unseen" : ""}"${unseen ? ` tabindex="0" role="button" aria-label="Episode ${ep.mal_id} title hidden to avoid spoilers. Show it"` : ""}><span class="ep-real">${esc(ep.title || `Episode ${ep.mal_id}`)}${ep.title_japanese ? `<small>${esc(ep.title_japanese)}</small>` : ""}</span><span class="ep-hidden">Title hidden to avoid spoilers. Tap to show</span></span>
        <span class="ep-meta">${tags}${date ? `<span>${esc(date)}</span>` : ""}${ep.score ? `<span>★ ${ep.score.toFixed(2)}</span>` : ""}</span>
      </li>`;
    }).join(""));
    applyEpisodeThumbs(panel);
    const all = [...$("ep-list").children];
    const filler = all.filter((li) => li.classList.contains("is-filler")).length;
    $("ep-summary").textContent = `${all.length} episodes listed${filler ? `, ${filler} of them filler or recap` : ", no filler"}.`;
    const more = $("ep-more");
    more.hidden = !json.pagination?.has_next_page;
    more.dataset.next = page + 1;
  } catch (err) {
    if (req === state.detailReq) failure(panel, "The episodes didn't load.", () => loadEpisodes(a, panel, req), err);
  }
}
// Episode pictures from MyAnimeList's episode videos list; episodes without one keep their number.
async function loadEpisodeThumbs(a, panel, req) {
  const thumbs = {};
  try {
    for (let page = 1; page <= 4; page++) {
      const json = await api(`${API}/anime/${a.mal_id}/videos/episodes?page=${page}`);
      for (const v of json.data || []) {
        const u = v.images?.jpg?.image_url;
        if (u && !PLACEHOLDER_RE.test(u)) thumbs[v.mal_id] = u;
      }
      if (!json.pagination?.has_next_page) break;
    }
  } catch {}
  if (req !== state.detailReq) return;
  panel.dataset.thumbs = JSON.stringify(thumbs);
  applyEpisodeThumbs(panel);
}
function applyEpisodeThumbs(panel) {
  const thumbs = JSON.parse(panel.dataset.thumbs || "{}");
  if (Object.keys(thumbs).length) panel.querySelector(".ep-list")?.classList.add("thumbs");
  panel.querySelectorAll(".ep-no[data-ep]:not(.has-thumb)").forEach((el) => {
    const u = thumbs[el.dataset.ep];
    if (!u) return;
    el.classList.add("has-thumb");
    el.innerHTML = `<img src="${esc(u)}" alt="" loading="lazy" data-title=""><b>${el.dataset.ep}</b>`;
  });
}
async function loadCharacters(a, panel, req) {
  panel.innerHTML = `<p class="note">Loading characters…</p>`;
  try {
    const json = await api(`${API}/anime/${a.mal_id}/characters`);
    if (req !== state.detailReq) return;
    const list = (json.data || []).sort((x, y) => (x.role === "Main" ? 0 : 1) - (y.role === "Main" ? 0 : 1));
    if (!list.length) { panel.innerHTML = `<p class="note">No characters listed yet.</p>`; return; }
    const card = (c) => {
      const vas = c.voice_actors || [];
      const pick = ["Japanese", "Spanish", "English"].map((lang) => vas.find((v) => v.language === lang)).filter(Boolean);
      return `<li class="char">
        <img ${imgAttrs({ images: c.character.images }, c.character.name)} alt="" loading="lazy">
        <div>
          <strong>${esc(c.character.name)}</strong>
          <span class="role">${esc(c.role)}</span>
          ${pick.map((v) => `<span class="va">${esc(v.person.name)} <em>${esc(v.language)}</em></span>`).join("")}
        </div>
      </li>`;
    };
    const first = list.slice(0, 24);
    panel.innerHTML = `<ul class="char-grid">${first.map(card).join("")}</ul>
      ${list.length > 24 ? `<div class="more-wrap"><button class="btn btn-ghost btn-sm" id="char-all">Show all ${list.length} characters</button></div>` : ""}`;
    $("char-all")?.addEventListener("click", (e) => {
      panel.querySelector(".char-grid").insertAdjacentHTML("beforeend", list.slice(24).map(card).join(""));
      e.target.parentElement.remove();
    });
  } catch (err) {
    if (req === state.detailReq) failure(panel, "The characters didn't load.", () => loadCharacters(a, panel, req), err);
  }
}
function renderMusic(a, panel) {
  const songs = (list, label) => list?.length
    ? `<h3>${label}</h3><ol class="songs">${list.map((t) => {
        const clean = t.replace(/^\d+:\s*/, "").replace(/\s*\(eps?[^)]*\)\s*$/i, "");
        return `<li><span>${esc(t.replace(/^\d+:\s*/, ""))}</span> <a href="${ytSearch(clean)}" target="_blank" rel="noopener">Listen</a></li>`;
      }).join("")}</ol>`
    : "";
  const html = songs(a.theme?.openings, "Opening songs") + songs(a.theme?.endings, "Ending songs");
  panel.innerHTML = html || `<p class="note">No theme songs listed for this title.</p>`;
}
async function loadPictures(a, panel, req) {
  panel.innerHTML = `<p class="note">Loading pictures…</p>`;
  try {
    const json = await api(`${API}/anime/${a.mal_id}/pictures`);
    if (req !== state.detailReq) return;
    const pics = (json.data || []).map((p) => {
      const i = p.images || p;
      return i.webp?.large_image_url || i.jpg?.large_image_url || i.jpg?.image_url;
    }).filter((u) => u && !PLACEHOLDER_RE.test(u));
    panel.innerHTML = pics.length
      ? `<div class="pics">${pics.map((u) => `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="Official artwork for ${esc(displayTitle(a))}" loading="lazy" data-title=""></a>`).join("")}</div>`
      : `<p class="note">No extra pictures for this title.</p>`;
  } catch (err) {
    if (req === state.detailReq) failure(panel, "The pictures didn't load.", () => loadPictures(a, panel, req), err);
  }
}
function bindTracking(a) {
  const entry = () => watchlist[a.mal_id];
  if (!entry()) return;
  const prog = $("d-prog");
  const setProgress = (n) => {
    const e = entry();
    const max = a.episodes || e.episodes || Infinity;
    e.progress = Math.max(0, Math.min(max, n || 0));
    if (e.progress > 0 && e.list === "plan") e.list = "watching";
    if (Number.isFinite(max) && e.progress === max) e.list = "done";
    prog.value = e.progress;
    $("d-list").value = e.list;
    saveWL();
    if (state.view === "watchlist") renderWatchlist();
  };
  prog.addEventListener("change", () => setProgress(parseInt(prog.value, 10)));
  prog.addEventListener("input", () => { const m = +prog.max; if (m && +prog.value > m) prog.value = m; });
  $("d-plus").addEventListener("click", () => setProgress((entry().progress || 0) + 1));
  $("d-list").addEventListener("change", (e) => { entry().list = e.target.value; saveWL(); if (state.view === "watchlist") renderWatchlist(); });
  $("d-score").addEventListener("change", (e) => { entry().myScore = e.target.value; saveWL(); if (state.view === "watchlist") renderWatchlist(); });
  $("d-notes").addEventListener("input", (e) => { entry().notes = e.target.value; saveWL(); });
}
$("d-close").addEventListener("click", () => els.dialog.close());
els.dialog.addEventListener("click", (e) => { if (e.target === els.dialog) els.dialog.close(); });
els.dialog.addEventListener("close", () => {
  // The close event arrives a moment after close(); if another anime opened since, leave it alone.
  if (els.dialog.open) return;
  els.dBody.innerHTML = ""; // stops trailer playback
  state.detailReq++;
  try { history.replaceState(null, "", location.pathname + location.search); } catch {}
});
// Sequels, prequels, side stories: so a whole franchise can be followed.
function relationsHTML(a) {
  const rel = (a.relations || [])
    .map((r) => ({ relation: r.relation, entries: (r.entry || []).filter((e) => e.type === "anime") }))
    .filter((r) => r.entries.length);
  if (!rel.length) return "";
  return `<div class="d-section related"><h3>Related anime</h3><ul>${rel.map((r) => r.entries.map((e) =>
    `<li><button class="rel-card" data-open="${e.mal_id}">
      <img ${imgAttrs({ mal_id: e.mal_id }, e.name)} alt="" loading="lazy">
      <span><em>${esc(r.relation)}</em>${esc(e.name)}</span>
    </button></li>`).join("")).join("")}</ul></div>`;
}
async function loadRecs(id, req) {
  try {
    const json = await api(`${API}/anime/${id}/recommendations`);
    const box = $("d-recs");
    if (!box || req !== state.detailReq) return;
    const recs = (json.data || []).slice(0, 12).map((r) => r.entry);
    if (!recs.length) return;
    box.innerHTML = `<h3>If you like this</h3><div class="rec-row">${recs.map((e) => `
      <button class="rec" data-open="${e.mal_id}">
        <img ${imgAttrs(e, e.title)} alt="" loading="lazy">
        <span>${esc(e.title)}</span>
      </button>`).join("")}</div>`;
  } catch {}
}
els.dBody.addEventListener("click", (e) => {
  const st = e.target.closest("[data-studio]");
  if (st) {
    els.dialog.close();
    state.query = "";
    Object.assign(state.catalog, { producer: st.dataset.studio, producerName: st.dataset.studioName, order: "start_date" });
    $("f-order").value = "start_date";
    setView("catalog");
    $("browse").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    return;
  }
  const b = e.target.closest("[data-open]");
  if (b) { els.dialog.scrollTop = 0; openDetail(idOf(b.dataset.open)); }
});

// Start loading a show's details when the pointer rests on it, so the dialog opens complete.
let warmTimer = 0;
document.addEventListener("pointerover", (e) => {
  if (e.pointerType !== "mouse") return;
  const b = e.target.closest("[data-open], [data-open-id], .card-open, .slot, .trend[data-id], .soon-open");
  clearTimeout(warmTimer);
  if (!b) return;
  const id = idOf(b.dataset.open ?? b.dataset.openId ?? b.dataset.id);
  if (typeof id !== "number") return;
  warmTimer = setTimeout(() => api(`${API}/anime/${id}/full`, 1).catch(() => {}), 180);
});

/* ---------- Spotlight + Trending (AniList trending, Jikan as backup) ---------- */
const PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z" fill="currentColor"/></svg>`;
const Q_TRENDING = `query { Page(perPage: 20) { media(type: ANIME, sort: TRENDING_DESC, isAdult: false) { ${MEDIA_FIELDS} } } }`;
async function loadHome() {
  els.trend.innerHTML = Array.from({ length: 6 }, () => `<div class="trend"><img alt=""></div>`).join("");
  try {
    const data = await anilist(Q_TRENDING);
    const list = data.Page.media.filter((m) => !m.isAdult).map(fromAni);
    if (!list.length) throw new Error("empty");
    const withBanner = list.filter((a) => a.banner);
    renderSpotlight((withBanner.length >= 4 ? withBanner : list).slice(0, 8));
    renderTrending(list.slice(0, 10));
  } catch {
    loadHomeFromJikan();
  }
}
async function loadHomeFromJikan() {
  try {
    const json = await api(`${API}/seasons/now?sfw&limit=25`);
    const items = uniq(json.data).filter((a) => poster(a)).sort((a, b) => (b.members || 0) - (a.members || 0)).slice(0, 8);
    if (!items.length) throw new Error("empty");
    items.forEach((a) => state.cache.set(`anime:${a.mal_id}`, a));
    renderSpotlight(items);
  } catch {
    failure(els.spot, "The spotlight didn't load.", loadHome);
  }
  try {
    const json = await api(`${API}/top/anime?sfw&filter=airing&limit=10`);
    const list = uniq(json.data).slice(0, 10);
    list.forEach((a) => state.cache.set(`anime:${a.mal_id}`, a));
    renderTrending(list);
  } catch {
    failure(els.trend, "Trending anime didn't load.", loadHome);
  }
}
// Spotlight: a row of wide cards under the search hero (no auto-rotation, so nothing moves on its own).
function renderSpotlight(items) {
  $("spot-count").textContent = items.length;
  els.spot.innerHTML = items.map((a, i) => `
    <article class="spot-card">
      <span class="spot-rank" aria-hidden="true">${i + 1}</span>
      <button class="spot-open" data-detail="${esc(a.mal_id)}" aria-label="Number ${i + 1} trending. See details: ${esc(displayTitle(a))}">
        <img class="spot-img${a.banner ? " is-banner" : ""}" ${imgAttrs(a, displayTitle(a), a.banner)} alt="" ${i > 1 ? 'loading="lazy"' : ""}>
      </button>
      <div class="spot-info">
        <button class="spot-portrait" data-detail="${esc(a.mal_id)}" tabindex="-1" aria-hidden="true"><img ${imgAttrs(a)} alt="" ${i > 1 ? 'loading="lazy"' : ""}></button>
        <div class="spot-text">
        <h3 class="spot-title" title="${esc(displayTitle(a))}">${esc(displayTitle(a))}</h3>
        <p class="spot-meta">${a.score ? `<span class="star">★ ${fmtScore(a)}</span>` : ""}<span>${esc([a.type, a.episodes ? `${a.episodes} eps` : "Airing"].filter(Boolean).join(", "))}</span></p>
        <p class="spot-genres">${esc((a.genres || []).slice(0, 3).map((g) => g.name).join(", "))}</p>
        </div>
        <div class="spot-actions">
          ${hasTrailer(a)
            ? `<button class="btn btn-red btn-sm" data-trailer="${esc(a.mal_id)}">${PLAY} Watch trailer</button>
               <button class="btn btn-ghost btn-sm" data-detail="${esc(a.mal_id)}">See details</button>`
            : `<button class="btn btn-ghost btn-sm" data-detail="${esc(a.mal_id)}">See details</button>`}
        </div>
      </div>
    </article>`).join("");
}
// The search hero's backdrop: a wall of this week's trending posters.
function renderFindArt(list) {
  const art = $("find-art");
  if (!art) return;
  art.innerHTML = list.slice(0, 3).map((a) => `<img ${imgAttrs(a)} alt="">`).join("");
}
function renderTrending(list) {
  renderFindArt(list);
  els.trend.innerHTML = list.map((a, i) => `
    <button class="trend" data-id="${esc(a.mal_id)}" aria-label="Trending number ${i + 1}: ${esc(displayTitle(a))}">
      <img ${imgAttrs(a)} alt="" loading="lazy">
      <span class="rank" aria-hidden="true">${i + 1}</span>
      <span class="t-name" aria-hidden="true">${esc(displayTitle(a))}</span>
    </button>`).join("");
}
els.spot.addEventListener("click", (e) => {
  const t = e.target.closest("[data-trailer]");
  if (t) return openDetail(idOf(t.dataset.trailer), true);
  const d = e.target.closest("[data-detail]");
  if (d) openDetail(idOf(d.dataset.detail));
});
els.trend.addEventListener("click", (e) => {
  const t = e.target.closest(".trend[data-id]");
  if (t) openDetail(idOf(t.dataset.id));
});

/* ---------- Coming soon (AniList style) ---------- */
const Q_WEEK = `query ($page: Int, $from: Int, $to: Int) { Page(page: $page, perPage: 50) { pageInfo { hasNextPage }
  airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME) { airingAt episode media { ${MEDIA_FIELDS} } } } }`;
const Q_PREMIERES = `query ($page: Int, $after: FuzzyDateInt) { Page(page: $page, perPage: 24) { pageInfo { hasNextPage }
  media(type: ANIME, status: NOT_YET_RELEASED, isAdult: false, sort: [START_DATE], startDate_greater: $after) { ${MEDIA_FIELDS} } } }`;
const Q_ANTICIPATED = `query ($page: Int) { Page(page: $page, perPage: 24) { pageInfo { hasNextPage }
  media(type: ANIME, status: NOT_YET_RELEASED, isAdult: false, sort: [POPULARITY_DESC]) { ${MEDIA_FIELDS} } } }`;
const soon = { mode: "week", page: 1, req: 0 };

function readableAccent(hex) {
  // AniList gives every cover a color; very dark ones would be unreadable on our dark cards.
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
  if (!m) return "";
  const n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum > 0.45 ? `#${m[1]}` : "";
}
function premiereWhen(a) {
  const d = a.startDate || {};
  if (a.next?.airingAt && a.next.episode === 1) return `Premieres in <strong data-at="${a.next.airingAt}" data-past="now">${until(a.next.airingAt)}</strong>`;
  if (d.year && d.month && d.day) {
    const days = Math.ceil((Date.UTC(d.year, d.month - 1, d.day) - Date.now()) / 86400e3);
    const date = `${MONTHS[d.month - 1].slice(0, 3)} ${d.day}, ${d.year}`;
    return days > 0 ? `Premieres in <strong>${plural(days, "day")}</strong> (${date})` : `Premieres <strong>${date}</strong>`;
  }
  if (d.year && d.month) return `Premieres <strong>${MONTHS[d.month - 1]} ${d.year}</strong>`;
  if (d.year) return `Expected <strong>${d.year}</strong>`;
  return "Premiere date not announced";
}
function premiereGroup(a) {
  const d = a.startDate || {};
  if (d.year && d.month) return `${MONTHS[d.month - 1]} ${d.year}`;
  if (d.year) return `${d.year}, month not announced`;
  return "Date not announced";
}
function dayGroup(at) {
  const day = new Date(at * 1000);
  const tomorrow = new Date(Date.now() + 86400e3);
  const label = day.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  if (day.toDateString() === new Date().toDateString()) return `Today, ${label}`;
  if (day.toDateString() === tomorrow.toDateString()) return `Tomorrow, ${label}`;
  return label;
}
function soonCard(a, when) {
  const accent = readableAccent(a.color);
  const meta = [a.type, a.episodes ? plural(a.episodes, "episode") : null].filter(Boolean).join(", ");
  return `
    <article class="soon-card"${accent ? ` style="--accent:${accent}"` : ""}>
      <button class="soon-open" data-id="${esc(a.mal_id)}">
        <img ${imgAttrs(a)} alt="" loading="lazy">
        <span class="soon-body">
          <span class="soon-when">${when}</span>
          <span class="soon-title">${esc(displayTitle(a))}</span>
          ${a.studios?.length ? `<span class="soon-studio">${esc(a.studios[0].name)}</span>` : ""}
          ${meta ? `<span class="soon-meta">${esc(meta)}</span>` : ""}
          <span class="soon-genres">${(a.genres || []).slice(0, 3).map((g) => `<span>${esc(g.name)}</span>`).join("")}</span>
        </span>
      </button>
      <button class="soon-play" data-trailer="${esc(a.mal_id)}" aria-label="Watch trailer: ${esc(displayTitle(a))}">${PLAY}</button>
      <button class="save" data-id="${esc(a.mal_id)}" data-title="${esc(displayTitle(a))}"></button>
    </article>`;
}
function appendSoon(items, groupOf, whenOf) {
  for (const it of items) {
    const g = groupOf(it);
    // Add to the existing section with this heading, so a day or month never appears twice.
    let section = [...els.soonList.querySelectorAll(".soon-group")].find((x) => x.dataset.group === g);
    if (!section) {
      els.soonList.insertAdjacentHTML("beforeend", `<section class="soon-group" data-group="${esc(g)}">${g ? `<h3>${esc(g)}</h3>` : ""}<div class="soon-grid"></div></section>`);
      section = els.soonList.lastElementChild;
    }
    section.querySelector(".soon-grid").insertAdjacentHTML("beforeend", soonCard(it.a, whenOf(it)));
  }
  els.soonList.querySelectorAll(".save:not([aria-pressed])").forEach(setSaveBtn);
}
async function loadSoon(reset = true) {
  const req = ++soon.req;
  if (reset) {
    soon.page = 1;
    els.soonList.innerHTML = `<div class="soon-grid">${Array.from({ length: 6 }, () => `<div class="soon-card skeleton"></div>`).join("")}</div>`;
  }
  els.soonMore.hidden = true;
  els.soonMore.disabled = true;
  try {
    if (soon.mode === "week") {
      const from = Math.floor(Date.now() / 1000), to = from + 7 * 86400;
      let all = [], page = 1, data;
      do {
        data = await anilist(Q_WEEK, { page, from, to });
        all = all.concat(data.Page.airingSchedules);
        page += 1;
      } while (data.Page.pageInfo.hasNextPage && page <= 8);
      if (req !== soon.req) return;
      const items = all.filter((s) => s.media && !s.media.isAdult)
        .map((s) => ({ a: fromAni(s.media), at: s.airingAt, ep: s.episode }))
        .sort((x, y) => x.at - y.at);
      els.soonList.innerHTML = items.length ? "" : `<p class="note">No episodes are scheduled in the next 7 days.</p>`;
      appendSoon(items, (it) => dayGroup(it.at), (it) => {
        const time = new Date(it.at * 1000).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
        return `Ep ${it.ep}${it.a.episodes ? ` of ${it.a.episodes}` : ""} airing in <strong data-at="${it.at}" data-past="now">${until(it.at)}</strong> <em>at ${time}</em>`;
      });
    } else {
      const vars = { page: soon.page };
      let q = Q_ANTICIPATED;
      if (soon.mode === "premieres") {
        const t = new Date();
        vars.after = t.getFullYear() * 10000 + (t.getMonth() + 1) * 100 + t.getDate() - 1; // today and later
        q = Q_PREMIERES;
      }
      const data = await anilist(q, vars);
      if (req !== soon.req) return;
      if (reset) els.soonList.innerHTML = "";
      const items = data.Page.media.filter((m) => !m.isAdult).map((m) => ({ a: fromAni(m) }));
      if (!items.length && reset) els.soonList.innerHTML = `<p class="note">Nothing announced yet.</p>`;
      appendSoon(items,
        soon.mode === "premieres" ? (it) => premiereGroup(it.a) : () => "",
        (it) => premiereWhen(it.a) + (soon.mode === "anticipated" && it.a.popularity ? ` <em>${it.a.popularity.toLocaleString()} people waiting</em>` : ""));
      els.soonMore.hidden = !data.Page.pageInfo.hasNextPage;
    }
  } catch (err) {
    if (req !== soon.req) return;
    if (soon.mode === "week") {
      failure(els.soonList, "This week's episode times didn't load. The On air schedule above still works.", () => loadSoon(true), err);
    } else {
      await loadSoonFromJikan(req, reset);
    }
  } finally {
    if (req === soon.req) els.soonMore.disabled = false;
  }
}
// Backup for premieres when AniList is unavailable: MyAnimeList's upcoming list.
async function loadSoonFromJikan(req, reset) {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const url = soon.mode === "premieres"
      ? `${API}/anime?sfw&status=upcoming&order_by=start_date&sort=asc&start_date=${today}&limit=24&page=${soon.page}`
      : `${API}/anime?sfw&status=upcoming&order_by=members&sort=desc&limit=24&page=${soon.page}`;
    const json = await api(url);
    if (req !== soon.req) return;
    if (reset) {
      els.soonList.innerHTML = `<p class="note">Showing MyAnimeList's upcoming list because AniList didn't respond.</p>`;
      }
    const items = uniq(json.data).map((a) => {
      a.startDate = a.aired?.prop?.from || {};
      state.cache.set(`anime:${a.mal_id}`, a);
      return { a };
    });
    appendSoon(items, soon.mode === "premieres" ? (it) => premiereGroup(it.a) : () => "", (it) => premiereWhen(it.a));
    els.soonMore.hidden = !json.pagination?.has_next_page;
  } catch (err) {
    if (req !== soon.req) return;
    failure(els.soonList, "Upcoming anime didn't load.", () => loadSoon(true), err);
  }
}
$("soon-modes").addEventListener("click", (e) => {
  const b = e.target.closest("[data-mode]");
  if (!b) return;
  soon.mode = b.dataset.mode;
  $("soon-modes").querySelectorAll("[data-mode]").forEach((x) => x.setAttribute("aria-selected", x === b));
  rove($("soon-modes"));
  loadSoon(true);
});
els.soonMore.addEventListener("click", () => { soon.page += 1; loadSoon(false); });
els.soonList.addEventListener("click", (e) => {
  const save = e.target.closest(".save");
  if (save) return saveFromButton(save);
  const t = e.target.closest("[data-trailer]");
  if (t) return openDetail(idOf(t.dataset.trailer), true);
  const o = e.target.closest(".soon-open");
  if (o) openDetail(idOf(o.dataset.id));
});

/* ---------- Hidden gems: rated highly, watched by few ---------- */
// AniList "popularity" is how many people have a show on their list. Big hits reach hundreds of
// thousands; a gem here scores above 77/100 with 2,000 to 40,000 people (enough votes to trust).
const Q_GEMS = `query ($page: Int, $formats: [MediaFormat], $genre: String) { Page(page: $page, perPage: 24) { pageInfo { hasNextPage }
  media(type: ANIME, isAdult: false, averageScore_greater: 77, popularity_greater: 2000, popularity_lesser: 40000,
    format_in: $formats, genre: $genre, sort: [SCORE_DESC]) { ${MEDIA_FIELDS} } } }`;
const GEM_FORMATS = { all: ["TV", "TV_SHORT", "MOVIE", "OVA", "ONA", "SPECIAL"], series: ["TV", "TV_SHORT", "ONA"], movies: ["MOVIE"] };
const gems = { kind: "all", genre: "", page: 1, shuffle: false };
const short = (n) => (n >= 1000 ? `${Math.round(n / 100) / 10}k`.replace(".0k", "k") : String(n));
function gemCard(a) {
  return { ...a, metaOverride: [`Rated ${fmtScore(a)}`, a.popularity ? `on only ${short(a.popularity)} lists` : null, a.type].filter(Boolean).join(", ") };
}
async function loadGems(reset = true) {
  const req = ++state.req;
  if (reset) { gems.page = gems.shuffle ? 1 + Math.floor(Math.random() * 5) : 1; els.grid.innerHTML = skeletons(); }
  els.grid.setAttribute("aria-busy", "true");
  els.more.hidden = true;
  els.status.textContent = "";
  try {
    let list, hasNext;
    try {
      const d = await anilist(Q_GEMS, { page: gems.page, formats: GEM_FORMATS[gems.kind], genre: gems.genre || null });
      list = d.Page.media.filter((m) => !m.isAdult).map(fromAni);
      hasNext = d.Page.pageInfo.hasNextPage;
    } catch {
      // Backup: MyAnimeList shows scored 7.8+ with the fewest members first (skipping the very obscure).
      const type = gems.kind === "movies" ? "&type=movie" : gems.kind === "series" ? "&type=tv" : "";
      const json = await api(`${API}/anime?sfw&min_score=7.8&order_by=members&sort=asc${type}&limit=24&page=${gems.page + 2}`);
      list = uniq(json.data).map((a) => ({ ...a, popularity: a.members }));
      hasNext = json.pagination?.has_next_page;
    }
    if (req !== state.req) return;
    if (gems.shuffle) list.sort(() => Math.random() - 0.5);
    if (reset) els.grid.innerHTML = "";
    if (!list.length && reset) {
      els.grid.innerHTML = `<div class="empty-state"><h3>No gems with these filters</h3><p>Try another genre or "All".</p></div>`;
    } else appendCards(list.map(gemCard));
    els.status.textContent = "Highly rated anime that most fans haven't found yet.";
    els.more.hidden = !hasNext;
  } catch (err) {
    if (req !== state.req) return;
    if (reset) els.grid.innerHTML = "";
    failure(els.status, "Hidden gems didn't load.", () => loadGems(reset), err);
  } finally {
    if (req === state.req) { els.more.disabled = false; els.grid.removeAttribute("aria-busy"); }
  }
}
async function buildGems() {
  $("gem-kind").addEventListener("click", (e) => {
    const b = e.target.closest("[data-kind]");
    if (!b) return;
    gems.kind = b.dataset.kind;
    $("gem-kind").querySelectorAll("[data-kind]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    gems.shuffle = false;
    loadGems(true);
  });
  $("gem-genre").addEventListener("change", (e) => { gems.genre = e.target.value; gems.shuffle = false; loadGems(true); });
  $("gem-shuffle").addEventListener("click", () => { gems.shuffle = true; loadGems(true); });
  try {
    const lists = await loadTagList();
    $("gem-genre").insertAdjacentHTML("beforeend", [...lists.genres].sort().map((g) => `<option>${esc(g)}</option>`).join(""));
  } catch {}
}

/* ---------- All anime (A–Z catalog) ---------- */
// The whole MyAnimeList database (tens of thousands of titles) through /anime with filters.
function catalogParams() {
  const c = state.catalog;
  const q = new URLSearchParams({ order_by: c.order, sort: c.order === "title" ? "asc" : "desc" });
  if (c.type) q.set("type", c.type);
  if (c.status) q.set("status", c.status);
  if (c.genre) q.set("genres", c.genre);
  if (c.letter) q.set("letter", c.letter);
  if (c.year) q.set("start_date", `${c.year}-01-01`);
  if (c.producer) q.set("producers", c.producer);
  return "sfw&" + q.toString();
}
let genresLoaded = false;
async function loadGenres() {
  if (genresLoaded) return;
  genresLoaded = true;
  const sel = $("f-genre");
  try {
    const groups = [["genres", "Genres"], ["themes", "Themes"], ["demographics", "Audience"]];
    for (const [filter, label] of groups) {
      const json = await api(`${API}/genres/anime?filter=${filter}`);
      const og = document.createElement("optgroup");
      og.label = label;
      og.innerHTML = json.data.sort((a, b) => a.name.localeCompare(b.name))
        .map((g) => `<option value="${g.mal_id}">${esc(g.name)} (${g.count.toLocaleString()})</option>`).join("");
      sel.append(og);
    }
  } catch { genresLoaded = false; }
}
function buildCatalog() {
  const letters = $("f-letters");
  letters.innerHTML = [["", "All"], ...[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((l) => [l, l])]
    .map(([v, t]) => `<button data-letter="${v}" aria-pressed="${v === ""}">${t}</button>`).join("");
  letters.addEventListener("click", (e) => {
    const b = e.target.closest("[data-letter]");
    if (!b) return;
    state.catalog.letter = b.dataset.letter;
    if (b.dataset.letter) { state.catalog.order = "title"; $("f-order").value = "title"; }
    letters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    loadView(true);
  });
  const now = new Date().getFullYear();
  const years = [];
  for (let y = now + 1; y >= 1917; y--) years.push(y);
  $("f-year").insertAdjacentHTML("beforeend", years.map((y) => `<option value="${y}">${y} or later</option>`).join(""));
  const countFilters = () => {
    const c = state.catalog;
    const n = [c.type, c.status, c.genre, c.year, c.letter].filter(Boolean).length;
    $("f-count").textContent = n ? `(${n})` : "";
  };
  for (const [id, key] of [["f-type", "type"], ["f-status", "status"], ["f-genre", "genre"], ["f-order", "order"], ["f-year", "year"]]) {
    $(id).addEventListener("change", (e) => { state.catalog[key] = e.target.value; countFilters(); loadView(true); });
  }
  letters.addEventListener("click", countFilters);
  $("f-box").open = matchMedia("(min-width: 721px)").matches; // open on desktop, tucked away on phones
}

/* ---------- Season archive ---------- */
function currentSeason() {
  return ["winter", "winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "fall", "fall", "fall"][new Date().getMonth()];
}
function buildArchive() {
  const now = new Date().getFullYear();
  state.archive = { year: now, season: currentSeason(), type: "" };
  const years = [];
  for (let y = now + 1; y >= 1917; y--) years.push(y); // MyAnimeList's earliest anime are from 1917
  $("a-year").innerHTML = years.map((y) => `<option ${y === now ? "selected" : ""}>${y}</option>`).join("");
  $("a-season").value = state.archive.season;
  $("a-year").addEventListener("change", (e) => { state.archive.year = +e.target.value; loadView(true); });
  $("a-season").addEventListener("change", (e) => { state.archive.season = e.target.value; loadView(true); });
  $("a-type").addEventListener("change", (e) => { state.archive.type = e.target.value; loadView(true); });
  const step = (dir) => {
    const order = ["winter", "spring", "summer", "fall"];
    let i = order.indexOf(state.archive.season) + dir, y = state.archive.year;
    if (i < 0) { i = 3; y--; } else if (i > 3) { i = 0; y++; }
    if (y < 1917 || y > now + 1) return;
    state.archive.season = order[i]; state.archive.year = y;
    $("a-season").value = order[i]; $("a-year").value = y;
    loadView(true);
  };
  $("a-prev").addEventListener("click", () => step(-1));
  $("a-next").addEventListener("click", () => step(1));
}

/* ---------- Watchlist export / import (people want to own their list) ---------- */
$("wl-export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ app: "animemory", version: 1, exported: new Date().toISOString(), items: watchlist }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `animemory-watchlist-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  els.status.textContent = `Exported ${Object.keys(watchlist).length} anime.`;
});
$("wl-import").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const items = cleanWatchlist(data.items || data);
    if (!Object.keys(items).length) throw new Error("empty");
    const before = JSON.stringify(watchlist);
    let added = 0, updated = 0, kept = 0;
    for (const [k, v] of Object.entries(items)) {
      const cur = watchlist[k];
      if (!cur) { watchlist[k] = v; added++; continue; }
      // Keep whichever copy is further along, and fill gaps from the other one.
      const ahead = (v.progress || 0) > (cur.progress || 0) ? v : cur;
      const other = ahead === v ? cur : v;
      const merged = { ...other, ...ahead, notes: ahead.notes || other.notes, myScore: ahead.myScore || other.myScore };
      const changed = Object.keys({ ...cur, ...merged }).some((f) => String(merged[f] ?? "") !== String(cur[f] ?? ""));
      if (changed) { watchlist[k] = merged; updated++; } else kept++;
    }
    saveWL();
    renderWatchlist();
    els.status.textContent = `Imported: ${added} new, ${updated} updated, ${kept} already up to date. Your list now has ${Object.keys(watchlist).length}.`;
    toast(`Imported ${added} new and updated ${updated}`, () => {
      watchlist = cleanWatchlist(JSON.parse(before)); saveWL(); renderWatchlist();
      els.status.textContent = "Import undone.";
    });
  } catch {
    els.status.textContent = "That file isn't an Animemory watchlist export. Choose the .json file you exported.";
  }
});

/* ---------- Random pick ---------- */
async function surprise() {
  const btns = document.querySelectorAll("[data-random]");
  btns.forEach((b) => (b.disabled = true));
  try {
    // /random/anime must not be cached, so add a unique value to the URL each time
    const json = await api(`${API}/random/anime?sfw&r=${Date.now()}`);
    state.cache.set(`anime:${json.data.mal_id}`, json.data);
    openDetail(json.data.mal_id);
  } catch {
    els.status.textContent = "Couldn't pick a random anime. Try again in a moment.";
  } finally {
    btns.forEach((b) => (b.disabled = false));
  }
}
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-random]")) surprise();
});

/* ---------- Header: menu, search toggle, watchlist ---------- */
const menuBtn = $("menu-btn");
function closeMenu() {
  els.menu.hidden = true;
  menuBtn.setAttribute("aria-expanded", false);
  menuBtn.setAttribute("aria-label", "Open menu");
}
menuBtn.addEventListener("click", () => {
  const open = els.menu.hidden;
  els.menu.hidden = !open;
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
// Footer links jump to a browse tab, like the menu.
document.querySelector(".foot-nav").addEventListener("click", (e) => {
  const a = e.target.closest("a[data-go]");
  if (!a) return;
  state.query = "";
  if (a.dataset.go === "gems" && !gemsBuilt) { gemsBuilt = true; buildGems(); }
  setView(a.dataset.go);
});
els.menu.addEventListener("click", (e) => {
  if (e.target.closest("[data-random]")) return closeMenu();
  const a = e.target.closest("a");
  if (!a) return;
  closeMenu();
  if (a.dataset.go) { state.query = ""; setView(a.dataset.go); }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !els.menu.hidden) { closeMenu(); menuBtn.focus(); } });
document.addEventListener("click", (e) => {
  if (!els.menu.hidden && !e.target.closest("#menu, #menu-btn")) closeMenu();
});
const searchToggle = $("search-toggle");
searchToggle.addEventListener("click", () => {
  const open = els.form.classList.toggle("is-open");
  searchToggle.setAttribute("aria-expanded", open);
  if (open) els.input.focus();
});
$("wl-btn").addEventListener("click", () => {
  state.query = "";
  setView("watchlist");
  $("browse").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
});
// Arrow keys move between tabs, as screen-reader users expect from a tab list.
document.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
  const list = e.target.closest?.('[role="tablist"]');
  if (!list) return;
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const i = tabs.indexOf(document.activeElement);
  if (i < 0) return;
  const n = tabs.length;
  const next = tabs[e.key === "Home" ? 0 : e.key === "End" ? n - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + n) % n];
  next.focus();
  next.click();
  e.preventDefault();
});
// "/" jumps to search, like many catalog sites.
document.addEventListener("keydown", (e) => {
  if (e.key !== "/" || e.target.closest("input, textarea, select, [contenteditable]")) return;
  e.preventDefault();
  if (getComputedStyle(els.form).display === "none") { els.form.classList.add("is-open"); searchToggle.setAttribute("aria-expanded", true); }
  els.input.focus();
});

/* ---------- Right picture for every anime ---------- */
// Order: MyAnimeList large → other MyAnimeList sizes → AniList cover (matched by MyAnimeList id) → title card.
function placeholderImg(title) {
  const words = String(title || "Anime").split(/\s+/);
  const lines = [];
  for (const w of words) {
    const last = lines[lines.length - 1];
    if (last && (last + " " + w).length <= 14) lines[lines.length - 1] = last + " " + w;
    else lines.push(w.slice(0, 16));
    if (lines.length > 4) break;
  }
  const x = (t) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
  const text = lines.slice(0, 4).map((l, i) => `<text x="20" y="${70 + i * 34}" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#f5f2f4">${x(l)}</text>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2531"/><stop offset="1" stop-color="#5a1418"/></linearGradient></defs><rect width="300" height="450" fill="url(#g)"/>${text}<text x="20" y="420" font-family="Arial,sans-serif" font-size="16" fill="#ff8a8f">No poster available</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
const Q_COVERS = `query ($ids: [Int]) { Page(perPage: 50) { media(idMal_in: $ids, type: ANIME) { idMal coverImage { extraLarge large } } } }`;
const coverCache = new Map();
const coverWait = new Map();
let coverTimer = null;
function coverFromAniList(id) {
  if (coverCache.has(id)) return Promise.resolve(coverCache.get(id));
  return new Promise((resolve) => {
    if (!coverWait.has(id)) coverWait.set(id, []);
    coverWait.get(id).push(resolve);
    clearTimeout(coverTimer);
    coverTimer = setTimeout(flushCovers, 300); // ask for many covers in one request
  });
}
async function flushCovers() {
  const batch = [...coverWait.entries()].slice(0, 50);
  batch.forEach(([id]) => coverWait.delete(id));
  const found = {};
  try {
    const data = await anilist(Q_COVERS, { ids: batch.map(([id]) => id) });
    for (const m of data.Page.media) found[m.idMal] = m.coverImage?.extraLarge || m.coverImage?.large || null;
  } catch {}
  for (const [id, waiters] of batch) {
    coverCache.set(id, found[id] || null);
    waiters.forEach((w) => w(found[id] || null));
  }
  if (coverWait.size) coverTimer = setTimeout(flushCovers, 300);
}
// Backup pictures, in order: AniList cover → MyAnimeList picture gallery → Kitsu poster.
// The title card is only used when all of them have nothing.
const coverSearch = new Map();
function findCover(id) {
  if (!coverSearch.has(id)) coverSearch.set(id, (async () => {
    const ani = await coverFromAniList(id);
    if (ani && !PLACEHOLDER_RE.test(ani)) return ani;
    try {
      const json = await api(`${API}/anime/${id}/pictures`);
      const pic = (json.data || []).map((p) => {
        const i = p.images || p;
        return i.webp?.large_image_url || i.jpg?.large_image_url || i.jpg?.image_url;
      }).find((u) => u && !PLACEHOLDER_RE.test(u));
      if (pic) return pic;
    } catch {}
    try {
      // Kitsu, a third anime database, matched by MyAnimeList id
      const res = await fetch(`https://kitsu.io/api/edge/mappings?filter[externalSite]=myanimelist/anime&filter[externalId]=${id}&include=item`, { headers: { Accept: "application/vnd.api+json" } });
      if (res.ok) {
        const json = await res.json();
        const item = (json.included || []).find((x) => x.type === "anime") || json.included?.[0];
        const pi = item?.attributes?.posterImage;
        const url = pi?.large || pi?.medium || pi?.original || pi?.small;
        if (url && !PLACEHOLDER_RE.test(url)) return url;
      }
    } catch {}
    return null;
  })());
  return coverSearch.get(id);
}
function useAniListCover(img) {
  const id = +img.dataset.mal;
  if (!id || img.dataset.triedAni) return false;
  img.dataset.triedAni = "1";
  findCover(id).then((url) => {
    if (url) img.src = url;
    else if (!img.src.startsWith("data:")) img.src = placeholderImg(img.dataset.title);
  });
  return true;
}
document.addEventListener("error", (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || img.dataset.title === undefined) return;
  // a <picture>'s phone version failed: drop it so the backups below take effect
  if (img.parentElement?.tagName === "PICTURE" && img.parentElement.querySelector("source")) {
    img.parentElement.querySelectorAll("source").forEach((x) => x.remove());
    return;
  }
  const rest = (img.dataset.altSrc || "").split(" ").filter(Boolean);
  if (rest.length) {
    img.dataset.altSrc = rest.slice(1).join(" ");
    img.src = rest[0];
    return;
  }
  if (useAniListCover(img)) return;
  if (!img.dataset.title) {
    // extras without a title (episode thumbnails, gallery pictures, banners): just hide them when broken
    img.closest(".ep-no")?.classList.remove("has-thumb");
    img.closest(".pics a")?.remove();
    img.remove();
    return;
  }
  if (!img.src.startsWith("data:")) img.src = placeholderImg(img.dataset.title);
}, true);
// Shows with no picture at all on MyAnimeList: look for the AniList cover right away.
new MutationObserver(() => {
  document.querySelectorAll("img[data-need-cover]").forEach((img) => {
    img.removeAttribute("data-need-cover");
    useAniListCover(img);
  });
}).observe(document.body, { childList: true, subtree: true });

/* ---------- "Can't remember the name?" finder ---------- */
// Free mode: turns words in the description into AniList genres and tags, decades, formats,
// character names and title words. AI mode asks Claude with the visitor's own API key (see below).
const Q_TAGLIST = `query { MediaTagCollection { name category isAdult } GenreCollection }`;
const Q_FIND = `query ($tags: [String], $genres: [String], $formats: [MediaFormat], $from: FuzzyDateInt, $to: FuzzyDateInt) {
  Page(perPage: 12) { media(type: ANIME, isAdult: false, tag_in: $tags, genre_in: $genres, format_in: $formats,
    startDate_greater: $from, startDate_lesser: $to, sort: [POPULARITY_DESC]) { ${MEDIA_FIELDS} } } }`;
const Q_TITLE = `query ($search: String) { Page(perPage: 6) { media(type: ANIME, isAdult: false, search: $search, sort: [SEARCH_MATCH]) { ${MEDIA_FIELDS} } } }`;
const Q_CHAR = `query ($search: String) { Page(perPage: 4) { characters(search: $search, sort: SEARCH_MATCH) { name { full }
  media(sort: POPULARITY_DESC, perPage: 3) { nodes { type ${MEDIA_FIELDS} } } } } }`;
// Everyday words (English and Spanish) for AniList genre and tag names. Only names AniList really has are used.
const HINTS = {
  pirate: "Pirates", pirata: "Pirates", ninja: "Ninja", samurai: "Samurai", vampire: "Vampire", vampiro: "Vampire",
  zombie: "Zombie", zombi: "Zombie", demon: "Demons", demonio: "Demons", ghost: "Ghost", fantasma: "Ghost",
  witch: "Witch", bruja: "Witch", dragon: "Dragons", robot: "Robots", "giant robot": "Mecha", mecha: "Mecha",
  space: "Space", espacio: "Space", spaceship: "Space", alien: "Aliens", "time travel": "Time Manipulation",
  "viaje en el tiempo": "Time Manipulation", "time loop": "Time Loop", "another world": "Isekai", "otro mundo": "Isekai",
  isekai: "Isekai", transported: "Isekai", reincarnat: "Reincarnation", reencarn: "Reincarnation",
  "video game": "Video Games", videojuego: "Video Games", "virtual reality": "Virtual World", school: "School",
  escuela: "School", colegio: "School", "high school": "School", idol: "Idol", band: "Band", banda: "Band",
  cooking: "Food", cocina: "Food", food: "Food", comida: "Food", basketball: "Basketball", baloncesto: "Basketball",
  volleyball: "Volleyball", voleibol: "Volleyball", soccer: "Football", futbol: "Football", baseball: "Baseball",
  beisbol: "Baseball", boxing: "Boxing", boxeo: "Boxing", swimming: "Swimming", tennis: "Tennis", tenis: "Tennis",
  cycling: "Cycling", detective: "Detective", magic: "Magic", magia: "Magic", "magical girl": "Mahou Shoujo",
  "chica magica": "Mahou Shoujo", cat: "Cats", gato: "Cats", dog: "Dogs", perro: "Dogs", apocalyp: "Post-Apocalyptic",
  war: "War", guerra: "War", military: "Military", militar: "Military", superpower: "Super Power",
  "super power": "Super Power", poderes: "Super Power", superhero: "Superhero", "martial art": "Martial Arts",
  "artes marciales": "Martial Arts", sword: "Swordplay", espada: "Swordplay", assassin: "Assassins", asesino: "Assassins",
  survival: "Survival", supervivencia: "Survival", "death game": "Death Game", "body swap": "Body Swapping",
  "swap bodies": "Body Swapping", "swapped bodies": "Body Swapping", "switch bodies": "Body Swapping",
  "intercambia cuerpo": "Body Swapping", "intercambian cuerpo": "Body Swapping", "cambian de cuerpo": "Body Swapping",
  amnesia: "Amnesia", doctor: "Medicine", office: "Workplace", trabajo: "Workplace", romance: "Romance",
  love: "Romance", amor: "Romance", funny: "Comedy", comedy: "Comedy", comedia: "Comedy", scary: "Horror",
  horror: "Horror", terror: "Horror", miedo: "Horror", sad: "Drama", triste: "Drama", mystery: "Mystery",
  misterio: "Mystery", sports: "Sports", deporte: "Sports", "slice of life": "Slice of Life", psycholog: "Psychological",
  psicolog: "Psychological", thriller: "Thriller", fantasy: "Fantasy", fantasia: "Fantasy", "sci-fi": "Sci-Fi",
  "science fiction": "Sci-Fi", "ciencia ficcion": "Sci-Fi", future: "Sci-Fi", futuro: "Sci-Fi",
  supernatural: "Supernatural", sobrenatural: "Supernatural", adventure: "Adventure", aventura: "Adventure",
  fight: "Action", pelea: "Action", battle: "Action", batalla: "Action", music: "Music", musica: "Music",
};
const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
let tagListPromise = null;
function loadTagList() {
  tagListPromise ||= anilist(Q_TAGLIST).then((d) => ({
    tags: new Set(d.MediaTagCollection.filter((t) => !t.isAdult && !/sexual/i.test(t.category || "")).map((t) => t.name)),
    genres: new Set(d.GenreCollection.filter((g) => g !== "Hentai")),
  })).catch((e) => { tagListPromise = null; throw e; });
  return tagListPromise;
}
function readMemory(text, lists) {
  const t = ` ${norm(text)} `;
  const has = (k) => {
    const e = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // short words must be whole words ("cat" shouldn't match "catch"); longer ones may be word starts
    return new RegExp(k.length <= 4 ? `[^a-z]${e}(e?s)?[^a-z]` : `[^a-z]${e}`).test(t);
  };
  const genres = [], tags = [];
  const add = (name) => {
    if (lists.genres.has(name)) { if (!genres.includes(name)) genres.push(name); }
    else if (lists.tags.has(name) && !tags.includes(name)) tags.push(name);
  };
  for (const [k, name] of Object.entries(HINTS)) if (has(k)) add(name);
  // Any AniList tag or genre named directly ("Pirates" → "pirate", "Time Skip"…)
  for (const name of [...lists.genres, ...lists.tags]) {
    const k = norm(name).replace(/s$/, "");
    if (k.length >= 5 && has(k)) add(name);
  }
  let from = null, to = null;
  const decade = t.match(/(?:19|20)?(\d)0'?s|anos? (?:19|20)?(\d)0|los (\d)0/);
  if (decade) {
    const d = +(decade[1] || decade[2] || decade[3]);
    const start = d >= 6 ? 1900 + d * 10 : 2000 + d * 10;
    from = start * 10000; to = (start + 10) * 10000;
  }
  const year = t.match(/\b(19[5-9]\d|20[0-3]\d)\b/);
  if (year) { from = (+year[1] - 1) * 10000 + 1231; to = (+year[1] + 1) * 10000 + 1231; }
  if (!from && /\b(old|viej|antigu|classic|clasic)/.test(t)) to = 20060000;
  if (!from && /\b(new|recent|nuev|recient)/.test(t)) from = 20180000;
  const formats = /\b(movie|film|pelicula)/.test(t) ? ["MOVIE"] : /\bova\b/.test(t) ? ["OVA"] : null;
  // Capitalised words in the middle of a sentence are probably names ("a guy called Luffy").
  const names = (text.match(/(?<=[a-z,] )[A-Z][\w'-]+(?: [A-Z][\w'-]+)?/g) || []).filter((w) => !/^(I|The|A|An|El|La|Los|Las|Un|Una)$/.test(w));
  const quoted = text.match(/["“']([^"”']{3,40})["”']/)?.[1] || null;
  return { genres: genres.slice(0, 2), tags: tags.slice(0, 4), from, to, formats, names, quoted };
}
const mem = { req: 0 };
async function findFromMemory(text) {
  const req = ++mem.req;
  const out = $("mem-results");
  out.hidden = false;
  out.innerHTML = `<p class="note">Searching…</p>`;
  const groups = { ai: null, matches: [] };
  const render = () => {
    if (req !== mem.req) return;
    let html = "";
    if (groups.ai?.items?.length) {
      html += `<section class="soon-group"><h3>AI suggestions</h3><div class="soon-grid">${groups.ai.items.map((it) =>
        soonCard(it.a, `<span class="conf conf-${esc(it.confidence)}">${esc(cap(it.confidence))} match</span> ${esc(it.why)}`)).join("")}</div>
        ${groups.ai.follow_up ? `<p class="note">To narrow it down: ${esc(groups.ai.follow_up)}</p>` : ""}</section>`;
    } else if (groups.ai?.pending) {
      html += `<p class="note">Asking Claude with your key…</p>`;
    } else if (groups.ai?.error) {
      html += `<p class="note">AI search: ${esc(groups.ai.error)}</p>`;
    }
    if (groups.matches.length) {
      html += `<section class="soon-group"><h3>${groups.ai?.items?.length ? "More possible matches" : "Possible matches"}</h3><div class="soon-grid">${groups.matches.slice(0, 12).map((it) =>
        soonCard(it.a, `Matches ${it.why.map((w) => `<strong>${esc(w)}</strong>`).join(", ")}`)).join("")}</div></section>`;
    }
    if (!html) html = groups.done
      ? `<div class="empty-state"><h3>No matches yet</h3><p>Add details like the genre, the setting, a character's name, roughly when you watched it, or whether it was a movie.</p>
          ${getAIKey() ? "" : `<button type="button" class="btn btn-ghost btn-sm" id="mem-try-ai">Try AI suggestions</button>`}</div>`
      : `<p class="note">Searching…</p>`;
    out.innerHTML = html;
    out.querySelectorAll(".save:not([aria-pressed])").forEach(setSaveBtn);
    $("mem-try-ai")?.addEventListener("click", () => { $("ai-key").open = true; $("ai-key-input").focus(); });
  };
  const score = new Map();
  const addMatch = (m, why, points) => {
    if (!m || m.isAdult || (m.type && m.type !== "ANIME")) return;
    const a = fromAni(m);
    const cur = score.get(a.mal_id) || { a, why: [], points: 0 };
    if (!cur.why.includes(why)) cur.why.push(why);
    cur.points += points;
    score.set(a.mal_id, cur);
    groups.matches = [...score.values()].sort((x, y) => y.points - x.points || (y.a.popularity || 0) - (x.a.popularity || 0));
  };
  const tryAI = async () => {
    const key = getAIKey();
    if (!key) return; // AI is optional: each visitor can add their own Claude key
    groups.ai = { pending: true };
    render();
    try {
      // Loaded only when needed. Talks straight from this browser to Anthropic with the visitor's key.
      const { identify } = await import("./vendor/claude-identify.js");
      const data = await identify(key, text);
      const items = [];
      for (const c of data.candidates || []) {
        let found = null;
        for (const q of [c.title, c.english_title].filter(Boolean)) {
          const d = await anilist(Q_TITLE, { search: q }).catch(() => null);
          const list = d?.Page.media || [];
          found = list.find((m) => !c.year || m.startDate?.year === c.year || m.seasonYear === c.year) || list[0];
          if (found) break;
        }
        if (found) items.push({ a: fromAni(found), why: c.why, confidence: c.confidence });
      }
      groups.ai = { items, follow_up: data.follow_up };
    } catch (err) {
      groups.ai = { items: [], error: err?.message || "The AI search didn't work this time." };
      if (err?.code === "auth") $("ai-key").open = true;
    } finally {
      render();
    }
  };
  const tryFree = async () => {
    let lists;
    try { lists = await loadTagList(); } catch { lists = { tags: new Set(), genres: new Set() }; }
    const h = readMemory(text, lists);
    const jobs = [];
    const words = text.trim().split(/\s+/);
    if (h.quoted || words.length <= 5) {
      jobs.push(anilist(Q_TITLE, { search: h.quoted || text.trim() }).then((d) =>
        d.Page.media.forEach((m, i) => addMatch(m, "the title", 8 - i))).catch(() => {}));
    }
    for (const name of h.names.slice(0, 2)) {
      jobs.push(anilist(Q_CHAR, { search: name }).then((d) => d.Page.characters.forEach((c, i) =>
        (c.media?.nodes || []).forEach((m) => addMatch(m, `character ${c.name.full}`, 7 - i)))).catch(() => {}));
    }
    if (h.genres.length || h.tags.length || h.from || h.formats) {
      jobs.push((async () => {
        let tags = [...h.tags], genres = [...h.genres];
        const labelFor = () => [...genres, ...tags,
          h.from ? `${String(h.from).slice(0, 4)}–${h.to ? String(h.to).slice(0, 4) : "now"}` : null,
          h.formats ? "movie" : null].filter(Boolean).join(", ");
        // AniList needs every listed genre and tag to match, so loosen the search step by step,
        // but keep the most specific results found rather than drifting into "just popular shows".
        let best = null;
        for (let attempt = 0; attempt < 6; attempt++) {
          const d = await anilist(Q_FIND, { tags: tags.length ? tags : null, genres: genres.length ? genres : null, formats: h.formats, from: h.from, to: h.to }).catch(() => null);
          const list = d?.Page.media || [];
          if (list.length && !best) best = { list, label: labelFor(), strength: tags.length + genres.length };
          if (list.length >= 3) { best = { list, label: labelFor(), strength: tags.length + genres.length }; break; }
          if (!tags.length && !genres.length) break;
          if (tags.length) tags.pop(); else genres.pop();
        }
        if (best && (best.strength || h.from || h.formats)) {
          best.list.forEach((m, i) => addMatch(m, best.label, 6 - i * 0.3 + best.strength));
        }
      })());
    }
    await Promise.all(jobs);
    groups.done = true;
    render();
  };
  render();
  await Promise.all([tryAI(), tryFree()]);
}
// Visitor's own Claude API key: stays in this browser (localStorage), sent only to Anthropic.
const AI_KEY = "animemory.anthropicKey";
let aiKeyMemory = "";
function getAIKey() {
  try { return localStorage.getItem(AI_KEY) || aiKeyMemory; } catch { return aiKeyMemory; }
}
function showAIKeyState() {
  const has = !!getAIKey();
  $("ai-key-status").textContent = has
    ? "AI suggestions are on. Your key is saved only in this browser."
    : "AI suggestions are off. Keyword search still works for everyone.";
  $("ai-key-remove").hidden = !has;
  $("ai-key-state").textContent = has ? "On" : "Off";
  $("ai-key-state").classList.toggle("on", has);
}
$("ai-key-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const key = $("ai-key-input").value.trim();
  if (!/^sk-ant-[\w-]{20,}$/.test(key)) {
    $("ai-key-status").textContent = "That doesn't look like an Anthropic API key. It starts with sk-ant-.";
    return;
  }
  aiKeyMemory = key;
  try { localStorage.setItem(AI_KEY, key); } catch {}
  $("ai-key-input").value = "";
  showAIKeyState();
});
$("ai-key-remove").addEventListener("click", () => {
  aiKeyMemory = "";
  try { localStorage.removeItem(AI_KEY); } catch {}
  showAIKeyState();
});
showAIKeyState();

$("mem-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = $("mem-input").value.trim();
  if (text.length < 4) { $("mem-results").hidden = false; $("mem-results").innerHTML = `<p class="note">Describe a little more of what you remember.</p>`; return; }
  findFromMemory(text);
});
$("mem-examples").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $("mem-input").value = b.textContent;
  findFromMemory(b.textContent);
});
$("mem-results").addEventListener("click", (e) => {
  const save = e.target.closest(".save");
  if (save) return saveFromButton(save);
  const t = e.target.closest("[data-trailer]");
  if (t) return openDetail(idOf(t.dataset.trailer), true);
  const o = e.target.closest(".soon-open");
  if (o) openDetail(idOf(o.dataset.id));
});

/* ---------- Start ---------- */
rove(els.tabs);
rove($("soon-modes"));
[els.tabs, els.days, els.trend, els.strip, els.spot, $("soon-modes")].forEach(edgeFade);
$("spot-prev").addEventListener("click", () => els.spot.scrollBy({ left: -els.spot.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" }));
$("spot-next").addEventListener("click", () => els.spot.scrollBy({ left: els.spot.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" }));
$("trend-prev").addEventListener("click", () => els.trend.scrollBy({ left: -els.trend.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" }));
$("trend-next").addEventListener("click", () => els.trend.scrollBy({ left: els.trend.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" }));
buildCatalog();
buildArchive();
let gemsBuilt = false;
els.tabs.addEventListener("click", (e) => { if (!gemsBuilt && e.target.closest('[data-view="gems"]')) { gemsBuilt = true; buildGems(); } });
els.menu.addEventListener("click", (e) => { if (!gemsBuilt && e.target.closest('[data-go="gems"]')) { gemsBuilt = true; buildGems(); } });
saveWL();
loadHome();
buildDays();
loadView(true);
const linked = location.hash.match(/^#anime-(\d+)$/);
if (linked) openDetail(+linked[1]);
