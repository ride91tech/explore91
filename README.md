# Explore91

Discovering places in Indian cities, one city at a time: places, short video
reels, reviews, and trips you plan or have been on. Android app and web at
[explore91.com](https://explore91.com).

## What's where

| Path | What |
|---|---|
| `frontend/` | Expo (React Native) app, Expo Router. Builds the Android app, the web app and the admin console |
| `backend/` | FastAPI + MongoDB (Motor). `server.py` mounts the routers in `routes/`; shared logic is in `core/` |
| `backend/web/` | Server-rendered public pages (`/place`, `/city`, `/reel`, sitemap, app-links files) — real HTML so crawlers and link previews work |
| `backend/tests/` | API test suite; CI runs it against a fresh MongoDB |
| `deploy/` | Production config: `cloudrun-env.md` (what the service runs with) and `allowed-origins.yaml` |
| `docs/` | Deploy procedure, web hosting, sign-in setup, privacy (DPDP) analysis, roadmap |

## Where it runs

- **API:** Cloud Run, `explore91-api`, project `explore91`, `asia-south1`.
- **Database:** MongoDB Atlas.
- **Web:** Vercel, project `explore91` (team `tech91`). `/place`, `/city`,
  `/reel`, the sitemap and `/.well-known` are forwarded to the API; `/api` is
  called directly, not proxied — `docs/VERCEL_WEB_HOSTING.md` §3 explains why.
- **Sign-in:** phone codes by WhatsApp through Kapso. Email codes through
  MSG91 are built but switched off. See `docs/EMAIL_OTP_SETUP.md`.

## Running it locally

Backend — needs Python 3.12 and a local MongoDB:

```bash
cd backend
python -m venv .venv
.venv/Scripts/pip install -r requirements.txt -r requirements-dev.txt
cp .env.example .env   # then fill MONGO_URL and DB_NAME at minimum
.venv/Scripts/python -m uvicorn server:app --port 8000
```

On macOS or Linux the venv paths are `.venv/bin/...`.

Tests, with the API running on port 8000:

```bash
cd backend
.venv/Scripts/python -m pytest tests/ -q
```

Frontend:

```bash
cd frontend
npm ci
cp .env.example .env   # EXPO_PUBLIC_BACKEND_URL=http://localhost:8000 for a local API
npx expo start
```

Typecheck: `npx tsc --noEmit`.

## Shipping

- **API:** `docs/DEPLOY_PLAN_001.md` §5 — a tagged revision at 0% traffic
  first, never `--set-env-vars`. Record any config change in
  `deploy/cloudrun-env.md`.
- **Web:** `npm run build:web` then `npx vercel deploy dist --prod` from
  `frontend/`. The build script guards against three ways this has shipped a
  broken site before; `docs/VERCEL_WEB_HOSTING.md` §4.1.
- **Android:** bump `android.versionCode` in `frontend/app.json`, then
  `npx expo prebuild --platform android` and `gradlew assembleRelease` in
  `frontend/android`. Release signing reads `EXPLORE91_UPLOAD_*` from
  `~/.gradle/gradle.properties`; without it the build is debug-signed.
