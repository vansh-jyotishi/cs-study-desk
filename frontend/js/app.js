// CS Study Desk frontend. Hash-based routes:
//   #/                      homepage
//   #/courses               all courses
//   #/courses/<id>          one course (topics, resources)
//   #/courses/<id>/test     the course test
//   #/search?q=...          resource search (also the "Start search" page after logging in)
//   #/chat                  study chatbot, logged-in students only
//   #/login, #/signup       account pages
//   #/progress              the logged-in student's results
const app = document.getElementById("app");
const nav = document.getElementById("nav");
const COURSES = window.COURSES;
const LETTERS = "ABCD";
const PENDING_KEY = "slp_pending_attempt";

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const colorVar = c => `--sc: var(--c-${c.color})`;
// Courses that students generated with AI. They come from the backend and are shown to everyone.
let generatedCourses = [];
let generatedLoaded = false;
async function loadGenerated(force) {
  if (generatedLoaded && !force) return generatedCourses;
  try {
    const list = await Api.generatedCourses();
    generatedCourses = list.map(g => ({
      ...g,
      code: "AI",
      color: "ai",
      generated: true,
      level: g.level ? g.level[0].toUpperCase() + g.level.slice(1) : "",
      resources: []
    }));
    generatedLoaded = true;
  } catch (e) {
    // The built-in courses still work when the backend is down.
    generatedCourses = [];
  }
  return generatedCourses;
}
const findCourse = id => COURSES.find(c => c.id === id) || generatedCourses.find(c => c.id === id);
const pct = (score, total) => Math.round((100 * score) / Math.max(total, 1));
const firstName = user => esc(String(user.name || "").trim().split(/\s+/)[0]);

// The student's saved results, loaded once per page view when logged in.
let progressCache = null;
async function loadProgress(force) {
  if (!Api.currentUser()) { progressCache = null; return null; }
  if (progressCache && !force) return progressCache;
  try {
    progressCache = await Api.getProgress();
  } catch (e) {
    progressCache = null;
    if (!e.offline && e.status !== 401) throw e;
  }
  return progressCache;
}

// At this width and below the menu is drawn in two rows: brand and account buttons, then the page links.
const compactNav = matchMedia("(max-width: 980px)");
let navPath = "/";

function renderNav(path) {
  navPath = path;
  const user = Api.currentUser();
  const link = (href, label) => {
    const target = href.slice(1);
    const on = target === "/" ? path === "/" : path.startsWith(target);
    return `<a href="${href}" ${on ? 'aria-current="page"' : ""}>${label}</a>`;
  };
  const links = `
    ${link("#/", "Home")}
    ${link("#/courses", "Courses")}
    ${link("#/search", "Search")}
    ${user ? link("#/chat", "Chatbot") : ""}
    ${user ? link("#/progress", "My progress") : ""}`;
  const account = `
    <span class="nav-gap"></span>
    ${user
      ? `<span class="who">${firstName(user)}</span><button class="btn ghost small" id="logout" type="button">Log out</button>`
      : `${link("#/login", "Log in")}<a class="btn small" href="#/signup">Sign up</a>`}`;
  // The same items either way. In the two-row menu the account buttons are on the first row, so they also come
  // first in the page: the Tab key then moves through the menu in the order it is drawn.
  nav.innerHTML = compactNav.matches ? account + links : links + account;
  const out = document.getElementById("logout");
  if (out) out.addEventListener("click", () => {
    Api.logout();
    progressCache = null;
    chatMessages = [];
    if (location.hash === "#/") queueRoute(); else location.hash = "#/";
  });
}
// When the window crosses that width, write the menu again in the other order. If the keyboard was on a menu item,
// put it back on the same item afterwards, so someone tabbing through the menu while zooming does not lose their place.
const redrawNav = () => {
  const held = nav.contains(document.activeElement) ? document.activeElement : null;
  const find = !held ? "" : held.id ? "#" + held.id : held.hasAttribute("href") ? `a[href="${held.getAttribute("href")}"]` : "";
  renderNav(navPath);
  const again = find ? nav.querySelector(find) : null;
  if (again) again.focus({ preventScroll: true });
};
// Safari before 14 has no addEventListener on a media query, only the older addListener.
if (compactNav.addEventListener) compactNav.addEventListener("change", redrawNav);
else if (compactNav.addListener) compactNav.addListener(redrawNav);

function scorePill(p) {
  if (!p) return `<span class="score-pill none">Not attempted</span>`;
  const percent = pct(p.bestScore, p.bestTotal);
  return `<span class="score-pill ${percent >= 75 ? "pass" : ""}">Best ${p.bestScore}/${p.bestTotal}</span>`;
}

function courseCard(c, progress) {
  const p = progress && progress.courses[c.id];
  return `
    <a class="card" href="#/courses/${c.id}" style="${colorVar(c)}">
      <span class="card-top"><span class="code">${esc(c.code)}</span>${Api.currentUser() ? scorePill(p) : ""}</span>
      <h3>${esc(c.name)}</h3>
      <p>${esc(c.tagline)}</p>
      <span class="card-meta"><span>${esc(c.level)}</span><span>about ${c.hours} hours</span><span>${c.questions.length}-question test</span>${c.generated ? `<span>AI course by ${esc(c.createdBy || "a student")}</span>` : ""}</span>
    </a>`;
}

/* ---------- Home ---------- */
async function renderHome() {
  document.title = "CS Study Desk";
  const user = Api.currentUser();
  const progress = await loadProgress();
  const totalQuestions = COURSES.reduce((n, c) => n + c.questions.length, 0);
  const totalResources = COURSES.reduce((n, c) => n + c.resources.length, 0);

  const heroText = user
    ? `<h1>Welcome back, <em>${firstName(user)}</em>.</h1>
       <p class="lede">${progress && progress.testsTaken
          ? `You've taken ${progress.testsTaken} test${progress.testsTaken === 1 ? "" : "s"} across ${progress.coursesAttempted} of ${COURSES.length} courses, with an average best score of ${progress.averageBestPercent}%.`
          : "You haven't taken a test yet. Choose a course, read through the material, then see how much stuck."}</p>
       <div class="row"><a class="btn" href="#/courses">Continue learning</a><a class="btn ghost" href="#/progress">See my progress</a></div>`
    : `<h1>Learn it properly. Then <em>prove it</em> to yourself.</h1>
       <p class="lede">Four focused courses built from the best free material on the internet. Study the topics, take the test, and watch your scores improve.</p>
       <div class="row"><a class="btn" href="#/courses">Browse courses</a><a class="btn ghost" href="#/signup">Create a free account</a></div>`;

  const panelRows = COURSES.map(c => {
    const p = progress && progress.courses[c.id];
    const percent = p ? pct(p.bestScore, p.bestTotal) : 0;
    return `
      <a class="track" href="#/courses/${c.id}" style="${colorVar(c)}">
        <span class="code">${esc(c.code)}</span>
        <span class="bar" aria-hidden="true"><span style="width:${percent}%"></span></span>
        <span class="track-val">${p ? percent + "%" : user ? "Start" : c.hours + " h"}</span>
      </a>`;
  }).join("");

  app.innerHTML = `
    <section class="hero">
      <div class="stack">${heroText}
        <form class="searchbar hero-search" id="home-search" role="search">
          <input type="search" name="q" placeholder="Search any topic, e.g. binary search tree" aria-label="Search learning resources" maxlength="100" required>
          <button class="btn" type="submit">Search</button>
        </form>
      </div>
      <aside class="panel" aria-label="${user ? "Your best scores" : "Course tracks"}">
        <h2>${user ? "Your best scores" : "Course tracks"}</h2>
        ${panelRows}
        <p class="panel-note">${user ? "Bars show your best test score in each course." : "Log in to save your test scores and track them here."}</p>
      </aside>
    </section>

    <section class="stats" aria-label="At a glance">
      <div><strong>${COURSES.length}</strong><span>courses</span></div>
      <div><strong>${totalResources}</strong><span>hand-picked resources</span></div>
      <div><strong>${totalQuestions}</strong><span>test questions</span></div>
      <div><strong>Free</strong><span>no payment, ever</span></div>
    </section>

    <section class="stack-lg">
      <div class="section-head"><h2>Courses</h2><a href="#/courses">View all courses</a></div>
      <div class="cards">${COURSES.map(c => courseCard(c, progress)).join("")}</div>
    </section>

    <section class="stack-lg">
      <h2>How it works</h2>
      <ol class="steps">
        <li><span class="step-n">1</span><h3>Choose a course</h3><p>Each course lists exactly what you'll cover and how long it takes.</p></li>
        <li><span class="step-n">2</span><h3>Study the resources</h3><p>A short list of trusted free courses, books and guides. No hunting around.</p></li>
        <li><span class="step-n">3</span><h3>Take the test</h3><p>Instant feedback on every question, with an explanation of the right answer.</p></li>
        <li><span class="step-n">4</span><h3>Track your progress</h3><p>Log in and your best and latest scores are saved for every course.</p></li>
        <li><span class="step-n">5</span><h3>Search beyond the courses</h3><p>Find videos, articles, books and answers on any topic from one search bar.</p></li>
        <li><span class="step-n">6</span><h3>Ask the chatbot</h3><p>Log in to ask questions, or upload your own notes and ask about them.</p></li>
      </ol>
    </section>

    ${user ? "" : `
    <section class="cta">
      <div class="stack" style="gap:.4rem"><h2>Ready to start?</h2><p>Create an account in under a minute and keep a record of every test you take.</p></div>
      <div class="row"><a class="btn" href="#/signup">Sign up free</a><a class="btn ghost" href="#/login">I have an account</a></div>
    </section>`}`;
  wireHomeSearch();
}

function wireHomeSearch() {
  const form = document.getElementById("home-search");
  if (form) form.addEventListener("submit", e => {
    e.preventDefault();
    const q = form.q.value.trim();
    if (q) location.hash = "#/search?q=" + encodeURIComponent(q);
  });
}

/* ---------- Courses ---------- */
async function renderCourses() {
  document.title = "Courses · CS Study Desk";
  const user = Api.currentUser();
  const [progress, generated] = await Promise.all([loadProgress(), loadGenerated(true)]);
  app.innerHTML = `
    <div class="stack-lg page">
      <div class="stack page-head">
        <canvas class="deco" data-fx="deco" data-place="courses" data-deco="moon shard1" aria-hidden="true"></canvas>
        <h1>Courses <span class="count">${COURSES.length + generated.length}<span class="sr"> in total</span></span></h1>
        <p class="lede">Open a course to see its topics and study resources, then take its test.</p>
      </div>
      <div class="cards">${COURSES.map(c => courseCard(c, progress)).join("")}</div>

      <section class="stack">
        <div class="stack" style="gap:.3rem">
          <h2>Made by students with AI</h2>
          <p class="muted">Courses generated on this site. Everyone can study them and take their tests.</p>
        </div>
        ${generated.length
          ? `<div class="cards">${generated.map(c => courseCard(c, progress)).join("")}</div>`
          : `<p class="muted">No one has generated a course yet. Be the first.</p>`}
      </section>

      <section class="gen">
        <canvas class="gen-canvas" data-fx="gen" aria-hidden="true"></canvas>
        <div class="stack" style="gap:.3rem">
          <h2>Generate your own course</h2>
          <p class="muted">Name a topic and the AI plans the lessons, finds things to watch and read for each one, and writes a test. Your course is added to the list above for everyone.</p>
        </div>
        ${user ? `
        <form class="gen-form" id="gen-form">
          <label>Topic<input name="topic" type="text" maxlength="80" minlength="2" placeholder="e.g. Graph algorithms, React basics, SQL joins" required></label>
          <label>Level<select name="level"><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
          <label class="wide">Your goal <span class="hint">(optional)</span><input name="goal" type="text" maxlength="200" placeholder="e.g. prepare for placement interviews"></label>
          <p class="form-error wide" id="gen-error" role="alert" hidden></p>
          <div class="wide row" style="align-items:center"><button class="btn" type="submit">Generate course</button><span class="muted small" id="gen-status">Takes about 10 to 30 seconds. You can have 5 generated courses.</span></div>
        </form>` : `<p><a class="btn" href="#/login">Log in to generate a course</a></p>`}
      </section>
    </div>`;

  const form = document.getElementById("gen-form");
  if (form) form.addEventListener("submit", async e => {
    e.preventDefault();
    const error = document.getElementById("gen-error");
    const status = document.getElementById("gen-status");
    const button = form.querySelector("button[type=submit]");
    const topic = form.topic.value.trim();
    if (topic.length < 2) return;
    error.hidden = true;
    button.disabled = true;
    status.textContent = "Planning lessons, finding resources and writing the test…";
    try {
      const course = await Api.generateCourse(topic, form.level.value, form.goal.value.trim());
      await loadGenerated(true);
      location.hash = "#/courses/" + course.id;
    } catch (err) {
      if (err.status === 401) { location.hash = "#/login"; return; }
      error.textContent = err.message;
      error.hidden = false;
      button.disabled = false;
      status.textContent = "Takes about 10 to 30 seconds. You can have 5 generated courses.";
    }
  });
}

// Page for a course a student generated with AI: lessons to tick off, each with links, and a test.
async function renderGeneratedCourse(c) {
  document.title = c.name + " · CS Study Desk";
  const user = Api.currentUser();
  const progress = await loadProgress();
  const p = progress && progress.courses[c.id];
  let done = new Set();
  if (user) {
    try { done = new Set((await Api.lessonProgress())[c.id] || []); } catch (e) { if (e.status === 401) throw e; }
  }
  const kinds = { video: "Watch", concept: "Read", article: "Article", book: "Book", qa: "Q&A", code: "Code" };
  const safeUrl = u => (/^https:\/\//.test(u) ? u : "#");
  const mine = user && user.id === c.creatorId;

  app.innerHTML = `
    <div class="stack-lg page" style="${colorVar(c)}">
      <a class="back" href="#/courses">All courses</a>
      <header class="course-head">
        <div class="course-head-text">
          <h1>${esc(c.name)}</h1>
          <p class="lede">${esc(c.description || c.tagline)}</p>
          <p class="course-meta"><span class="code">AI</span><span>By ${esc(c.createdBy || "a student")}</span><span>${esc(c.level)}</span><span>about ${c.hours} hours of study</span></p>
          <p class="muted small">This course was written by AI. The links are real search results, but double-check anything important.</p>
        </div>
        <canvas class="course-obj" data-fx="obj" data-obj="${esc(c.id)}" data-ring="${esc(JSON.stringify(c.topics))}" aria-hidden="true"></canvas>
      </header>
      ${c.topics.length ? `<ul class="topics">${c.topics.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}

      <section class="stack">
        <div class="section-head"><h2>Lessons</h2><span class="muted mono" id="lesson-count"></span></div>
        <div class="progress"><div id="lesson-bar" style="width:0"></div></div>
        <ol class="lessons">
          ${c.lessons.map((l, i) => `
            <li class="lesson" data-i="${i}">
              <label class="lesson-tick" title="${user ? "Mark this lesson complete" : "Log in to track your lessons"}">
                <input type="checkbox" ${done.has(i) ? "checked" : ""} ${user ? "" : "disabled"}>
                <span class="sr">Lesson ${i + 1} complete</span>
              </label>
              <div class="stack" style="gap:.4rem">
                <h3><span class="lesson-n">${i + 1}.</span> ${esc(l.title)}</h3>
                <p class="muted">${esc(l.summary)}</p>
                <ul class="lesson-links">
                  ${l.resources.map(r => `<li><span class="kind">${esc(kinds[r.type] || "Link")}</span><a href="${esc(safeUrl(r.url))}" target="_blank" rel="noopener">${esc(r.title)}</a><span class="muted small">${esc(r.source)}</span></li>`).join("")}
                  <li><span class="kind">More</span><a href="#/search?q=${encodeURIComponent(l.query || l.title)}">Search for more on this lesson</a></li>
                </ul>
              </div>
            </li>`).join("")}
        </ol>
        ${user ? "" : `<p class="muted small"><a href="#/login">Log in</a> to tick off lessons and save your test score.</p>`}
      </section>

      <div class="test-cta">
        <div class="stack" style="gap:.25rem">
          <h3>${esc(c.name)} test</h3>
          <p class="muted">${c.questions.length} questions written by AI · instant feedback${p ? ` · ${p.attempts} attempt${p.attempts === 1 ? "" : "s"}` : ""}</p>
          ${user ? scorePill(p) : ""}
        </div>
        <a class="btn" href="#/courses/${c.id}/test">${p ? "Retake test" : "Start test"}</a>
      </div>
      ${mine ? `<p><button class="linkbtn danger" id="delete-course" type="button">Delete this course</button> <span class="muted small">It will be removed for everyone.</span></p>` : ""}
    </div>`;

  const showCount = () => {
    document.getElementById("lesson-count").textContent = user ? `${done.size} of ${c.lessons.length} done` : `${c.lessons.length} lessons`;
    document.getElementById("lesson-bar").style.width = (100 * done.size) / Math.max(c.lessons.length, 1) + "%";
    app.querySelectorAll(".lesson").forEach(li => li.classList.toggle("done", done.has(Number(li.dataset.i))));
  };
  showCount();
  app.querySelectorAll(".lesson input").forEach(box => box.addEventListener("change", async () => {
    const i = Number(box.closest(".lesson").dataset.i);
    box.disabled = true;
    try {
      done = new Set(await Api.setLessonDone(c.id, i, box.checked));
    } catch (e) {
      box.checked = !box.checked;
      if (e.status === 401) { location.hash = "#/login"; return; }
    }
    box.disabled = false;
    showCount();
  }));
  const del = document.getElementById("delete-course");
  if (del) del.addEventListener("click", async () => {
    if (del.dataset.armed !== "yes") { del.dataset.armed = "yes"; del.textContent = "Click again to delete for everyone"; return; }
    try { await Api.deleteGeneratedCourse(c.id); } catch (e) { del.textContent = e.message; return; }
    await loadGenerated(true);
    location.hash = "#/courses";
  });
}

async function renderCourse(c) {
  if (c.generated) return renderGeneratedCourse(c);
  document.title = c.name + " · CS Study Desk";
  const progress = await loadProgress();
  const p = progress && progress.courses[c.id];
  app.innerHTML = `
    <div class="stack-lg page" style="${colorVar(c)}">
      <a class="back" href="#/courses">All courses</a>
      <header class="course-head">
        <div class="course-head-text">
          <h1>${esc(c.name)}</h1>
          <p class="lede">${esc(c.description)}</p>
          <p class="course-meta"><span class="code">${esc(c.code)}</span><span>${esc(c.level)}</span><span>about ${c.hours} hours of study</span><span>${c.questions.length}-question test</span></p>
        </div>
        <canvas class="course-obj" data-fx="obj" data-obj="${esc(c.id)}" data-ring="${esc(JSON.stringify(c.topics))}" aria-hidden="true"></canvas>
      </header>
      <div class="grid2">
        <section class="stack">
          <h2>What you'll cover</h2>
          <ul class="topics">${c.topics.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
          <div class="test-cta">
            <div class="stack" style="gap:.25rem">
              <h3>${esc(c.name)} test</h3>
              <p class="muted">${c.questions.length} questions · instant feedback${p ? ` · ${p.attempts} attempt${p.attempts === 1 ? "" : "s"}` : ""}</p>
              ${Api.currentUser() ? scorePill(p) : `<p class="muted small"><a href="#/login">Log in</a> to save your score.</p>`}
            </div>
            <a class="btn" href="#/courses/${c.id}/test">${p ? "Retake test" : "Start test"}</a>
          </div>
        </section>
        <section class="stack">
          <h2>Study resources</h2>
          <ul class="reading">
            ${c.resources.map(r => `
              <li><span class="kind">${esc(r.kind)}</span>
                <div><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a><p>${esc(r.note)}</p></div>
              </li>`).join("")}
          </ul>
        </section>
      </div>
    </div>`;
}

/* ---------- Test ---------- */
function renderTest(c) {
  document.title = c.name + " test · CS Study Desk";
  const total = c.questions.length;
  // Our own questions may contain <code> tags. AI-written ones are shown as plain text.
  const rich = c.generated ? esc : (s => s);
  let index = 0;
  let score = 0;
  const review = [];

  function show() {
    const q = c.questions[index];
    app.innerHTML = `
      <div class="stack-lg page narrow" style="${colorVar(c)}">
        <a class="back" href="#/courses/${c.id}">${esc(c.name)}</a>
        <div class="stack" style="gap:.5rem">
          <span class="q-count">Question ${index + 1} of ${total}</span>
          <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${index}"><div style="width:${(100 * index) / total}%"></div></div>
        </div>
        <div class="qcard">
          <p class="qtext">${rich(q.q)}</p>
          <div class="options">
            ${q.options.map((o, i) => `<button class="opt" type="button" data-i="${i}"><span class="letter">${LETTERS[i]}</span><span>${esc(o)}</span></button>`).join("")}
          </div>
          <div id="feedback" aria-live="polite"></div>
          <div class="qfoot"><span class="muted mono">Score ${score}/${index}</span><button class="btn" id="next" type="button" disabled>${index + 1 === total ? "See result" : "Next question"}</button></div>
        </div>
      </div>`;
    app.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => answer(Number(b.dataset.i))));
    document.getElementById("next").addEventListener("click", () => { index++; index === total ? finish() : show(); });
  }

  function answer(chosen) {
    const q = c.questions[index];
    const right = chosen === q.answer;
    if (right) score++;
    review.push({ q, chosen, right });
    app.querySelectorAll(".opt").forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add("correct");
      else if (i === chosen) b.classList.add("wrong");
    });
    document.getElementById("feedback").innerHTML = `
      <div class="explain ${right ? "hit" : "miss"}">
        <strong>${right ? "Correct" : "Not quite. The answer is " + LETTERS[q.answer]}</strong>
        <p>${rich(q.why)}</p>
      </div>`;
    app.querySelector(".qfoot .muted").textContent = `Score ${score}/${index + 1}`;
    const next = document.getElementById("next");
    next.disabled = false;
    next.focus();
  }

  async function finish() {
    const user = Api.currentUser();
    let saved = "";
    if (user) {
      try {
        progressCache = await Api.saveAttempt(c.id, score, total);
        const p = progressCache.courses[c.id];
        saved = `<p class="muted">Saved to your account. Best score in this course: ${p.bestScore}/${p.bestTotal} over ${p.attempts} attempt${p.attempts === 1 ? "" : "s"}.</p>`;
      } catch (e) {
        saved = `<p class="form-error">Your score couldn't be saved: ${esc(e.message)}</p>`;
      }
    } else {
      try { sessionStorage.setItem(PENDING_KEY, JSON.stringify({ courseId: c.id, score, total })); } catch (e) { /* ignore */ }
      saved = `<p class="muted"><a href="#/login">Log in</a> or <a href="#/signup">sign up</a> and this score will be saved to your account.</p>`;
    }
    const percent = pct(score, total);
    const verdict = percent >= 75 ? "Strong result." : percent >= 50 ? "Good start. Review the ones you missed and try again." : "Go back through the resources, then retake the test.";
    app.innerHTML = `
      <div class="stack-lg page narrow" style="${colorVar(c)}">
        <a class="back" href="#/courses/${c.id}">${esc(c.name)}</a>
        <div class="stack result-head">
          ${percent >= 75 ? `<canvas class="burst" data-fx="burst" aria-hidden="true"></canvas>` : ""}
          <h1 class="score-title">${esc(c.name)} test result</h1>
          <div class="result-big">${score}<span>/${total}</span></div>
          <p class="lede">${percent}%. ${verdict}</p>
          ${saved}
          <div class="row"><a class="btn" href="#/courses/${c.id}/test" id="retake">Retake test</a><a class="btn ghost" href="#/courses">All courses</a>${user ? `<a class="btn ghost" href="#/progress">My progress</a>` : ""}</div>
        </div>
        <section class="stack">
          <h2>Review</h2>
          <ul class="review">
            ${review.map(r => `
              <li><span class="mark ${r.right ? "y" : "n"}"><span class="sr">${r.right ? "Correct" : "Wrong"}</span></span>
                <div><p>${rich(r.q.q)}</p><p class="sub">${r.right ? "" : `You chose ${LETTERS[r.chosen]}. `}Answer: ${LETTERS[r.q.answer]}. ${esc(r.q.options[r.q.answer])}</p></div>
              </li>`).join("")}
          </ul>
        </section>
      </div>`;
    document.getElementById("retake").addEventListener("click", e => { e.preventDefault(); renderTest(c); });
    if (window.FX) FX.scan(app);
    window.scrollTo(0, 0);
  }

  show();
}

/* ---------- Accounts ---------- */
// If a test was finished while logged out, save it once the student logs in.
async function savePendingAttempt() {
  let pending = null;
  try { pending = JSON.parse(sessionStorage.getItem(PENDING_KEY)); sessionStorage.removeItem(PENDING_KEY); } catch (e) { /* ignore */ }
  if (pending && findCourse(pending.courseId)) {
    try { await Api.saveAttempt(pending.courseId, pending.score, pending.total); } catch (e) { /* not fatal */ }
  }
}

function renderAuth(mode) {
  const signup = mode === "signup";
  document.title = (signup ? "Sign up" : "Log in") + " · CS Study Desk";
  if (Api.currentUser()) { location.hash = "#/search"; return; }
  app.innerHTML = `
    <div class="auth page">
      <aside class="auth-art">
        <canvas data-fx="mini" aria-hidden="true"></canvas>
        <p>${COURSES.length} courses, a test for each, and an explanation for <em>every</em> answer.</p>
      </aside>
      <form class="form" id="auth-form" novalidate>
        <div class="stack" style="gap:.35rem">
          <h1>${signup ? "Create your account" : "Log in"}</h1>
          <p class="muted">${signup ? "Save your test scores and track your progress in every course." : "Welcome back. Your scores are waiting."}</p>
        </div>
        ${signup ? `<label>Name<input name="name" type="text" autocomplete="name" maxlength="80" required></label>` : ""}
        <label>Email<input name="email" type="email" autocomplete="email" maxlength="160" required></label>
        <label>Password<input name="password" type="password" autocomplete="${signup ? "new-password" : "current-password"}" minlength="${signup ? 8 : 1}" maxlength="72" required>${signup ? `<span class="hint">At least 8 characters.</span>` : ""}</label>
        <p class="form-error" id="auth-error" role="alert" hidden></p>
        <button class="btn" type="submit">${signup ? "Sign up" : "Log in"}</button>
        <p class="muted small">${signup ? `Already have an account? <a href="#/login">Log in</a>` : `New here? <a href="#/signup">Create an account</a>`}</p>
      </form>
    </div>`;
  const form = document.getElementById("auth-form");
  const error = document.getElementById("auth-error");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const fail = msg => { error.textContent = msg; error.hidden = false; };
    if (signup && !data.name.trim()) return fail("Enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(data.email.trim())) return fail("Enter a valid email address.");
    if (signup && data.password.length < 8) return fail("Password must be at least 8 characters.");
    if (!data.password) return fail("Enter your password.");
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    error.hidden = true;
    try {
      if (signup) await Api.register(data.name.trim(), data.email.trim(), data.password);
      else await Api.login(data.email.trim(), data.password);
      await savePendingAttempt();
      progressCache = null;
      location.hash = "#/search";
    } catch (err) {
      fail(err.message);
      button.disabled = false;
    }
  });
  form.querySelector("input").focus();
}

async function renderProgress() {
  document.title = "My progress · CS Study Desk";
  const user = Api.currentUser();
  if (!user) { location.hash = "#/login"; return; }
  const [progress, generated] = await Promise.all([Api.getProgress(), loadGenerated()]);
  progressCache = progress;
  // Built-in courses always show; AI-generated ones show once the student has taken their test.
  const rows = COURSES.concat(generated.filter(c => progress.courses[c.id]));
  const date = iso => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  app.innerHTML = `
    <div class="stack-lg page">
      <div class="stack page-head">
        <canvas class="deco" data-fx="deco" data-place="progress" data-deco="mosaic1 mosaic2" aria-hidden="true"></canvas>
        <h1>${firstName(user)}'s <em>progress</em></h1>
        <p class="muted">Signed in as ${esc(user.email)}</p>
      </div>
      <section class="stats" aria-label="Summary">
        <div><strong>${progress.testsTaken}</strong><span>tests taken</span></div>
        <div><strong>${progress.coursesAttempted}/${COURSES.length}</strong><span>courses attempted</span></div>
        <div><strong>${progress.averageBestPercent == null ? "–" : progress.averageBestPercent + "%"}</strong><span>average best score</span></div>
      </section>
      <div class="table-wrap">
        <table class="ptable" role="table">
          <thead role="rowgroup"><tr role="row"><th role="columnheader">Course</th><th role="columnheader">Best</th><th role="columnheader">Latest</th><th role="columnheader">Attempts</th><th role="columnheader">Last taken</th><th role="columnheader"><span class="sr">Test</span></th></tr></thead>
          <tbody role="rowgroup">
            ${rows.map(c => {
              const p = progress.courses[c.id];
              const percent = p ? pct(p.bestScore, p.bestTotal) : 0;
              return `
              <tr role="row" style="${colorVar(c)}">
                <td role="cell"><a class="pname" href="#/courses/${c.id}"><span class="code">${esc(c.code)}</span> ${esc(c.name)}</a></td>
                <td role="cell" data-label="Best">${p ? `<span class="bar-cell"><span class="bar"><span style="width:${percent}%"></span></span>${p.bestScore}/${p.bestTotal}</span>` : `<span class="muted">Not attempted</span>`}</td>
                <td role="cell" data-label="Latest">${p ? `${p.lastScore}/${p.lastTotal}` : "–"}</td>
                <td role="cell" data-label="Attempts">${p ? p.attempts : 0}</td>
                <td role="cell" data-label="Last taken">${p ? date(p.lastAttemptAt) : "–"}</td>
                <td role="cell"><a class="btn ghost small" href="#/courses/${c.id}/test">${p ? "Retake" : "Take test"}</a></td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>`;
}

/* ---------- Router ---------- */
function showError(err) {
  app.innerHTML = `
    <div class="notice page">
      <h2>${err.offline ? "The server isn't reachable" : "Something went wrong"}</h2>
      <p>${esc(err.message)}</p>
      <p><a href="#/">Back to the homepage</a></p>
    </div>`;
}

function notFound() {
  document.title = "Not found · CS Study Desk";
  app.innerHTML = `<div class="notice page"><h2>Page not found</h2><p><a href="#/courses">See all courses</a></p></div>`;
}

async function route() {
  const [rawPath, rawQuery = ""] = (location.hash.replace(/^#/, "") || "/").split("?");
  const path = rawPath.replace(/\/+$/, "") || "/";
  const params = new URLSearchParams(rawQuery);
  renderNav(path);
  const parts = path.split("/").filter(Boolean);
  // Lets the stylesheet treat pages differently (for example the full-width homepage).
  document.documentElement.dataset.page = parts[0] || "home";
  try {
    // AI-generated courses have ids like "ai-1a2b3c4d" and must be loaded before they can be opened.
    if (parts[0] === "courses" && parts[1] && parts[1].startsWith("ai-")) await loadGenerated();
    if (parts.length === 0) await (window.HomePage ? HomePage.render() : renderHome());
    else if (parts[0] === "courses" && parts.length === 1) await renderCourses();
    else if (parts[0] === "courses" && findCourse(parts[1]) && parts.length === 2) await renderCourse(findCourse(parts[1]));
    else if (parts[0] === "courses" && findCourse(parts[1]) && parts[2] === "test" && parts.length === 3) renderTest(findCourse(parts[1]));
    else if (path === "/login") renderAuth("login");
    else if (path === "/signup") renderAuth("signup");
    else if (path === "/progress") await renderProgress();
    else if (path === "/search") await renderSearch(params.get("q") || "");
    else if (path === "/chat") await renderChat();
    else notFound();
  } catch (err) {
    if (err.status === 401) { renderNav(path); location.hash = "#/login"; return; }
    showError(err);
  }
  renderNav(path);
  // Start any decorative 3D canvases the page just drew (js/fx.js).
  if (window.FX) FX.scan(app);
  window.scrollTo(0, 0);
}

// Pages load data before drawing, so run route changes one after another.
// Otherwise a slow earlier page could finish late and draw over the page the student is on now.
let routeQueue = Promise.resolve();
const queueRoute = () => { routeQueue = routeQueue.then(route, route); };
window.addEventListener("hashchange", queueRoute);
queueRoute();
