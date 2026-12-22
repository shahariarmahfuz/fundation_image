# AGENTS.md — ভ্রাতৃত্ব ফাউন্ডেশন (Bhratritya Foundation)

These architecture, design, security, and modularity rules are **locked** across all phases of this repository. Do not deviate without explicit owner approval.

## Monorepo Layout

- `backend/` — Rust + Axum + Tokio + SQLx + PostgreSQL (Neon-compatible) REST API (Phase 1)
- `frontend/` — Next.js App Router + TypeScript UI (Phase 2; **do not** create or modify in Phase 1)

## Brand & Language

- Brand name: **ভ্রাতৃত্ব ফাউন্ডেশন** (`Bhratritya Foundation`)
- Language: **Bangla-first** (`<html lang="bn">`), with English secondary titles/fields where modeled by the API.
- Tone: Classic, calm, trustworthy Bangladeshi charity foundation layout rhythm (categorized funds, readable "help done" activity posts, manual payment verification, crisp transparency ledgers, protected admin panel).

## Locked Visual System (Frontend Phases)

- Canvas: `#FFFFFF` (primary), `#F7F8F7` (soft off-white surface)
- Primary emerald green: `#0B6B46`
- Primary hover: `#085437`
- Soft tint: `#EDF6F2`
- Near-black ink: `#141917`
- Deep green footer: `#063724`
- Transparency table borders: crisp `#171614` (1px solid)
- **STRICT BAN:** ZERO yellow, gold, amber, or ochre UI buttons, badges, pills, icons, highlights, or CTA accents anywhere in the application.

## Logo & Typography

- Logo: Uploaded 4-hands logo at `frontend/public/images/logo.png` (grey background stripped to transparent PNG), rendered directly with **no border or surrounding frame**. Also used for `src/app/favicon.ico`, `src/app/icon.png`, and `src/app/apple-icon.png` (white canvas for iOS).
- Typography: Self-hosted **`Bornomala`** `.woff2` font files ONLY in weights `400` (Regular) and `700` (Bold).
  - Body `line-height: 1.75`
  - **Never** fake intermediate weights (`500`, `600`, `800`).

## Architecture & Stack Rules

- Next.js is strictly for **SSR/SEO and UI rendering ONLY**.
- **Do NOT use Next.js Server Actions** (`"use server"`).
- All authentication, authorization, input validation, monetary arithmetic, rate limiting, and database mutations live exclusively in the Rust Axum `backend/`.
- **Monetary values:** ALWAYS use `rust_decimal::Decimal` (backed by PostgreSQL `NUMERIC(12,2)`). NEVER use `f32` or `f64` for money.
- **No cached counters:** Compute all totals (`total_raised`, `total_disbursed`, `available_balance`, `total_beneficiaries`, `total_activities`, per-fund totals) dynamically from verified donations and disbursements.
- **Privacy on public endpoints:** NEVER expose `donor_contact`, `transaction_ref`, or `password_hash` on any public API route. Mask `donor_name` as `"নাম প্রকাশে অনিচ্ছুক"` whenever `is_anonymous = true`.
- **Auth cookie:** Admin JWT is stored in an `HttpOnly`, `SameSite=Lax`, `Path=/` cookie named `bf_admin_token`, with `Secure` enabled whenever `APP_ENV=production`.
- **CORS:** Allow credentials (`allow_credentials(true)`) strictly for `CORS_ORIGIN`.
- **Safety:** No `unsafe` Rust code, no hardcoded production secrets, and never commit `.env` files or live database URLs.

## Code Modularity Rule

- Keep source files small, focused, and single-purpose.
- Aim for **under ~200 lines per file** where practical.
- Use explicit structured JSON error responses via `AppError` without leaking internal SQL traces or stack details.
