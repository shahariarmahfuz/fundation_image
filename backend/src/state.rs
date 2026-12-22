use std::sync::Arc;

use sqlx::PgPool;

use crate::config::Config;
use crate::middleware::rate_limit::RateLimiter;

#[derive(Clone)]
pub struct AppState {
    pub pool: PgPool,
    pub config: Arc<Config>,
    pub login_limiter: RateLimiter,
    pub donation_limiter: RateLimiter,
    pub message_limiter: RateLimiter,
}

impl AppState {
    pub fn new(pool: PgPool, config: Config) -> Self {
        Self {
            pool,
            config: Arc::new(config),
            // 10 login attempts per 15 minutes per IP
            login_limiter: RateLimiter::new(10, 900),
            // 12 donation submissions per 10 minutes per IP
            donation_limiter: RateLimiter::new(12, 600),
            // 10 contact/volunteer messages per 10 minutes per IP
            message_limiter: RateLimiter::new(10, 600),
        }
    }
}
