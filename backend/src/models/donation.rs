use chrono::{DateTime, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

pub const DONATION_FREQUENCIES: &[&str] = &["once", "monthly"];
pub const PAYMENT_METHODS: &[&str] = &["bkash", "nagad", "rocket", "bank"];
pub const DONATION_STATUSES: &[&str] = &["pending", "verified", "rejected"];

#[derive(Debug, Deserialize)]
pub struct CreateDonationRequest {
    pub fund_id: Option<Uuid>,
    pub donor_name: String,
    pub donor_contact: String,
    #[serde(default)]
    pub is_anonymous: bool,
    pub amount: Decimal,
    pub frequency: Option<String>,
    pub payment_method: String,
    pub transaction_ref: String,
    pub note: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct CreateDonationResponse {
    pub reference_code: String,
    pub status: String,
    pub message_bn: String,
}

/// Public-safe donation row for transparency ledger.
/// Intentionally omits `donor_contact` and `transaction_ref`.
#[derive(Debug, Clone, Serialize, FromRow)]
pub struct PublicDonationRecord {
    pub id: Uuid,
    pub reference_code: String,
    pub fund_slug: Option<String>,
    pub fund_title_bn: Option<String>,
    pub donor_name: String,
    pub is_anonymous: bool,
    pub amount: Decimal,
    pub currency: String,
    pub frequency: String,
    pub payment_method: String,
    pub verified_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, FromRow)]
pub struct AdminDonationRecord {
    pub id: Uuid,
    pub reference_code: String,
    pub fund_id: Option<Uuid>,
    pub fund_title_bn: Option<String>,
    pub donor_name: String,
    pub donor_contact: String,
    pub is_anonymous: bool,
    pub amount: Decimal,
    pub currency: String,
    pub frequency: String,
    pub payment_method: String,
    pub transaction_ref: String,
    pub note: Option<String>,
    pub status: String,
    pub verified_by: Option<Uuid>,
    pub verified_by_name: Option<String>,
    pub verified_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct AdminDonationQuery {
    pub status: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateDonationStatusRequest {
    pub status: String,
}
