use axum::extract::{Path, Query, State};
use axum::Json;

use crate::error::{AppError, AppResult};
use crate::models::activity::{ActivityListQuery, ActivityListResponse, ActivityRecord};
use crate::state::AppState;

#[macro_export]
macro_rules! activity_select_sql {
    ($tail:literal) => {
        concat!(
            "SELECT
                a.id, a.fund_id, f.slug AS fund_slug, f.title_bn AS fund_title_bn,
                a.slug, a.title_bn, a.title_en, a.category_bn, a.summary_bn, a.body_bn,
                a.location_bn, a.activity_date, a.beneficiary_count, a.amount_spent,
                a.cover_image_url, a.og_image_url, a.gallery_urls, a.is_published,
                a.created_at, a.updated_at
            FROM activities a
            LEFT JOIN funds f ON f.id = a.fund_id ",
            $tail
        )
    };
}

pub async fn list_activities(
    State(state): State<AppState>,
    Query(query): Query<ActivityListQuery>,
) -> AppResult<Json<ActivityListResponse>> {
    let limit = query.limit.unwrap_or(12).clamp(1, 50);
    let offset = query.offset.unwrap_or(0).max(0);
    let category = query
        .category
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty());

    let total: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM activities \
         WHERE is_published = true AND ($1::text IS NULL OR category_bn = $1)",
    )
    .bind(category)
    .fetch_one(&state.pool)
    .await?;

    let items: Vec<ActivityRecord> = sqlx::query_as(crate::activity_select_sql!(
        "WHERE a.is_published = true AND ($1::text IS NULL OR a.category_bn = $1) \
         ORDER BY a.activity_date DESC, a.created_at DESC LIMIT $2 OFFSET $3"
    ))
    .bind(category)
    .bind(limit)
    .bind(offset)
    .fetch_all(&state.pool)
    .await?;

    let categories: Vec<String> = sqlx::query_scalar(
        "SELECT DISTINCT category_bn FROM activities \
         WHERE is_published = true ORDER BY category_bn ASC",
    )
    .fetch_all(&state.pool)
    .await?;

    Ok(Json(ActivityListResponse {
        items,
        total,
        limit,
        offset,
        categories,
    }))
}

pub async fn get_activity_by_slug(
    State(state): State<AppState>,
    Path(slug): Path<String>,
) -> AppResult<Json<ActivityRecord>> {
    let activity = sqlx::query_as(crate::activity_select_sql!(
        "WHERE a.is_published = true AND a.slug = $1"
    ))
    .bind(slug.trim().to_lowercase())
    .fetch_optional(&state.pool)
    .await?
    .ok_or_else(|| AppError::not_found("কার্যক্রমটি পাওয়া যায়নি।"))?;

    Ok(Json(activity))
}
