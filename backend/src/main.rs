#![forbid(unsafe_code)]

use std::net::SocketAddr;

use bhratritya_backend::config::Config;
use bhratritya_backend::db;
use bhratritya_backend::routes::build_router;
use bhratritya_backend::state::AppState;
use tokio::net::TcpListener;
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| EnvFilter::new("bhratritya_backend=info,tower_http=info")),
        )
        .init();

    let config = match Config::from_env() {
        Ok(cfg) => cfg,
        Err(err) => {
            tracing::error!(error = %err, "configuration error");
            std::process::exit(1);
        }
    };

    let pool = match db::create_pool(&config.database_url).await {
        Ok(pool) => pool,
        Err(err) => {
            tracing::error!(error = %err, "failed to connect to PostgreSQL");
            std::process::exit(1);
        }
    };

    if let Err(err) = db::run_migrations(&pool).await {
        tracing::error!(error = %err, "failed to apply database migrations");
        std::process::exit(1);
    }

    let bind_addr = SocketAddr::from((config.bind_host, config.port));
    let app_env = config.app_env.clone();
    let state = AppState::new(pool, config);

    let router = match build_router(state) {
        Ok(r) => r,
        Err(err) => {
            tracing::error!(error = %err, "failed to build router");
            std::process::exit(1);
        }
    };

    let listener = match TcpListener::bind(bind_addr).await {
        Ok(l) => l,
        Err(err) => {
            tracing::error!(addr = %bind_addr, error = %err, "failed to bind TCP listener");
            std::process::exit(1);
        }
    };

    tracing::info!(addr = %bind_addr, env = %app_env, "Bhratritya Foundation API server listening");

    if let Err(err) = axum::serve(
        listener,
        router.into_make_service_with_connect_info::<SocketAddr>(),
    )
    .with_graceful_shutdown(shutdown_signal())
    .await
    {
        tracing::error!(error = %err, "server error");
        std::process::exit(1);
    }

    tracing::info!("server shut down gracefully");
}

async fn shutdown_signal() {
    let ctrl_c = async {
        let _ = tokio::signal::ctrl_c().await;
    };

    #[cfg(unix)]
    let terminate = async {
        if let Ok(mut sig) =
            tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())
        {
            sig.recv().await;
        }
    };

    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tokio::select! {
        _ = ctrl_c => {},
        _ = terminate => {},
    }

    tracing::info!("shutdown signal received");
}
