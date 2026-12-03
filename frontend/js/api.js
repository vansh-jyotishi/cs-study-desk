// Small wrapper around the backend REST API. The backend only handles accounts and test scores.
const Api = (() => {
  const base = window.APP_CONFIG.API_BASE_URL;
  const TOKEN_KEY = "slp_token";
  const USER_KEY = "slp_user";

  const store = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } },
    del(key) { try { localStorage.removeItem(key); } catch (e) { /* private mode */ } }
  };

  async function request(path, options = {}) {
    // FormData (file uploads) sets its own Content-Type, so only JSON bodies get the header.
    const headers = options.body instanceof FormData ? {} : { "Content-Type": "application/json" };
    const token = store.get(TOKEN_KEY);
    if (token) headers.Authorization = "Bearer " + token;
    let res;
    try {
      res = await fetch(base + path, { ...options, headers });
    } catch (e) {
      // The free Render backend sleeps when idle and takes about a minute to wake up.
      const err = new Error(window.APP_CONFIG.IS_REMOTE
        ? "The server is waking up (this can take about a minute). Please try again shortly."
        : "Can't reach the server. Check that the backend is running, then try again.");
      err.offline = true;
      throw err;
    }
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      // A rejected token means the login expired, so forget it.
      if (res.status === 401 && token && !path.startsWith("/auth/log")) logout();
      const err = new Error(body.error || "Request failed with status " + res.status);
      err.status = res.status;
      throw err;
    }
    return body;
  }

  function remember(auth) {
    store.set(TOKEN_KEY, auth.token);
    store.set(USER_KEY, JSON.stringify(auth.user));
    return auth.user;
  }

  function logout() {
    store.del(TOKEN_KEY);
    store.del(USER_KEY);
  }

  function currentUser() {
    if (!store.get(TOKEN_KEY)) return null;
    try { return JSON.parse(store.get(USER_KEY)); } catch (e) { return null; }
  }

  return {
    currentUser,
    logout,
    register: (name, email, password) =>
      request("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) }).then(remember),
    login: (email, password) =>
      request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }).then(remember),
    getProgress: () => request("/progress"),
    saveAttempt: (courseId, score, total) =>
      request("/progress/attempts", { method: "POST", body: JSON.stringify({ courseId, score, total }) }),

    // Resource search
    search: (q, types, level) =>
      request("/search?q=" + encodeURIComponent(q) + "&types=" + encodeURIComponent(types.join(",")) + "&level=" + encodeURIComponent(level)),
    suggest: q => request("/search/suggest?q=" + encodeURIComponent(q)),
    getPreferences: () => request("/preferences"),
    savePreferences: (types, level) => request("/preferences", { method: "PUT", body: JSON.stringify({ types, level }) }),
    clearRecent: () => request("/preferences/recent", { method: "DELETE" }),

    // AI-generated courses (shared with everyone)
    generatedCourses: () => request("/generated-courses"),
    generateCourse: (topic, level, goal) => request("/generated-courses", { method: "POST", body: JSON.stringify({ topic, level, goal }) }),
    deleteGeneratedCourse: id => request("/generated-courses/" + encodeURIComponent(id), { method: "DELETE" }),
    lessonProgress: () => request("/generated-courses/lessons"),
    setLessonDone: (id, index, done) =>
      request("/generated-courses/" + encodeURIComponent(id) + "/lessons/" + index, { method: "PUT", body: JSON.stringify({ done }) }),

    // Chatbot
    chatStatus: () => request("/chat/status"),
    chat: (messages, useDocuments) => request("/chat", { method: "POST", body: JSON.stringify({ messages, useDocuments }) }),
    listDocuments: () => request("/chat/documents"),
    uploadDocument: file => {
      const form = new FormData();
      form.append("file", file);
      return request("/chat/documents", { method: "POST", body: form });
    },
    deleteDocument: id => request("/chat/documents/" + encodeURIComponent(id), { method: "DELETE" })
  };
})();
