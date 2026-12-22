-- Initial schema for ভ্রাতৃত্ব ফাউন্ডেশন (Bhratritya Foundation)
-- Compatible with PostgreSQL 15+ and Neon serverless Postgres.
-- All monetary totals are computed dynamically; no cached counter columns.

CREATE TABLE IF NOT EXISTS admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS admins_email_lower_idx
    ON admins (lower(email));

CREATE TABLE IF NOT EXISTS funds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title_bn TEXT NOT NULL,
    title_en TEXT NOT NULL,
    summary_bn TEXT NOT NULL,
    description_bn TEXT NOT NULL,
    cover_image_url TEXT,
    preset_amounts_json JSONB NOT NULL DEFAULT '[500, 1000, 2500, 5000]'::jsonb,
    target_amount NUMERIC(12, 2) CHECK (target_amount IS NULL OR target_amount >= 0),
    sort_order INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS funds_status_sort_idx
    ON funds (status, sort_order ASC, created_at ASC);

CREATE TABLE IF NOT EXISTS activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fund_id UUID REFERENCES funds(id) ON DELETE SET NULL,
    slug TEXT NOT NULL UNIQUE,
    title_bn TEXT NOT NULL,
    title_en TEXT NOT NULL,
    category_bn TEXT NOT NULL,
    summary_bn TEXT NOT NULL,
    body_bn TEXT NOT NULL,
    location_bn TEXT NOT NULL,
    activity_date DATE NOT NULL,
    beneficiary_count INT NOT NULL DEFAULT 0 CHECK (beneficiary_count >= 0),
    amount_spent NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (amount_spent >= 0),
    cover_image_url TEXT,
    og_image_url TEXT,
    gallery_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_published BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS activities_published_date_idx
    ON activities (is_published, activity_date DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS activities_fund_id_idx
    ON activities (fund_id);

CREATE INDEX IF NOT EXISTS activities_category_idx
    ON activities (category_bn);

CREATE TABLE IF NOT EXISTS donations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_code TEXT NOT NULL UNIQUE,
    fund_id UUID REFERENCES funds(id) ON DELETE SET NULL,
    donor_name TEXT NOT NULL,
    donor_contact TEXT NOT NULL,
    is_anonymous BOOLEAN NOT NULL DEFAULT false,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    currency TEXT NOT NULL DEFAULT 'BDT',
    frequency TEXT NOT NULL DEFAULT 'once' CHECK (frequency IN ('once', 'monthly')),
    payment_method TEXT NOT NULL CHECK (payment_method IN ('bkash', 'nagad', 'rocket', 'bank')),
    transaction_ref TEXT NOT NULL,
    note TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
    verified_by UUID REFERENCES admins(id) ON DELETE SET NULL,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS donations_payment_method_tx_ref_idx
    ON donations (payment_method, lower(transaction_ref));

CREATE INDEX IF NOT EXISTS donations_status_created_idx
    ON donations (status, created_at DESC);

CREATE INDEX IF NOT EXISTS donations_fund_id_idx
    ON donations (fund_id);

CREATE INDEX IF NOT EXISTS donations_verified_at_idx
    ON donations (verified_at DESC)
    WHERE status = 'verified';

CREATE TABLE IF NOT EXISTS disbursements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fund_id UUID REFERENCES funds(id) ON DELETE SET NULL,
    title_bn TEXT NOT NULL,
    category_bn TEXT NOT NULL,
    recipient_summary_bn TEXT NOT NULL,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    disbursed_date DATE NOT NULL,
    receipt_url TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS disbursements_date_idx
    ON disbursements (disbursed_date DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS disbursements_fund_id_idx
    ON disbursements (fund_id);

CREATE INDEX IF NOT EXISTS disbursements_category_idx
    ON disbursements (category_bn);

CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    message_type TEXT NOT NULL CHECK (message_type IN ('contact', 'volunteer')),
    body TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS messages_read_created_idx
    ON messages (is_read, created_at DESC);

CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
