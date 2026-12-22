use axum::http::{header, HeaderValue, Method};
use axum::routing::{get, patch, post};
use axum::Router;
use tower_http::cors::CorsLayer;
use tower_http::trace::TraceLayer;

use crate::handlers::{
    activities, admin_activities, admin_disbursements, admin_donations, admin_funds,
    admin_messages, admin_settings, auth, donations, funds, messages, overview, transparency,
};
use crate::state::AppState;

pub fn build_router(state: AppState) -> Result<Router, String> {
    let origin = HeaderValue::from_str(&state.config.cors_origin)
        .map_err(|err| format!("Invalid CORS_ORIGIN header value: {err}"))?;

    let cors = CorsLayer::new()
        .allow_origin(origin)
        .allow_credentials(true)
        .allow_methods([
            Method::GET,
            Method::POST,
            Method::PATCH,
            Method::PUT,
            Method::DELETE,
            Method::OPTIONS,
        ])
        .allow_headers([header::CONTENT_TYPE, header::AUTHORIZATION, header::ACCEPT]);

    let public_routes = Router::new()
        .route("/health", get(overview::health))
        .route("/overview", get(overview::get_overview))
        .route("/funds", get(funds::list_funds))
        .route("/funds/{slug}", get(funds::get_fund_by_slug))
        .route("/activities", get(activities::list_activities))
        .route("/activities/{slug}", get(activities::get_activity_by_slug))
        .route("/transparency", get(transparency::get_transparency))
        .route("/donations", post(donations::create_donation))
        .route("/messages", post(messages::create_message));

    let admin_routes = Router::new()
        .route("/login", post(auth::login))
        .route("/logout", post(auth::logout))
        .route("/me", get(auth::me))
        .route("/donations", get(admin_donations::list_donations))
        .route(
            "/donations/{id}",
            patch(admin_donations::update_donation_status),
        )
        .route(
            "/funds",
            get(admin_funds::list_funds).post(admin_funds::create_fund),
        )
        .route(
            "/funds/{id}",
            patch(admin_funds::update_fund).delete(admin_funds::delete_fund),
        )
        .route(
            "/activities",
            get(admin_activities::list_activities).post(admin_activities::create_activity),
        )
        .route(
            "/activities/{id}",
            patch(admin_activities::update_activity).delete(admin_activities::delete_activity),
        )
        .route(
            "/disbursements",
            get(admin_disbursements::list_disbursements)
                .post(admin_disbursements::create_disbursement),
        )
        .route(
            "/disbursements/{id}",
            patch(admin_disbursements::update_disbursement)
                .delete(admin_disbursements::delete_disbursement),
        )
        .route("/messages", get(admin_messages::list_messages))
        .route("/messages/{id}", patch(admin_messages::update_message))
        .route(
            "/settings",
            get(admin_settings::get_settings).put(admin_settings::put_settings),
        );

    let api_router = public_routes.nest("/admin", admin_routes);

    Ok(Router::new()
        .nest("/api", api_router)
        .layer(TraceLayer::new_for_http())
        .layer(cors)
        .with_state(state))
}
