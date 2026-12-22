use rust_decimal::Decimal;

use crate::error::{AppError, AppResult};

pub const ANONYMOUS_DONOR_LABEL: &str = "নাম প্রকাশে অনিচ্ছুক";

const MAX_MONETARY_AMOUNT: i64 = 9_999_999_999;

pub fn require_trimmed(value: &str, field: &str, max_len: usize) -> AppResult<String> {
    let trimmed = value.trim();
    if trimmed.is_empty() {
        return Err(AppError::bad_request(format!("{field} অবশ্যই পূরণ করতে হবে।")));
    }
    if trimmed.chars().count() > max_len {
        return Err(AppError::bad_request(format!(
            "{field} সর্বোচ্চ {max_len} অক্ষরের মধ্যে হতে হবে।"
        )));
    }
    Ok(trimmed.to_string())
}

pub fn optional_trimmed(value: Option<String>, field: &str, max_len: usize) -> AppResult<Option<String>> {
    match value {
        None => Ok(None),
        Some(raw) => {
            let trimmed = raw.trim();
            if trimmed.is_empty() {
                return Ok(None);
            }
            if trimmed.chars().count() > max_len {
                return Err(AppError::bad_request(format!(
                    "{field} সর্বোচ্চ {max_len} অক্ষরের মধ্যে হতে হবে।"
                )));
            }
            Ok(Some(trimmed.to_string()))
        }
    }
}

pub fn validate_positive_amount(amount: Decimal, field: &str) -> AppResult<Decimal> {
    if amount <= Decimal::ZERO {
        return Err(AppError::bad_request(format!("{field} অবশ্যই শূন্যের বেশি হতে হবে।")));
    }
    if amount.scale() > 2 {
        return Err(AppError::bad_request(format!(
            "{field} সর্বোচ্চ দুই দশমিক ঘর পর্যন্ত হতে পারবে।"
        )));
    }
    if amount > Decimal::from(MAX_MONETARY_AMOUNT) {
        return Err(AppError::bad_request(format!("{field} অনুমোদিত সীমার বাইরে।")));
    }
    Ok(amount.round_dp(2))
}

pub fn validate_non_negative_amount(amount: Decimal, field: &str) -> AppResult<Decimal> {
    if amount < Decimal::ZERO {
        return Err(AppError::bad_request(format!("{field} ঋণাত্মক হতে পারবে না।")));
    }
    if amount.scale() > 2 {
        return Err(AppError::bad_request(format!(
            "{field} সর্বোচ্চ দুই দশমিক ঘর পর্যন্ত হতে পারবে।"
        )));
    }
    if amount > Decimal::from(MAX_MONETARY_AMOUNT) {
        return Err(AppError::bad_request(format!("{field} অনুমোদিত সীমার বাইরে।")));
    }
    Ok(amount.round_dp(2))
}

pub fn validate_slug(value: &str) -> AppResult<String> {
    let trimmed = value.trim().to_lowercase();
    if trimmed.is_empty() || trimmed.len() > 120 {
        return Err(AppError::bad_request("স্লাগ ১ থেকে ১২০ অক্ষরের মধ্যে হতে হবে।"));
    }
    let valid = trimmed
        .bytes()
        .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-' || b == b'_');
    if !valid || trimmed.starts_with('-') || trimmed.ends_with('-') {
        return Err(AppError::bad_request(
            "স্লাগে শুধুমাত্র ছোট হাতের ইংরেজি অক্ষর, সংখ্যা, '-' ও '_' ব্যবহার করা যাবে।",
        ));
    }
    Ok(trimmed)
}

pub fn validate_enum<'a>(value: &'a str, allowed: &[&str], field: &str) -> AppResult<String> {
    let normalized = value.trim().to_lowercase();
    if allowed.contains(&normalized.as_str()) {
        Ok(normalized)
    } else {
        Err(AppError::bad_request(format!(
            "{field} অবৈধ। অনুমোদিত মান: {}",
            allowed.join(", ")
        )))
    }
}

pub fn validate_email(value: &str) -> AppResult<String> {
    let normalized = value.trim().to_lowercase();
    let Some((local, domain)) = normalized.split_once('@') else {
        return Err(AppError::bad_request("সঠিক ইমেইল ঠিকানা দিন।"));
    };
    if local.is_empty() || domain.is_empty() || !domain.contains('.') || normalized.contains(' ') {
        return Err(AppError::bad_request("সঠিক ইমেইল ঠিকানা দিন।"));
    }
    if normalized.len() > 254 {
        return Err(AppError::bad_request("ইমেইল ঠিকানাটি অতিরিক্ত দীর্ঘ।"));
    }
    Ok(normalized)
}

pub fn validate_optional_url(url: Option<String>, field: &str) -> AppResult<Option<String>> {
    let Some(val) = optional_trimmed(url, field, 1000)? else {
        return Ok(None);
    };
    if val.starts_with("https://") || val.starts_with("http://") || val.starts_with('/') {
        Ok(Some(val))
    } else {
        Err(AppError::bad_request(format!(
            "{field} অবশ্যই http://, https:// অথবা '/' দিয়ে শুরু হতে হবে।"
        )))
    }
}

pub fn double_option<'de, T, D>(deserializer: D) -> Result<Option<Option<T>>, D::Error>
where
    T: serde::Deserialize<'de>,
    D: serde::Deserializer<'de>,
{
    serde::Deserialize::deserialize(deserializer).map(Some)
}

