# Rooftop Solar Calculator (Assignment)

Google-login web app with a Kalpa Power–matching solar calculator and a public REST API protected by a per-user API key.

| Layer | Stack | Free host |
|-------|--------|-----------|
| Frontend | Next.js 14 | [Vercel](https://vercel.com) |
| Backend | Django + DRF | [Render](https://render.com) |
| Database | PostgreSQL | [Neon](https://neon.tech) |

## Features

1. **Login with Google only**
2. **Rooftop Solar Calculator** — same inputs/outputs as [kalpapower.com/solar-calculator](https://kalpapower.com/solar-calculator/) (numbers match exactly)
3. **Public REST API** `POST /api/calculate/` returning JSON
4. **Per-user API key** — required via `X-API-Key`; generate / regenerate after login

## Kalpa formulas (verified)

```
capacity    = rooftop_area_sqft / 100
annualGen   = capacity * 3.8 * 365
monthlyGen  = annualGen / 12
tariff      = 18 (Commercial) or 10 (Industrial)
savings     = annualGen * tariff
lifetime    = annualGen * 25
co2         = (annualGen * 0.8 * 25) / 1000
water       = annualGen * 1.85
trees       = co2 / 0.525
```

Example: `1000 sq.ft` + Commercial → `10 kW`, `13,870 kWh/yr`, `₹2,49,660` savings, etc.

> Monthly consumption is collected (like Kalpa’s UI) but Kalpa’s JS does not use it in the math.

---

## 1. Google OAuth setup

1. Open [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials
2. Create **OAuth client ID** → Application type **Web application**
3. Authorized JavaScript origins:
   - `http://localhost:3000`
   - `https://YOUR-APP.vercel.app`
4. Copy the Client ID into both frontend and backend env vars

---

## 2. Local development

### Backend

```bash
cd "kalpa assignment"
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
cp backend/.env.example backend/.env
# edit GOOGLE_CLIENT_ID (and secrets)
cd backend
python manage.py migrate
python manage.py runserver
```

API: `http://localhost:8000`

### Frontend

```bash
cd frontend
cp .env.example .env.local
# set NEXT_PUBLIC_GOOGLE_CLIENT_ID and NEXT_PUBLIC_API_URL=http://localhost:8000
npm install
npm run dev
```

App: `http://localhost:3000`

---

## 3. API usage

### Login (web)

Frontend sends Google ID token → `POST /api/auth/google/` → JWT + user + `api_key`.

### Calculate (public REST — API key required)

```bash
curl -X POST https://YOUR-API.onrender.com/api/calculate/ \
  -H "Content-Type: application/json" \
  -H "X-API-Key: sk_live_YOUR_KEY" \
  -d '{
    "rooftop_area_sqft": 1000,
    "monthly_consumption_kwh": 500,
    "consumer_type": "Commercial"
  }'
```

Without a valid `X-API-Key`, the request is rejected.

### Regenerate API key (logged-in JWT)

```bash
curl -X POST https://YOUR-API.onrender.com/api/auth/api-key/ \
  -H "Authorization: Bearer YOUR_JWT"
```

---

## 4. Free deployment

### A. Neon (Postgres)

1. Create a free project at [neon.tech](https://neon.tech)
2. Copy the connection string (`postgresql://...?...sslmode=require`)

### B. Render (Django)

1. New **Web Service** → connect this GitHub repo
2. Root directory: `backend`
3. Build command: `./build.sh`
4. Start command: `gunicorn config.wsgi:application`
5. Environment variables:

| Key | Value |
|-----|--------|
| `DATABASE_URL` | Neon connection string |
| `DJANGO_SECRET_KEY` | long random string |
| `JWT_SECRET` | long random string |
| `GOOGLE_CLIENT_ID` | same as frontend |
| `DEBUG` | `False` |
| `ALLOWED_HOSTS` | `.onrender.com` |
| `CORS_ALLOWED_ORIGINS` | `https://YOUR-APP.vercel.app` |
| `CSRF_TRUSTED_ORIGINS` | `https://YOUR-APP.vercel.app,https://YOUR-API.onrender.com` |
| `FRONTEND_URL` | `https://YOUR-APP.vercel.app` |

### C. Vercel (Next.js)

1. Import repo → Root Directory: `frontend`
2. Environment variables:

| Key | Value |
|-----|--------|
| `NEXT_PUBLIC_API_URL` | `https://YOUR-API.onrender.com` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google Web Client ID |

3. Redeploy after setting env vars
4. Add the Vercel URL to Google OAuth **Authorized JavaScript origins**

---

## Project layout

```
kalpa assignment/
├── backend/          # Django API
│   ├── accounts/     # Google auth + API keys
│   ├── calculator/   # Solar math + /api/calculate/
│   └── config/
└── frontend/         # Next.js UI
    ├── app/          # / login, /home calculator
    └── components/
```
