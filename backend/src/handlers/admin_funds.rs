use axum::extract::{Path, State};
use axum::http::StatusCode;
use axum::Json;
use serde_json::json;
use uuid::Uuid;

use crate::error::{AppError, AppResult};
use crate::middleware::auth::AuthAdmin;
use crate::models::fund::{
    CreateFundRequest, FundRecord, FundWithStats, UpdateFundRequest, FUND_STATUSES,
};
use crate::state::AppState;
use crate::validation::{
    require_trimmed, validate_enum, validate_non_negative_amount, validate_optional_url,
    validate_slug,
};

pub async fn list_funds(
    _auth: AuthAdmin,
    State(state): State<AppState>,
) -> AppResult<Json<Vec<FundWithStats>>> {
    let funds = sqlx::query_as(crate::fund_stats_sql!(
        "ORDER BY f.sort_order ASC, f.created_at ASC"
    ))
    .fetch_all(&state.pool)
    .await?;
    Ok(Json(funds))
}

pub async fn create_fund(
    _auth: AuthAdmin,
    State(state): State<AppState>,
    Json(payload): Json<CreateFundRequest>,
) -> AppResult<(StatusCode, Json<FundRecord>)> {
    let slug = validate_slug(&payload.slug)?;
    let title_bn = require_trimmed(&payload.title_bn, "তহবিলের বাংলা নাম", 120)?;
    let title_en = require_trimmed(&payload.title_en, "তহবিলের ইংরেজি নাম", 120)?;
    let summary_bn = require_trimmed(&payload.summary_bn, "সংক্ষিপ্ত বিবরণ", 500)?;
    let description_bn = require_trimmed(&payload.description_bn, "বিস্তারিত বিবরণ", 10_000)?;
    let cover_image_url = validate_optional_url(payload.cover_image_url, "কভার ছবির লিংক")?;
    let preset_amounts_json = payload
        .preset_amounts_json
        .unwrap_or_else(|| json!([500, 1000, 2500, 5000]));
    if !preset_amounts_json.is_array() {
        return Err(AppError::bad_request("নির্ধারিত টাকার তালিকা একটি অ্যারে হতে হবে।"));
    }
    let target_amount = match payload.target_amount {
        Some(amt) => Some(validate_non_negative_amount(amt, "লক্ষ্যমাত্রা")?),
        None => None,
    };
    let status = validate_enum(
        payload.status.as_deref().unwrap_or("active"),
        FUND_STATUSES,
        "অবস্থা",
    )?;
    let sort_order = payload.sort_order.unwrap_or(0);

    let fund: FundRecord = sqlx::query_as(
        r#"
        INSERT INTO funds (
            slug, title_bn, title_en, summary_bn, description_bn,
            cover_image_url, preset_amounts_json, target_amount, sort_order, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *
        "#,
    )
    .bind(&slug)
    .bind(&title_bn)
    .bind(&title_en)
    .bind(&summary_bn)
    .bind(&description_bn)
    .bind(&cover_image_url)
    .bind(&preset_amounts_json)
    .bind(target_amount)
    .bind(sort_order)
    .bind(&status)
    .fetch_one(&state.pool)
    .await?;

    Ok((StatusCode::CREATED, Json(fund)))
}

pub async fn update_fund(
    _auth: AuthAdmin,
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(payload): Json<UpdateFundRequest>,
) -> AppResult<Json<FundRecord>> {
    let existing: FundRecord = sqlx::query_as("SELECT * FROM funds WHERE id = $1")
        .bind(id)
        .fetch_optional(&state.pool)
        .await?
        .ok_or_else(|| AppError::not_found("তহবিলটি পাওয়া যায়নি।"))?;

    let slug = match payload.slug {
        Some(v) => validate_slug(&v)?,
        None => existing.slug,
    };
    let title_bn = match payload.title_bn {
        Some(v) => require_trimmed(&v, "তহবিলের বাংলা নাম", 120)?,
        None => existing.title_bn,
    };
    let title_en = match payload.title_en {
        Some(v) => require_trimmed(&v, "তহবিলের ইংরেজি নাম", 120)?,
        None => existing.title_en,
    };
    let summary_bn = match payload.summary_bn {
        Some(v) => require_trimmed(&v, "সংক্ষিপ্ত বিবরণ", 500)?,
        None => existing.summary_bn,
    };
    let description_bn = match payload.description_bn {
        Some(v) => require_trimmed(&v, "বিস্তারিত বিবরণ", 10_000)?,
        None => existing.description_bn,
    };
    let cover_image_url = match payload.cover_image_url {
        Some(inner) => validate_optional_url(inner, "কভার ছবির লিংক")?,
        None => existing.cover_image_url,
    };
    let preset_amounts_json = match payload.preset_amounts_json {
        Some(v) => {
            if !v.is_array() {
                return Err(AppError::bad_request("নির্ধারিত টাকার তালিকা একটি অ্যারে হতে হবে।"));
            }
            v
        }
        None => existing.preset_amounts_json,
    };
    let target_amount = match payload.target_amount {
        Some(Some(amt)) => Some(validate_non_negative_amount(amt, "লক্ষ্যমাত্রা")?),
        Some(None) => None,
        None => existing.target_amount,
    };
    let sort_order = payload.sort_order.unwrap_or(existing.sort_order);
    let status = match payload.status {
        Some(v) => validate_enum(&v, FUND_STATUSES, "অবস্থা")?,
        None => existing.status,
    };

    let updated: FundRecord = sqlx::query_as(
        r#"
        UPDATE funds SET
            slug = $1, title_bn = $2, title_en = $3, summary_bn = $4,
            description_bn = $5, cover_image_url = $6, preset_amounts_json = $7,
            target_amount = $8, sort_order = $9, status = $10, updated_at = NOW()
        WHERE id = $11
        RETURNING *
        "#,
    )
    .bind(&slug)
    .bind(&title_bn)
    .bind(&title_en)
    .bind(&summary_bn)
    .bind(&description_bn)
    .bind(&cover_image_url)
    .bind(&preset_amounts_json)
    .bind(target_amount)
    .bind(sort_order)
    .bind(&status)
    .bind(id)
    .fetch_one(&state.pool)
    .await?;

    Ok(Json(updated))
}

pub async fn delete_fund(
    _auth: AuthAdmin,
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> AppResult<StatusCode> {
    let result = sqlx::query("DELETE FROM funds WHERE id = $1")
        .bind(id)
        .execute(&state.pool)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::not_found("তহবিলটি পাওয়া যায়নি।"));
    }

    Ok(StatusCode::NO_CONTENT)
}
