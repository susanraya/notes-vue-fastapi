# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `c8a9b2f` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
This is a generated two-app repository for a simple, no-login personal notes tool: a Vue 3 single-page frontend with approved, reviewed screens running on seeded sample data, and a FastAPI backend that currently only exposes a health check and a basic email/password auth flow (login + current-user lookup) as stubs/scaffolding for a not-yet-approved architecture. The backend persists to PostgreSQL in production/tests (SQLite by default for zero-setup local runs), with schema managed by Alembic migrations run automatically on startup, and all API models use camelCase JSON via a shared ApiModel base. The frontend talks to the backend through a generated OpenAPI-typed client (openapi-fetch) rather than hand-written fetch calls.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for npm, Vite, Vue 3 tooling)
- Python 3.12
- pip
- Docker and Docker Compose (for the PostgreSQL service used by backend tests/e2e)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository
2. Copy .env.example to .env and set the values it defines
3. cd frontend && npm install
4. cd backend && pip install -r requirements.txt
5. (Optional, for a Postgres-backed backend) from the repo root run: docker compose up -d db
6. Start the backend: cd backend && uvicorn app.main:app --reload
7. Start the frontend: cd frontend && npm run dev
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| frontend dev | `npm run dev` | Runs the Vite dev server for the Vue 3 SPA (frontend/). |
| frontend build | `npm run build` | Bundles the frontend app for production (no typechecking). |
| frontend preview | `npm run preview` | Serves the production build locally. |
| frontend typecheck | `npm run typecheck` | Runs vue-tsc --noEmit over the TypeScript surrounding the screens. |
| backend dev | `uvicorn app.main:app --reload` | Runs the FastAPI app from backend/, applying Alembic migrations and seeding users on startup. |
| generate API client | `npm run gen:api` | Exports the backend's OpenAPI spec and regenerates frontend/src/api/schema.ts from it. |
| db up | `docker compose up -d db` | Starts the PostgreSQL 16 container defined in docker-compose.yml. |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `frontend/` | Vue 3 + Vite SPA with approved screens, running on seeded sample data; built with Tailwind, ESLint/Prettier, Vitest, and Playwright. |
| `frontend/src` | Application source: entry point (main.ts), generated API client/schema, shared lib (api, ui, icons, navigate) and styles. |
| `frontend/e2e` | Playwright acceptance tests and support helpers. |
| `backend/` | FastAPI service: app code, Alembic migrations, tests, and operational scripts. |
| `backend/app` | Application package: main.py entrypoint, database setup, SQLAlchemy models, Pydantic schemas, auth router, and seed logic. |
| `backend/app/routers` | Generated routers, one per architecture component that owns endpoints. |
| `backend/alembic` | Alembic migration environment and versioned migration scripts (schema source of truth). |
| `backend/tests` | Pytest suite, split into unit/ and integration/ tests, with shared fixtures in conftest.py. |
| `backend/scripts` | Operational scripts: exporting the OpenAPI spec and a smoke-test script. |
| `.devcontainer` | Dev container configuration for a consistent local development environment. |
| `.quorq` | Platform handoff metadata for the Quorq AI SDLC platform. |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Pydantic models inherit from ApiModel (app/api_model.py) so API JSON is camelCase while Python stays snake_case.
- One FastAPI router per approved architecture component that owns endpoints; routers live under backend/app/routers.
- Unimplemented routes return a typed StubResponse rather than raising, keeping the service startable with a complete OpenAPI document.
- Database schema changes go through Alembic migrations in backend/alembic/versions, never SQLAlchemy create_all.
- Backend defaults to SQLite (DATABASE_URL env var) for zero-setup local runs; PostgreSQL is used for tests and real deployments.
- Frontend never calls fetch directly; all API calls go through the generated client in frontend/src/api/client.ts, built from the backend's OpenAPI spec via npm run gen:api.
- Frontend screens are single-file components under src/screens, written against the shared lib/ui.ts and lib/icons.ts vocabulary.
- Session auth token is stored in localStorage (frontend/src/lib/api.ts) and sent as a bearer token on subsequent calls.
- Code style enforced by ruff (backend) and ESLint + Prettier (frontend).
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend tests | `pytest` | Runs unit and integration tests from backend/tests (requires PostgreSQL; see TESTING.md); writes JUnit XML to reports/junit/pytest.xml. |
| backend lint | `ruff check .` | Lints the backend codebase. |
| backend format check | `ruff format .` | Formats backend code per ruff.toml. |
| frontend unit tests | `npm run test` | Runs Vitest component tests (Vue Test Utils) located beside the components they cover. |
| frontend e2e tests | `npm run test:e2e` | Runs Playwright acceptance tests from frontend/e2e; builds/serves the app locally unless E2E_BASE_URL is set. |
| frontend e2e browser install | `npm run test:e2e:install` | Installs the Chromium browser Playwright needs. |
| frontend lint | `npm run lint` | Runs ESLint over the frontend; this is the gate the platform runs during development. |
| frontend format check | `npm run format:check` | Checks formatting with Prettier. |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| pytest fails or cannot connect to a database | Backend tests require PostgreSQL (see TESTING.md); start it with docker compose up -d db from the repo root and ensure DATABASE_URL points at it before running pytest. |
| Backend raises 'alembic.ini is missing beside app/' on startup | Ensure alembic.ini and the alembic/ directory are present next to backend/app (they are copied into the Docker image by the Dockerfile; don't remove them from a local checkout). |
| Frontend requests to the backend are blocked by CORS | Set ALLOWED_ORIGINS (comma-separated) to the frontend's origin; by default only http://localhost:5173 and http://127.0.0.1:5173 are allowed. |
| `npm run gen:api` fails to find a Python interpreter | Create a virtualenv at backend/.venv (or set the PYTHON env var to your Python executable) since the script runs ${PYTHON:-.venv/bin/python} -m scripts.export_openapi. |
| Playwright e2e run hangs waiting on the backend | The backend webServer config expects backend/.venv to exist with dependencies installed; create and populate backend/.venv or set E2E_BASE_URL to point at an already-running deployment instead. |
<!-- sdlc:auto:end troubleshooting -->
