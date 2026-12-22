const trimSlash = (url: string) => url.replace(/\/+$/, "");

export function getPublicApiBaseUrl(): string {
  // Empty string ("") is intentional in same-origin Docker/Nginx deployments
  // so browser requests hit `/api/...` on the frontend origin.
  const raw = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (raw === undefined) {
    return "http://localhost:8080";
  }
  return trimSlash(raw);
}

export function getServerApiBaseUrl(): string {
  return trimSlash(
    process.env.API_BASE_URL ||
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      "http://localhost:8080",
  );
}

export function getSiteUrl(): string {
  return trimSlash(
    process.env.NEXT_PUBLIC_SITE_URL ||
      process.env.RENDER_EXTERNAL_URL ||
      "http://localhost:3000",
  );
}
