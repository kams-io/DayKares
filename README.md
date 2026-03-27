# DayKares.com

Production-style monorepo: **React (Vite) + Tailwind + Framer Motion + React Router** on the frontend, **ASP.NET Core 8 Web API + MongoDB** on the backend. Search daycares with geo filters, map markers, bookmarking (local storage), and a polished marketing UI.

## Quick start (recommended)

From the **DayKares** repo root (installs root dev tools once; uses **in-memory MongoDB** so you do not need Docker or a local `mongod`):

```bash
npm install
cp frontend/.env.example frontend/.env   # optional; sets VITE_API_URL
npm run dev
```

This runs **both** the API (`http://127.0.0.1:5088`) and the Vite app (`http://localhost:5173`) via `concurrently`. The script `scripts/run-api.mjs` starts [`mongodb-memory-server`](https://github.com/nodkz/mongodb-memory-server) and passes `MONGODB_URI` to `dotnet run`.

Individual processes:

```bash
npm run dev:api    # API only (in-memory Mongo + dotnet)
npm run dev:web    # frontend only (expects API already running)
```

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download) (on macOS with Homebrew: `brew install dotnet@8`, then add `/opt/homebrew/opt/dotnet@8/bin` to `PATH`)
- [Node.js 20+](https://nodejs.org/) and npm
- MongoDB — **optional** if you use the quick start above; otherwise local ([Docker](#mongodb-docker) or install) or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

## MongoDB (Docker)

From the repo root:

```bash
docker compose up -d
```

This exposes MongoDB on `localhost:27017`.

## Backend

```bash
cd backend/DayKares.Api
cp .env.example .env   # optional; or use shell env vars
dotnet restore
dotnet run
```

- API: `http://localhost:5088`
- Swagger UI (Development): `http://localhost:5088/swagger`

### Environment variables

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | Connection string (overrides `appsettings.json`) |
| `MongoDb__ConnectionString` | Alternative ASP.NET Core env key |
| `MongoDb__DatabaseName` | Database name (default `daykares`) |

Atlas example: set `MONGODB_URI` to your SRV connection string. The app creates a `2dsphere` index on `GeoPoint` and seeds **18** Bay Area daycares on first run when the collection is empty.

## Frontend

```bash
cd frontend
cp .env.example .env
# Set VITE_MAPBOX_TOKEN for map + Mapbox geocoding on the landing page (optional)
npm install
npm run dev
```

- App: `http://localhost:5173`
- `VITE_API_URL` — API base URL (default `http://localhost:5088`)

### Mapbox (optional)

1. Create a token at [mapbox.com](https://account.mapbox.com/).
2. Add `VITE_MAPBOX_TOKEN=pk....` to `frontend/.env`.

Without a token, the **list and filters still work**; the map shows a setup hint instead of the live map.

## API summary

| Method | Path | Notes |
|--------|------|--------|
| `GET` | `/api/daycares` | Query: `lat`, `lng`, `radius` (km), `maxAge` (child age months), `minPrice`, `maxPrice`, `type` (`home` / `business`), `availability` (`full-time` / `part-time`), `minRating`, `openNow`, `page`, `pageSize` |
| `GET` | `/api/daycares/{id}` | Detail + mock reviews |
| `POST` | `/api/daycares` | Create (admin-style); JSON body matches `CreateDaycareDto` |

## Project layout

```
DayKares/
├── package.json            # dev: API (mongodb-memory-server + dotnet) + web
├── scripts/run-api.mjs
├── backend/DayKares.Api/   # Controllers, Services, Repositories, Models, DTOs
├── frontend/               # React app (components, pages, hooks, services)
├── docker-compose.yml      # Local MongoDB (optional)
└── README.md
```

## Clearing seed data

Drop the `daycares` collection in MongoDB (or the whole `daykares` database) and restart the API to re-seed.

## Push to GitHub and open a PR

1. Install and log in: `brew install gh` then `gh auth login`.
2. From the repo root:

```bash
chmod +x scripts/push-github.sh
./scripts/push-github.sh
```

This creates **`USER/DayKares`** (if missing), pushes **`main`** and **`feat/ci`**, and opens a pull request **feat/ci → main** (CI workflow). To use another repo name: `./scripts/push-github.sh MyRepoName`.
