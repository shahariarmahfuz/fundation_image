use axum::extract::State;
use axum::http::StatusCode;
use axum::Json;
use chrono::Utc;
use uuid::Uuid;

use crate::error::{AppError, AppResult};
use crate::middleware::rate_limit::ClientIp;
use crate::models::donation::{
    CreateDonationRequest, CreateDonationResponse, DONATION_FREQUENCIES, PAYMENT_METHODS,
};
use crate::state::AppState;
use crate::validation::{optional_trimmed, require_trimmed, validate_enum, validate_positive_amount};

fn generate_reference_code() -> String {
    let date_part = Utc::now().format("%Y%m%d");
    let short_hex = &Uuid::new_v4().simple().to_string()[..8].to_uppercase();
    format!("BF-{date_part}-{short_hex}")
}

pub async fn create_donation(
    State(state): State<AppState>,
    ClientIp(ip): ClientIp,
    Json(payload): Json<CreateDonationRequest>,
) -> AppResult<(StatusCode, Json<CreateDonationResponse>)> {
    state.donation_limiter.check(ip)?;

    let donor_name = require_trimmed(&payload.donor_name, "দাতার নাম", 120)?;
    let donor_contact = require_trimmed(&payload.donor_contact, "মোবাইল নম্বর বা ইমেইল", 120)?;
    let amount = validate_positive_amount(payload.amount, "অনুদানের পরিমাণ")?;
    let frequency = validate_enum(
        payload.frequency.as_deref().unwrap_or("once"),
        DONATION_FREQUENCIES,
        "অনুদানের ধরন",
    )?;
    let payment_method = validate_enum(&payload.payment_method, PAYMENT_METHODS, "পেমেন্ট মাধ্যম")?;
    let transaction_ref = require_trimmed(&payload.transaction_ref, "ট্রানজেকশন আইডি (TrxID)", 100)?;
    let note = optional_trimmed(payload.note, "মন্তব্য", 500)?;

    if let Some(fund_id) = payload.fund_id {
        let exists: Option<Uuid> =
            sqlx::query_scalar("SELECT id FROM funds WHERE id = $1 AND status = 'active'")
                .bind(fund_id)
                .fetch_optional(&state.pool)
                .await?;
        if exists.is_none() {
            return Err(AppError::bad_request("নির্বাচিত তহবিলটি বর্তমানে সক্রিয় নয়।"));
        }
    }

    let duplicate: Option<Uuid> = sqlx::query_scalar(
        "SELECT id FROM donations WHERE payment_method = $1 AND lower(transaction_ref) = lower($2)",
    )
    .bind(&payment_method)
    .bind(&transaction_ref)
    .fetch_optional(&state.pool)
    .await?;

    if duplicate.is_some() {
        return Err(AppError::conflict(
            "এই পেমেন্ট মাধ্যমে এই ট্রানজেকশন আইডি (TrxID) ইতিমধ্যে জমা দেওয়া হয়েছে।",
        ));
    }

    let reference_code = generate_reference_code();

    let insert_result = sqlx::query(
        r#"
        INSERT INTO donations (
            reference_code, fund_id, donor_name, donor_contact, is_anonymous,
            amount, currency, frequency, payment_method, transaction_ref, note, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, 'BDT', $7, $8, $9, $10, 'pending')
        "#,
    )
    .bind(&reference_code)
    .bind(payload.fund_id)
    .bind(&donor_name)
    .bind(&donor_contact)
    .bind(payload.is_anonymous)
    .bind(amount)
    .bind(&frequency)
    .bind(&payment_method)
    .bind(&transaction_ref)
    .bind(&note)
    .execute(&state.pool)
    .await;

    if let Err(err) = insert_result {
        if let sqlx::Error::Database(db_err) = &err
            && db_err.code().as_deref() == Some("23505")
        {
            return Err(AppError::conflict(
                "এই পেমেন্ট মাধ্যমে এই ট্রানজেকশন আইডি (TrxID) ইতিমধ্যে জমা দেওয়া হয়েছে।",
            ));
        }
        return Err(AppError::db(err));
    }

    Ok((
        StatusCode::CREATED,
        Json(CreateDonationResponse {
            reference_code,
            status: "pending".to_string(),
            message_bn: "জাযাকাল্লাহু খাইরান! আপনার অনুদানের তথ্য জমা হয়েছে। যাচাই সম্পন্ন হলে স্বচ্ছতা খাতায় যুক্ত করা হবে।".to_string(),
        }),
    ))
}
