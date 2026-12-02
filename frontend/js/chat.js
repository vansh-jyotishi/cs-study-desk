// Study chatbot page: #/chat. Logged-in students only.
// The backend talks to Groq and keeps uploaded files in memory; this page only shows the conversation.
const CHAT_STARTERS = ["Explain recursion with a simple Java example", "What's the difference between an interface and an abstract class?",
  "How does a HashMap work internally?", "Quiz me on Big O notation"];
// The conversation is kept while the page stays open, so switching pages doesn't lose it.
let chatMessages = [];

// Turns the model's Markdown-style reply into safe HTML: code blocks, inline code, bold, lists and paragraphs.
function renderReply(text) {
  const parts = String(text).split(/```/);
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      const code = part.replace(/^[a-zA-Z0-9+#-]*\n/, "");
      return `<pre><code>${esc(code.replace(/\n$/, ""))}</code></pre>`;
    }
    const inline = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    return part.split(/\n{2,}/).map(block => {
      const lines = block.split("\n").filter(l => l.trim());
      if (!lines.length) return "";
      if (lines.every(l => /^\s*([-*]|\d+[.)])\s+/.test(l))) {
        const ordered = /^\s*\d/.test(lines[0]);
        return `<${ordered ? "ol" : "ul"}>${lines.map(l => `<li>${inline(l.replace(/^\s*([-*]|\d+[.)])\s+/, ""))}</li>`).join("")}</${ordered ? "ol" : "ul"}>`;
      }
      const heading = lines.length === 1 && lines[0].match(/^#{1,4}\s+(.*)$/);
      if (heading) return `<p><strong>${inline(heading[1])}</strong></p>`;
      return `<p>${lines.map(inline).join("<br>")}</p>`;
    }).join("");
  }).join("");
}

async function renderChat() {
  document.title = "Chatbot · CS Study Desk";
  if (!Api.currentUser()) { location.hash = "#/login"; return; }
  const [status, docsAtStart] = await Promise.all([Api.chatStatus(), Api.listDocuments()]);
  let docs = docsAtStart;
  let busy = false;

  app.innerHTML = `
    <div class="stack-lg page">
      <div class="stack">
        <span class="eyebrow">Study chatbot</span>
        <h1>Ask anything, or ask about your own notes.</h1>
      </div>
      ${status.configured ? "" : `<div class="notice"><h2>The chatbot isn't set up yet</h2><p>Add your Groq keys as <code>GROQ_API_KEYS</code> in the <code>.env</code> file, then run <code>docker compose up -d --build</code>.</p></div>`}
      <div class="chat">
        <aside class="chat-side">
          <h2>Your files</h2>
          <p class="muted small">Upload notes or a PDF and the chatbot will answer from them. Up to ${status.maxDocuments} files, 5 MB each.</p>
          <label class="btn ghost small upload">Upload a file<input type="file" id="file" accept=".pdf,.txt,.md,.markdown,.java,.py,.js,.ts,.c,.cpp,.h,.cs,.html,.css,.sql,.json,.xml,.yml,.yaml,.csv" hidden></label>
          <p class="form-error" id="upload-error" role="alert" hidden></p>
          <ul class="docs" id="docs"></ul>
          <p class="muted small">Files are kept only until the server restarts and are never saved to the database.</p>
        </aside>
        <section class="chat-main">
          <div class="chat-log" id="log" aria-live="polite"></div>
          <form class="chat-form" id="chat-form">
            <textarea name="text" rows="2" placeholder="Ask a question…" aria-label="Your question" maxlength="4000" required></textarea>
            <div class="chat-actions">
              <button class="linkbtn" type="button" id="new-chat">New chat</button>
              <button class="btn" type="submit">Send</button>
            </div>
          </form>
        </section>
      </div>
    </div>`;

  const log = document.getElementById("log");
  const form = document.getElementById("chat-form");
  const docsList = document.getElementById("docs");
  const uploadError = document.getElementById("upload-error");

  function showDocs() {
    docsList.innerHTML = docs.length
      ? docs.map(d => `<li><span class="doc-name" title="${esc(d.name)}">${esc(d.name)}</span><span class="muted small">${Math.max(1, Math.round(d.characters / 1000))}k chars</span><button type="button" class="linkbtn" data-id="${esc(d.id)}" aria-label="Remove ${esc(d.name)}">Remove</button></li>`).join("")
      : `<li class="muted small">No files yet.</li>`;
  }

  function showLog(pending) {
    if (!chatMessages.length && !pending) {
      log.innerHTML = `
        <div class="chat-empty">
          <p class="muted">Try one of these to get started:</p>
          <div class="chips">${CHAT_STARTERS.map(s => `<button type="button" class="chip starter">${esc(s)}</button>`).join("")}</div>
        </div>`;
      log.querySelectorAll(".starter").forEach(b => b.addEventListener("click", () => send(b.textContent)));
      return;
    }
    log.innerHTML = chatMessages.map(m => `
      <div class="msg ${m.role}${m.error ? " error" : ""}">
        <span class="msg-who">${m.role === "user" ? "You" : "Chatbot"}</span>
        <div class="msg-text">${m.role === "user" ? `<p>${esc(m.content).replace(/\n/g, "<br>")}</p>` : renderReply(m.content)}</div>
        ${m.used && m.used.length ? `<span class="msg-used">Used: ${m.used.map(esc).join(", ")}</span>` : ""}
      </div>`).join("") + (pending ? `<div class="msg assistant"><span class="msg-who">Chatbot</span><div class="msg-text"><p class="loading">Thinking…</p></div></div>` : "");
    log.scrollTop = log.scrollHeight;
  }

  async function send(text) {
    text = text.trim();
    if (!text || busy) return;
    busy = true;
    form.querySelector("button[type=submit]").disabled = true;
    chatMessages.push({ role: "user", content: text });
    showLog(true);
    try {
      // Failed turns aren't sent back as history.
      const history = chatMessages.filter(m => !m.error).map(m => ({ role: m.role, content: m.content }));
      const res = await Api.chat(history, docs.length > 0);
      chatMessages.push({ role: "assistant", content: res.reply, used: res.usedDocuments });
    } catch (e) {
      if (e.status === 401) { location.hash = "#/login"; return; }
      chatMessages.push({ role: "assistant", content: e.message, error: true });
    } finally {
      busy = false;
      const button = form.querySelector("button[type=submit]");
      if (button) button.disabled = false;
    }
    showLog(false);
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    const text = form.text.value;
    form.text.value = "";
    send(text);
  });
  form.text.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
  });
  document.getElementById("new-chat").addEventListener("click", () => { if (!busy) { chatMessages = []; showLog(false); } });

  document.getElementById("file").addEventListener("change", async e => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    uploadError.hidden = true;
    if (file.size > 5 * 1024 * 1024) { uploadError.textContent = "That file is too large. The limit is 5 MB."; uploadError.hidden = false; return; }
    docsList.insertAdjacentHTML("beforeend", `<li class="muted small" id="uploading">Reading ${esc(file.name)}…</li>`);
    try {
      docs.push(await Api.uploadDocument(file));
    } catch (err) {
      uploadError.textContent = err.message;
      uploadError.hidden = false;
    }
    showDocs();
  });
  docsList.addEventListener("click", async e => {
    const b = e.target.closest("button[data-id]");
    if (!b) return;
    try { await Api.deleteDocument(b.dataset.id); } catch (err) { /* it may already be gone */ }
    docs = docs.filter(d => d.id !== b.dataset.id);
    showDocs();
  });

  showDocs();
  showLog(false);
}
