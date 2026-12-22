#![forbid(unsafe_code)]

use std::env;
use std::str::FromStr;

use argon2::password_hash::PasswordHasher;
use argon2::Argon2;
use bhratritya_backend::db;
use chrono::NaiveDate;
use rust_decimal::Decimal;
use serde_json::{json, Value};
use sqlx::PgPool;
use tracing_subscriber::EnvFilter;
use uuid::Uuid;

struct SeedFund {
    id: &'static str,
    slug: &'static str,
    title_bn: &'static str,
    title_en: &'static str,
    summary_bn: &'static str,
    description_bn: &'static str,
    target: &'static str,
    sort_order: i32,
}

const FUNDS: &[SeedFund] = &[
    SeedFund {
        id: "11111111-1111-4111-8111-111111111101",
        slug: "general-fund",
        title_bn: "সাধারণ তহবিল",
        title_en: "General Fund",
        summary_bn: "নিত্যপ্রয়োজনীয় মানবিক সহায়তা ও জরুরি ব্যবস্থাপনার জন্য উন্মুক্ত তহবিল।",
        description_bn: "[নমুনা তথ্য] ভ্রাতৃত্ব ফাউন্ডেশনের সাধারণ তহবিল থেকে খাদ্য সহায়তা, চিকিৎসা সহায়তা, শিক্ষা উপকরণ ও জরুরি পারিবারিক সহযোগিতা প্রদান করা হয়।",
        target: "500000.00",
        sort_order: 1,
    },
    SeedFund {
        id: "11111111-1111-4111-8111-111111111102",
        slug: "zakat-fund",
        title_bn: "যাকাত তহবিল",
        title_en: "Zakat Fund",
        summary_bn: "শরিয়াহসম্মত যাচাইয়ের মাধ্যমে হকদার পরিবারগুলোর মধ্যে যাকাত বিতরণ।",
        description_bn: "[নমুনা তথ্য] যাকাত তহবিলের অর্থ সম্পূর্ণ আলাদাভাবে সংরক্ষণ ও যাচাইকৃত দারিদ্র্যসীমার নিচে বসবাসকারী পরিবারসমূহের মাঝে বিতরণ করা হয়।",
        target: "800000.00",
        sort_order: 2,
    },
    SeedFund {
        id: "11111111-1111-4111-8111-111111111103",
        slug: "sadaqah-jariah",
        title_bn: "সাদাকায়ে জারিয়াহ",
        title_en: "Sadaqah Jariah",
        summary_bn: "নলকূপ স্থাপন, মসজিদ-মাদ্রাসা উন্নয়ন ও দীর্ঘস্থায়ী কল্যাণমূলক প্রকল্প।",
        description_bn: "[নমুনা তথ্য] বিশুদ্ধ পানির টিউবওয়েল, বৃক্ষরোপণ ও শিক্ষাপ্রতিষ্ঠানের স্থায়ী অবকাঠামো নির্মাণে সাদাকায়ে জারিয়াহ তহবিল ব্যবহৃত হয়।",
        target: "600000.00",
        sort_order: 3,
    },
    SeedFund {
        id: "11111111-1111-4111-8111-111111111104",
        slug: "winter-relief",
        title_bn: "শীতবস্ত্র বিতরণ",
        title_en: "Winter Relief",
        summary_bn: "উত্তরাঞ্চলসহ শীতার্ত জেলাগুলোতে কম্বল ও উষ্ণ কাপড় বিতরণ কর্মসূচি।",
        description_bn: "[নমুনা তথ্য] প্রতি বছর শীত মৌসুমে অসহায় প্রবীণ, শিশু ও ছিন্নমূল মানুষের মাঝে মানসম্মত কম্বল ও গরম পোশাক পৌঁছে দেওয়া হয়।",
        target: "300000.00",
        sort_order: 4,
    },
    SeedFund {
        id: "11111111-1111-4111-8111-111111111105",
        slug: "emergency-disaster",
        title_bn: "জরুরি দুর্যোগ তহবিল",
        title_en: "Emergency Disaster Fund",
        summary_bn: "বন্যা, ঘূর্ণিঝড় ও অগ্নিকাণ্ডে ক্ষতিগ্রস্তদের তাৎক্ষণিক ত্রাণ ও পুনর্বাসন।",
        description_bn: "[নমুনা তথ্য] প্রাকৃতিক দুর্যোগের সময় শুকনো খাবার, বিশুদ্ধ পানি, ওষুধ ও জরুরি আশ্রয় সহায়তা দিতে এই তহবিল সদা প্রস্তুত থাকে।",
        target: "1000000.00",
        sort_order: 5,
    },
    SeedFund {
        id: "11111111-1111-4111-8111-111111111106",
        slug: "self-reliance",
        title_bn: "স্বাবলম্বীকরণ প্রকল্প",
        title_en: "Self-Reliance Project",
        summary_bn: "ক্ষুদ্র ব্যবসা, সেলাই মেশিন ও কর্মসংস্থান সৃষ্টির মাধ্যমে স্থায়ী মুক্তি।",
        description_bn: "[নমুনা তথ্য] এককালীন ত্রাণের পরিবর্তে দক্ষতা উন্নয়ন, রিকশা/ভ্যান, গবাদিপশু ও সেলাই মেশিন দিয়ে পরিবারগুলোকে স্বাবলম্বী করা হয়।",
        target: "700000.00",
        sort_order: 6,
    },
];

#[tokio::main]
async fn main() {
    let _ = dotenvy::dotenv();
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| EnvFilter::new("info,sqlx=warn")),
        )
        .init();

    let app_env = env::var("APP_ENV")
        .unwrap_or_else(|_| "development".to_string())
        .trim()
        .to_lowercase();
    let database_url = env::var("DATABASE_URL")
        .ok()
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .expect("DATABASE_URL must be set");

    let (admin_email, admin_password) = resolve_admin_credentials(&app_env);

    let pool = db::create_pool(&database_url)
        .await
        .expect("failed to connect to PostgreSQL");
    db::run_migrations(&pool)
        .await
        .expect("failed to run migrations");

    seed_admin(&pool, &admin_email, &admin_password).await;
    seed_funds(&pool).await;
    seed_activities(&pool).await;
    seed_donations(&pool).await;
    seed_disbursements(&pool).await;
    seed_settings(&pool).await;

    tracing::info!("seed completed idempotently");
}

fn resolve_admin_credentials(app_env: &str) -> (String, String) {
    let env_email = env::var("SEED_ADMIN_EMAIL")
        .ok()
        .map(|s| s.trim().to_lowercase())
        .filter(|s| !s.is_empty());
    let env_pass = env::var("SEED_ADMIN_PASSWORD")
        .ok()
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());

    match (env_email, env_pass) {
        (Some(email), Some(pass)) => (email, pass),
        _ if app_env == "production" => {
            panic!("SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD are required when APP_ENV=production");
        }
        _ => {
            let email = "admin@bhratritya.local".to_string();
            let pass = "DevOnly!Bhratritya2026".to_string();
            tracing::warn!(
                email = %email,
                password = %pass,
                "using fallback DEVELOPMENT admin credentials because SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD are unset"
            );
            (email, pass)
        }
    }
}

async fn seed_admin(pool: &PgPool, email: &str, password: &str) {
    let password_hash = Argon2::default()
        .hash_password(password.as_bytes())
        .expect("failed to hash admin password")
        .to_string();

    sqlx::query(
        r#"
        INSERT INTO admins (id, name, email, password_hash)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (email) DO NOTHING
        "#,
    )
    .bind(Uuid::parse_str("00000000-0000-4000-8000-000000000001").unwrap())
    .bind("ফাউন্ডেশন অ্যাডমিন (Demo)")
    .bind(email)
    .bind(&password_hash)
    .execute(pool)
    .await
    .expect("failed to seed admin");
}

async fn seed_funds(pool: &PgPool) {
    let presets = json!([500, 1000, 2500, 5000]);
    for f in FUNDS {
        sqlx::query(
            r#"
            INSERT INTO funds (
                id, slug, title_bn, title_en, summary_bn, description_bn,
                preset_amounts_json, target_amount, sort_order, status
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'active')
            ON CONFLICT (slug) DO NOTHING
            "#,
        )
        .bind(Uuid::parse_str(f.id).unwrap())
        .bind(f.slug)
        .bind(f.title_bn)
        .bind(f.title_en)
        .bind(f.summary_bn)
        .bind(f.description_bn)
        .bind(&presets)
        .bind(Decimal::from_str(f.target).unwrap())
        .bind(f.sort_order)
        .execute(pool)
        .await
        .expect("failed to seed fund");
    }
}

async fn seed_activities(pool: &PgPool) {
    let rows: Vec<(&str, &str, &str, &str, &str, &str, &str, &str, &str, &str, i32, &str)> = vec![
        (
            "22222222-2222-4222-8222-222222222201",
            "11111111-1111-4111-8111-111111111104",
            "kurigram-winter-blankets-2025",
            "কুড়িগ্রামে ৩২০টি পরিবারের মাঝে শীতবস্ত্র বিতরণ",
            "Winter Blanket Distribution in Kurigram",
            "শীতবস্ত্র",
            "[নমুনা প্রতিবেদন] চরাঞ্চলের ৩২০টি অসহায় পরিবারের হাতে মানসম্মত কম্বল ও শিশুদের উষ্ণ কাপড় তুলে দেওয়া হয়েছে।",
            "[নমুনা প্রতিবেদন] শীতের তীব্রতা বৃদ্ধির সাথে সাথে কুড়িগ্রাম জেলার চরাঞ্চলে দরিদ্র পরিবারগুলো সবচেয়ে বেশি কষ্টে পড়ে। আমাদের স্বেচ্ছাসেবক দল বাড়ি বাড়ি গিয়ে তালিকা প্রস্তুত করে এবং ৩২০টি পরিবারে কম্বল ও শিশুদের শীতবস্ত্র পৌঁছে দেয়। এই কার্যক্রমের সম্পূর্ণ হিসাব স্বচ্ছতা খাতায় যুক্ত করা হয়েছে।",
            "কুড়িগ্রাম সদর ও চিলমারী",
            "2025-12-18",
            320,
            "160000.00",
        ),
        (
            "22222222-2222-4222-8222-222222222202",
            "11111111-1111-4111-8111-111111111105",
            "sylhet-emergency-flood-relief-2025",
            "সিলেট ও সুনামগঞ্জে বন্যার্তদের জরুরি খাদ্য সহায়তা",
            "Emergency Flood Relief in Sylhet and Sunamganj",
            "জরুরি ত্রাণ",
            "[নমুনা প্রতিবেদন] আকস্মিক বন্যায় ক্ষতিগ্রস্ত ২৫০টি পরিবারে চাল, ডাল, তেল, শুকনো খাবার ও পানি বিশুদ্ধকরণ ট্যাবলেট বিতরণ।",
            "[নমুনা প্রতিবেদন] বন্যার কারণে যোগাযোগ বিচ্ছিন্ন এলাকায় নৌকাযোগে আমাদের স্বেচ্ছাসেবকরা ত্রাণ পৌঁছে দিয়েছেন। প্রতিটি খাদ্য প্যাকেটে সাত দিনের নিত্যপ্রয়োজনীয় সামগ্রী এবং নিরাপদ পানির জন্য ওআরএস ও ট্যাবলেট অন্তর্ভুক্ত ছিল।",
            "গোয়াইনঘাট, সিলেট ও তাহিরপুর, সুনামগঞ্জ",
            "2025-07-12",
            250,
            "212500.00",
        ),
        (
            "22222222-2222-4222-8222-222222222203",
            "11111111-1111-4111-8111-111111111103",
            "bandarban-clean-water-tubewell-2025",
            "গ্রামীণ এলাকায় ১২টি গভীর নলকূপ স্থাপন সম্পন্ন",
            "12 Clean Water Tubewells Installed",
            "সাদাকায়ে জারিয়াহ",
            "[নমুনা প্রতিবেদন] নিরাপদ পানীয় জলের সংকট নিরসনে ১২টি নতুন গভীর নলকূপ স্থাপন করা হয়েছে, যা ৪৮০ জনের উপকারে আসছে।",
            "[নমুনা প্রতিবেদন] দীর্ঘদিন ধরে বিশুদ্ধ পানির কষ্টে ভোগা কয়েকটি গ্রামে স্থানীয় বাসিন্দাদের সহযোগিতায় ১২টি নলকূপ স্থাপন করা হয়েছে। প্রতিটি নলকূপের পানির আর্সেনিক ও জীবাণু পরীক্ষা সম্পন্ন করে এলাকাবাসীর হাতে হস্তান্তর করা হয়।",
            "বান্দরবান ও নেত্রকোনা",
            "2025-04-26",
            480,
            "180000.00",
        ),
        (
            "22222222-2222-4222-8222-222222222204",
            "11111111-1111-4111-8111-111111111106",
            "bogura-sewing-machine-self-reliance-2026",
            "১৫ জন অসচ্ছল নারীর হাতে সেলাই মেশিন হস্তান্তর",
            "Sewing Machines Handed Over to 15 Women",
            "স্বাবলম্বীকরণ",
            "[নমুনা প্রতিবেদন] প্রশিক্ষণ শেষে ১৫ জন নারীকে স্বাবলম্বী হওয়ার জন্য সেলাই মেশিন ও প্রাথমিক উপকরণ প্রদান করা হয়েছে।",
            "[নমুনা প্রতিবেদন] স্বাবলম্বীকরণ প্রকল্পের আওতায় বিধবা ও অসচ্ছল নারীদের দুই সপ্তাহের সেলাই প্রশিক্ষণ শেষে নতুন সেলাই মেশিন, কাপড় ও সরঞ্জাম প্রদান করা হয়, যাতে তারা নিজ ঘরে বসেই সম্মানের সাথে আয় করতে পারেন।",
            "শেরপুর, বগুড়া",
            "2026-02-14",
            15,
            "135000.00",
        ),
    ];

    for (id, fund_id, slug, t_bn, t_en, cat, sum, body, loc, date_str, benef, spent) in rows {
        sqlx::query(
            r#"
            INSERT INTO activities (
                id, fund_id, slug, title_bn, title_en, category_bn, summary_bn, body_bn,
                location_bn, activity_date, beneficiary_count, amount_spent, gallery_urls, is_published
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, '[]'::jsonb, true)
            ON CONFLICT (slug) DO NOTHING
            "#,
        )
        .bind(Uuid::parse_str(id).unwrap())
        .bind(Uuid::parse_str(fund_id).unwrap())
        .bind(slug)
        .bind(t_bn)
        .bind(t_en)
        .bind(cat)
        .bind(sum)
        .bind(body)
        .bind(loc)
        .bind(NaiveDate::parse_from_str(date_str, "%Y-%m-%d").unwrap())
        .bind(benef)
        .bind(Decimal::from_str(spent).unwrap())
        .execute(pool)
        .await
        .expect("failed to seed activity");
    }
}

async fn seed_donations(pool: &PgPool) {
    let admin_id = Uuid::parse_str("00000000-0000-4000-8000-000000000001").unwrap();
    let rows: Vec<(&str, &str, &str, &str, &str, bool, &str, &str, &str, &str, &str)> = vec![
        ("33333333-3333-4333-8333-333333333301", "BF-DEMO-0001", "11111111-1111-4111-8111-111111111104", "আবদুল করিম (Demo)", "01700000001", false, "15000.00", "once", "bkash", "DEMO-BKASH-001", "verified"),
        ("33333333-3333-4333-8333-333333333302", "BF-DEMO-0002", "11111111-1111-4111-8111-111111111102", "ফাতেমা বেগম (Demo)", "01700000002", true, "50000.00", "once", "bank", "DEMO-BANK-002", "verified"),
        ("33333333-3333-4333-8333-333333333303", "BF-DEMO-0003", "11111111-1111-4111-8111-111111111105", "মাহমুদুল হাসান (Demo)", "01700000003", false, "25000.00", "once", "nagad", "DEMO-NAGAD-003", "verified"),
        ("33333333-3333-4333-8333-333333333304", "BF-DEMO-0004", "11111111-1111-4111-8111-111111111103", "তানভীর আহমেদ (Demo)", "01700000004", false, "10000.00", "monthly", "rocket", "DEMO-ROCKET-004", "verified"),
        ("33333333-3333-4333-8333-333333333305", "BF-DEMO-0005", "11111111-1111-4111-8111-111111111106", "নুসরাত জাহান (Demo)", "01700000005", true, "3000.00", "once", "bkash", "DEMO-BKASH-005", "pending"),
        ("33333333-3333-4333-8333-333333333306", "BF-DEMO-0006", "11111111-1111-4111-8111-111111111101", "রফিকুল ইসলাম (Demo)", "01700000006", false, "5000.00", "once", "nagad", "DEMO-NAGAD-006", "pending"),
    ];

    let existing_admin: Option<Uuid> =
        sqlx::query_scalar("SELECT id FROM admins ORDER BY created_at ASC LIMIT 1")
            .fetch_optional(pool)
            .await
            .unwrap_or(None);
    let verifier = existing_admin.unwrap_or(admin_id);

    for (id, ref_code, fund_id, name, contact, anon, amt, freq, method, trx, status) in rows {
        let verified_by = if status == "verified" { Some(verifier) } else { None };
        sqlx::query(
            r#"
            INSERT INTO donations (
                id, reference_code, fund_id, donor_name, donor_contact, is_anonymous,
                amount, currency, frequency, payment_method, transaction_ref, note,
                status, verified_by, verified_at
            )
            VALUES (
                $1, $2, $3, $4, $5, $6, $7, 'BDT', $8, $9, $10, '[নমুনা অনুদান]',
                $11, $12, CASE WHEN $11 = 'verified' THEN NOW() ELSE NULL END
            )
            ON CONFLICT (reference_code) DO NOTHING
            "#,
        )
        .bind(Uuid::parse_str(id).unwrap())
        .bind(ref_code)
        .bind(Uuid::parse_str(fund_id).unwrap())
        .bind(name)
        .bind(contact)
        .bind(anon)
        .bind(Decimal::from_str(amt).unwrap())
        .bind(freq)
        .bind(method)
        .bind(trx)
        .bind(status)
        .bind(verified_by)
        .execute(pool)
        .await
        .expect("failed to seed donation");
    }
}

async fn seed_disbursements(pool: &PgPool) {
    let rows = vec![
        (
            "44444444-4444-4444-8444-444444444401",
            "11111111-1111-4111-8111-111111111104",
            "কুড়িগ্রামে কম্বল ক্রয় ও পরিবহন (নমুনা)",
            "শীতবস্ত্র",
            "৩২০টি অসহায় পরিবার, কুড়িগ্রাম সদর ও চিলমারী",
            "32000.00",
            "2025-12-18",
        ),
        (
            "44444444-4444-4444-8444-444444444402",
            "11111111-1111-4111-8111-111111111105",
            "সিলেট বন্যার্তদের জরুরি খাদ্য প্যাক (নমুনা)",
            "জরুরি ত্রাণ",
            "২৫০টি ক্ষতিগ্রস্ত পরিবার, সিলেট ও সুনামগঞ্জ",
            "24500.00",
            "2025-07-12",
        ),
        (
            "44444444-4444-4444-8444-444444444403",
            "11111111-1111-4111-8111-111111111103",
            "গভীর নলকূপ স্থাপন খরচ (নমুনা)",
            "সাদাকায়ে জারিয়াহ",
            "গ্রামীণ ৪৮০ জন উপকারভোগী, বান্দরবান",
            "18000.00",
            "2025-04-26",
        ),
    ];

    for (id, fund_id, title, cat, recipient, amt, date_str) in rows {
        sqlx::query(
            r#"
            INSERT INTO disbursements (
                id, fund_id, title_bn, category_bn, recipient_summary_bn, amount, disbursed_date, notes
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, '[নমুনা ব্যয়ের এন্ট্রি]')
            ON CONFLICT (id) DO NOTHING
            "#,
        )
        .bind(Uuid::parse_str(id).unwrap())
        .bind(Uuid::parse_str(fund_id).unwrap())
        .bind(title)
        .bind(cat)
        .bind(recipient)
        .bind(Decimal::from_str(amt).unwrap())
        .bind(NaiveDate::parse_from_str(date_str, "%Y-%m-%d").unwrap())
        .execute(pool)
        .await
        .expect("failed to seed disbursement");
    }
}

async fn seed_settings(pool: &PgPool) {
    let entries: Vec<(&str, Value)> = vec![
        ("brand", json!({ "name_bn": "ভ্রাতৃত্ব ফাউন্ডেশন", "name_en": "Bhratritya Foundation", "tagline_bn": "মানবতার সেবায়, স্বচ্ছতার সাথে" })),
        ("contact", json!({ "helpline": "+880 1700-000000 (Demo)", "email": "info@bhratritya.example", "address_bn": "[নমুনা ঠিকানা] বাড়ি ১২, রোড ৪, ধানমন্ডি, ঢাকা-১২০৫" })),
        ("registration", json!({ "status": "demo_placeholder", "label_bn": "[নমুনা নিবন্ধন নম্বর — চূড়ান্ত হলে হালনাগাদ করা হবে]", "reg_no": "PENDING-DEMO-0000" })),
        ("hero_slides", json!([
            { "title_bn": "একসাথে গড়ি সহমর্মিতার বাংলাদেশ", "subtitle_bn": "[নমুনা স্লাইড] প্রতিটি অনুদানের স্বচ্ছ হিসাব ও মাঠপর্যায়ের প্রতিবেদন।", "cta_label_bn": "অনুদান দিন", "cta_href": "/donate" },
            { "title_bn": "আপনার যাকাত ও সাদাকায়ে জারিয়াহ", "subtitle_bn": "[নমুনা স্লাইড] যাচাইকৃত পরিবারগুলোর হাতে পৌঁছে যায় আমানতের অর্থ।", "cta_label_bn": "স্বচ্ছতা খাতা দেখুন", "cta_href": "/transparency" }
        ])),
        ("payment_accounts", json!({
            "bkash": { "label": "bKash (Demo)", "account_type": "Personal / Send Money", "number": "01700-000001" },
            "nagad": { "label": "Nagad (Demo)", "account_type": "Personal / Send Money", "number": "01700-000002" },
            "rocket": { "label": "Rocket (Demo)", "account_type": "Personal", "number": "01700-000003-0" },
            "bank": { "label": "Bank Transfer (Demo)", "bank_name": "[Demo Bank Bangladesh]", "account_name": "Bhratritya Foundation (Placeholder)", "account_number": "0000-0000-0000", "branch": "Dhanmondi Branch, Dhaka", "routing_number": "000000000" }
        })),
        ("social_links", json!({ "facebook": "https://facebook.com/example-placeholder", "youtube": "https://youtube.com/@example-placeholder", "linkedin": "" })),
    ];

    for (key, value) in entries {
        sqlx::query(
            r#"
            INSERT INTO site_settings (key, value, updated_at)
            VALUES ($1, $2, NOW())
            ON CONFLICT (key) DO NOTHING
            "#,
        )
        .bind(key)
        .bind(value)
        .execute(pool)
        .await
        .expect("failed to seed setting");
    }
}
