// Ianime — anime discovery page powered by the Jikan API (https://jikan.moe)
const API = "https://api.jikan.moe/v4";
const WL_KEY = "ianime.watchlist.v1";

const DAYS = [
  ["monday", "Mon", "月"], ["tuesday", "Tue", "火"], ["wednesday", "Wed", "水"],
  ["thursday", "Thu", "木"], ["friday", "Fri", "金"], ["saturday", "Sat", "土"],
  ["sunday", "Sun", "日"],
];

// Endpoints and parameters checked against Jikan's OpenAPI spec (jikan-me/jikan-rest).
// `continuing` keeps long-running shows (One Piece etc.) in season lists, like MyAnimeList does.
const VIEWS = {
  season:   (p) => `${API}/seasons/now?sfw&continuing&limit=24&page=${p}`,
  top:      (p) => `${API}/top/anime?sfw&limit=24&page=${p}`,
  popular:  (p) => `${API}/top/anime?sfw&filter=bypopularity&limit=24&page=${p}`,
  upcoming: (p) => `${API}/seasons/upcoming?sfw&limit=24&page=${p}`,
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
};

const state = {
  view: "season", page: 1, query: "", req: 0, detailReq: 0, cache: new Map(),
  catalog: { type: "", status: "", genre: "", letter: "", order: "members" },
  archive: { year: 0, season: "" },
};

/* ---------- API with a polite queue (Jikan allows ~3 requests/second) ---------- */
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
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- Watchlist (localStorage) ---------- */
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
    episodes: a.episodes, type: a.type, year: a.year, list: "plan" };
}
function toggleSave(a) {
  if (watchlist[a.mal_id]) delete watchlist[a.mal_id];
  else watchlist[a.mal_id] = slim(a);
  saveWL();
  document.querySelectorAll(`.save[data-id="${a.mal_id}"]`).forEach(setSaveBtn);
  if (state.view === "watchlist") renderWatchlist();
}
function setSaveBtn(btn) {
  const on = !!watchlist[btn.dataset.id];
  btn.setAttribute("aria-pressed", on);
  btn.textContent = on ? "✓" : "+";
  btn.setAttribute("aria-label", `${on ? "Remove from" : "Add to"} watchlist: ${btn.dataset.title}`);
}

/* ---------- Helpers ---------- */
const displayTitle = (a) => a.title_english || a.title;
const poster = (a) => a.image || a.images?.webp?.large_image_url || a.images?.jpg?.large_image_url || "";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function metaLine(a) {
  return [a.type, a.episodes ? `${a.episodes} ep` : null, a.year].filter(Boolean).join(", ");
}
function uniq(list) {
  const seen = new Set();
  return list.filter((a) => !seen.has(a.mal_id) && seen.add(a.mal_id));
}

/* ---------- On air strip ---------- */
function jstDayIndex() {
  const jst = new Date(Date.now() + (new Date().getTimezoneOffset() + 540) * 60000);
  return (jst.getDay() + 6) % 7; // Monday = 0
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
    els.strip.innerHTML = shows.map((a) => `
      <button class="slot" data-id="${a.mal_id}">
        <span class="time">${esc(a.broadcast?.time || "TBA")}</span>
        <img src="${esc(poster(a))}" alt="" loading="lazy">
        <span class="name">${esc(displayTitle(a))}</span>
      </button>`).join("");
    shows.forEach((a) => state.cache.set(`anime:${a.mal_id}`, a));
  } catch (err) {
    els.strip.innerHTML = `<p class="empty">Couldn't load the schedule (${esc(err.message)}). Refresh the page to try again.</p>`;
  }
}
els.strip.addEventListener("click", (e) => {
  const s = e.target.closest(".slot");
  if (s) openDetail(+s.dataset.id);
});

/* ---------- Browse grid ---------- */
function cardHTML(a) {
  return `
    <article class="card">
      <button class="card-open" data-id="${a.mal_id}">
        <div class="poster">
          <img src="${esc(poster(a))}" alt="" loading="lazy">
          ${a.score ? `<span class="score" aria-label="Score ${a.score}">★ ${a.score.toFixed(2)}</span>` : ""}
        </div>
        <h3>${esc(displayTitle(a))}</h3>
        <p class="meta">${esc(metaLine(a))}</p>
      </button>
      <button class="save" data-id="${a.mal_id}" data-title="${esc(displayTitle(a))}"></button>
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
  $("catalog-filters").hidden = state.view !== "catalog";
  $("archive-filters").hidden = state.view !== "archive";
  if (state.view === "watchlist") return renderWatchlist();
  const req = ++state.req; // newer requests win; older responses are ignored
  if (reset) { state.page = 1; els.grid.innerHTML = skeletons(); }
  els.more.hidden = true;
  els.more.disabled = true;
  els.status.textContent = state.view === "search" ? `Searching for “${state.query}”…` : "";
  try {
    const json = await api(VIEWS[state.view](state.page, state.query));
    if (req !== state.req) return;
    if (reset) els.grid.innerHTML = "";
    const shown = new Set([...els.grid.querySelectorAll(".card-open")].map((b) => +b.dataset.id));
    const list = uniq(json.data).filter((a) => !shown.has(a.mal_id));
    if (!list.length && reset) {
      els.grid.innerHTML = state.view === "search"
        ? `<div class="empty-state"><h3>No matches</h3><p>Nothing found for “${esc(state.query)}”. Try the Japanese title, a shorter word, or browse All anime A–Z.</p></div>`
        : `<div class="empty-state"><h3>Nothing here</h3><p>No anime match these filters. Remove a filter to see more.</p></div>`;
    } else appendCards(list);
    const total = json.pagination?.items?.total;
    const count = total != null ? `${total.toLocaleString()} anime` : "";
    if (state.view === "search") els.status.textContent = `Results for “${state.query}”${count ? `: ${count}` : ""}`;
    else if (state.view === "catalog") els.status.textContent = count ? `${count} in the database match` : "";
    else if (state.view === "archive") els.status.textContent = `${cap(state.archive.season)} ${state.archive.year}${count ? `: ${count}` : ""}`;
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
const cap = (w) => (w ? w[0].toUpperCase() + w.slice(1) : "");

function renderWatchlist() {
  const items = Object.values(watchlist);
  els.more.hidden = true;
  els.status.textContent = items.length ? `${items.length} saved` : "";
  if (!items.length) {
    els.grid.innerHTML = `<div class="empty-state"><h3>Your watchlist is empty</h3><p>Press + on any poster to save a show here. It stays in this browser.</p></div>`;
    return;
  }
  const order = { watching: 0, plan: 1, done: 2 };
  items.sort((a, b) => order[a.list] - order[b.list]);
  els.grid.innerHTML = "";
  appendCards(items.map((w) => ({ ...w, title_english: null, type: `${listLabel(w.list)} · ${w.type || ""}`.replace(/ · $/, "") })), false);
}
const listLabel = (l) => ({ plan: "Plan to watch", watching: "Watching", done: "Finished" }[l] || "Plan to watch");

function setView(view) {
  state.view = view;
  els.tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.view === view));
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
  if (save) {
    const a = state.cache.get(`anime:${save.dataset.id}`) || watchlist[save.dataset.id];
    if (a) toggleSave(a);
    return;
  }
  const open = e.target.closest(".card-open");
  if (open) openDetail(+open.dataset.id);
});

/* ---------- Detail dialog ---------- */
async function openDetail(id, autoplay = false) {
  state.autoplay = autoplay;
  const req = ++state.detailReq;
  try { history.replaceState(null, "", `#anime-${id}`); } catch {}
  const quick = state.cache.get(`anime:${id}`) || watchlist[id];
  if (quick) renderDetail(quick, true);
  else els.dBody.innerHTML = `<div class="d-wrap"><p>Loading…</p></div>`;
  if (!els.dialog.open) els.dialog.showModal();
  try {
    const json = await api(`${API}/anime/${id}/full`);
    if (els.dialog.open && req === state.detailReq) {
      renderDetail(json.data, false);
      loadRecs(id, req);
    }
  } catch {
    if (!quick && req === state.detailReq) els.dBody.innerHTML = `<div class="d-wrap"><p>Couldn't load this anime. Close and try again.</p></div>`;
  }
}
function renderDetail(a, partial) {
  const saved = watchlist[a.mal_id];
  const facts = [
    a.score && `<li class="hl">★ ${a.score.toFixed(2)}</li>`,
    a.rank && `<li>Rank #${a.rank}</li>`,
    a.type && `<li>${esc(a.type)}</li>`,
    a.episodes && `<li>${a.episodes} episodes</li>`,
    a.status && `<li>${esc(a.status)}</li>`,
    a.season && a.year && `<li>${esc(a.season[0].toUpperCase() + a.season.slice(1))} ${a.year}</li>`,
    a.broadcast?.string && a.status === "Currently Airing" && `<li>${esc(a.broadcast.string)}</li>`,
    a.aired?.string && `<li>${esc(a.aired.string)}</li>`,
    a.duration && `<li>${esc(a.duration)}</li>`,
    a.rating && `<li>${esc(a.rating.split(" - ")[0])}</li>`,
    a.source && `<li>Source: ${esc(a.source)}</li>`,
    ...(a.studios || []).map((s) => `<li>${esc(s.name)}</li>`),
    ...[...(a.genres || []), ...(a.themes || []), ...(a.demographics || [])].map((g) => `<li>${esc(g.name)}</li>`),
  ].filter(Boolean).join("");
  const yt = a.trailer?.youtube_id;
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
          ${saved ? `<label class="visually-hidden" for="d-list">Watch status</label>
            <select id="d-list">${["plan", "watching", "done"].map((l) => `<option value="${l}" ${saved.list === l ? "selected" : ""}>${listLabel(l)}</option>`).join("")}</select>` : ""}
          ${a.url ? `<a class="btn btn-ghost" href="${esc(a.url)}" target="_blank" rel="noopener">MyAnimeList</a>` : ""}
        </div>
        <div class="where">
          <h3>Where to watch</h3>
          ${a.streaming?.length
            ? `<ul>${a.streaming.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a></li>`).join("")}</ul>`
            : `<p>${partial ? "Checking streaming services…" : "No official streaming links listed yet."}</p>`}
        </div>
        ${relationsHTML(a)}
        <div class="recs" id="d-recs"></div>
        ${yt ? `<iframe class="trailer" src="https://www.youtube-nocookie.com/embed/${esc(yt)}${state.autoplay ? "?autoplay=1" : ""}" allow="autoplay; encrypted-media; picture-in-picture" title="Trailer for ${esc(displayTitle(a))}" allowfullscreen loading="lazy"></iframe>` : ""}
      </div>
    </div>`;
  if (!partial) state.cache.set(`anime:${a.mal_id}`, a);
  if (state.autoplay && !partial) els.dBody.querySelector(".trailer")?.scrollIntoView({ block: "center" });
  $("d-save").addEventListener("click", () => { toggleSave(a); renderDetail(a, partial); });
  $("d-list")?.addEventListener("change", (e) => {
    watchlist[a.mal_id].list = e.target.value;
    saveWL();
    if (state.view === "watchlist") renderWatchlist();
  });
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
  return `<div class="related"><h3>Related anime</h3><ul>${rel.map((r) => r.entries.map((e) =>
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
  if (b) { els.dialog.scrollTop = 0; openDetail(+b.dataset.open); }
});

/* ---------- Spotlight carousel ---------- */
const PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z" fill="currentColor"/></svg>`;
const spot = { items: [], i: 0, timer: null };
async function loadSpotlight() {
  try {
    const json = await api(`${API}/seasons/now?sfw&limit=25`);
    spot.items = uniq(json.data).filter((a) => poster(a))
      .sort((a, b) => (b.members || 0) - (a.members || 0)).slice(0, 8);
    if (!spot.items.length) throw new Error("empty");
    spot.items.forEach((a) => state.cache.set(`anime:${a.mal_id}`, a));
    els.slides.innerHTML = spot.items.map((a, i) => `
      <article class="spot-slide${i === 0 ? " is-active" : ""}" aria-roledescription="slide" aria-label="${i + 1} of ${spot.items.length}">
        <img class="spot-bg" src="${esc(poster(a))}" alt="" ${i ? 'loading="lazy"' : ""}>
        <img class="spot-poster" src="${esc(poster(a))}" alt="" ${i ? 'loading="lazy"' : ""}>
        <div class="spot-text">
          <p class="spot-rank">#${i + 1} Spotlight</p>
          <h2 class="spot-title">${esc(displayTitle(a))}</h2>
          <p class="spot-meta">${a.score ? `<b>★ ${a.score.toFixed(2)}</b>` : ""}${esc([a.type, a.episodes ? `${a.episodes} eps` : "Airing", (a.genres || []).slice(0, 2).map((g) => g.name).join(", ")].filter(Boolean).join(" | "))}</p>
          <p class="spot-syn">${esc(a.synopsis || "")}</p>
          <div class="spot-actions">
            ${a.trailer?.youtube_id ? `<button class="btn btn-red" data-trailer="${a.mal_id}">${PLAY} Watch trailer</button>` : ""}
            <button class="btn btn-ghost" data-detail="${a.mal_id}">Detail ›</button>
          </div>
        </div>
      </article>`).join("");
    els.dots.innerHTML = spot.items.map((a, i) => `<button aria-label="Show spotlight ${i + 1}: ${esc(displayTitle(a))}" aria-current="${i === 0}"></button>`).join("");
    els.spotControls.hidden = spot.items.length < 2;
    startAuto();
  } catch {
    els.slides.innerHTML = `<div class="spot-slide is-active"><div class="spot-text"><p class="spot-rank">Spotlight unavailable</p><h2 class="spot-title">Refresh the page to try again.</h2></div></div>`;
  }
}
function showSlide(n) {
  if (!spot.items.length) return;
  spot.i = (n + spot.items.length) % spot.items.length;
  els.slides.querySelectorAll(".spot-slide").forEach((s, i) => s.classList.toggle("is-active", i === spot.i));
  els.dots.querySelectorAll("button").forEach((d, i) => d.setAttribute("aria-current", i === spot.i));
}
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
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
  if (t) return openDetail(+t.dataset.trailer, true);
  const d = e.target.closest("[data-detail]");
  if (d) openDetail(+d.dataset.detail);
});

/* ---------- Trending ---------- */
async function loadTrending() {
  els.trend.innerHTML = Array.from({ length: 6 }, () => `<div class="trend"><img alt=""></div>`).join("");
  try {
    const json = await api(`${API}/top/anime?sfw&filter=airing&limit=10`);
    const list = uniq(json.data).slice(0, 10);
    list.forEach((a) => state.cache.set(`anime:${a.mal_id}`, a));
    els.trend.innerHTML = list.map((a, i) => `
      <button class="trend" data-id="${a.mal_id}" aria-label="Trending number ${i + 1}: ${esc(displayTitle(a))}">
        <img src="${esc(poster(a))}" alt="" loading="lazy">
        <span class="rank" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
        <span class="t-name" aria-hidden="true">${esc(displayTitle(a))}</span>
      </button>`).join("");
  } catch {
    els.trend.innerHTML = `<p class="note">Couldn't load trending anime. Refresh to try again.</p>`;
  }
}
els.trend.addEventListener("click", (e) => {
  const t = e.target.closest(".trend[data-id]");
  if (t) openDetail(+t.dataset.id);
});

/* ---------- Header: menu, search toggle, watchlist ---------- */
const menuBtn = $("menu-btn");
menuBtn.addEventListener("click", () => {
  const open = els.menu.hidden;
  els.menu.hidden = !open;
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
els.menu.addEventListener("click", (e) => {
  if (e.target.closest("[data-random]")) { els.menu.hidden = true; menuBtn.setAttribute("aria-expanded", false); return; }
  const a = e.target.closest("a");
  if (!a) return;
  els.menu.hidden = true;
  menuBtn.setAttribute("aria-expanded", false);
  if (a.dataset.go) {
    state.query = "";
    if (a.dataset.go === "catalog") loadGenres();
    setView(a.dataset.go);
  }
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

/* ---------- All anime (A–Z catalog) ---------- */
// The whole MyAnimeList database (tens of thousands of titles) through /anime with filters.
function catalogParams() {
  const c = state.catalog;
  const q = new URLSearchParams({ order_by: c.order, sort: c.order === "title" ? "asc" : "desc" });
  if (c.type) q.set("type", c.type);
  if (c.status) q.set("status", c.status);
  if (c.genre) q.set("genres", c.genre);
  if (c.letter) q.set("letter", c.letter);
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
  for (const [id, key] of [["f-type", "type"], ["f-status", "status"], ["f-genre", "genre"], ["f-order", "order"]]) {
    $(id).addEventListener("change", (e) => { state.catalog[key] = e.target.value; loadView(true); });
  }
}

/* ---------- Season archive ---------- */
function currentSeason() {
  const m = new Date().getMonth();
  return ["winter", "winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "fall", "fall", "fall"][m];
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

/* ---------- Random pick ---------- */
async function surprise() {
  const btns = document.querySelectorAll("[data-random]");
  btns.forEach((b) => (b.disabled = true));
  try {
    // /random/anime is never cached, so add a unique value to the URL each time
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

/* ---------- Start ---------- */
buildCatalog();
buildArchive();
els.tabs.addEventListener("click", (e) => {
  const v = e.target.closest("button[data-view]")?.dataset.view;
  if (v === "catalog") loadGenres();
});
const linked = location.hash.match(/^#anime-(\d+)$/);
if (linked) openDetail(+linked[1]);
saveWL();
loadSpotlight();
loadTrending();
buildDays();
loadView(true);
