# Echo frontend

React + Vite client for the existing FastAPI media backend. It does not alter backend code.

## Run locally

1. Start the existing API on port 8000: `python main.py`
2. In this directory run `npm run dev`
3. Open the URL Vite prints (normally `http://localhost:5173`).

The Vite dev server proxies all API calls to port 8000, so the backend's current CORS configuration remains unchanged. For deployment, serve the client behind a same-origin reverse proxy, or set `VITE_API_URL` to a compatible API origin.
