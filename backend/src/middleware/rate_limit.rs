use std::collections::HashMap;
use std::net::{IpAddr, SocketAddr};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use axum::extract::{ConnectInfo, FromRequestParts};
use axum::http::request::Parts;

use crate::error::{AppError, AppResult};
use crate::state::AppState;

#[derive(Clone)]
pub struct RateLimiter {
    max_requests: usize,
    window: Duration,
    buckets: Arc<Mutex<HashMap<IpAddr, Vec<Instant>>>>,
}

impl RateLimiter {
    pub fn new(max_requests: usize, window_secs: u64) -> Self {
        Self {
            max_requests,
            window: Duration::from_secs(window_secs),
            buckets: Arc::new(Mutex::new(HashMap::new())),
        }
    }

    pub fn check(&self, ip: IpAddr) -> AppResult<()> {
        let now = Instant::now();
        let cutoff = now.checked_sub(self.window).unwrap_or(now);

        let mut map = self
            .buckets
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner());

        // Periodically prune stale IP keys so memory stays bounded.
        if map.len() > 2048 {
            map.retain(|_, hits| {
                hits.retain(|ts| *ts > cutoff);
                !hits.is_empty()
            });
        }

        let hits = map.entry(ip).or_default();
        hits.retain(|ts| *ts > cutoff);

        if hits.len() >= self.max_requests {
            return Err(AppError::too_many_requests(
                "অতিরিক্ত অনুরোধ পাঠানো হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।",
            ));
        }

        hits.push(now);
        Ok(())
    }
}

/// Extracts the client IP from proxy headers only when `TRUST_PROXY=true` (e.g., behind Nginx).
#[derive(Debug, Clone, Copy)]
pub struct ClientIp(pub IpAddr);

fn parse_forwarded_ip(parts: &Parts) -> Option<IpAddr> {
    if let Some(val) = parts
        .headers
        .get("true-client-ip")
        .and_then(|v| v.to_str().ok())
        .and_then(|s| s.trim().parse::<IpAddr>().ok())
    {
        return Some(val);
    }

    if let Some(val) = parts
        .headers
        .get("x-forwarded-for")
        .and_then(|v| v.to_str().ok())
        .and_then(|s| s.split(',').next())
        .and_then(|s| s.trim().parse::<IpAddr>().ok())
    {
        return Some(val);
    }

    parts
        .headers
        .get("x-real-ip")
        .and_then(|v| v.to_str().ok())
        .and_then(|s| s.trim().parse::<IpAddr>().ok())
}

impl FromRequestParts<AppState> for ClientIp {
    type Rejection = std::convert::Infallible;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        if state.config.trust_proxy
            && let Some(forwarded) = parse_forwarded_ip(parts)
        {
            return Ok(Self(forwarded));
        }

        let ip = parts
            .extensions
            .get::<ConnectInfo<SocketAddr>>()
            .map(|ConnectInfo(addr)| addr.ip())
            .unwrap_or_else(|| IpAddr::from([127, 0, 0, 1]));
        Ok(Self(ip))
    }
}
