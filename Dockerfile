# Single-container production Dockerfile for Render.com (or any Docker host)
# Architecture:
#   Internet -> NGINX (0.0.0.0:$PORT)
#                 ├─ /api/ -> Rust Axum (127.0.0.1:8080, internal loopback) -> Neon PostgreSQL
#                 └─ /     -> Next.js   (127.0.0.1:3000, internal loopback)

# ---- Stage 1: Build Rust Axum backend ----
FROM rust:1-slim AS backend-builder

WORKDIR /src/backend
RUN apt-get update && apt-get install -y --no-install-recommends pkg-config ca-certificates && rm -rf /var/lib/apt/lists/*

COPY backend/Cargo.toml backend/Cargo.lock ./
COPY backend/migrations ./migrations
COPY backend/src ./src

RUN cargo build --release --locked --bin bhratritya-backend --bin seed

# ---- Stage 2: Build Next.js standalone frontend ----
FROM node:22-bookworm-slim AS frontend-builder

WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend ./

# Empty string sends browser requests to same-origin `/api/*`, proxied internally by Nginx.
ENV NEXT_PUBLIC_API_BASE_URL=""
ENV API_BASE_URL="http://127.0.0.1:8080"
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# ---- Stage 3: Single runtime container (Nginx + Next.js + Rust Axum) ----
FROM node:22-bookworm-slim AS runtime

RUN apt-get update && apt-get install -y --no-install-recommends \
      nginx \
      gettext-base \
      ca-certificates \
      curl \
    && rm -rf /var/lib/apt/lists/* \
    && rm -f /etc/nginx/sites-enabled/default /etc/nginx/conf.d/default.conf \
    && mkdir -p /etc/nginx/templates /app/backend /app/frontend \
    && ln -sf /dev/stdout /var/log/nginx/access.log \
    && ln -sf /dev/stderr /var/log/nginx/error.log

# Copy Rust backend binaries and migrations
COPY --from=backend-builder /src/backend/target/release/bhratritya-backend /usr/local/bin/bhratritya-backend
COPY --from=backend-builder /src/backend/target/release/seed /usr/local/bin/seed
COPY --from=backend-builder /src/backend/migrations /app/backend/migrations

# Copy Next.js standalone build
COPY --from=frontend-builder /src/frontend/public /app/frontend/public
COPY --from=frontend-builder /src/frontend/.next/standalone /app/frontend
COPY --from=frontend-builder /src/frontend/.next/static /app/frontend/.next/static

# Copy Nginx template and startup supervisor script
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY docker/start.sh /app/start.sh
RUN chmod +x /app/start.sh

ENV APP_ENV=production
ENV PORT=10000
ENV NEXT_TELEMETRY_DISABLED=1
ENV RUST_LOG=bhratritya_backend=info,tower_http=info,sqlx=warn

EXPOSE 10000

CMD ["/app/start.sh"]
