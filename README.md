# Student Learning Platform (CS Study Desk)

A website where students learn computer science courses from curated free resources, take a test for each course, and track their scores after logging in.

```
studentLearningPlateform/
├── backend/    Java 17+, Spring Boot 3, Maven, MySQL. Only does login and score tracking.
└── frontend/   Plain HTML, CSS and JavaScript. Holds all pages and all course content.
```

## Pages

| Route | Page |
|---|---|
| `#/` | Homepage: hero, course tracks, courses, how it works |
| `#/courses` | All courses, the AI courses students have generated, and the "Generate your own course" form |
| `#/courses/<id>` | One course: topics, study resources, link to its test. AI courses show lessons to tick off, each with links |
| `#/courses/<id>/test` | The course test, with instant feedback |
| `#/search?q=...` | Resource search with preferences and suggestions. New logins land here on "Start your search" |
| `#/chat` | Study chatbot (logged-in students only): ask questions, upload notes or PDFs and ask about them |
| `#/signup`, `#/login` | Account pages |
| `#/progress` | The logged-in student's best and latest score per course |

Courses: Data Structures and Algorithms (`dsa`), Object-Oriented Programming (`oop`), Java (`java`), Java Backend (`java-backend`).

## Run everything with Docker (recommended)

```
users ──> frontend (Nginx)  ──/api──>  backend (Spring Boot)  ──>  database (MySQL 8)
          port 3000 on your PC         internal only               internal only, data kept in a volume
```

Only the frontend is reachable from your computer. Nginx serves the website and forwards `/api` requests to the backend.

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed **and running** (it must say "Engine running").

```powershell
cd studentLearningPlateform
copy .env.example .env      # then edit the passwords, AUTH_SECRET and GROQ_API_KEYS in .env
docker compose up -d --build
```

Open <http://localhost:3000>. The first build takes a few minutes because Maven downloads the dependencies.

| Command | What it does |
|---|---|
| `docker compose ps` | Shows the three containers and whether they are running |
| `docker compose logs -f backend` | Follows the backend logs |
| `docker compose down` | Stops everything. Accounts and scores stay in the `mysql-data` volume |
| `docker compose down -v` | Stops everything and deletes the database (all accounts and scores) |
| `docker compose up -d --build` | Rebuilds after you change code |

After changing `.env` or the code, run `docker compose up -d --build` again. The new `preferences` column is added to `users` automatically.

## Run without Docker

You need Java JDK 17+ and MySQL 8 running. By default the backend connects as `root` / `root` to `localhost:3306` and creates the `student_learning` database itself. To change that (Windows PowerShell):

```powershell
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your-password"
$env:AUTH_SECRET = "any-long-random-text"
cd backend
.\mvnw.cmd spring-boot:run
```

Then double-click `frontend/index.html`. Opened from disk it calls `http://localhost:8080/api`; in Docker it uses `/api` through Nginx (see `frontend/js/config.js`).

## Run the tests

```powershell
cd backend
.\mvnw.cmd test
```

Tests use an in-memory H2 database, so MySQL doesn't need to be running.

## Database

One table, `users`:

| Column | What it holds |
|---|---|
| `id` | Primary key |
| `name`, `email` | Email is unique and stored lowercase |
| `password_hash` | BCrypt hash. The plain password is never stored |
| `created_at`, `last_login_at` | Timestamps |
| `performance` | JSON text with the student's results per course: attempts, best score, latest score, last attempt time |
| `preferences` | JSON text with the student's search preferences (result types, level) and recent searches |
| `lesson_progress` | JSON text with the lessons the student has ticked in AI-generated courses |

Logins use signed tokens (HMAC-SHA256, valid 7 days) that the browser keeps, so no sessions table is needed.

## API

| Method | Path | Login needed | What it does |
|---|---|---|---|
| POST | `/api/auth/register` | No | Body `{"name","email","password"}`. Creates the account, returns `{token, user}` |
| POST | `/api/auth/login` | No | Body `{"email","password"}`. Returns `{token, user}` |
| GET | `/api/auth/me` | Yes | The logged-in user |
| GET | `/api/progress` | Yes | Results per course plus totals |
| POST | `/api/progress/attempts` | Yes | Body `{"courseId":"java","score":6,"total":8}`. Records a finished test |

| GET | `/api/search?q=&types=&level=` | No | Searches all sources at once. `types` is a comma list of `concept,video,article,book,qa,code` |
| GET | `/api/search/suggest?q=` | No | Type-ahead suggestions |
| GET, PUT | `/api/preferences` | Yes | Read or save `{"types":[...],"level":"beginner"}` |
| DELETE | `/api/preferences/recent` | Yes | Clears recent searches |
| GET | `/api/generated-courses` | No | All AI-generated courses |
| POST | `/api/generated-courses` | Yes | Body `{"topic":"Graph algorithms","level":"beginner","goal":"..."}`. Generates and saves a course (10 to 30 seconds) |
| DELETE | `/api/generated-courses/{id}` | Yes | Deletes a course. Creator only |
| GET | `/api/generated-courses/lessons` | Yes | The student's ticked lessons per course |
| PUT | `/api/generated-courses/{id}/lessons/{n}` | Yes | Body `{"done":true}`. Ticks or unticks a lesson |
| POST | `/api/chat` | Yes | Body `{"messages":[{"role":"user","content":"..."}],"useDocuments":true}`. Returns `{reply, usedDocuments}` |
| GET, POST | `/api/chat/documents` | Yes | List uploaded files, or upload one (form field `file`, up to 5 MB) |
| DELETE | `/api/chat/documents/{id}` | Yes | Remove an uploaded file |

Send the token as `Authorization: Bearer <token>`.

## AI-generated courses

A logged-in student types a topic and level on the Courses page. The backend then:

1. asks Groq for the course outline: a description, 6 lessons and 8 test questions,
2. runs the resource search for each lesson to attach real links (a video, an explanation, an article). The AI is never asked for links, because it tends to invent addresses that don't exist,
3. saves the course to one shared JSON file, `generated-courses.json`.

Every generated course is listed on the Courses page for everyone, including visitors who aren't logged in. Lesson ticks and test scores stay per student, in that student's `users` row.

| | |
|---|---|
| Where the file is | In Docker: the `course-data` volume, at `/app/data/generated-courses.json`. Without Docker: `backend/data/generated-courses.json` |
| See it | `docker compose exec backend cat /app/data/generated-courses.json` |
| Copy it to your PC | `docker compose cp backend:/app/data/generated-courses.json .` |
| Limits | 5 generated courses per student, 200 in total. Asking for a topic and level that already exist opens the existing course |
| Deleting | Only the student who generated a course can delete it. `docker compose down -v` deletes all of them along with the database |

## Search

One search calls these free public APIs from the backend, at the same time, and groups the results:

| Result type | Source | Key needed |
|---|---|---|
| Concepts | Wikipedia | No |
| Videos | YouTube Data API v3 | Yes: `YOUTUBE_API_KEY` in `.env` (free, about 100 searches a day) |
| Articles | DEV Community | No |
| Books | Open Library | No |
| Q&A | Stack Overflow | No (about 300 requests a day) |
| Code | GitHub | No (about 10 searches a minute) |

Results are remembered in memory for 30 minutes so repeated searches don't use up the limits. If one source is down, the rest still show.

## Chatbot

The chatbot uses [Groq](https://console.groq.com/keys). Put one or more keys in `.env`:

```
GROQ_API_KEYS=gsk_firstkey,gsk_secondkey,gsk_thirdkey
```

Requests take turns across the keys, and if a key is rate-limited the same question is retried with the next one. Change `GROQ_MODEL` if Groq retires the default model.

Uploaded files (PDF, text, Markdown, code) are read into memory, split into chunks, and the chunks that best match each question are sent to the model along with it. Files are kept per student, only until the backend restarts, and are never written to the database. Scanned PDFs (pictures of pages) can't be read.

Never commit `.env`. It's already in `.gitignore`.

## Changing the courses

The four built-in courses are in `frontend/js/courses.js`. Each course has its topics, resources and test questions there. Don't rename a course `id` once students have scores saved against it.

## Good to know

- Tests are marked in the browser and the browser reports the score, because the backend holds no course content. That's fine for self-study, but a determined student could send a fake score.
- The chatbot's conversation lives in the browser tab and is gone when the page is reloaded.
- AI-generated courses aren't reviewed by a person. Questions or explanations can occasionally be wrong.
- Not built yet: password reset.

## Put the frontend on Render (free static site)

The backend already runs on Render. The frontend is plain files, so it can be a free Render **Static Site**.

1. The backend address lives in one place: `frontend/js/config.js`, the line `RENDER_BACKEND_URL = "..."`. Make sure it matches your backend's URL on Render (no slash at the end). Push the change to GitHub.
2. On Render: **New > Static Site**, pick the `cs-study-desk` repo.
3. Settings: **Root Directory** leave empty, **Build Command** leave empty, **Publish Directory** `frontend`.
4. Click **Create Static Site**. Your site gets an address like `https://<name>.onrender.com`.

Docker on your computer keeps working as before: on `localhost` the page still uses `/api` through Nginx.
The free backend sleeps after 15 minutes without visits, so the first login or search after a break can take about a minute.
