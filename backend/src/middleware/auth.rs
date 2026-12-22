use axum::extract::FromRequestParts;
use axum::http::request::Parts;
use axum_extra::extract::cookie::{Cookie, SameSite};
use axum_extra::extract::CookieJar;
use chrono::{Duration, Utc};
use jsonwebtoken::{decode, encode, Algorithm, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::error::AppError;
use crate::state::AppState;

pub const ADMIN_COOKIE_NAME: &str = "bf_admin_token";
pub const TOKEN_TTL_HOURS: i64 = 24;

#[derive(Debug, Serialize, Deserialize)]
pub struct AdminClaims {
    pub sub: Uuid,
    pub email: String,
    pub name: String,
    pub iat: i64,
    pub exp: i64,
}

#[derive(Debug, Clone)]
pub struct AuthAdmin {
    pub id: Uuid,
    pub email: String,
    pub name: String,
}

pub fn sign_admin_token(
    admin_id: Uuid,
    email: &str,
    name: &str,
    secret: &str,
) -> Result<String, AppError> {
    let now = Utc::now();
    let claims = AdminClaims {
        sub: admin_id,
        email: email.to_string(),
        name: name.to_string(),
        iat: now.timestamp(),
        exp: (now + Duration::hours(TOKEN_TTL_HOURS)).timestamp(),
    };

    let key = EncodingKey::from_secret(secret.as_bytes())
        .map_err(|err| AppError::internal(format!("invalid JWT encoding key: {err}")))?;

    encode(&Header::new(Algorithm::HS256), &claims, &key)
        .map_err(|err| AppError::internal(format!("failed to sign JWT: {err}")))
}

pub fn verify_admin_token(token: &str, secret: &str) -> Result<AdminClaims, AppError> {
    let mut validation = Validation::new(Algorithm::HS256);
    validation.validate_exp = true;

    let key = DecodingKey::from_secret(secret.as_bytes())
        .map_err(|err| AppError::internal(format!("invalid JWT decoding key: {err}")))?;

    let token_data = decode::<AdminClaims>(token, &key, &validation)
        .map_err(|_| AppError::unauthorized("লগইন সেশন অবৈধ অথবা মেয়াদোত্তীর্ণ।"))?;

    Ok(token_data.claims)
}

pub fn build_auth_cookie(token: String, secure: bool) -> Cookie<'static> {
    Cookie::build((ADMIN_COOKIE_NAME, token))
        .http_only(true)
        .same_site(SameSite::Lax)
        .path("/")
        .secure(secure)
        .max_age(time::Duration::hours(TOKEN_TTL_HOURS))
        .build()
}

pub fn build_logout_cookie(secure: bool) -> Cookie<'static> {
    Cookie::build((ADMIN_COOKIE_NAME, ""))
        .http_only(true)
        .same_site(SameSite::Lax)
        .path("/")
        .secure(secure)
        .max_age(time::Duration::hours(0))
        .build()
}

impl FromRequestParts<AppState> for AuthAdmin {
    type Rejection = AppError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let jar = CookieJar::from_request_parts(parts, state)
            .await
            .map_err(|_| AppError::unauthorized("কুকি পড়া সম্ভব হয়নি।"))?;

        let token = jar
            .get(ADMIN_COOKIE_NAME)
            .map(|c| c.value().to_string())
            .filter(|v| !v.is_empty())
            .ok_or_else(|| AppError::unauthorized("অনুগ্রহ করে অ্যাডমিন প্যানেলে লগইন করুন।"))?;

        let claims = verify_admin_token(&token, &state.config.jwt_secret)?;

        let row: Option<(Uuid, String, String)> =
            sqlx::query_as("SELECT id, email, name FROM admins WHERE id = $1")
                .bind(claims.sub)
                .fetch_optional(&state.pool)
                .await
                .map_err(AppError::db)?;

        let (id, email, name) =
            row.ok_or_else(|| AppError::unauthorized("অ্যাডমিন অ্যাকাউন্টটি পাওয়া যায়নি।"))?;

        Ok(Self { id, email, name })
    }
}
