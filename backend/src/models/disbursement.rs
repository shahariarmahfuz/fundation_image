use chrono::{DateTime, NaiveDate, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, FromRow)]
pub struct DisbursementRecord {
    pub id: Uuid,
    pub fund_id: Option<Uuid>,
    pub fund_slug: Option<String>,
    pub fund_title_bn: Option<String>,
    pub title_bn: String,
    pub category_bn: String,
    pub recipient_summary_bn: String,
    pub amount: Decimal,
    pub disbursed_date: NaiveDate,
    pub receipt_url: Option<String>,
    pub notes: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct CreateDisbursementRequest {
    pub fund_id: Option<Uuid>,
    pub title_bn: String,
    pub category_bn: String,
    pub recipient_summary_bn: String,
    pub amount: Decimal,
    pub disbursed_date: NaiveDate,
    pub receipt_url: Option<String>,
    pub notes: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateDisbursementRequest {
    #[serde(default, deserialize_with = "crate::validation::double_option")]
    pub fund_id: Option<Option<Uuid>>,
    pub title_bn: Option<String>,
    pub category_bn: Option<String>,
    pub recipient_summary_bn: Option<String>,
    pub amount: Option<Decimal>,
    pub disbursed_date: Option<NaiveDate>,
    #[serde(default, deserialize_with = "crate::validation::double_option")]
    pub receipt_url: Option<Option<String>>,
    #[serde(default, deserialize_with = "crate::validation::double_option")]
    pub notes: Option<Option<String>>,
}
