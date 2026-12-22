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

- **`frontend/public/images/logo.png`** — Uploaded 4-hands logo (ideally with transparent or clean white background). `BrandLogo.tsx` detects it automatically and frames it inside a white rounded badge with `mix-blend-mode: multiply`. Until added, a clean emerald SVG emblem renders with zero 404s.
- **`frontend/public/fonts/Bornomala-Regular.woff2`** (weight `400`)
- **`frontend/public/fonts/Bornomala-Bold.woff2`** (weight `700`)

`layout.tsx` emits `<link rel="preload">` tags for the `.woff2` files automatically once placed, and falls back to `Noto Sans Bengali` (`400`/`700` only) until then.

## 5. Production Deployment Notes

- Build with `backend/Dockerfile` and `frontend/Dockerfile` (Next.js `output: "standalone"`).
- **Reverse-Proxy & HTTPS Cookies:** Set `APP_ENV=production` on the backend so `bf_admin_token` is sent with `Secure`. Serve both the frontend and API over HTTPS. For best `SameSite=Lax` cookie reliability across browsers, host the API on the same registrable site (e.g., `https://api.yourdomain.org` and `https://yourdomain.org`) or reverse-proxy `/api/*` under the frontend origin.
- **CORS:** Set `CORS_ORIGIN` to the exact production frontend URL (no trailing slash, never `*`).
- **Admin Routes SEO:** All `/admin/*` pages emit `noindex, nofollow` and `src/app/robots.ts` disallows `/admin` and `/api`. Do not place a static `public/robots.txt` file.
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
