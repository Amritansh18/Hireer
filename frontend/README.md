# Hireer frontend

React + Vite + Tailwind + React Router + Axios + Recharts + Lucide, for the existing FastAPI backend.

## Run

Backend (from the project root):

    pip install -r requirements.txt
    uvicorn backend.main:app --reload --port 8000

Frontend (from this folder):

    npm install
    npm run dev        # http://localhost:5173

The backend has no CORS middleware, so the app calls `/api/...` and the Vite dev/preview server
proxies it to `http://127.0.0.1:8000` (override with `BACKEND_URL=... npm run dev`).
No backend changes are needed. Set `VITE_API_BASE_URL` only if you host the built app elsewhere
and add CORS to FastAPI yourself.

## Notes
- `required_skills` arrives as a comma-separated string, and the job response has no `created_at`.
- `/candidates/{id}/analysis` returns only id and name; email, filename and opening come from the job's candidate list.
- The insight endpoint reports LLM failures as normal 200 text; the UI detects and explains them.
- "Needs a closer look" means overall match under 40% (a display threshold, not a decision).
- Analytics are computed in the browser from `/jobs` and `/jobs/{id}/candidates`.
