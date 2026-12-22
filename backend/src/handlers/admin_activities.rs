use axum::extract::{Path, State};
use axum::http::StatusCode;
use axum::Json;
use serde_json::json;
use uuid::Uuid;

use crate::error::{AppError, AppResult};
use crate::middleware::auth::AuthAdmin;
use crate::models::activity::{ActivityRecord, CreateActivityRequest, UpdateActivityRequest};
use crate::state::AppState;
use crate::validation::{
    require_trimmed, validate_non_negative_amount, validate_optional_url, validate_slug,
};

pub async fn list_activities(
    _auth: AuthAdmin,
    State(state): State<AppState>,
) -> AppResult<Json<Vec<ActivityRecord>>> {
    let rows = sqlx::query_as(crate::activity_select_sql!(
        "ORDER BY a.activity_date DESC, a.created_at DESC LIMIT 300"
    ))
    .fetch_all(&state.pool)
    .await?;
    Ok(Json(rows))
}

pub async fn create_activity(
    _auth: AuthAdmin,
    State(state): State<AppState>,
    Json(payload): Json<CreateActivityRequest>,
) -> AppResult<(StatusCode, Json<ActivityRecord>)> {
    let slug = validate_slug(&payload.slug)?;
    let title_bn = require_trimmed(&payload.title_bn, "শিরোনাম (বাংলা)", 200)?;
    let title_en = require_trimmed(&payload.title_en, "শিরোনাম (ইংরেজি)", 200)?;
    let category_bn = require_trimmed(&payload.category_bn, "বিভাগ", 80)?;
    let summary_bn = require_trimmed(&payload.summary_bn, "সারসংক্ষেপ", 600)?;
    let body_bn = require_trimmed(&payload.body_bn, "মূল বিবরণ", 30_000)?;
    let location_bn = require_trimmed(&payload.location_bn, "অবস্থান", 200)?;

    if payload.beneficiary_count < 0 {
        return Err(AppError::bad_request("উপকারভোগীর সংখ্যা ঋণাত্মক হতে পারবে না।"));
    }
    let amount_spent = validate_non_negative_amount(payload.amount_spent, "ব্যয়কৃত অর্থ")?;
    let cover_image_url = validate_optional_url(payload.cover_image_url, "কভার ছবির লিংক")?;
    let og_image_url = validate_optional_url(payload.og_image_url, "OG ছবির লিংক")?;
    let gallery_urls = payload.gallery_urls.unwrap_or_else(|| json!([]));
    if !gallery_urls.is_array() {
        return Err(AppError::bad_request("গ্যালারি ছবির তালিকা একটি অ্যারে হতে হবে।"));
    }
    let is_published = payload.is_published.unwrap_or(false);

    let id: Uuid = sqlx::query_scalar(
        r#"
        INSERT INTO activities (
            fund_id, slug, title_bn, title_en, category_bn, summary_bn, body_bn,
            location_bn, activity_date, beneficiary_count, amount_spent,
            cover_image_url, og_image_url, gallery_urls, is_published
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        RETURNING id
        "#,
    )
    .bind(payload.fund_id)
    .bind(&slug)
    .bind(&title_bn)
    .bind(&title_en)
    .bind(&category_bn)
    .bind(&summary_bn)
    .bind(&body_bn)
    .bind(&location_bn)
    .bind(payload.activity_date)
    .bind(payload.beneficiary_count)
    .bind(amount_spent)
    .bind(&cover_image_url)
    .bind(&og_image_url)
    .bind(&gallery_urls)
    .bind(is_published)
    .fetch_one(&state.pool)
    .await?;

    let record = sqlx::query_as(crate::activity_select_sql!("WHERE a.id = $1"))
        .bind(id)
        .fetch_one(&state.pool)
        .await?;

    Ok((StatusCode::CREATED, Json(record)))
}

pub async fn update_activity(
    _auth: AuthAdmin,
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(payload): Json<UpdateActivityRequest>,
) -> AppResult<Json<ActivityRecord>> {
    let existing: ActivityRecord =
        sqlx::query_as(crate::activity_select_sql!("WHERE a.id = $1"))
            .bind(id)
            .fetch_optional(&state.pool)
            .await?
            .ok_or_else(|| AppError::not_found("কার্যক্রমটি পাওয়া যায়নি।"))?;

    let fund_id = payload.fund_id.unwrap_or(existing.fund_id);
    let slug = match payload.slug {
        Some(v) => validate_slug(&v)?,
        None => existing.slug,
    };
    let title_bn = match payload.title_bn {
        Some(v) => require_trimmed(&v, "শিরোনাম (বাংলা)", 200)?,
        None => existing.title_bn,
    };
    let title_en = match payload.title_en {
        Some(v) => require_trimmed(&v, "শিরোনাম (ইংরেজি)", 200)?,
        None => existing.title_en,
    };
    let category_bn = match payload.category_bn {
        Some(v) => require_trimmed(&v, "বিভাগ", 80)?,
        None => existing.category_bn,
    };
    let summary_bn = match payload.summary_bn {
        Some(v) => require_trimmed(&v, "সারসংক্ষেপ", 600)?,
        None => existing.summary_bn,
    };
    let body_bn = match payload.body_bn {
        Some(v) => require_trimmed(&v, "মূল বিবরণ", 30_000)?,
        None => existing.body_bn,
    };
    let location_bn = match payload.location_bn {
        Some(v) => require_trimmed(&v, "অবস্থান", 200)?,
        None => existing.location_bn,
    };
    let activity_date = payload.activity_date.unwrap_or(existing.activity_date);
    let beneficiary_count = payload.beneficiary_count.unwrap_or(existing.beneficiary_count);
    if beneficiary_count < 0 {
        return Err(AppError::bad_request("উপকারভোগীর সংখ্যা ঋণাত্মক হতে পারবে না।"));
    }
    let amount_spent = match payload.amount_spent {
        Some(amt) => validate_non_negative_amount(amt, "ব্যয়কৃত অর্থ")?,
        None => existing.amount_spent,
    };
    let cover_image_url = match payload.cover_image_url {
        Some(inner) => validate_optional_url(inner, "কভার ছবির লিংক")?,
        None => existing.cover_image_url,
    };
    let og_image_url = match payload.og_image_url {
        Some(inner) => validate_optional_url(inner, "OG ছবির লিংক")?,
        None => existing.og_image_url,
    };
    let gallery_urls = match payload.gallery_urls {
        Some(v) => {
            if !v.is_array() {
                return Err(AppError::bad_request("গ্যালারি ছবির তালিকা একটি অ্যারে হতে হবে।"));
            }
            v
        }
        None => existing.gallery_urls,
    };
    let is_published = payload.is_published.unwrap_or(existing.is_published);

    sqlx::query(
        r#"
        UPDATE activities SET
            fund_id = $1, slug = $2, title_bn = $3, title_en = $4,
            category_bn = $5, summary_bn = $6, body_bn = $7, location_bn = $8,
            activity_date = $9, beneficiary_count = $10, amount_spent = $11,
            cover_image_url = $12, og_image_url = $13, gallery_urls = $14,
            is_published = $15, updated_at = NOW()
        WHERE id = $16
        "#,
    )
    .bind(fund_id)
    .bind(&slug)
    .bind(&title_bn)
    .bind(&title_en)
    .bind(&category_bn)
    .bind(&summary_bn)
    .bind(&body_bn)
    .bind(&location_bn)
    .bind(activity_date)
    .bind(beneficiary_count)
    .bind(amount_spent)
    .bind(&cover_image_url)
    .bind(&og_image_url)
    .bind(&gallery_urls)
    .bind(is_published)
    .bind(id)
    .execute(&state.pool)
    .await?;

    let updated = sqlx::query_as(crate::activity_select_sql!("WHERE a.id = $1"))
        .bind(id)
        .fetch_one(&state.pool)
        .await?;
    Ok(Json(updated))
}

pub async fn delete_activity(
    _auth: AuthAdmin,
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> AppResult<StatusCode> {
    let result = sqlx::query("DELETE FROM activities WHERE id = $1")
        .bind(id)
        .execute(&state.pool)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::not_found("কার্যক্রমটি পাওয়া যায়নি।"));
    }

    Ok(StatusCode::NO_CONTENT)
}
