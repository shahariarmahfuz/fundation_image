use argon2::password_hash::phc::PasswordHash;
use argon2::password_hash::PasswordVerifier;
use argon2::Argon2;
use axum::extract::State;
use axum::Json;
use axum_extra::extract::CookieJar;

use crate::error::{AppError, AppResult};
use crate::middleware::auth::{
    build_auth_cookie, build_logout_cookie, sign_admin_token, AuthAdmin,
};
use crate::middleware::rate_limit::ClientIp;
use crate::models::admin::{AdminPublic, AdminRow, AuthResponse, LoginRequest};
use crate::state::AppState;
use crate::validation::validate_email;

pub async fn login(
    State(state): State<AppState>,
    ClientIp(ip): ClientIp,
    jar: CookieJar,
    Json(payload): Json<LoginRequest>,
) -> AppResult<(CookieJar, Json<AuthResponse>)> {
    state.login_limiter.check(ip)?;

    let email = validate_email(&payload.email)
        .map_err(|_| AppError::unauthorized("ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।"))?;

    if payload.password.is_empty() {
        return Err(AppError::unauthorized("ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।"));
    }

    let admin: AdminRow = sqlx::query_as(
        "SELECT id, name, email, password_hash, created_at \
         FROM admins WHERE lower(email) = lower($1)",
    )
    .bind(&email)
    .fetch_optional(&state.pool)
    .await?
    .ok_or_else(|| AppError::unauthorized("ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।"))?;

    let parsed_hash = PasswordHash::new(&admin.password_hash)
        .map_err(|err| AppError::internal(format!("invalid stored password hash: {err}")))?;

    Argon2::default()
        .verify_password(payload.password.as_bytes(), &parsed_hash)
        .map_err(|_| AppError::unauthorized("ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।"))?;

    let token = sign_admin_token(admin.id, &admin.email, &admin.name, &state.config.jwt_secret)?;
    let cookie = build_auth_cookie(token, state.config.is_production());

    Ok((
        jar.add(cookie),
        Json(AuthResponse {
            admin: AdminPublic::from(admin),
        }),
    ))
}

pub async fn logout(
    State(state): State<AppState>,
    jar: CookieJar,
) -> AppResult<(CookieJar, Json<serde_json::Value>)> {
    let cookie = build_logout_cookie(state.config.is_production());
    Ok((
        jar.add(cookie),
        Json(serde_json::json!({ "status": "logged_out" })),
    ))
}

pub async fn me(
    State(state): State<AppState>,
    auth: AuthAdmin,
) -> AppResult<Json<AuthResponse>> {
    let admin: AdminRow = sqlx::query_as(
        "SELECT id, name, email, password_hash, created_at FROM admins WHERE id = $1",
    )
    .bind(auth.id)
    .fetch_optional(&state.pool)
    .await?
    .ok_or_else(|| AppError::unauthorized("অ্যাডমিন অ্যাকাউন্টটি পাওয়া যায়নি।"))?;

    Ok(Json(AuthResponse {
        admin: AdminPublic::from(admin),
    }))
}
