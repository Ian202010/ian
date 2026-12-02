// Ianime — anime discovery page powered by the Jikan API (https://jikan.moe)
const API = "https://api.jikan.moe/v4";
const WL_KEY = "ianime.watchlist.v1";

const DAYS = [
  ["monday", "Mon", "月"], ["tuesday", "Tue", "火"], ["wednesday", "Wed", "水"],
  ["thursday", "Thu", "木"], ["friday", "Fri", "金"], ["saturday", "Sat", "土"],
  ["sunday", "Sun", "日"],
];

const VIEWS = {
  season:   (p) => `${API}/seasons/now?sfw=true&limit=24&page=${p}`,
  top:      (p) => `${API}/top/anime?limit=24&page=${p}`,
  popular:  (p) => `${API}/top/anime?filter=bypopularity&limit=24&page=${p}`,
  upcoming: (p) => `${API}/seasons/upcoming?sfw=true&limit=24&page=${p}`,
  search:   (p, q) => `${API}/anime?q=${encodeURIComponent(q)}&sfw=true&order_by=members&sort=desc&limit=24&page=${p}`,
};

const $ = (id) => document.getElementById(id);
const els = {
  days: $("days"), strip: $("strip"), dayLabel: $("onair-day"),
  tabs: $("tabs"), grid: $("grid"), status: $("status"), more: $("more"),
  wlCount: $("wl-count"), dialog: $("detail"), dBody: $("d-body"),
  form: $("search-form"), input: $("search-input"),
};

const state = { view: "season", page: 1, query: "", loading: false, cache: new Map() };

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
  els.wlCount.textContent = Object.keys(watchlist).length;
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
    const json = await api(`${API}/schedules?filter=${key}&sfw=true&limit=25`);
    const shows = uniq(json.data)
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
  if (state.view === "watchlist") return renderWatchlist();
  if (state.loading) return;
  state.loading = true;
  if (reset) { state.page = 1; els.grid.innerHTML = skeletons(); }
  els.more.hidden = true;
  els.status.textContent = state.view === "search" ? `Searching for “${state.query}”…` : "";
  try {
    const json = await api(VIEWS[state.view](state.page, state.query));
    if (reset) els.grid.innerHTML = "";
    const list = uniq(json.data);
    if (!list.length && reset) {
      els.grid.innerHTML = `<div class="empty-state"><h3>No matches</h3><p>Nothing found for “${esc(state.query)}”. Try the original Japanese title or fewer words.</p></div>`;
    } else appendCards(list);
    if (state.view === "search") els.status.textContent = `Results for “${state.query}”`;
    els.more.hidden = !json.pagination?.has_next_page;
  } catch (err) {
    if (reset) els.grid.innerHTML = "";
    els.status.textContent = `Couldn't load anime (${err.message}). Check your connection and try again.`;
    els.more.hidden = false;
  } finally {
    state.loading = false;
  }
}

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
  els.grid.scrollIntoView({ behavior: "smooth", block: "start" });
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
async function openDetail(id) {
  const quick = state.cache.get(`anime:${id}`) || watchlist[id];
  if (quick) renderDetail(quick, true);
  else els.dBody.innerHTML = `<div class="d-wrap"><p>Loading…</p></div>`;
  if (!els.dialog.open) els.dialog.showModal();
  try {
    const json = await api(`${API}/anime/${id}/full`);
    if (els.dialog.open) renderDetail(json.data, false);
  } catch {
    if (!quick) els.dBody.innerHTML = `<div class="d-wrap"><p>Couldn't load this anime. Close and try again.</p></div>`;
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
    a.broadcast?.string && `<li>${esc(a.broadcast.string)}</li>`,
    ...(a.studios || []).map((s) => `<li>${esc(s.name)}</li>`),
    ...(a.genres || []).map((g) => `<li>${esc(g.name)}</li>`),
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
          <button class="${saved ? "" : "primary"}" id="d-save">${saved ? "Remove from watchlist" : "Add to watchlist"}</button>
          ${saved ? `<label class="visually-hidden" for="d-list">Watch status</label>
            <select id="d-list">${["plan", "watching", "done"].map((l) => `<option value="${l}" ${saved.list === l ? "selected" : ""}>${listLabel(l)}</option>`).join("")}</select>` : ""}
          ${a.url ? `<a href="${esc(a.url)}" target="_blank" rel="noopener">Open on MyAnimeList</a>` : ""}
        </div>
        ${yt ? `<iframe class="trailer" src="https://www.youtube-nocookie.com/embed/${esc(yt)}" title="Trailer for ${esc(displayTitle(a))}" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>` : ""}
      </div>
    </div>`;
  if (!partial) state.cache.set(`anime:${a.mal_id}`, a);
  $("d-save").addEventListener("click", () => { toggleSave(a); renderDetail(a, partial); });
  $("d-list")?.addEventListener("change", (e) => {
    watchlist[a.mal_id].list = e.target.value;
    saveWL();
    if (state.view === "watchlist") renderWatchlist();
  });
}
$("d-close").addEventListener("click", () => els.dialog.close());
els.dialog.addEventListener("click", (e) => { if (e.target === els.dialog) els.dialog.close(); });
els.dialog.addEventListener("close", () => { els.dBody.innerHTML = ""; }); // stops trailer playback

/* ---------- Start ---------- */
saveWL();
buildDays();
loadView(true);
