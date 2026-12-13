# TCHC — The Complete Health Care (3D Rebuild)

Next.js 14 (App Router, TypeScript) + React Three Fiber 3D frontend, with the
original FastAPI backend upgraded to `/api/*` endpoints.

## Structure

```
tchc-3d/
├── package.json  Delegates build/start to frontend/ (for git hosts rooted here)
├── frontend/   Next.js 14 + TS + Tailwind v3 + R3F 3D + GSAP/Lenis + RHF/Zod
└── backend/    FastAPI + SQLAlchemy + PostgreSQL (psycopg)
```

## Run the frontend

```bash
cd frontend
npm install
# optional: point forms at your API (defaults to http://localhost:8000)
# Windows PowerShell:  $env:NEXT_PUBLIC_API_BASE_URL="http://localhost:8000"
npm run dev        # http://localhost:3000
# or production:
npm run build
npm run start
```

## Run the backend

Requires Python 3.11/3.12 (the pinned deps have wheels for those).

```bash
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1        # Windows
pip install -r requirements.txt
# optional: DATABASE_URL env (see .env.example); defaults to local Postgres
uvicorn app.main:app --reload --port 8000
```

Quick local try without Postgres:

```powershell
$env:DATABASE_URL = "sqlite:///./completecare.db"
.\.venv\Scripts\uvicorn.exe app.main:app --port 8000
```

## Deployment (git host build)

Set the host root directory to `tchc-3d` or to `tchc-3d/frontend`.

- Root `tchc-3d`: the delegating `package.json` there makes
  `npm install` succeed and `npm run build` installs and builds
  `frontend/` (Next.js). Start command: `npm start`.
- Root `tchc-3d/frontend`: run `npm install` and `npm run build` directly.

Frontend env var `NEXT_PUBLIC_API_BASE_URL` must point at the deployed
backend origin. The backend deploys separately from `tchc-3d/backend`
with `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

## API

| Endpoint | Description |
|---|---|
| `GET /health` · `GET /api/health` | `{"status":"ok"}` |
| `POST /api/appointments` | name, phone, email?, service, preferred_date?, preferred_time?, message? |
| `POST /api/contacts` | name, phone, email?, message (min 10) |
| `POST /api/callback-request` | name, phone, service?, preferred_time? |
| `GET /api/services` | all 23 services |
| `GET /api/services/{slug}` | one service (404 if unknown) |
| `GET /api/appointments` | list stored appointments (admin) |

Validation: Indian mobile (`+91` optional, 10 digits), name ≥ 2 chars,
message ≥ 10 chars when provided → `422` otherwise. Success returns
`{"success": true, "id": …, "message": …}`. CORS: `localhost:3000`, `www.tchc.in`.

## Notes

- All copy, services, photos and contact facts are carried over verbatim from
  the original Vite site. No invented reviews, prices or medical claims.
- 3D scenes lazy-load per page and fall back to the real photos on mobile,
  reduced-motion, data-saver, or no-WebGL devices — forms never block on 3D.
- The 11 Anna Nagar SEO URLs from the old site are preserved exactly.
