import type { DonationFrequency, DonationStatus, FundStatus, PaymentMethod } from "@/types/api";

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBnDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatBdt(value: string | number | null | undefined, showDecimals = false): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return "০৳";
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(num);
  return `${toBnDigits(formatted)}৳`;
}

export function formatTaka(value: number): string {
  return formatBdt(value, false);
}

export function formatBnPercent(value: number): string {
  return `${toBnDigits(value.toFixed(1))}%`;
}

export function formatBnNumber(value: number | string | null | undefined): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return "০";
  return toBnDigits(new Intl.NumberFormat("en-IN").format(num));
}

export function formatBnDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(parsed);
}

export function safeUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  ) {
    return trimmed;
  }
  return null;
}

export function pickFundImage(slug: string, coverUrl?: string | null): string {
  const valid = safeUrl(coverUrl);
  if (valid) return valid;
  if (slug.includes("winter")) return "/images/hero-3.jpg";
  if (slug.includes("sadaqah") || slug.includes("water")) return "/images/hero-2.jpg";
  if (slug.includes("self")) return "/images/self-reliance.jpg";
  return "/images/hero-1.jpg";
}

export function pickActivityImage(
  categoryOrSlug: string,
  coverUrl?: string | null,
): string {
  const valid = safeUrl(coverUrl);
  if (valid) return valid;
  const key = categoryOrSlug.toLowerCase();
  if (key.includes("winter") || key.includes("শীত")) return "/images/hero-3.jpg";
  if (key.includes("water") || key.includes("tubewell") || key.includes("সাদাকা") || key.includes("নলকূপ")) {
    return "/images/hero-2.jpg";
  }
  if (key.includes("sewing") || key.includes("self") || key.includes("স্বাবলম্ব")) {
    return "/images/self-reliance.jpg";
  }
  return "/images/hero-1.jpg";
}

export function paymentMethodLabel(method: PaymentMethod | string): string {
  switch (method) {
    case "bkash":
      return "বিকাশ (bKash)";
    case "nagad":
      return "নগদ (Nagad)";
    case "rocket":
      return "রকেট (Rocket)";
    case "bank":
      return "ব্যাংক ট্রান্সফার";
    default:
      return method;
  }
}

export function frequencyLabel(freq: DonationFrequency | string): string {
  return freq === "monthly" ? "মাসিক" : "এককালীন";
}

export function donationStatusLabel(status: DonationStatus | string): string {
  switch (status) {
    case "verified":
      return "যাচাইকৃত";
    case "rejected":
      return "বাতিল";
    default:
      return "যাচাইয়ের অপেক্ষায়";
  }
}

export function fundStatusLabel(status: FundStatus | string): string {
  switch (status) {
    case "active":
      return "চলমান";
    case "completed":
      return "সম্পন্ন";
    case "paused":
      return "স্থগিত";
    default:
      return status;
  }
}

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-_]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}
