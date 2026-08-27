# Task Manager

A simple, full-stack task manager: create tasks, mark them complete, delete them, and filter by
All / Active / Completed. Each user has their own private task list behind email/password login.

- **Frontend**: React + TypeScript + Vite + Tailwind CSS, tested with Vitest + React Testing Library
- **Backend**: FastAPI + Pydantic + SQLAlchemy, tested with Pytest
- **Database**: SQLite, a single local file — no external DB service to run
- **E2E**: Playwright, driving the real dev servers through a full user journey

Built test-first: every backend endpoint and frontend component has a test written before its
implementation.

## Project structure

```text
task-manager/
├── backend/            FastAPI app (SQLAlchemy models, JWT auth, task CRUD)
│   ├── app/
│   └── tests/          Pytest suite
├── frontend/            React app
│   └── src/
│       ├── api/        Fetch wrappers for the backend
│       ├── components/ TaskForm, TaskItem, TaskList, FilterBar, AuthForm (+ tests)
│       ├── context/     Auth state (JWT in localStorage)
│       └── pages/       AuthPage, TasksPage
├── e2e/                 Playwright spec covering the full golden path
└── scripts/
    ├── dev.sh           Run backend + frontend together for local dev
    └── showcase.sh       Build + run as one process + expose it via ngrok
```

## Prerequisites

- [uv](https://docs.astral.sh/uv/) (manages the backend's Python version and virtualenv)
- Node.js 20+ and npm
- [ngrok](https://ngrok.com/download) (only needed for the showcase script)

## Setup

```bash
# Backend
cd backend
cp .env.example .env      # defaults work out of the box for local dev
uv sync

# Frontend
cd ../frontend
npm install
```

## Running it locally

The easiest way is the combined script, which starts both servers and stops them together on
Ctrl+C:

```bash
./scripts/dev.sh
```

- Backend: `http://localhost:8000` (interactive API docs at `/docs`)
- Frontend: `http://localhost:5173`

Or run them separately:

```bash
# Backend
cd backend && uv run uvicorn app.main:app --reload --port 8000

# Frontend (in another terminal)
cd frontend && npm run dev
```

In this mode, the Vite dev server proxies `/api/*` requests to the backend on port 8000 (see
`frontend/vite.config.ts`), so no extra setup is needed. The backend also has CORS enabled
(`CORS_ORIGINS` in `backend/.env`) as a fallback for calling the API directly from the browser.

## Testing

```bash
# Backend — Pytest
cd backend && uv run pytest -v

# Backend — lint (ruff)
cd backend && uv run ruff check .

# Frontend — Vitest + React Testing Library
cd frontend && npm run test

# Frontend — lint (oxlint) and typecheck
cd frontend && npm run lint
cd frontend && npx tsc -b --noEmit

# Frontend — production build
cd frontend && npm run build

# End-to-end — Playwright (spins up both dev servers itself)
cd e2e && npm install && npx playwright install chromium
cd e2e && npx playwright test
```

## Architecture notes

**Auth**: Stateless JWT (bcrypt-hashed passwords). Register/login return an access token; the
frontend stores it in `localStorage` and attaches it as a Bearer token. Tasks are scoped to the
logged-in user — the API returns 404 (not 403) for another user's task, so task IDs don't leak
existence across accounts.

**Single-origin deployment**: FastAPI serves the API under `/api/*` and, whenever
`frontend/dist` exists (i.e. after `npm run build`), also serves the built frontend as static
files at `/`. That means:

- In dev, you run two servers on two ports; Vite proxies `/api` to the backend for you.
- In production/showcase, you build the frontend once and run the backend alone as a single
  process on a single port. No CORS needed, and one `ngrok http` tunnel (or one deployed
  process on any host) exposes the whole app.

## Configuration

All configuration is via environment variables (see `backend/.env.example` and
`frontend/.env.example`) — no hardcoded paths or secrets, so the same code runs locally or on a
cloud host.

| Variable (backend) | Purpose |
|---|---|
| `DATABASE_URL` | SQLite file path, e.g. `sqlite:///./data/app.db` |
| `SECRET_KEY` | JWT signing key — set a real random value in production |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | JWT lifetime |
| `CORS_ORIGINS` | Comma-separated origins allowed to call the API in dev mode |

| Variable (frontend) | Purpose |
|---|---|
| `VITE_API_URL` | Backend base URL. Normally left unset: `npm run dev` proxies relative `/api` requests to `http://localhost:8000`, and production builds are served by FastAPI itself. Only set this if the backend runs somewhere else. |

## Deploying

The backend has no local-only assumptions: the SQLite path, secret key, and CORS origins are all
env-driven, and it can serve the built frontend itself. To deploy anywhere that runs a Python
process (Render, Railway, Fly.io, a VM, etc.):

1. `cd frontend && npm run build`
2. Ship the repo (or just `backend/` + the built `frontend/dist/`) to the host
3. Set `SECRET_KEY` and `DATABASE_URL` (point it at a persistent volume for the SQLite file) as
   environment variables
4. Run `uv run uvicorn app.main:app --host 0.0.0.0 --port $PORT`

## Local showcase via ngrok

To share a running instance temporarily without deploying anywhere:

```bash
./scripts/showcase.sh
```

This builds the frontend, starts the backend as a single process serving both the API and the
UI, and opens an ngrok tunnel to it. Share the `https://*.ngrok-free.app` URL it prints; Ctrl+C
stops both the tunnel and the backend.

## API summary

All routes are prefixed with `/api`.

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Create an account, returns a token |
| POST | `/auth/login` | — | Form login (`username`=email, `password`), returns a token |
| GET | `/auth/me` | ✓ | Current user |
| GET | `/tasks?completed=` | ✓ | List own tasks, optionally filtered |
| POST | `/tasks` | ✓ | Create a task |
| PATCH | `/tasks/{id}` | ✓ | Update a task (e.g. `{"completed": true}`) |
| DELETE | `/tasks/{id}` | ✓ | Delete a task |
| GET | `/health` | — | Health check |
