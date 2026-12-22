use std::collections::BTreeMap;

use axum::extract::State;
use axum::http::StatusCode;
use axum::response::IntoResponse;
use axum::Json;
use rust_decimal::Decimal;
use serde::Serialize;
use serde_json::{json, Value};

use crate::error::AppResult;
use crate::models::activity::ActivityRecord;
use crate::models::fund::FundWithStats;
use crate::state::AppState;

#[derive(Serialize)]
pub struct OverviewResponse {
    pub total_raised: Decimal,
    pub total_disbursed: Decimal,
    pub available_balance: Decimal,
    pub total_beneficiaries: i64,
    pub total_activities: i64,
    pub featured_funds: Vec<FundWithStats>,
    pub latest_activities: Vec<ActivityRecord>,
    pub site_settings: BTreeMap<String, Value>,
}

pub async fn health(State(state): State<AppState>) -> impl IntoResponse {
    match sqlx::query_scalar::<_, i32>("SELECT 1")
        .fetch_one(&state.pool)
        .await
    {
        Ok(_) => (
            StatusCode::OK,
            Json(json!({ "status": "ok", "database": "ok" })),
        ),
        Err(err) => {
            tracing::error!(error = %err, "health check database query failed");
            (
                StatusCode::SERVICE_UNAVAILABLE,
                Json(json!({ "status": "degraded", "database": "error" })),
            )
        }
    }
}

pub async fn get_overview(State(state): State<AppState>) -> AppResult<Json<OverviewResponse>> {
    let total_raised: Decimal = sqlx::query_scalar(
        "SELECT COALESCE(SUM(amount), 0::numeric) FROM donations WHERE status = 'verified'",
    )
    .fetch_one(&state.pool)
    .await?;

    let total_disbursed: Decimal =
        sqlx::query_scalar("SELECT COALESCE(SUM(amount), 0::numeric) FROM disbursements")
            .fetch_one(&state.pool)
            .await?;

    let available_balance = total_raised - total_disbursed;

    let (total_activities, total_beneficiaries): (i64, i64) = sqlx::query_as(
        "SELECT COUNT(*), COALESCE(SUM(beneficiary_count), 0::bigint) \
         FROM activities WHERE is_published = true",
    )
    .fetch_one(&state.pool)
    .await?;

    let featured_funds: Vec<FundWithStats> = sqlx::query_as(crate::fund_stats_sql!(
        "WHERE f.status = 'active' ORDER BY f.sort_order ASC, f.created_at ASC LIMIT 6"
    ))
    .fetch_all(&state.pool)
    .await?;

    let latest_activities: Vec<ActivityRecord> = sqlx::query_as(crate::activity_select_sql!(
        "WHERE a.is_published = true ORDER BY a.activity_date DESC, a.created_at DESC LIMIT 6"
    ))
    .fetch_all(&state.pool)
    .await?;

    let setting_rows: Vec<(String, Value)> =
        sqlx::query_as("SELECT key, value FROM site_settings ORDER BY key ASC")
            .fetch_all(&state.pool)
            .await?;

    let site_settings = setting_rows.into_iter().collect();

    Ok(Json(OverviewResponse {
        total_raised,
        total_disbursed,
        available_balance,
        total_beneficiaries,
        total_activities,
        featured_funds,
        latest_activities,
        site_settings,
    }))
}
