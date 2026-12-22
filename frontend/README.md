# YSGPT frontend

React + Vite UI for the research agent's FastAPI server (`main.py`).

## Run

```bash
# 1. Backend (from the repo root)
source venv/bin/activate
uvicorn main:app --port 8000

# 2. Frontend
cd frontend
npm install
npm run dev        # http://localhost:5173
```

The Vite dev server proxies `/api/*` to `http://127.0.0.1:8000`, so the backend
needs no CORS changes. To point at a different backend:

```bash
API_TARGET=http://my-host:8000 npm run dev
```

## Features

- Query box that follows the API's 10–300 character limit
- Pipeline progress view (planner → researcher → validator → writer). It's an
  estimate from elapsed time, because `/research` only responds when the whole run is done.
- Report view with hoverable `[S1]` citation chips, a table of contents and source cards
- Copy and download the report as Markdown
- Local history of past reports (saved in `localStorage`)
- Backend health indicator (polls `/health`)
