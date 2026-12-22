use chrono::{DateTime, NaiveDate, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, FromRow)]
pub struct ActivityRecord {
    pub id: Uuid,
    pub fund_id: Option<Uuid>,
    pub fund_slug: Option<String>,
    pub fund_title_bn: Option<String>,
    pub slug: String,
    pub title_bn: String,
    pub title_en: String,
    pub category_bn: String,
    pub summary_bn: String,
    pub body_bn: String,
    pub location_bn: String,
    pub activity_date: NaiveDate,
    pub beneficiary_count: i32,
    pub amount_spent: Decimal,
    pub cover_image_url: Option<String>,
    pub og_image_url: Option<String>,
    pub gallery_urls: Value,
    pub is_published: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct ActivityListQuery {
    pub category: Option<String>,
    pub limit: Option<i64>,
    pub offset: Option<i64>,
}

#[derive(Debug, Serialize)]
pub struct ActivityListResponse {
    pub items: Vec<ActivityRecord>,
    pub total: i64,
    pub limit: i64,
    pub offset: i64,
    pub categories: Vec<String>,
}

#[derive(Debug, Deserialize)]
pub struct CreateActivityRequest {
    pub fund_id: Option<Uuid>,
    pub slug: String,
    pub title_bn: String,
    pub title_en: String,
    pub category_bn: String,
    pub summary_bn: String,
    pub body_bn: String,
    pub location_bn: String,
    pub activity_date: NaiveDate,
    pub beneficiary_count: i32,
    pub amount_spent: Decimal,
    pub cover_image_url: Option<String>,
    pub og_image_url: Option<String>,
    pub gallery_urls: Option<Value>,
    pub is_published: Option<bool>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateActivityRequest {
    #[serde(default, deserialize_with = "crate::validation::double_option")]
    pub fund_id: Option<Option<Uuid>>,
    pub slug: Option<String>,
    pub title_bn: Option<String>,
    pub title_en: Option<String>,
    pub category_bn: Option<String>,
    pub summary_bn: Option<String>,
    pub body_bn: Option<String>,
    pub location_bn: Option<String>,
    pub activity_date: Option<NaiveDate>,
    pub beneficiary_count: Option<i32>,
    pub amount_spent: Option<Decimal>,
    #[serde(default, deserialize_with = "crate::validation::double_option")]
    pub cover_image_url: Option<Option<String>>,
    #[serde(default, deserialize_with = "crate::validation::double_option")]
    pub og_image_url: Option<Option<String>>,
    pub gallery_urls: Option<Value>,
    pub is_published: Option<bool>,
}
