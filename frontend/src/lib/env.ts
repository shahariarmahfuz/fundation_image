const trimSlash = (url: string) => url.replace(/\/+$/, "");

export function getPublicApiBaseUrl(): string {
  return trimSlash(
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080",
  );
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
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  );
}
