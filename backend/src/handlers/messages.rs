use axum::extract::State;
use axum::http::StatusCode;
use axum::Json;
use uuid::Uuid;

use crate::error::{AppError, AppResult};
use crate::middleware::rate_limit::ClientIp;
use crate::models::message::{CreateMessageRequest, CreateMessageResponse, MESSAGE_TYPES};
use crate::state::AppState;
use crate::validation::{optional_trimmed, require_trimmed, validate_email, validate_enum};

pub async fn create_message(
    State(state): State<AppState>,
    ClientIp(ip): ClientIp,
    Json(payload): Json<CreateMessageRequest>,
) -> AppResult<(StatusCode, Json<CreateMessageResponse>)> {
    state.message_limiter.check(ip)?;

    let name = require_trimmed(&payload.name, "নাম", 120)?;
    let phone = optional_trimmed(payload.phone, "মোবাইল নম্বর", 40)?;
    let email = match optional_trimmed(payload.email, "ইমেইল", 254)? {
        Some(raw) => Some(validate_email(&raw)?),
        None => None,
    };

    if phone.is_none() && email.is_none() {
        return Err(AppError::bad_request(
            "যোগাযোগের জন্য মোবাইল নম্বর অথবা ইমেইল ঠিকানা দিন।",
        ));
    }

    let message_type = validate_enum(&payload.message_type, MESSAGE_TYPES, "বার্তার ধরন")?;
    let body = require_trimmed(&payload.body, "বার্তা", 3000)?;

    let id: Uuid = sqlx::query_scalar(
        r#"
        INSERT INTO messages (name, phone, email, message_type, body)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id
        "#,
    )
    .bind(&name)
    .bind(&phone)
    .bind(&email)
    .bind(&message_type)
    .bind(&body)
    .fetch_one(&state.pool)
    .await?;

    Ok((
        StatusCode::CREATED,
        Json(CreateMessageResponse {
            id,
            message_bn: "আপনার বার্তাটি সফলভাবে গৃহীত হয়েছে। আমাদের টিম শীঘ্রই যোগাযোগ করবে।".to_string(),
        }),
    ))
}
