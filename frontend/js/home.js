// Homepage only. app.js calls HomePage.render() for the "#/" route (and falls back to its own renderHome if this file is missing).
// Uses helpers defined in app.js (app, esc, pct, firstName, colorVar, loadProgress); they exist by the time render() runs.
window.HomePage = (() => {
  // Question text may hold <code> tags; allow those and escape everything else.
  const richText = s => esc(s).replace(/&lt;(\/?)code&gt;/g, "<$1code>");
  const pickQuestion = (exclude) => {
    const pool = [];
    window.COURSES.forEach(c => (c.questions || []).forEach((q, i) => pool.push({ c, q, key: c.id + ":" + i })));
    const choices = pool.length > 1 ? pool.filter(p => p.key !== exclude) : pool;
    return choices[Math.floor(Math.random() * choices.length)];
  };

  function tryCard(pick) {
    if (!pick) return "";
    const { c, q } = pick;
    return `
      <div class="try" data-key="${esc(pick.key)}" data-answer="${q.answer}">
        <div class="try-head">
          <span class="try-course"><span class="code">${esc(c.code)}</span> ${esc(c.name)}</span>
          <button class="try-next" type="button">Another question</button>
        </div>
        <p class="try-q">${richText(q.q)}</p>
        <div class="try-opts">
          ${q.options.map((o, i) => `<button class="try-opt" type="button" data-i="${i}"><span class="letter">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("")}
        </div>
        <div class="try-out" aria-live="polite"></div>
      </div>`;
  }

  function wireTry(root) {
    const card = root.querySelector(".try");
    if (!card) return;
    const answer = Number(card.dataset.answer);
    const pick = window.COURSES.flatMap(c => (c.questions || []).map((q, i) => ({ c, q, key: c.id + ":" + i })))
      .find(p => p.key === card.dataset.key);
    card.querySelectorAll(".try-opt").forEach(btn => btn.addEventListener("click", () => {
      const chosen = Number(btn.dataset.i);
      card.querySelectorAll(".try-opt").forEach(b => {
        b.disabled = true;
        const i = Number(b.dataset.i);
        if (i === answer) b.classList.add("correct");
        else if (i === chosen) b.classList.add("wrong");
      });
      const right = chosen === answer;
      card.querySelector(".try-out").innerHTML = `
        <p class="try-verdict ${right ? "hit" : "miss"}">${right ? "Correct." : `Not quite. The answer is ${"ABCD"[answer]}.`}</p>
        <p class="try-why">${pick ? richText(pick.q.why) : ""}</p>
        ${pick ? `<a class="try-link" href="#/courses/${pick.c.id}/test">Take the full ${esc(pick.c.code)} test (${pick.c.questions.length} questions)</a>` : ""}`;
    }));
    card.querySelector(".try-next").addEventListener("click", () => {
      const holder = card.parentElement;
      holder.innerHTML = tryCard(pickQuestion(card.dataset.key));
      wireTry(holder);
      const first = holder.querySelector(".try-opt");
      if (first) first.focus();
    });
  }

  function courseTile(c, progress, user) {
    const p = progress && progress.courses && progress.courses[c.id];
    const percent = p ? pct(p.bestScore, p.bestTotal) : 0;
    const topics = (c.topics || []).slice(0, 5).join(", ") + ((c.topics || []).length > 5 ? " and more" : "");
    const status = !user ? "" : p
      ? `<span class="tile-progress"><span class="bar" aria-hidden="true"><span style="width:${percent}%"></span></span><span class="tile-score">Best ${p.bestScore}/${p.bestTotal}</span></span>`
      : `<span class="tile-progress"><span class="bar" aria-hidden="true"><span style="width:0"></span></span><span class="tile-score">Not tested yet</span></span>`;
    return `
      <a class="tile" href="#/courses/${c.id}">
        <span class="tile-code" aria-hidden="true">${esc(c.code)}</span>
        <span class="tile-body">
          <h3>${esc(c.name)}</h3>
          <span class="tile-tag">${esc(c.tagline)}</span>
          <span class="tile-topics">${esc(topics)}</span>
          <span class="tile-meta">${esc(c.level)}, about ${c.hours} hours, ${(c.questions || []).length}-question test</span>
          ${status}
        </span>
      </a>`;
  }

  // kartik wants the homepage light with dark text, so pin the light theme while it is shown.
  let pinnedLight = false;
  function forceLight() {
    const root = document.documentElement;
    if (!root.dataset.theme) { root.dataset.theme = "light"; pinnedLight = true; }
  }
  window.addEventListener("hashchange", () => {
    const onHome = (location.hash.replace(/^#/, "").split("?")[0].replace(/\/+$/, "") || "/") === "/";
    if (!onHome && pinnedLight) { delete document.documentElement.dataset.theme; pinnedLight = false; }
  });

  async function render() {
    document.title = "CS Study Desk";
    const COURSES = window.COURSES;
    const user = Api.currentUser();
    const progress = await loadProgress();
    const totalQuestions = COURSES.reduce((n, c) => n + (c.questions || []).length, 0);
    const totalResources = COURSES.reduce((n, c) => n + (c.resources || []).length, 0);

    const intro = user
      ? `<h1 class="h-title">Welcome back, ${firstName(user)}.</h1>
         <p class="h-lede">${progress && progress.testsTaken
            ? `You've taken ${progress.testsTaken} test${progress.testsTaken === 1 ? "" : "s"} across ${progress.coursesAttempted} of ${COURSES.length} courses. Your average best score is ${progress.averageBestPercent}%.`
            : "You haven't taken a test yet. Warm up with a sample question, then pick a course."}</p>
         <div class="row"><a class="btn" href="#/courses">Continue learning</a><a class="btn ghost" href="#/progress">See my progress</a></div>`
      : `<h1 class="h-title">Learn computer science.<br>Then test what stuck.</h1>
         <p class="h-lede">${COURSES.length} courses, ${totalResources} of the best free resources on the web, and ${totalQuestions} test questions with an explanation for every answer. Try a question now.</p>
         <div class="row"><a class="btn" href="#/courses">Browse courses</a><a class="btn ghost" href="#/signup">Create a free account</a></div>`;

    forceLight();
    app.innerHTML = `<div class="home">
      <section class="h-hero">
        <div class="h-intro">
          ${intro}
          <form class="searchbar h-search" id="home-search" role="search">
            <input type="search" name="q" placeholder="Search any topic, like binary search tree" aria-label="Search learning resources" maxlength="100" required>
            <button class="btn" type="submit">Search</button>
          </form>
        </div>
        <div class="try-holder" aria-label="Try a test question">${tryCard(pickQuestion())}</div>
      </section>

      <section class="h-courses" aria-labelledby="h-courses-title">
        <div class="section-head"><h2 id="h-courses-title">${user ? "Your courses" : "Courses"}</h2><a href="#/courses">All courses</a></div>
        <div class="tiles">${COURSES.map(c => courseTile(c, progress, user)).join("")}</div>
      </section>

      <section class="h-how" aria-labelledby="h-how-title">
        <h2 id="h-how-title">How it works</h2>
        <ol class="path">
          <li><span class="path-n">1</span><h3>Study</h3><p>Pick a course and work through a short list of trusted free courses, books and guides.</p></li>
          <li><span class="path-n">2</span><h3>Test yourself</h3><p>Answer the course test and see why each answer is right or wrong straight away.</p></li>
          <li><span class="path-n">3</span><h3>Track it</h3><p>Log in and your best and latest score for every course is saved.</p></li>
          <li><span class="path-n">4</span><h3>Go further</h3><p>Search videos, articles and books on any topic, or ask the chatbot about your own notes.</p></li>
        </ol>
      </section>

      ${user ? "" : `
      <section class="h-cta">
        <div><h2>Keep a record of every test</h2><p>Free account, takes under a minute.</p></div>
        <div class="row"><a class="btn" href="#/signup">Sign up free</a><a class="btn ghost" href="#/login">Log in</a></div>
      </section>`}
    </div>`;

    wireTry(app);
    const form = document.getElementById("home-search");
    if (form) form.addEventListener("submit", e => {
      e.preventDefault();
      const q = form.q.value.trim();
      if (q) location.hash = "#/search?q=" + encodeURIComponent(q);
    });
  }

  return { render };
})();
