use axum::extract::{Path, State};
use axum::Json;
use uuid::Uuid;

use crate::error::{AppError, AppResult};
use crate::middleware::auth::AuthAdmin;
use crate::models::message::{MessageRecord, UpdateMessageRequest};
use crate::state::AppState;

pub async fn list_messages(
    _auth: AuthAdmin,
    State(state): State<AppState>,
) -> AppResult<Json<Vec<MessageRecord>>> {
    let rows: Vec<MessageRecord> = sqlx::query_as(
        "SELECT id, name, phone, email, message_type, body, is_read, created_at \
         FROM messages ORDER BY is_read ASC, created_at DESC LIMIT 500",
    )
    .fetch_all(&state.pool)
    .await?;

    Ok(Json(rows))
}

pub async fn update_message(
    _auth: AuthAdmin,
    State(state): State<AppState>,
    Path(id): Path<Uuid>,
    Json(payload): Json<UpdateMessageRequest>,
) -> AppResult<Json<MessageRecord>> {
    let updated: MessageRecord = sqlx::query_as(
        "UPDATE messages SET is_read = $1 WHERE id = $2 \
         RETURNING id, name, phone, email, message_type, body, is_read, created_at",
    )
    .bind(payload.is_read)
    .bind(id)
    .fetch_optional(&state.pool)
    .await?
    .ok_or_else(|| AppError::not_found("বার্তাটি পাওয়া যায়নি।"))?;

    Ok(Json(updated))
}
