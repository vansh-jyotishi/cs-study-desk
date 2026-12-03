// Resource search page: #/search and #/search?q=...
// The backend does the searching (Wikipedia, YouTube, DEV, Open Library, Stack Overflow, GitHub).
// Uses app, esc, Api and COURSES from the other scripts.
const SEARCH_TYPES = [
  { id: "concept", label: "Concepts", hint: "Wikipedia" },
  { id: "video", label: "Videos", hint: "YouTube" },
  { id: "article", label: "Articles", hint: "DEV Community" },
  { id: "book", label: "Books", hint: "Open Library" },
  { id: "qa", label: "Q&A", hint: "Stack Overflow" },
  { id: "code", label: "Code", hint: "GitHub" }
];
const SEARCH_LEVELS = [["beginner", "Beginner"], ["intermediate", "Intermediate"], ["advanced", "Advanced"]];
const SEARCH_IDEAS = ["Binary search tree", "Recursion", "Big O notation", "Java streams", "Spring Boot REST API",
  "SOLID principles", "Dynamic programming", "SQL joins", "Hash tables", "Design patterns", "Graph traversal", "Multithreading in Java"];
const LOCAL_PREFS_KEY = "slp_search_prefs";

// Logged-in students keep their preferences on their account; visitors keep them in this browser.
async function loadSearchPrefs() {
  const fallback = { types: [], level: "beginner", recent: [], searched: false };
  if (Api.currentUser()) {
    try { return { ...fallback, ...(await Api.getPreferences()) }; } catch (e) { if (e.status === 401) throw e; }
  }
  try { return { ...fallback, ...JSON.parse(localStorage.getItem(LOCAL_PREFS_KEY) || "{}") }; } catch (e) { return fallback; }
}

async function saveSearchPrefs(prefs) {
  if (Api.currentUser()) {
    try { await Api.savePreferences(prefs.types, prefs.level); } catch (e) { /* keep going with the in-page copy */ }
  } else {
    try { localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify({ types: prefs.types, level: prefs.level })); } catch (e) { /* private mode */ }
  }
}

function resultCard(r) {
  return `
    <a class="result ${r.thumbnail ? "has-thumb" : ""}" href="${esc(r.url)}" target="_blank" rel="noopener">
      ${r.thumbnail ? `<img src="${esc(r.thumbnail)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}
      <span class="result-body">
        <span class="result-title">${esc(r.title)}</span>
        ${r.description ? `<span class="result-desc">${esc(r.description)}</span>` : ""}
        <span class="result-meta">${esc(r.source)}${r.meta ? " · " + esc(r.meta) : ""}</span>
      </span>
    </a>`;
}

async function renderSearch(query) {
  const user = Api.currentUser();
  const prefs = await loadSearchPrefs();
  const firstTime = user && !prefs.searched && !query;
  const activeTypes = () => (prefs.types.length ? prefs.types : SEARCH_TYPES.map(t => t.id));
  document.title = (query ? query + " · " : "") + "Search · CS Study Desk";

  app.innerHTML = `
    <div class="stack-lg page">
      <div class="stack page-head">
        <canvas class="deco" data-fx="deco" data-place="search" data-deco="planet" aria-hidden="true"></canvas>
        <h1>${firstTime ? `Start your search, <em>${esc(String(user.name).trim().split(/\s+/)[0])}</em>.` : "Search learning <em>resources</em>"}</h1>
        <p class="lede">${firstTime
          ? "Type any computer science topic and get videos, articles, books and answers in one place. Set your preferences below and they'll be remembered."
          : "One search across explanations, videos, articles, books, Q&A and code."}</p>
      </div>

      <div class="stack">
        <form class="searchbar" id="search-form" role="search" autocomplete="off">
          <div class="search-input">
            <input type="search" name="q" value="${esc(query)}" placeholder="What do you want to learn?" aria-label="Search learning resources" maxlength="100" required>
            <ul class="suggest" id="suggest" hidden></ul>
          </div>
          <button class="btn" type="submit">${firstTime ? "Start search" : "Search"}</button>
        </form>

        <fieldset class="prefs">
          <legend>Search preferences</legend>
          <div class="pref-row">
            <span class="pref-label">Show</span>
            <div class="chips" id="type-chips">
              ${SEARCH_TYPES.map(t => `<button type="button" class="chip toggle" data-type="${t.id}" aria-pressed="${activeTypes().includes(t.id)}" title="${esc(t.hint)}">${esc(t.label)}</button>`).join("")}
            </div>
          </div>
          <div class="pref-row">
            <label class="pref-label" for="level">Level</label>
            <select id="level">${SEARCH_LEVELS.map(([v, l]) => `<option value="${v}" ${prefs.level === v ? "selected" : ""}>${l}</option>`).join("")}</select>
            <span class="muted small">${user ? "Saved to your account." : `Saved in this browser. <a href="#/login">Log in</a> to keep them everywhere.`}</span>
          </div>
        </fieldset>
      </div>

      <div id="search-body"></div>
    </div>`;

  const form = document.getElementById("search-form");
  const input = form.q;
  const body = document.getElementById("search-body");
  const suggestBox = document.getElementById("suggest");
  const go = q => { location.hash = "#/search?q=" + encodeURIComponent(q.trim()); };

  form.addEventListener("submit", e => {
    e.preventDefault();
    const q = input.value.trim();
    if (q.length < 2) return;
    // Same query again (for example after changing preferences): the hash won't change, so search directly.
    if (q === query) runSearch(); else go(q);
  });

  // Preferences
  document.getElementById("type-chips").addEventListener("click", e => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    const current = new Set(activeTypes());
    if (current.has(chip.dataset.type)) { if (current.size > 1) current.delete(chip.dataset.type); } else current.add(chip.dataset.type);
    prefs.types = SEARCH_TYPES.map(t => t.id).filter(id => current.has(id));
    document.querySelectorAll("#type-chips .chip").forEach(c => c.setAttribute("aria-pressed", current.has(c.dataset.type)));
    saveSearchPrefs(prefs);
    if (query) runSearch();
  });
  document.getElementById("level").addEventListener("change", e => {
    prefs.level = e.target.value;
    saveSearchPrefs(prefs);
    if (query) runSearch();
  });

  // Type-ahead suggestions
  let timer = null;
  let latest = 0;
  const hideSuggest = () => { suggestBox.hidden = true; suggestBox.innerHTML = ""; };
  input.addEventListener("input", () => {
    clearTimeout(timer);
    const text = input.value.trim();
    if (text.length < 2) return hideSuggest();
    timer = setTimeout(async () => {
      const ticket = ++latest;
      let items = [];
      try { items = await Api.suggest(text); } catch (e) { /* suggestions are optional */ }
      if (ticket !== latest || input.value.trim() !== text) return;
      // Fall back to our own ideas if the suggestion service has nothing.
      if (!items.length) items = SEARCH_IDEAS.filter(i => i.toLowerCase().includes(text.toLowerCase()));
      if (!items.length) return hideSuggest();
      suggestBox.innerHTML = items.slice(0, 6).map(i => `<li><button type="button">${esc(i)}</button></li>`).join("");
      suggestBox.hidden = false;
    }, 250);
  });
  suggestBox.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (b) { input.value = b.textContent; hideSuggest(); go(b.textContent); }
  });
  input.addEventListener("keydown", e => { if (e.key === "Escape") hideSuggest(); });
  input.addEventListener("blur", () => setTimeout(hideSuggest, 150));

  function showIdeas() {
    const courseTopics = COURSES.map(c => c.name);
    body.innerHTML = `
      <div class="stack-lg">
        ${prefs.recent.length ? `
          <section class="stack">
            <div class="section-head"><h2>Your recent searches</h2><button class="linkbtn" id="clear-recent" type="button">Clear</button></div>
            <div class="chips">${prefs.recent.map(r => `<button type="button" class="chip idea">${esc(r)}</button>`).join("")}</div>
          </section>` : ""}
        <section class="stack">
          <h2>Suggested searches</h2>
          <div class="chips">${SEARCH_IDEAS.map(i => `<button type="button" class="chip idea">${esc(i)}</button>`).join("")}</div>
        </section>
        <section class="stack">
          <h2>From your courses</h2>
          <div class="chips">${courseTopics.map(i => `<button type="button" class="chip idea">${esc(i)}</button>`).join("")}</div>
        </section>
      </div>`;
    body.querySelectorAll(".idea").forEach(b => b.addEventListener("click", () => go(b.textContent)));
    const clear = document.getElementById("clear-recent");
    if (clear) clear.addEventListener("click", async () => {
      try { await Api.clearRecent(); } catch (e) { /* ignore */ }
      prefs.recent = [];
      showIdeas();
    });
  }

  let searchTicket = 0;
  async function runSearch() {
    const ticket = ++searchTicket;
    body.innerHTML = `<p class="loading">Searching for “${esc(query)}”…</p>`;
    let data;
    try {
      data = await Api.search(query, activeTypes(), prefs.level);
    } catch (e) {
      if (ticket !== searchTicket) return;
      body.innerHTML = `<div class="notice"><h2>${e.offline ? "The server isn't reachable" : "Search didn't work"}</h2><p>${esc(e.message)}</p></div>`;
      return;
    }
    if (ticket !== searchTicket) return;
    prefs.searched = true;
    const label = id => SEARCH_TYPES.find(t => t.id === id).label;
    const groups = SEARCH_TYPES.filter(t => activeTypes().includes(t.id))
      .map(t => ({ ...t, items: data.results.filter(r => r.type === t.id) }))
      .filter(g => g.items.length);
    const missing = data.unavailable.map(id => id === "video"
      ? "Videos need a YouTube API key (YOUTUBE_API_KEY in the .env file), or YouTube is over its daily limit."
      : label(id) + " couldn't be loaded just now.");
    body.innerHTML = `
      <div class="stack-lg">
        <p class="muted">${data.results.length} result${data.results.length === 1 ? "" : "s"} for <strong>${esc(data.query)}</strong>${groups.length > 1 ? ` · jump to ${groups.map(g => `<a href="#" data-jump="${g.id}">${esc(g.label)}</a>`).join(", ")}` : ""}</p>
        ${missing.length ? `<ul class="missing">${missing.map(m => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}
        ${groups.length ? groups.map(g => `
          <section class="stack" id="group-${g.id}">
            <h2>${esc(g.label)} <span class="count">${g.items.length}</span></h2>
            <div class="results ${g.id === "video" || g.id === "book" ? "grid" : ""}">${g.items.map(resultCard).join("")}</div>
          </section>`).join("") : `<div class="notice plain"><h2>No results</h2><p>Try a shorter or more general search, or turn on more result types above.</p></div>`}
      </div>`;
    body.querySelectorAll("[data-jump]").forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      document.getElementById("group-" + a.dataset.jump).scrollIntoView({ behavior: "smooth", block: "start" });
    }));
  }

  if (query) runSearch(); else { showIdeas(); input.focus(); }
}
