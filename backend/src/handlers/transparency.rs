use axum::extract::{Query, State};
use axum::Json;
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use sqlx::FromRow;

use crate::error::{AppError, AppResult};
use crate::models::disbursement::DisbursementRecord;
use crate::models::donation::PublicDonationRecord;
use crate::state::AppState;
use crate::validation::ANONYMOUS_DONOR_LABEL;

#[derive(Debug, Deserialize)]
pub struct TransparencyQuery {
    pub fund: Option<String>,
    pub category: Option<String>,
    pub year: Option<i32>,
}

#[derive(Debug, Serialize)]
pub struct TransparencySummary {
    pub total_raised: Decimal,
    pub total_disbursed: Decimal,
    pub available_balance: Decimal,
    pub verified_donation_count: i64,
    pub disbursement_count: i64,
}

#[derive(Debug, Serialize, FromRow)]
pub struct FundBreakdownRow {
    pub slug: String,
    pub title_bn: String,
    pub raised_amount: Decimal,
    pub disbursed_amount: Decimal,
}

#[derive(Debug, Serialize)]
pub struct TransparencyResponse {
    pub summary: TransparencySummary,
    pub recent_verified_donations: Vec<PublicDonationRecord>,
    pub disbursements: Vec<DisbursementRecord>,
    pub fund_breakdown: Vec<FundBreakdownRow>,
}

pub async fn get_transparency(
    State(state): State<AppState>,
    Query(query): Query<TransparencyQuery>,
) -> AppResult<Json<TransparencyResponse>> {
    let fund = query
        .fund
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_lowercase);
    let category = query
        .category
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty());

    if let Some(year) = query.year
        && !(2000..=2100).contains(&year)
    {
        return Err(AppError::bad_request("বছরের মান ২০০০ থেকে ২১০০ এর মধ্যে হতে হবে।"));
    }

    let (total_raised, verified_donation_count): (Decimal, i64) = sqlx::query_as(
        r#"
        SELECT COALESCE(SUM(d.amount), 0::numeric), COUNT(*)
        FROM donations d
        LEFT JOIN funds f ON f.id = d.fund_id
        WHERE d.status = 'verified'
          AND ($1::text IS NULL OR f.slug = $1)
          AND ($2::int IS NULL OR EXTRACT(YEAR FROM COALESCE(d.verified_at, d.created_at))::int = $2)
        "#,
    )
    .bind(fund.as_deref())
    .bind(query.year)
    .fetch_one(&state.pool)
    .await?;

    let (total_disbursed, disbursement_count): (Decimal, i64) = sqlx::query_as(
        r#"
        SELECT COALESCE(SUM(b.amount), 0::numeric), COUNT(*)
        FROM disbursements b
        LEFT JOIN funds f ON f.id = b.fund_id
        WHERE ($1::text IS NULL OR f.slug = $1)
          AND ($2::text IS NULL OR b.category_bn = $2)
          AND ($3::int IS NULL OR EXTRACT(YEAR FROM b.disbursed_date)::int = $3)
        "#,
    )
    .bind(fund.as_deref())
    .bind(category)
    .bind(query.year)
    .fetch_one(&state.pool)
    .await?;

    // Explicitly exclude donor_contact and transaction_ref; mask anonymous donor names in SQL.
    let recent_verified_donations: Vec<PublicDonationRecord> = sqlx::query_as(
        r#"
        SELECT
            d.id,
            d.reference_code,
            f.slug AS fund_slug,
            f.title_bn AS fund_title_bn,
            CASE WHEN d.is_anonymous THEN $3 ELSE d.donor_name END AS donor_name,
            d.is_anonymous,
            d.amount,
            d.currency,
            d.frequency,
            d.payment_method,
            d.verified_at,
            d.created_at
        FROM donations d
        LEFT JOIN funds f ON f.id = d.fund_id
        WHERE d.status = 'verified'
          AND ($1::text IS NULL OR f.slug = $1)
          AND ($2::int IS NULL OR EXTRACT(YEAR FROM COALESCE(d.verified_at, d.created_at))::int = $2)
        ORDER BY COALESCE(d.verified_at, d.created_at) DESC
        LIMIT 100
        "#,
    )
    .bind(fund.as_deref())
    .bind(query.year)
    .bind(ANONYMOUS_DONOR_LABEL)
    .fetch_all(&state.pool)
    .await?;

    let disbursements: Vec<DisbursementRecord> = sqlx::query_as(
        r#"
        SELECT
            b.id,
            b.fund_id,
            f.slug AS fund_slug,
            f.title_bn AS fund_title_bn,
            b.title_bn,
            b.category_bn,
            b.recipient_summary_bn,
            b.amount,
            b.disbursed_date,
            b.receipt_url,
            b.notes,
            b.created_at
        FROM disbursements b
        LEFT JOIN funds f ON f.id = b.fund_id
        WHERE ($1::text IS NULL OR f.slug = $1)
          AND ($2::text IS NULL OR b.category_bn = $2)
          AND ($3::int IS NULL OR EXTRACT(YEAR FROM b.disbursed_date)::int = $3)
        ORDER BY b.disbursed_date DESC, b.created_at DESC
        LIMIT 200
        "#,
    )
    .bind(fund.as_deref())
    .bind(category)
    .bind(query.year)
    .fetch_all(&state.pool)
    .await?;

    let fund_breakdown: Vec<FundBreakdownRow> = sqlx::query_as(
        r#"
        SELECT
            f.slug,
            f.title_bn,
            COALESCE(d.raised_amount, 0::numeric) AS raised_amount,
            COALESCE(b.disbursed_amount, 0::numeric) AS disbursed_amount
        FROM funds f
        LEFT JOIN (
            SELECT fund_id, SUM(amount) AS raised_amount
            FROM donations
            WHERE status = 'verified' AND fund_id IS NOT NULL
              AND ($1::int IS NULL OR EXTRACT(YEAR FROM COALESCE(verified_at, created_at))::int = $1)
            GROUP BY fund_id
        ) d ON d.fund_id = f.id
        LEFT JOIN (
            SELECT fund_id, SUM(amount) AS disbursed_amount
            FROM disbursements
            WHERE fund_id IS NOT NULL
              AND ($1::int IS NULL OR EXTRACT(YEAR FROM disbursed_date)::int = $1)
            GROUP BY fund_id
        ) b ON b.fund_id = f.id
        ORDER BY f.sort_order ASC, f.created_at ASC
        "#,
    )
    .bind(query.year)
    .fetch_all(&state.pool)
    .await?;

    Ok(Json(TransparencyResponse {
        summary: TransparencySummary {
            total_raised,
            total_disbursed,
            available_balance: total_raised - total_disbursed,
            verified_donation_count,
            disbursement_count,
        },
        recent_verified_donations,
        disbursements,
        fund_breakdown,
    }))
}
