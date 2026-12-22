# ভ্রাতৃত্ব ফাউন্ডেশন (Bhratritya Foundation)

Bangla-first charity foundation platform with a Rust Axum + PostgreSQL API (`backend/`) and a Next.js App Router + TypeScript UI (`frontend/`). Architecture and locked design rules live in [`AGENTS.md`](./AGENTS.md).

## Monorepo Structure

```text
backend/    Rust + Axum + Tokio + SQLx + PostgreSQL (Neon-compatible) REST API
frontend/   Next.js App Router + TypeScript + Tailwind CSS (SSR/SEO & UI only)
```

## Key Architectural Guarantees

- **Zero Next.js Server Actions** (`"use server"` is forbidden). All auth, validation, rate limiting, money arithmetic (`rust_decimal::Decimal` / `NUMERIC(12,2)`), and DB mutations live exclusively in `backend/`.
- **Zero cached financial counters.** All totals and per-fund balances are calculated live from verified `donations` and `disbursements`.
- **Strict privacy on public endpoints.** `donor_contact`, `transaction_ref`, and `password_hash` are never returned by public routes. Anonymous donor names are masked in SQL as `নাম প্রকাশে অনিচ্ছুক`.
- **Cookie-based admin auth.** JWT stored in `HttpOnly`, `SameSite=Lax`, `Path=/` cookie `bf_admin_token` (`Secure` enabled whenever `APP_ENV=production`). Never stored in `localStorage` or `sessionStorage`.
- **Strict visual palette.** White/off-white canvas, deep emerald `#0B6B46` primary, `#063724` footer, crisp `#171614` ledger table borders, and **zero yellow, gold, amber, or ochre** accents.

## 1. Setup Neon PostgreSQL

1. Create a PostgreSQL 15+ database (e.g., Neon).
2. Copy `backend/.env.example` to `backend/.env` and set:
   - `DATABASE_URL` — direct Postgres URL with `?sslmode=require` (omit `&channel_binding=require` if you want to silence sqlx's harmless unrecognized-parameter warning).
   - `JWT_SECRET` — random string, at least 32 characters in production.
   - `CORS_ORIGIN` — exact frontend origin (e.g. `http://localhost:3000` locally, `https://yourdomain.org` in production).
   - `APP_ENV` — `development` locally, `production` in production.
   - `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD` — required when `APP_ENV=production`.

## 2. Run Migrations, Seed & Backend Locally

From `backend/`:

```bash
# Applies migrations/0001_init.sql automatically and seeds demo data idempotently
cargo run --bin seed

# Applies migrations automatically on startup and starts the API on :8080
cargo run
```

If you run migrations manually via `sqlx-cli` or `psql`, execute `backend/migrations/0001_init.sql`.

## 3. Run Frontend Locally

1. Copy `frontend/.env.example` to `frontend/.env.local` and set:
   - `NEXT_PUBLIC_API_BASE_URL=http://localhost:8080`
   - `API_BASE_URL=http://localhost:8080`
   - `NEXT_PUBLIC_SITE_URL=http://localhost:3000`
2. From `frontend/`:

```bash
npm install
npm run dev
```

Open `http://localhost:3000` (public site) and `http://localhost:3000/admin/login` (admin panel).

## 4. Branding Assets (Fonts & Logo)

Place these client-supplied files in `frontend/public/`:

- **`frontend/public/images/logo.png`** — Uploaded 4-hands logo (already bundled with transparent background and rendered directly with no border). Also generated into `frontend/src/app/favicon.ico` (`16–64px`), `frontend/src/app/icon.png` (`512x512`), and `frontend/src/app/apple-icon.png` (`180x180`, white canvas for iOS).
- **`frontend/public/fonts/Bornomala-Regular.woff2`** (weight `400`, already bundled — SIL OFL)
- **`frontend/public/fonts/Bornomala-Bold.woff2`** (weight `700`, already bundled — SIL OFL)

`layout.tsx` emits `<link rel="preload">` tags for both self-hosted `Bornomala` `.woff2` files automatically, with `Noto Sans Bengali` (`400`/`700` only) as fallback.

## 5. Production Deployment (Single-Container Docker on Render.com)

The root [`Dockerfile`](./Dockerfile) runs **Nginx + Next.js + Rust Axum** inside a single container so only Nginx (frontend) is exposed publicly on `$PORT` and the Rust API stays strictly bound to internal loopback (`127.0.0.1:8080`):

```text
              Internet
                 │
    ┌────────────▼────────────┐
    │   Render Web Service    │
    │   (Single Container)    │
    ├─────────────────────────┤
    │  NGINX (0.0.0.0:$PORT)  │
    │    ┌───────┴───────┐    │
    │    ▼               ▼    │
    │  Next.js       Rust Axum│
    │  :3000         :8080    │
    │  (127.0.0.1 loopback)   │
    └────────────┬────────────┘
                 │
    ┌────────────▼────────────┐
    │    Neon PostgreSQL      │
    │  (External Managed DB)  │
    └─────────────────────────┘
```

- **Same-origin cookies & zero CORS issues:** The browser calls `/api/...` on the frontend domain; Nginx proxies `/api/` to `127.0.0.1:8080` and `/` to `127.0.0.1:3000`.
- **Render setup:** Deploy directly with [`render.yaml`](./render.yaml) (or create a Web Service with Runtime = `Docker`, Dockerfile Path = `./Dockerfile`, Health Check Path = `/api/health`).
- **Required Render env vars:**
  - `DATABASE_URL` — Neon Postgres connection string (`?sslmode=require`)
  - `JWT_SECRET` — random secret (`>= 32` characters)
  - `CORS_ORIGIN` — optional; defaults to `$RENDER_EXTERNAL_URL` (set to your custom `https://...` domain when attached)
  - `NEXT_PUBLIC_SITE_URL` — optional; defaults to `$RENDER_EXTERNAL_URL` (set to your custom `https://...` domain for OG/sitemap/`robots.txt`)
  - `APP_ENV=production`, `TRUST_PROXY=true`, `BIND_HOST=127.0.0.1`
  - `RUN_SEED_ON_START=false` (set `"true"` once with `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD` only on initial boot, then turn back to `"false"`).
- **Local single-container test:**
  ```bash
  docker build -t bhratritya .
  docker run --rm -p 10000:10000 \
    -e PORT=10000 \
    -e APP_ENV=development \
    -e DATABASE_URL="postgresql://..." \
    -e JWT_SECRET="replace-with-32-plus-char-secret-key" \
    bhratritya
  ```
- **Separate-container option:** Standalone `backend/Dockerfile` and `frontend/Dockerfile` remain available if you ever split services across hosts.
- **Admin Routes SEO:** All `/admin/*` pages emit `noindex, nofollow` and `src/app/robots.ts` dynamically disallows `/admin` and `/api`. Do not place a static `public/robots.txt` file.
- **Facebook / WhatsApp OG Previews:** Keep OG images as `1200x630` JPG or PNG (`frontend/public/images/og-default.jpg` is already sized `1200x630` JPG).

## 6. Pre-Launch Client Data Checklist

Replace every demo placeholder before going live:

- [ ] **Admin Credentials:** Replace the demo admin account (`admin@bhratritya.local`) with a strong production email and password, and rotate any shared database credentials.
- [ ] **Legal Registration Number:** Update in `/admin/settings` (`registration`).
- [ ] **Payment Accounts:** Update real bKash, Nagad, Rocket, and Bank account details (bank name, account name, account number, branch, routing, SWIFT) in `/admin/settings`.
- [ ] **Contact & Social Links:** Replace demo helpline phone, email, Dhaka office address, Facebook, and YouTube links in `/admin/settings`.
- [ ] **Logo & Fonts:** Upload transparent/clean `frontend/public/images/logo.png`, `Bornomala-Regular.woff2`, and `Bornomala-Bold.woff2`.
- [ ] **Committee & About Page:** Replace placeholder names in `frontend/src/app/(site)/about/page.tsx`.
- [ ] **Content & Demo Records:** Replace `[নমুনা ...]` funds, activity reports, demo donations, and demo disbursements with verified foundation records.
- [ ] **OG Image & Domain:** Confirm `NEXT_PUBLIC_SITE_URL` matches the live HTTPS domain and verify `og-default.jpg` (`1200x630` JPG) via Facebook Sharing Debugger.
