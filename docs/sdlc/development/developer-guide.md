# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `e2253bf` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
This is a generated two-app repository for a plain-text personal notes app with no login, built on an approved frontend design and a backend that currently only has its health check wired up. The frontend is a Vite + Vue 3 single-page app that renders its approved screens against seeded sample data and talks to the API through a generated openapi-fetch client. The backend is a Flask 3 service using flask-openapi3 for its OpenAPI-documented routes and SQLAlchemy for its ORM layer, defaulting to a local SQLite file so it runs with no database server, while the approved stack target is PostgreSQL 16 on AWS (a Postgres container is provided via docker-compose for that).
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for npm/Vite/Vitest/Playwright, per frontend/package.json)
- Python 3.12 (matches backend/Dockerfile base image)
- pip
- Docker and Docker Compose (optional, for the PostgreSQL container in docker-compose.yml)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository
2. cd backend
3. python -m venv .venv && source .venv/bin/activate
4. pip install -r requirements.txt
5. (Optional) docker compose up -d to start the PostgreSQL 16 container, then set DATABASE_URL to point at it; without it the app falls back to a local SQLite file (sqlite:///./app.db)
6. flask --app app run --debug (starts the backend on its default Flask dev port)
7. In a separate terminal: cd frontend
8. npm install
9. npm run dev (starts the Vite dev server for the frontend)
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| frontend dev | `npm run dev` | Starts the Vite dev server for the Vue 3 app (run from frontend/) |
| frontend build | `npm run build` | Bundles the frontend for production; does not typecheck (run from frontend/) |
| frontend preview | `npm run preview` | Serves the production build locally (run from frontend/) |
| backend dev | `flask --app app run --debug` | Runs the Flask app in debug mode (run from backend/, after installing requirements) |
| generate API client | `npm run gen:api` | Exports the backend's OpenAPI spec and regenerates frontend/src/api/schema.ts from it (run from frontend/, backend dependencies must be installed) |
| docker compose db | `docker compose up -d` | Starts the PostgreSQL 16 database container defined in docker-compose.yml (run from repo root) |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `backend/` | Flask service: application factory, database setup, models, route blueprints, tests, OpenAPI export script |
| `backend/app/` | Application package: create_app factory (__init__.py), SQLAlchemy engine/session setup (database.py), models (models.py), stubs |
| `backend/app/routes/` | Generated blueprints, one per architecture component that owns endpoints (currently empty scaffold) |
| `backend/tests/` | Pytest suite, split into unit/ and integration/ (e.g. test_health.py) |
| `backend/scripts/` | export_openapi.py, used by npm run gen:api to produce the OpenAPI spec consumed by the frontend |
| `frontend/` | Vite + Vue 3 SPA: approved screens, UI/icon library, generated API client, config, and tests |
| `frontend/src/` | App source: main.ts entry point, index.css, lib/ helpers, api/ client and schema |
| `frontend/src/api/` | Generated API layer: client.ts (openapi-fetch client) and schema.ts (types from the backend's OpenAPI spec) |
| `frontend/src/lib/` | Shared helpers used by the screens: api.ts (base URL/session token), navigate.ts, ui.ts, icons.ts |
| `frontend/e2e/` | Playwright end-to-end specs and support helpers |
| `.devcontainer/` | Dev container configuration for a consistent local development environment |
| `.quorq/` | Platform metadata (handoff.json) used by the Quorq AI SDLC platform, not application code |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Backend follows one Flask blueprint per architecture component that owns endpoints, under backend/app/routes/, registered against flask-openapi3
- SQLAlchemy models use a shared declarative Base (backend/app/database.py); models.py is imported in __init__.py before Base.metadata.create_all so tables register before creation
- No migrations yet: schema is created from models on startup; DATABASE_URL overrides the default SQLite fallback with no other code changes needed
- Frontend screens are generated single-file Vue components under src/screens/, written against the shared component/icon vocabulary in src/lib/ui.ts and src/lib/icons.ts
- All backend API calls from the frontend go through the generated client in src/api/client.ts (regenerated via npm run gen:api), never raw fetch calls
- Session/auth token is stored in localStorage under a fixed key and sent as a bearer token ahead of the shared project-id bearer (frontend/src/lib/api.ts)
- CORS allowed origins are read from the ALLOWED_ORIGINS env var, falling back to the local Vite dev server origins
- Test naming convention: a test for test case TC-102 includes 'tc102' in its name (see TESTING.md)
- All test runners (pytest, Vitest, Playwright) write JUnit XML reports to a fixed reports/junit/ folder for the platform's test dashboard
- Backend linting/formatting via ruff (ruff.toml); frontend via ESLint + Prettier (eslint.config.js, .prettierrc)
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend tests | `pytest` | Runs the backend unit and integration tests (run from backend/ with requirements installed); writes JUnit XML to reports/junit/pytest.xml |
| backend lint | `ruff check .` | Lints the backend codebase (run from backend/) |
| backend format | `ruff format .` | Formats the backend codebase (run from backend/) |
| frontend unit tests | `npm run test` | Runs Vitest component tests with Vue Test Utils in jsdom (run from frontend/) |
| frontend e2e install | `npm run test:e2e:install` | Installs the Chromium browser needed for Playwright (run from frontend/, once) |
| frontend e2e tests | `npm run test:e2e` | Runs Playwright acceptance tests; builds/boots the backend and frontend locally unless E2E_BASE_URL is set (run from frontend/) |
| frontend lint | `npm run lint` | Runs ESLint over the frontend app (run from frontend/); this gate must stay green |
| frontend typecheck | `npm run typecheck` | Runs vue-tsc --noEmit over the TypeScript around the generated screens (run from frontend/) |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| Frontend calls to the backend fail with a CORS error in the browser console | Ensure the backend's ALLOWED_ORIGINS env var includes the frontend's origin, or run both on the default local ports (Vite dev server at localhost:5173, backend at the API_BASE_URL used in frontend/src/lib/api.ts) |
| `pytest` fails with `ModuleNotFoundError: No module named 'app'` | Run pytest from the backend/ directory so pytest.ini's `pythonpath = .` takes effect |
| `npm run test:e2e` fails to launch a browser | Run `npm run test:e2e:install` first to fetch Chromium for Playwright |
| `npm run gen:api` fails or produces a stale schema | Make sure the backend's virtualenv is set up at backend/.venv (or set the PYTHON env var) and its dependencies are installed before running the command from frontend/ |
| Backend can't reach the database when DATABASE_URL points at Postgres | Start the database with `docker compose up -d` from the repo root first, and confirm DATABASE_URL matches the credentials in docker-compose.yml (POSTGRES_USER/POSTGRES_DB as app, with the password set in that file as a placeholder you should not reuse elsewhere) |
<!-- sdlc:auto:end troubleshooting -->
