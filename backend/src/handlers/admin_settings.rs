use std::collections::BTreeMap;

use axum::extract::State;
use axum::Json;
use serde_json::Value;

use crate::error::{AppError, AppResult};
use crate::middleware::auth::AuthAdmin;
use crate::models::settings::SettingRow;
use crate::state::AppState;

pub async fn get_settings(
    _auth: AuthAdmin,
    State(state): State<AppState>,
) -> AppResult<Json<BTreeMap<String, Value>>> {
    let rows: Vec<SettingRow> =
        sqlx::query_as("SELECT key, value, updated_at FROM site_settings ORDER BY key ASC")
            .fetch_all(&state.pool)
            .await?;

    let map = rows.into_iter().map(|r| (r.key, r.value)).collect();
    Ok(Json(map))
}

pub async fn put_settings(
    _auth: AuthAdmin,
    State(state): State<AppState>,
    Json(payload): Json<BTreeMap<String, Value>>,
) -> AppResult<Json<BTreeMap<String, Value>>> {
    if payload.is_empty() {
        return Err(AppError::bad_request("কমপক্ষে একটি সেটিং প্রদান করুন।"));
    }

    let mut tx = state.pool.begin().await?;

    for (key, value) in &payload {
        let trimmed = key.trim();
        let valid_key = !trimmed.is_empty()
            && trimmed.len() <= 80
            && trimmed
                .bytes()
                .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'_' || b == b'-');
        if !valid_key {
            return Err(AppError::bad_request(format!("অবৈধ সেটিং কী: {key}")));
        }

        sqlx::query(
            r#"
            INSERT INTO site_settings (key, value, updated_at)
            VALUES ($1, $2, NOW())
            ON CONFLICT (key) DO UPDATE SET
                value = EXCLUDED.value,
                updated_at = NOW()
            "#,
        )
        .bind(trimmed)
        .bind(value)
        .execute(&mut *tx)
        .await?;
    }

    tx.commit().await?;

    let rows: Vec<SettingRow> =
        sqlx::query_as("SELECT key, value, updated_at FROM site_settings ORDER BY key ASC")
            .fetch_all(&state.pool)
            .await?;

    Ok(Json(rows.into_iter().map(|r| (r.key, r.value)).collect()))
}
