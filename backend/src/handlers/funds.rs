use axum::extract::{Path, State};
use axum::Json;
use serde::Serialize;

use crate::error::{AppError, AppResult};
use crate::models::activity::ActivityRecord;
use crate::models::fund::FundWithStats;
use crate::state::AppState;

#[macro_export]
macro_rules! fund_stats_sql {
    ($tail:literal) => {
        concat!(
            "SELECT
                f.id, f.slug, f.title_bn, f.title_en, f.summary_bn, f.description_bn,
                f.cover_image_url, f.preset_amounts_json, f.target_amount, f.sort_order, f.status,
                COALESCE(d.raised_amount, 0::numeric) AS raised_amount,
                COALESCE(b.disbursed_amount, 0::numeric) AS disbursed_amount,
                COALESCE(d.donor_count, 0::bigint) AS donor_count,
                f.created_at, f.updated_at
            FROM funds f
            LEFT JOIN (
                SELECT fund_id, SUM(amount) AS raised_amount, COUNT(*) AS donor_count
                FROM donations
                WHERE status = 'verified' AND fund_id IS NOT NULL
                GROUP BY fund_id
            ) d ON d.fund_id = f.id
            LEFT JOIN (
                SELECT fund_id, SUM(amount) AS disbursed_amount
                FROM disbursements
                WHERE fund_id IS NOT NULL
                GROUP BY fund_id
            ) b ON b.fund_id = f.id ",
            $tail
        )
    };
}

#[derive(Serialize)]
pub struct FundDetailResponse {
    #[serde(flatten)]
    pub fund: FundWithStats,
    pub recent_activities: Vec<ActivityRecord>,
}

pub async fn list_funds(State(state): State<AppState>) -> AppResult<Json<Vec<FundWithStats>>> {
    let funds = sqlx::query_as(crate::fund_stats_sql!(
        "WHERE f.status IN ('active', 'completed') ORDER BY f.sort_order ASC, f.created_at ASC"
    ))
    .fetch_all(&state.pool)
    .await?;
    Ok(Json(funds))
}

pub async fn get_fund_by_slug(
    State(state): State<AppState>,
    Path(slug): Path<String>,
) -> AppResult<Json<FundDetailResponse>> {
    let fund: FundWithStats = sqlx::query_as(crate::fund_stats_sql!("WHERE f.slug = $1"))
        .bind(slug.trim().to_lowercase())
        .fetch_optional(&state.pool)
        .await?
        .ok_or_else(|| AppError::not_found("তহবিলটি পাওয়া যায়নি।"))?;

    let recent_activities: Vec<ActivityRecord> = sqlx::query_as(crate::activity_select_sql!(
        "WHERE a.is_published = true AND a.fund_id = $1 ORDER BY a.activity_date DESC, a.created_at DESC LIMIT 6"
    ))
    .bind(fund.id)
    .fetch_all(&state.pool)
    .await?;

    Ok(Json(FundDetailResponse {
        fund,
        recent_activities,
    }))
}
