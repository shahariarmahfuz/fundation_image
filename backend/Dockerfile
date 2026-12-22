# Multi-stage production Dockerfile for Bhratritya Foundation Rust Axum API
FROM rust:1-slim AS builder

WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends pkg-config ca-certificates && rm -rf /var/lib/apt/lists/*

COPY Cargo.toml Cargo.lock ./
COPY migrations ./migrations
COPY src ./src

RUN cargo build --release --locked --bin bhratritya-backend --bin seed

FROM debian:bookworm-slim AS runtime

RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/* \
    && useradd --system --create-home --shell /usr/sbin/nologin appuser

WORKDIR /app
COPY --from=builder /app/target/release/bhratritya-backend /usr/local/bin/bhratritya-backend
COPY --from=builder /app/target/release/seed /usr/local/bin/seed
COPY --from=builder /app/migrations /app/migrations

USER appuser
ENV APP_ENV=production PORT=8080
EXPOSE 8080

CMD ["bhratritya-backend"]
