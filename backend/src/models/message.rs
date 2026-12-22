use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

pub const MESSAGE_TYPES: &[&str] = &["contact", "volunteer"];

#[derive(Debug, Clone, Serialize, FromRow)]
pub struct MessageRecord {
    pub id: Uuid,
    pub name: String,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub message_type: String,
    pub body: String,
    pub is_read: bool,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct CreateMessageRequest {
    pub name: String,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub message_type: String,
    pub body: String,
}

#[derive(Debug, Serialize)]
pub struct CreateMessageResponse {
    pub id: Uuid,
    pub message_bn: String,
}

#[derive(Debug, Deserialize)]
pub struct UpdateMessageRequest {
    pub is_read: bool,
}
