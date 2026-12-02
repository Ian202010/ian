// Ianime — anime discovery page.
// Data: Jikan (https://jikan.moe, MyAnimeList data) for the catalog and details,
// AniList (https://anilist.co/graphiql) for trending, exact episode countdowns, banners and extra trailers.
// Endpoints and parameters checked against Jikan's OpenAPI spec (jikan-me/jikan-rest).
const API = "https://api.jikan.moe/v4";
const ANILIST = "https://graphql.anilist.co";
const WL_KEY = "ianime.watchlist.v1";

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
  wlBadge: $("wl-badge"), slides: $("spot-slides"), dots: $("spot-dots"),
  spotControls: $("spot-controls"), trend: $("trend-row"), menu: $("menu"),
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
function api(url, tries = 3) {
  if (state.cache.has(url)) return Promise.resolve(state.cache.get(url));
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
  return p;
}

/* ---------- AniList GraphQL, with its own queue (about 30 requests/minute allowed) ---------- */
const MEDIA_FIELDS = `id idMal siteUrl isAdult format episodes genres averageScore popularity status
  title { romaji english } coverImage { extraLarge large color } bannerImage
  startDate { year month day } season seasonYear description(asHtml: false)
  trailer { id site } nextAiringEpisode { airingAt episode }
  studios(isMain: true) { nodes { name } }`;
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
    url: m.siteUrl, popularity: m.popularity,
  };
  if (!state.cache.has(`anime:${id}`)) state.cache.set(`anime:${id}`, a);
  return a;
}

/* ---------- Watchlist (localStorage) with progress, score and notes ---------- */
function loadWL() {
  try { return JSON.parse(localStorage.getItem(WL_KEY)) || {}; } catch { return {}; }
}
let watchlist = loadWL();
function saveWL() {
  try { localStorage.setItem(WL_KEY, JSON.stringify(watchlist)); } catch {}
  const n = Object.keys(watchlist).length;
  els.wlCount.textContent = n;
  els.wlBadge.textContent = n;
  els.wlBadge.hidden = n === 0;
}
function slim(a) {
  return { mal_id: a.mal_id, title: displayTitle(a), image: poster(a), score: a.score,
    episodes: a.episodes, type: a.type, year: a.year, list: "plan", progress: 0, myScore: "", notes: "",
    added: Date.now() };
}
function toggleSave(a) {
  if (watchlist[a.mal_id]) delete watchlist[a.mal_id];
  else watchlist[a.mal_id] = slim(a);
  saveWL();
  document.querySelectorAll(".save").forEach((b) => { if (b.dataset.id === String(a.mal_id)) setSaveBtn(b); });
  if (state.view === "watchlist") renderWatchlist();
}
function setSaveBtn(btn) {
  const on = !!watchlist[btn.dataset.id];
  btn.setAttribute("aria-pressed", on);
  btn.textContent = on ? "✓" : "+";
  btn.setAttribute("aria-label", `${on ? "Remove from" : "Add to"} watchlist: ${btn.dataset.title}`);
}
function saveFromButton(btn) {
  const a = state.cache.get(`anime:${idOf(btn.dataset.id)}`) || watchlist[btn.dataset.id];
  if (a) toggleSave(a);
}

/* ---------- Helpers ---------- */
const displayTitle = (a) => a.title_english || a.title;
const poster = (a) => a.image || a.images?.webp?.large_image_url || a.images?.jpg?.large_image_url || "";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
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
  els.dayLabel.textContent = idx === jstDayIndex() ? "today" : `on ${DAYS[idx][1]}`;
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
      const cd = at && at > now
        ? `<span class="cd">in <span data-at="${at}" data-past="airing">${until(at)}</span></span>`
        : at && now - at < 86400 ? `<span class="cd done">Aired</span>` : "";
      return `
      <button class="slot" data-id="${a.mal_id}">
        <span class="time">${esc(t || "TBA")}</span>${cd}
        <img src="${esc(poster(a))}" alt="" loading="lazy">
        <span class="name">${esc(displayTitle(a))}</span>
      </button>`;
    }).join("");
    shows.forEach((a) => state.cache.set(`anime:${a.mal_id}`, a));
  } catch (err) {
    els.strip.innerHTML = `<p class="empty">Couldn't load the schedule (${esc(err.message)}). Refresh the page to try again.</p>`;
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
      <button class="card-open" data-id="${esc(a.mal_id)}">
        <div class="poster">
          <img src="${esc(poster(a))}" alt="" loading="lazy">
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
  els.grid.hidden = v === "soon";
  if (v === "soon") {
    state.req++;
    els.more.hidden = true;
    els.status.textContent = "";
    return loadSoon(true);
  }
  if (v === "watchlist") { state.req++; return renderWatchlist(); }
  const req = ++state.req; // newer requests win; older responses are ignored
  if (reset) { state.page = 1; els.grid.innerHTML = skeletons(); }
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
        ? `<div class="empty-state"><h3>No matches</h3><p>Nothing found for “${esc(state.query)}”. Try the Japanese title, a shorter word, or browse All anime A–Z.</p></div>`
        : `<div class="empty-state"><h3>Nothing here</h3><p>No anime match these filters. Remove a filter to see more.</p></div>`;
    } else appendCards(list);
    const total = json.pagination?.items?.total;
    const count = total != null ? `${total.toLocaleString()} anime` : "";
    if (v === "search") els.status.textContent = `Results for “${state.query}”${count ? `: ${count}` : ""}`;
    else if (v === "catalog") els.status.textContent = count ? `${count} in the database match` : "";
    else if (v === "archive") els.status.textContent = `${cap(state.archive.season)} ${state.archive.year}${count ? `: ${count}` : ""}`;
    els.more.hidden = !json.pagination?.has_next_page;
  } catch (err) {
    if (req !== state.req) return;
    if (reset) els.grid.innerHTML = "";
    els.status.textContent = `Couldn't load anime (${err.message}). Press Load more or switch tabs to try again.`;
    els.more.hidden = false;
  } finally {
    if (req === state.req) els.more.disabled = false;
  }
}

const listLabel = (l) => ({ plan: "Plan to watch", watching: "Watching", done: "Finished", paused: "Paused", dropped: "Dropped" }[l] || "Plan to watch");
const LISTS = ["watching", "plan", "paused", "done", "dropped"];
function renderWatchlist() {
  const items = Object.values(watchlist);
  els.more.hidden = true;
  els.status.textContent = items.length ? `${items.length} saved` : "";
  if (!items.length) {
    els.grid.innerHTML = `<div class="empty-state"><h3>Your watchlist is empty</h3><p>Press + on any poster to save a show here, or import a list you exported before.</p></div>`;
    return;
  }
  items.sort((a, b) => LISTS.indexOf(a.list) - LISTS.indexOf(b.list) || (b.added || 0) - (a.added || 0));
  els.grid.innerHTML = "";
  appendCards(items.map((w) => ({
    ...w, title_english: null,
    metaOverride: [listLabel(w.list), w.progress ? `Ep ${w.progress}${w.episodes ? `/${w.episodes}` : ""}` : null, w.myScore ? `My score ${w.myScore}` : null].filter(Boolean).join(", "),
  })), false);
}

function setView(view) {
  state.view = view;
  els.tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.view === view));
  if (view === "catalog") loadGenres();
  loadView(true);
}
els.tabs.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-view]");
  if (b) { state.query = ""; setView(b.dataset.view); }
});
els.more.addEventListener("click", () => { state.page += 1; loadView(false); });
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
  if (!els.dialog.open) els.dialog.showModal();
  if (!isMal) return; // AniList-only entry: everything we know is already shown
  try { history.replaceState(null, "", `#anime-${id}`); } catch {}
  try {
    const json = await api(`${API}/anime/${id}/full`);
    if (els.dialog.open && req === state.detailReq) {
      // keep the extras an AniList copy had (wide banner, exact next episode, trailer)
      const full = { ...json.data, banner: quick?.banner, next: quick?.next };
      if (!hasTrailer(full) && quick && hasTrailer(quick)) full.trailer = quick.trailer;
      renderDetail(full, false);
    }
  } catch {
    if (req !== state.detailReq) return;
    if (quick) renderDetail(quick, false);
    else els.dBody.innerHTML = `<div class="d-wrap"><p>Couldn't load this anime. Close and try again.</p></div>`;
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

function summaryHTML(a) {
  const t = displayTitle(a);
  const wiki = (a.external || []).find((x) => /wikipedia\.org/i.test(x.url || ""));
  const links = [
    wiki ? ["Read the Wikipedia article", wiki.url] : ["Find it on Wikipedia", `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(`${t} anime`)}`],
    ["Watch a recap video", ytSearch(`${t} anime recap`)],
    ["Ver resumen en español", ytSearch(`${t} resumen anime`)],
  ];
  return `<div class="d-section links"><h3>Summary and recap</h3><ul>${links.map(([label, url]) =>
    `<li><a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a></li>`).join("")}</ul></div>`;
}

function trackHTML(a, saved) {
  if (!saved) return "";
  const max = a.episodes || saved.episodes || "";
  return `
    <div class="track">
      <label>Status
        <select id="d-list">${LISTS.map((l) => `<option value="${l}" ${saved.list === l ? "selected" : ""}>${listLabel(l)}</option>`).join("")}</select>
      </label>
      <label>Episodes watched
        <span class="prog">
          <input id="d-prog" type="number" inputmode="numeric" min="0" ${max ? `max="${max}"` : ""} value="${saved.progress || 0}">
          <span>${max ? `of ${max}` : ""}</span>
          <button type="button" class="btn btn-ghost btn-sm" id="d-plus">+1</button>
        </span>
      </label>
      <label>My score
        <select id="d-score"><option value="">No score</option>${[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => `<option ${String(saved.myScore) === String(n) ? "selected" : ""}>${n}</option>`).join("")}</select>
      </label>
      <label class="wide">Notes
        <textarea id="d-notes" rows="2" maxlength="500" placeholder="Where you left off, who recommended it…">${esc(saved.notes || "")}</textarea>
      </label>
    </div>`;
}

function renderDetail(a, partial) {
  const saved = watchlist[a.mal_id];
  const facts = [
    a.score && `<li class="hl">★ ${fmtScore(a)}</li>`,
    a.rank && `<li>Rank #${a.rank}</li>`,
    a.type && `<li>${esc(a.type)}</li>`,
    a.episodes && `<li>${a.episodes} episodes</li>`,
    a.status && `<li>${esc(a.status)}</li>`,
    a.season && a.year && `<li>${esc(cap(a.season))} ${a.year}</li>`,
    a.next?.airingAt && a.next.airingAt * 1000 > Date.now() && `<li class="hl">Ep ${a.next.episode} in <span data-at="${a.next.airingAt}">${until(a.next.airingAt)}</span></li>`,
    !a.next && a.broadcast?.string && a.status === "Currently Airing" && `<li>${esc(a.broadcast.string)}</li>`,
    a.aired?.string && `<li>${esc(a.aired.string)}</li>`,
    a.duration && `<li>${esc(a.duration)}</li>`,
    a.rating && `<li>${esc(a.rating.split(" - ")[0])}</li>`,
    a.source && `<li>Source: ${esc(a.source)}</li>`,
    ...(a.studios || []).map((s) => `<li>${esc(s.name)}</li>`),
    ...[...(a.genres || []), ...(a.themes || []), ...(a.demographics || [])].map((g) => `<li>${esc(g.name)}</li>`),
  ].filter(Boolean).join("");
  const isMal = typeof a.mal_id === "number";
  els.dBody.innerHTML = `
    <div class="d-wrap">
      <img src="${esc(poster(a))}" alt="Poster for ${esc(displayTitle(a))}">
      <div>
        <h2 id="d-title">${esc(displayTitle(a))}</h2>
        ${a.title_english && a.title !== a.title_english ? `<p class="d-alt">${esc(a.title)}${a.title_japanese ? `, ${esc(a.title_japanese)}` : ""}</p>` : `<p class="d-alt">${esc(a.title_japanese || "")}</p>`}
        <ul class="facts">${facts}</ul>
        <p class="synopsis">${esc(a.synopsis || (partial ? "Loading synopsis…" : "No synopsis yet."))}</p>
        <div class="d-actions">
          <button class="btn ${saved ? "btn-ghost" : "btn-red"}" id="d-save">${saved ? "Remove from watchlist" : "Add to watchlist"}</button>
          ${a.url ? `<a class="btn btn-ghost" href="${esc(a.url)}" target="_blank" rel="noopener">${/anilist/.test(a.url) ? "AniList" : "MyAnimeList"}</a>` : ""}
        </div>
        ${trackHTML(a, saved)}
        <div class="d-section">
          <h3>Trailer</h3>
          ${hasTrailer(a) ? trailerEmbed(a) : `<div class="trailer-missing is-loading" id="d-trailer"><p>Looking for a trailer…</p></div>`}
        </div>
        <div class="d-section where">
          <h3>Where to watch</h3>
          ${a.streaming?.length
            ? `<ul>${a.streaming.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a></li>`).join("")}</ul>`
            : `<p>${partial ? "Checking streaming services…" : "No official streaming links listed yet."}</p>`}
        </div>
        ${summaryHTML(a)}
        ${relationsHTML(a)}
        <div class="recs" id="d-recs"></div>
      </div>
    </div>`;
  const req = state.detailReq;
  if (!partial) {
    if (isMal) state.cache.set(`anime:${a.mal_id}`, a);
    if (!hasTrailer(a)) findTrailer(a, req);
    if (isMal) loadRecs(a.mal_id, req);
  }
  if (state.autoplay && hasTrailer(a)) els.dBody.querySelector(".trailer")?.scrollIntoView({ block: "center" });
  $("d-save").addEventListener("click", () => { toggleSave(a); renderDetail(a, partial); });
  bindTracking(a);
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
  $("d-plus").addEventListener("click", () => setProgress((entry().progress || 0) + 1));
  $("d-list").addEventListener("change", (e) => { entry().list = e.target.value; saveWL(); if (state.view === "watchlist") renderWatchlist(); });
  $("d-score").addEventListener("change", (e) => { entry().myScore = e.target.value; saveWL(); if (state.view === "watchlist") renderWatchlist(); });
  $("d-notes").addEventListener("input", (e) => { entry().notes = e.target.value; saveWL(); });
}
$("d-close").addEventListener("click", () => els.dialog.close());
els.dialog.addEventListener("click", (e) => { if (e.target === els.dialog) els.dialog.close(); });
els.dialog.addEventListener("close", () => {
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
    `<li><button class="chip-link" data-open="${e.mal_id}"><span>${esc(r.relation)}</span> ${esc(e.name)}</button></li>`).join("")).join("")}</ul></div>`;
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
        <img src="${esc(e.images?.webp?.large_image_url || e.images?.jpg?.large_image_url || "")}" alt="" loading="lazy">
        <span>${esc(e.title)}</span>
      </button>`).join("")}</div>`;
  } catch {}
}
els.dBody.addEventListener("click", (e) => {
  const b = e.target.closest("[data-open]");
  if (b) { els.dialog.scrollTop = 0; openDetail(idOf(b.dataset.open)); }
});

/* ---------- Spotlight + Trending (AniList trending, Jikan as backup) ---------- */
const PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z" fill="currentColor"/></svg>`;
const Q_TRENDING = `query { Page(perPage: 20) { media(type: ANIME, sort: TRENDING_DESC, isAdult: false) { ${MEDIA_FIELDS} } } }`;
const spot = { items: [], i: 0, timer: null };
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
    els.slides.innerHTML = `<div class="spot-slide is-active"><div class="spot-text"><p class="spot-rank">Spotlight unavailable</p><h2 class="spot-title">Refresh the page to try again.</h2></div></div>`;
  }
  try {
    const json = await api(`${API}/top/anime?sfw&filter=airing&limit=10`);
    const list = uniq(json.data).slice(0, 10);
    list.forEach((a) => state.cache.set(`anime:${a.mal_id}`, a));
    renderTrending(list);
  } catch {
    els.trend.innerHTML = `<p class="note">Couldn't load trending anime. Refresh to try again.</p>`;
  }
}
function renderSpotlight(items) {
  spot.items = items;
  els.slides.innerHTML = items.map((a, i) => `
    <article class="spot-slide${i === 0 ? " is-active" : ""}" aria-roledescription="slide" aria-label="${i + 1} of ${items.length}">
      <img class="spot-bg${a.banner ? " is-banner" : ""}" src="${esc(a.banner || poster(a))}" alt="" ${i ? 'loading="lazy"' : ""}>
      <img class="spot-poster" src="${esc(poster(a))}" alt="" ${i ? 'loading="lazy"' : ""}>
      <div class="spot-text">
        <p class="spot-rank">#${i + 1} Spotlight</p>
        <h2 class="spot-title">${esc(displayTitle(a))}</h2>
        <p class="spot-meta">${a.score ? `<b>★ ${fmtScore(a)}</b>` : ""}${esc([a.type, a.episodes ? `${a.episodes} eps` : "Airing", (a.genres || []).slice(0, 2).map((g) => g.name).join(", ")].filter(Boolean).join(" | "))}</p>
        <p class="spot-syn">${esc(a.synopsis || "")}</p>
        <div class="spot-actions">
          <button class="btn btn-red" data-trailer="${esc(a.mal_id)}">${PLAY} Watch trailer</button>
          <button class="btn btn-ghost" data-detail="${esc(a.mal_id)}">Detail ›</button>
        </div>
      </div>
    </article>`).join("");
  els.dots.innerHTML = items.map((a, i) => `<button aria-label="Show spotlight ${i + 1}: ${esc(displayTitle(a))}" aria-current="${i === 0}"></button>`).join("");
  els.spotControls.hidden = items.length < 2;
  spot.i = 0;
  startAuto();
}
function renderTrending(list) {
  els.trend.innerHTML = list.map((a, i) => `
    <button class="trend" data-id="${esc(a.mal_id)}" aria-label="Trending number ${i + 1}: ${esc(displayTitle(a))}">
      <img src="${esc(poster(a))}" alt="" loading="lazy">
      <span class="rank" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
      <span class="t-name" aria-hidden="true">${esc(displayTitle(a))}</span>
    </button>`).join("");
}
function showSlide(n) {
  if (!spot.items.length) return;
  spot.i = (n + spot.items.length) % spot.items.length;
  els.slides.querySelectorAll(".spot-slide").forEach((s, i) => s.classList.toggle("is-active", i === spot.i));
  els.dots.querySelectorAll("button").forEach((d, i) => d.setAttribute("aria-current", i === spot.i));
}
function startAuto() {
  clearInterval(spot.timer);
  if (!reduceMotion) spot.timer = setInterval(() => showSlide(spot.i + 1), 7000);
}
$("spot-prev").addEventListener("click", () => { showSlide(spot.i - 1); startAuto(); });
$("spot-next").addEventListener("click", () => { showSlide(spot.i + 1); startAuto(); });
els.dots.addEventListener("click", (e) => {
  const i = [...els.dots.children].indexOf(e.target.closest("button"));
  if (i >= 0) { showSlide(i); startAuto(); }
});
const spotEl = $("spotlight");
spotEl.addEventListener("mouseenter", () => clearInterval(spot.timer));
spotEl.addEventListener("mouseleave", startAuto);
spotEl.addEventListener("focusin", () => clearInterval(spot.timer));
let touchX = null;
spotEl.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
spotEl.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) { showSlide(spot.i + (dx < 0 ? 1 : -1)); startAuto(); }
  touchX = null;
});
els.slides.addEventListener("click", (e) => {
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
        <img src="${esc(poster(a))}" alt="" loading="lazy">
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
      els.soonList.innerHTML = `<p class="note">Couldn't load this week's episode times from AniList (${esc(err.message)}). Use the On air schedule above, or try again later.</p>`;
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
    els.soonList.innerHTML = `<p class="note">Couldn't load upcoming anime (${esc(err.message)}). Try again in a moment.</p>`;
  }
}
$("soon-modes").addEventListener("click", (e) => {
  const b = e.target.closest("[data-mode]");
  if (!b) return;
  soon.mode = b.dataset.mode;
  $("soon-modes").querySelectorAll("[data-mode]").forEach((x) => x.setAttribute("aria-selected", x === b));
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
  for (const [id, key] of [["f-type", "type"], ["f-status", "status"], ["f-genre", "genre"], ["f-order", "order"], ["f-year", "year"]]) {
    $(id).addEventListener("change", (e) => { state.catalog[key] = e.target.value; loadView(true); });
  }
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
  const blob = new Blob([JSON.stringify({ app: "ianime", version: 1, exported: new Date().toISOString(), items: watchlist }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `ianime-watchlist-${new Date().toISOString().slice(0, 10)}.json`;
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
    const items = data.items || data;
    let added = 0;
    for (const [k, v] of Object.entries(items)) {
      if (!v || typeof v !== "object" || !v.mal_id || !v.title) continue;
      if (!watchlist[k]) added++;
      watchlist[k] = { ...watchlist[k], ...v };
    }
    saveWL();
    renderWatchlist();
    els.status.textContent = `Imported ${added} new anime. Your list now has ${Object.keys(watchlist).length}.`;
  } catch {
    els.status.textContent = "That file isn't an Ianime watchlist export. Choose the .json file you exported.";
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
els.menu.addEventListener("click", (e) => {
  if (e.target.closest("[data-random]")) return closeMenu();
  const a = e.target.closest("a");
  if (!a) return;
  closeMenu();
  if (a.dataset.go) { state.query = ""; setView(a.dataset.go); }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !els.menu.hidden) { closeMenu(); menuBtn.focus(); } });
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
document.querySelectorAll('[role="tablist"]').forEach((list) => list.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const i = tabs.indexOf(document.activeElement);
  if (i < 0) return;
  const next = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
  next.focus();
  next.click();
  e.preventDefault();
}));

/* ---------- Start ---------- */
buildCatalog();
buildArchive();
saveWL();
loadHome();
buildDays();
loadView(true);
const linked = location.hash.match(/^#anime-(\d+)$/);
if (linked) openDetail(+linked[1]);
