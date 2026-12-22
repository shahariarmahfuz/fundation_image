use std::env;
use std::net::IpAddr;

#[derive(Clone, Debug)]
pub struct Config {
    pub database_url: String,
    pub jwt_secret: String,
    pub cors_origin: String,
    pub bind_host: IpAddr,
    pub port: u16,
    pub trust_proxy: bool,
    pub app_env: String,
    pub seed_admin_email: Option<String>,
    pub seed_admin_password: Option<String>,
}

impl Config {
    pub fn from_env() -> Result<Self, String> {
        let _ = dotenvy::dotenv();

        let app_env = env::var("APP_ENV")
            .unwrap_or_else(|_| "development".to_string())
            .trim()
            .to_lowercase();

        let database_url = required_var("DATABASE_URL")?;
        let jwt_secret = required_var("JWT_SECRET")?;
        if jwt_secret.len() < 32 && app_env == "production" {
            return Err("JWT_SECRET must be at least 32 characters in production".to_string());
        }

        let cors_origin = env::var("CORS_ORIGIN")
            .unwrap_or_else(|_| "http://localhost:3000".to_string())
            .trim()
            .trim_end_matches('/')
            .to_string();

        if cors_origin.is_empty() || cors_origin == "*" {
            return Err("CORS_ORIGIN must be an explicit origin, not empty or '*'".to_string());
        }

        let bind_host = match env::var("BIND_HOST") {
            Ok(raw) if !raw.trim().is_empty() => raw
                .trim()
                .parse::<IpAddr>()
                .map_err(|_| format!("Invalid BIND_HOST value: {raw}"))?,
            _ => IpAddr::from([0, 0, 0, 0]),
        };

        let port = match env::var("PORT") {
            Ok(raw) if !raw.trim().is_empty() => raw
                .trim()
                .parse::<u16>()
                .map_err(|_| format!("Invalid PORT value: {raw}"))?,
            _ => 8080,
        };

        let trust_proxy = env::var("TRUST_PROXY")
            .map(|v| matches!(v.trim().to_lowercase().as_str(), "1" | "true" | "yes"))
            .unwrap_or(false);

        let seed_admin_email = optional_var("SEED_ADMIN_EMAIL");
        let seed_admin_password = optional_var("SEED_ADMIN_PASSWORD");

        Ok(Self {
            database_url,
            jwt_secret,
            cors_origin,
            bind_host,
            port,
            trust_proxy,
            app_env,
            seed_admin_email,
            seed_admin_password,
        })
    }

    pub fn is_production(&self) -> bool {
        self.app_env == "production"
    }
}

fn required_var(key: &str) -> Result<String, String> {
    match env::var(key) {
        Ok(val) if !val.trim().is_empty() => Ok(val.trim().to_string()),
        _ => Err(format!("Missing required environment variable: {key}")),
    }
}

fn optional_var(key: &str) -> Option<String> {
    env::var(key).ok().and_then(|v| {
        let trimmed = v.trim();
        if trimmed.is_empty() {
            None
        } else {
            Some(trimmed.to_string())
        }
    })
}
