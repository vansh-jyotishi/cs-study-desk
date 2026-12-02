// Where the frontend finds the backend API.
//  - In Docker, Nginx serves this page and forwards /api to the backend container.
//  - When you open index.html straight from disk, it calls a backend running on localhost:8080.
window.APP_CONFIG = {
  API_BASE_URL: location.protocol === "file:" ? "http://localhost:8080/api" : "/api"
};
