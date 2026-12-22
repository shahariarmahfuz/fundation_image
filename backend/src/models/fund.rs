use chrono::{DateTime, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sqlx::FromRow;
use uuid::Uuid;

pub const FUND_STATUSES: &[&str] = &["active", "completed", "paused"];

#[derive(Debug, Clone, Serialize, FromRow)]
pub struct FundWithStats {
    pub id: Uuid,
    pub slug: String,
    pub title_bn: String,
    pub title_en: String,
    pub summary_bn: String,
    pub description_bn: String,
    pub cover_image_url: Option<String>,
    pub preset_amounts_json: Value,
    pub target_amount: Option<Decimal>,
    pub sort_order: i32,
    pub status: String,
    pub raised_amount: Decimal,
    pub disbursed_amount: Decimal,
    pub donor_count: i64,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, FromRow)]
pub struct FundRecord {
    pub id: Uuid,
    pub slug: String,
    pub title_bn: String,
    pub title_en: String,
    pub summary_bn: String,
    pub description_bn: String,
    pub cover_image_url: Option<String>,
    pub preset_amounts_json: Value,
    pub target_amount: Option<Decimal>,
    pub sort_order: i32,
    pub status: String,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct CreateFundRequest {
    pub slug: String,
    pub title_bn: String,
    pub title_en: String,
    pub summary_bn: String,
    pub description_bn: String,
    pub cover_image_url: Option<String>,
    pub preset_amounts_json: Option<Value>,
    pub target_amount: Option<Decimal>,
    pub sort_order: Option<i32>,
    pub status: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateFundRequest {
    pub slug: Option<String>,
    pub title_bn: Option<String>,
    pub title_en: Option<String>,
    pub summary_bn: Option<String>,
    pub description_bn: Option<String>,
    #[serde(default, deserialize_with = "crate::validation::double_option")]
    pub cover_image_url: Option<Option<String>>,
    pub preset_amounts_json: Option<Value>,
    #[serde(default, deserialize_with = "crate::validation::double_option")]
    pub target_amount: Option<Option<Decimal>>,
    pub sort_order: Option<i32>,
    pub status: Option<String>,
}
