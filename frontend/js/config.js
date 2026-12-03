// Where the frontend finds the backend API.
//
// >>> If your Render backend has a different address, change this one line. <<<
// Copy it from the Render dashboard (backend service page, top left), with no slash at the end.
const RENDER_BACKEND_URL = "https://cs-study-desk.onrender.com";

//  - Opened straight from disk (file://): calls a backend running on localhost:8080.
//  - On this computer via Docker (localhost:3000): Nginx forwards /api to the backend container.
//  - Anywhere else (the Render static site): calls the Render backend directly.
(() => {
  const host = location.hostname;
  // Your own computer or another device on your home network (Docker on port 3000).
  const isLocal = host === "localhost" || host === "127.0.0.1" || host === "" ||
    /^(10|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(host);
  let apiBase;
  if (location.protocol === "file:") apiBase = "http://localhost:8080/api";
  else if (isLocal) apiBase = "/api";
  else apiBase = RENDER_BACKEND_URL + "/api";
  window.APP_CONFIG = { API_BASE_URL: apiBase, IS_REMOTE: !isLocal && location.protocol !== "file:" };
})();
