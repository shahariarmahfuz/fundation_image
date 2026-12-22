use axum::extract::{Path, State};
use axum::http::StatusCode;
use axum::Json;
use uuid::Uuid;

use crate::error::{AppError, AppResult};
use crate::middleware::auth::AuthAdmin;
use crate::models::disbursement::{
    CreateDisbursementRequest, DisbursementRecord, UpdateDisbursementRequest,
};
use crate::state::AppState;
use crate::validation::{
    optional_trimmed, require_trimmed, validate_optional_url, validate_positive_amount,
};

macro_rules! disbursement_sql {
    ($tail:literal) => {
        concat!(
            "SELECT
                b.id, b.fund_id, f.slug AS fund_slug, f.title_bn AS fund_title_bn,
                b.title_bn, b.category_bn, b.recipient_summary_bn, b.amount,
                b.disbursed_date, b.receipt_url, b.notes, b.created_at
            FROM disbursements b
            LEFT JOIN funds f ON f.id = b.fund_id ",
            $tail
        )
    };
}

pub async fn list_disbursements(
    _auth: AuthAdmin,
    State(state): State<AppState>,
) -> AppResult<Json<Vec<DisbursementRecord>>> {
    let rows = sqlx::query_as(disbursement_sql!(
        "ORDER BY b.disbursed_date DESC, b.created_at DESC LIMIT 500"
    ))
    .fetch_all(&state.pool)
    .await?;
    Ok(Json(rows))
}

pub async fn create_disbursement(
    _auth: AuthAdmin,
    State(state): State<AppState>,
    Json(payload): Json<CreateDisbursementRequest>,
) -> AppResult<(StatusCode, Json<DisbursementRecord>)> {
    let title_bn = require_trimmed(&payload.title_bn, "ব্যয়ের শিরোনাম", 200)?;
    let category_bn = require_trimmed(&payload.category_bn, "বিভাগ", 80)?;
    let recipient_summary_bn =
        require_trimmed(&payload.recipient_summary_bn, "উপকারভোগীর সংক্ষিপ্ত বিবরণ", 500)?;
    let amount = validate_positive_amount(payload.amount, "ব্যয়ের পরিমাণ")?;
    let receipt_url = validate_optional_url(payload.receipt_url, "রসিদের লিংক")?;
    let notes = optional_trimmed(payload.notes, "নোট", 1000)?;

    let id: Uuid = sqlx::query_scalar(
        "INSERT INTO disbursements (
            fund_id, title_bn, category_bn, recipient_summary_bn,
            amount, disbursed_date, receipt_url, notes
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id",
    )
    .bind(payload.fund_id)
    .bind(&title_bn)
    .bind(&category_bn)
    .bind(&recipient_summary_bn)
    .bind(amount)
    .bind(payload.disbursed_date)
    .bind(&receipt_url)
    .bind(&notes)
    .fetch_one(&state.pool)
    .await?;

    let record = sqlx::query_as(disbursement_sql!("WHERE b.id = $1"))
        .bind(id)
        .fetch_one(&state.pool)
        .await?;

    Ok((StatusCode::CREATED, Json(record)))
}

pub async fn update_disbursement(
    _auth: AuthAdmin,
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(payload): Json<UpdateDisbursementRequest>,
) -> AppResult<Json<DisbursementRecord>> {
    let existing: DisbursementRecord = sqlx::query_as(disbursement_sql!("WHERE b.id = $1"))
        .bind(id)
        .fetch_optional(&state.pool)
        .await?
        .ok_or_else(|| AppError::not_found("ব্যয়ের হিসাবটি পাওয়া যায়নি।"))?;

    let fund_id = payload.fund_id.unwrap_or(existing.fund_id);
    let title_bn = match payload.title_bn {
        Some(v) => require_trimmed(&v, "ব্যয়ের শিরোনাম", 200)?,
        None => existing.title_bn,
    };
    let category_bn = match payload.category_bn {
        Some(v) => require_trimmed(&v, "বিভাগ", 80)?,
        None => existing.category_bn,
    };
    let recipient_summary_bn = match payload.recipient_summary_bn {
        Some(v) => require_trimmed(&v, "উপকারভোগীর সংক্ষিপ্ত বিবরণ", 500)?,
        None => existing.recipient_summary_bn,
    };
    let amount = match payload.amount {
        Some(amt) => validate_positive_amount(amt, "ব্যয়ের পরিমাণ")?,
        None => existing.amount,
    };
    let disbursed_date = payload.disbursed_date.unwrap_or(existing.disbursed_date);
    let receipt_url = match payload.receipt_url {
        Some(inner) => validate_optional_url(inner, "রসিদের লিংক")?,
        None => existing.receipt_url,
    };
    let notes = match payload.notes {
        Some(inner) => optional_trimmed(inner, "নোট", 1000)?,
        None => existing.notes,
    };

    sqlx::query(
        "UPDATE disbursements SET
            fund_id = $1, title_bn = $2, category_bn = $3, recipient_summary_bn = $4,
            amount = $5, disbursed_date = $6, receipt_url = $7, notes = $8
        WHERE id = $9",
    )
    .bind(fund_id)
    .bind(&title_bn)
    .bind(&category_bn)
    .bind(&recipient_summary_bn)
    .bind(amount)
    .bind(disbursed_date)
    .bind(&receipt_url)
    .bind(&notes)
    .bind(id)
    .execute(&state.pool)
    .await?;

    let updated = sqlx::query_as(disbursement_sql!("WHERE b.id = $1"))
        .bind(id)
        .fetch_one(&state.pool)
        .await?;
    Ok(Json(updated))
}

pub async fn delete_disbursement(
    _auth: AuthAdmin,
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
) -> AppResult<StatusCode> {
    let result = sqlx::query("DELETE FROM disbursements WHERE id = $1")
        .bind(id)
        .execute(&state.pool)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::not_found("ব্যয়ের হিসাবটি পাওয়া যায়নি।"));
    }

    Ok(StatusCode::NO_CONTENT)
}
