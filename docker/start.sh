#!/usr/bin/env bash
set -euo pipefail

export PORT="${PORT:-10000}"
export APP_ENV="${APP_ENV:-production}"

# Derive origin defaults cleanly on Render if not explicitly set
if [[ -z "${CORS_ORIGIN:-}" && -n "${RENDER_EXTERNAL_URL:-}" ]]; then
  export CORS_ORIGIN="${RENDER_EXTERNAL_URL}"
fi
if [[ -z "${NEXT_PUBLIC_SITE_URL:-}" && -n "${RENDER_EXTERNAL_URL:-}" ]]; then
  export NEXT_PUBLIC_SITE_URL="${RENDER_EXTERNAL_URL}"
fi

export CORS_ORIGIN="${CORS_ORIGIN:-http://localhost:${PORT}}"
export NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-http://localhost:${PORT}}"

# Internal-only loopback bindings (never exposed directly to the Internet)
export API_BASE_URL="http://127.0.0.1:8080"
export NEXT_PUBLIC_API_BASE_URL=""

echo "[start] Rendering Nginx config on 0.0.0.0:${PORT}"
envsubst '$PORT' < /etc/nginx/templates/default.conf.template > /etc/nginx/conf.d/default.conf
nginx -t

BACKEND_PID=""
FRONTEND_PID=""
NGINX_PID=""

cleanup() {
  echo "[start] Shutting down services..."
  [[ -n "${NGINX_PID}" ]] && kill -TERM "${NGINX_PID}" 2>/dev/null || true
  [[ -n "${FRONTEND_PID}" ]] && kill -TERM "${FRONTEND_PID}" 2>/dev/null || true
  [[ -n "${BACKEND_PID}" ]] && kill -TERM "${BACKEND_PID}" 2>/dev/null || true
  wait 2>/dev/null || true
}
trap cleanup SIGTERM SIGINT

if [[ "${RUN_SEED_ON_START:-false}" == "true" ]]; then
  echo "[start] Running idempotent seed binary..."
  BIND_HOST=127.0.0.1 PORT=8080 TRUST_PROXY=true /usr/local/bin/seed
fi

echo "[start] Starting Rust Axum backend on 127.0.0.1:8080..."
(
  cd /app/backend
  exec env BIND_HOST=127.0.0.1 PORT=8080 TRUST_PROXY=true /usr/local/bin/bhratritya-backend
) &
BACKEND_PID=$!

echo "[start] Waiting for backend health check..."
for i in $(seq 1 60); do
  if ! kill -0 "${BACKEND_PID}" 2>/dev/null; then
    echo "[start] ERROR: backend exited prematurely" >&2
    exit 1
  fi
  if curl -sf http://127.0.0.1:8080/api/health >/dev/null 2>&1; then
    echo "[start] Backend healthy."
    break
  fi
  if [[ "$i" -eq 60 ]]; then
    echo "[start] ERROR: backend health check timed out" >&2
    exit 1
  fi
  sleep 0.5
done

echo "[start] Starting Next.js frontend on 127.0.0.1:3000..."
(
  cd /app/frontend
  exec env NODE_ENV=production HOSTNAME=127.0.0.1 PORT=3000 node server.js
) &
FRONTEND_PID=$!

echo "[start] Waiting for frontend server..."
for i in $(seq 1 60); do
  if ! kill -0 "${FRONTEND_PID}" 2>/dev/null; then
    echo "[start] ERROR: frontend exited prematurely" >&2
    exit 1
  fi
  if curl -sf http://127.0.0.1:3000/robots.txt >/dev/null 2>&1; then
    echo "[start] Frontend ready."
    break
  fi
  if [[ "$i" -eq 60 ]]; then
    echo "[start] ERROR: frontend startup timed out" >&2
    exit 1
  fi
  sleep 0.5
done

echo "[start] Starting Nginx public entrypoint on 0.0.0.0:${PORT}..."
nginx -g 'daemon off;' &
NGINX_PID=$!

# Exit the whole container if any critical process crashes so Render restarts it cleanly.
wait -n "${BACKEND_PID}" "${FRONTEND_PID}" "${NGINX_PID}"
EXIT_CODE=$?
echo "[start] A service exited with code ${EXIT_CODE}; stopping container." >&2
cleanup
exit "${EXIT_CODE}"
