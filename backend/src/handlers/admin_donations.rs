use axum::extract::{Path, Query, State};
use axum::Json;
use uuid::Uuid;

use crate::error::{AppError, AppResult};
use crate::middleware::auth::AuthAdmin;
use crate::models::donation::{
    AdminDonationQuery, AdminDonationRecord, UpdateDonationStatusRequest, DONATION_STATUSES,
};
use crate::state::AppState;
use crate::validation::validate_enum;

macro_rules! admin_donation_sql {
    ($tail:literal) => {
        concat!(
            "SELECT
                d.id, d.reference_code, d.fund_id, f.title_bn AS fund_title_bn,
                d.donor_name, d.donor_contact, d.is_anonymous, d.amount, d.currency,
                d.frequency, d.payment_method, d.transaction_ref, d.note, d.status,
                d.verified_by, a.name AS verified_by_name, d.verified_at, d.created_at
            FROM donations d
            LEFT JOIN funds f ON f.id = d.fund_id
            LEFT JOIN admins a ON a.id = d.verified_by ",
            $tail
        )
    };
}

pub async fn list_donations(
    _auth: AuthAdmin,
    State(state): State<AppState>,
    Query(query): Query<AdminDonationQuery>,
) -> AppResult<Json<Vec<AdminDonationRecord>>> {
    let status = match query.status.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
        Some(raw) => Some(validate_enum(raw, DONATION_STATUSES, "অবস্থা")?),
        None => None,
    };

    let rows = sqlx::query_as(admin_donation_sql!(
        "WHERE ($1::text IS NULL OR d.status = $1) \
         ORDER BY CASE d.status WHEN 'pending' THEN 0 ELSE 1 END, d.created_at DESC \
         LIMIT 500"
    ))
    .bind(status.as_deref())
    .fetch_all(&state.pool)
    .await?;

    Ok(Json(rows))
}

pub async fn update_donation_status(
    auth: AuthAdmin,
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(payload): Json<UpdateDonationStatusRequest>,
) -> AppResult<Json<AdminDonationRecord>> {
    let new_status = validate_enum(&payload.status, &["verified", "rejected"], "অনুদানের অবস্থা")?;

    let updated: Option<Uuid> = sqlx::query_scalar(
        "UPDATE donations SET status = $1, verified_by = $2, verified_at = NOW() \
         WHERE id = $3 RETURNING id",
    )
    .bind(&new_status)
    .bind(auth.id)
    .bind(id)
    .fetch_optional(&state.pool)
    .await?;

    if updated.is_none() {
        return Err(AppError::not_found("অনুদানটি পাওয়া যায়নি।"));
    }

    let record = sqlx::query_as(admin_donation_sql!("WHERE d.id = $1"))
        .bind(id)
        .fetch_one(&state.pool)
        .await?;

    Ok(Json(record))
}
